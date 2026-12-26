import { notifyEvent } from '../services/notificationService.js';
import { getPrisma } from '../config/prismaClient.js';
import { sendSuccess, sendError } from '../utils/response.js';
import { logAudit } from '../services/auditService.js';
import { getActorMeta } from './categoryController.js';
import {
  cancelOrderInternal,
  issueOrderInvoice,
  renderGstInvoiceHtml,
  serializeInvoice,
  serializeOrder,
  trackPublicOrder,
} from '../services/orderService.js';

export async function handlePublicTrackOrder(req, res) {
  try {
    const { orderNumber, contact } = req.valid?.query ?? req.query;
    const data = await trackPublicOrder(orderNumber, contact);
    return sendSuccess(res, 200, 'Order tracking fetched successfully.', data);
  } catch (err) {
    if (err.statusCode) {
      return sendError(res, err.statusCode, err.message);
    }
    console.error('handlePublicTrackOrder error:', err);
    return sendError(res, 500, 'Failed to track order.');
  }
}

export async function listAdminOrders(req, res) {
  try {
    const prisma = getPrisma();
    const { status, search, paymentMethod } = req.query;
    const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
    const limit = Math.min(50, Math.max(1, Number.parseInt(String(req.query.limit || '20'), 10) || 20));
    const skip = (page - 1) * limit;

    const where = {};
    if (status && ['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED', 'CANCELLED'].includes(String(status))) {
      where.status = String(status);
    }
    if (paymentMethod && ['ONLINE', 'COD'].includes(String(paymentMethod))) {
      where.paymentMethod = String(paymentMethod);
    }
    if (search && String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { orderNumber: { contains: q } },
        { shipName: { contains: q } },
        { shipPhone: { contains: q } },
        { shipCityDistrict: { contains: q } },
      ];
    }

    const [total, rows] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          customer: { select: { id: true, fullName: true, mobile: true, email: true } },
          items: { orderBy: { id: 'asc' } },
          payments: { orderBy: { id: 'asc' } },
          invoices: { include: { items: { orderBy: { id: 'asc' } } }, orderBy: { id: 'desc' } },
        },
        orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
        skip,
        take: limit,
      }),
    ]);

    return sendSuccess(res, 200, 'Orders fetched successfully.', {
      items: rows.map((r) => serializeOrder(r)),
      meta: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error('listAdminOrders error:', err);
    return sendError(res, 500, 'Failed to fetch orders.');
  }
}

export async function getAdminOrderById(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const row = await prisma.order.findFirst({
      where: { id },
      include: {
        customer: { select: { id: true, fullName: true, mobile: true, email: true } },
        items: { orderBy: { id: 'asc' } },
        payments: { orderBy: { id: 'asc' } },
        invoices: { include: { items: { orderBy: { id: 'asc' } } }, orderBy: { id: 'desc' } },
        statusHistory: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!row) return sendError(res, 404, 'Order not found.');
    return sendSuccess(res, 200, 'Order fetched successfully.', serializeOrder(row, { includeHistory: true }));
  } catch (err) {
    console.error('getAdminOrderById error:', err);
    return sendError(res, 500, 'Failed to fetch order.');
  }
}

const ALLOWED_TRANSITIONS = {
  PAYMENT_PENDING: ['CONFIRMED', 'CANCELLED'],
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export async function transitionAdminOrder(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const existing = await prisma.order.findFirst({
      where: { id },
      include: { items: true, payments: true },
    });
    if (!existing) return sendError(res, 404, 'Order not found.');

    const allowed = ALLOWED_TRANSITIONS[existing.status] || [];
    if (!allowed.includes(body.status)) {
      return sendError(res, 409, `Cannot transition order from "${existing.status}" to "${body.status}".`);
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (body.status === 'CANCELLED') {
        const actor = getActorMeta(req);
        return cancelOrderInternal(tx, existing, body.note || 'Cancelled by administrator', {
          actorType: actor.actorType,
          actorId: actor.actorId,
        });
      }

      const now = new Date();
      const data = { status: body.status };
      if (body.status === 'CONFIRMED' && !existing.confirmedAt) data.confirmedAt = now;
      if (body.status === 'SHIPPED') {
        if (!existing.confirmedAt) data.confirmedAt = now;
        data.shippedAt = now;
        if (body.courierName !== undefined) data.courierName = body.courierName;
        if (body.trackingNumber !== undefined) data.trackingNumber = body.trackingNumber;
        if (body.trackingUrl !== undefined) data.trackingUrl = body.trackingUrl;
      }
      if (body.status === 'DELIVERED') {
        data.deliveredAt = now;
        if (existing.paymentMethod === 'COD') {
          await tx.payment.updateMany({
            where: { orderId: existing.id, method: 'COD', status: 'COD_PENDING' },
            data: { status: 'COD_COLLECTED', paidAt: now },
          });
        }
      }

      await tx.order.update({ where: { id: existing.id, status: existing.status }, data });
      await tx.orderStatusHistory.create({
        data: {
          orderId: existing.id,
          fromStatus: existing.status,
          toStatus: body.status,
          note: body.note || `Order moved to ${body.status}`,
          changedByType: req.user?.user_type || 'SYSTEM',
          changedById: req.user?.id ? BigInt(req.user.id) : null,
        },
      });

      await issueOrderInvoice(tx, existing.id);

      return tx.order.findFirst({
        where: { id: existing.id },
        include: {
          customer: { select: { id: true, fullName: true, mobile: true, email: true } },
          items: { orderBy: { id: 'asc' } },
          payments: { orderBy: { id: 'asc' } },
          invoices: { include: { items: { orderBy: { id: 'asc' } } }, orderBy: { id: 'desc' } },
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
      });
    });

    await notifyEvent(prisma, updated.customerId, 'ORDER', 'Order update',
      `Order ${updated.orderNumber} is now ${body.status.toLowerCase().replaceAll('_', ' ')}.`, updated.id);
    const after = serializeOrder(updated, { includeHistory: true });
    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'orders',
      resourceId: after.id,
      payloadAfter: { status: body.status, note: body.note ?? null },
    });

    return sendSuccess(res, 200, `Order moved to ${body.status}.`, after);
  } catch (err) {
    if (err.statusCode) return sendError(res, err.statusCode, err.message);
    if (err.code === 'P2025') return sendError(res, 409, 'Order changed. Refresh and try again.');
    console.error('transitionAdminOrder error:', err);
    return sendError(res, 500, 'Failed to transition order.');
  }
}

export async function updateAdminOrderPayment(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const body = req.body;

    const order = await prisma.order.findFirst({
      where: { id },
      include: { payments: true },
    });
    if (!order) return sendError(res, 404, 'Order not found.');

    const payment = order.payments[order.payments.length - 1];
    if (!payment) return sendError(res, 404, 'Payment record not found.');

    const now = new Date();
    const paidStatuses = ['PAID', 'COD_COLLECTED'];

    const updated = await prisma.$transaction(async (tx) => {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: body.status,
          ...(body.gatewayMethod ? { gatewayMethod: body.gatewayMethod } : {}),
          ...(paidStatuses.includes(body.status) ? { paidAt: payment.paidAt || now } : {}),
          ...(body.note ? { failureReason: body.note } : {}),
        },
      });

      if (paidStatuses.includes(body.status) && order.status === 'PAYMENT_PENDING') {
        await tx.order.update({ where: { id: order.id }, data: { status: 'PLACED' } });
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: 'PAYMENT_PENDING',
            toStatus: 'PLACED',
            note: body.note || `Payment marked ${body.status} by administrator`,
            changedByType: req.user?.user_type || 'SYSTEM',
            changedById: req.user?.id ? BigInt(req.user.id) : null,
          },
        });
        await issueOrderInvoice(tx, order.id);
      }

      return tx.order.findFirst({
        where: { id: order.id },
        include: {
          customer: { select: { id: true, fullName: true, mobile: true, email: true } },
          items: { orderBy: { id: 'asc' } },
          payments: { orderBy: { id: 'asc' } },
          invoices: { include: { items: { orderBy: { id: 'asc' } } }, orderBy: { id: 'desc' } },
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
      });
    });

    if (payment.status !== body.status) {
      await notifyEvent(prisma, updated.customerId, 'PAYMENT', 'Payment update',
        `Order ${updated.orderNumber}: ${body.status.toLowerCase().replaceAll('_', ' ')}.`, updated.id);
    }
    await logAudit({
      ...getActorMeta(req),
      action: 'UPDATE',
      resource: 'payments',
      resourceId: Number(payment.id),
      payloadAfter: body,
    });

    return sendSuccess(res, 200, 'Payment updated successfully.', serializeOrder(updated, { includeHistory: true }));
  } catch (err) {
    console.error('updateAdminOrderPayment error:', err);
    return sendError(res, 500, 'Failed to update order payment.');
  }
}

export async function listAdminInvoices(req, res) {
  try {
    const prisma = getPrisma();
    const { status, orderId } = req.query;
    const where = {};
    if (status && ['ISSUED', 'CANCELLED'].includes(String(status))) {
      where.status = String(status);
    }
    if (orderId && /^[1-9]\d{0,17}$/.test(String(orderId))) {
      where.orderId = BigInt(orderId);
    }

    const rows = await prisma.invoice.findMany({
      where,
      include: { items: { orderBy: { id: 'asc' } }, order: { select: { orderNumber: true } } },
      orderBy: [{ issuedAt: 'desc' }, { id: 'desc' }],
      take: 100,
    });

    return sendSuccess(
      res,
      200,
      'Invoices fetched successfully.',
      rows.map((r) => ({
        ...serializeInvoice(r),
        orderNumber: r.order?.orderNumber ?? null,
      }))
    );
  } catch (err) {
    console.error('listAdminInvoices error:', err);
    return sendError(res, 500, 'Failed to fetch invoices.');
  }
}

export async function getAdminInvoiceHtml(req, res) {
  try {
    const prisma = getPrisma();
    const id = BigInt(req.params.id);
    const row = await prisma.invoice.findFirst({
      where: { id },
      include: { items: { orderBy: { id: 'asc' } }, order: { select: { orderNumber: true } } },
    });
    if (!row) return sendError(res, 404, 'Invoice not found.');
    const serialized = serializeInvoice(row);
    res.type('text/html; charset=utf-8');
    return res.status(200).send(renderGstInvoiceHtml(serialized, row.order?.orderNumber));
  } catch (err) {
    console.error('getAdminInvoiceHtml error:', err);
    return sendError(res, 500, 'Failed to render invoice.');
  }
}
