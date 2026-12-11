import express from 'express';
import {
  getAdminInvoiceHtml,
  getAdminOrderById,
  listAdminInvoices,
  listAdminOrders,
  transitionAdminOrder,
  updateAdminOrderPayment,
} from '../controllers/orderInvoiceController.js';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { getActorMeta } from '../controllers/categoryController.js';
import { logAudit } from '../services/auditService.js';
import { createShipment } from '../services/courierService.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { adminCreateShipmentSchema } from '../validators/appValidator.js';
import { validate } from '../middlewares/validate.js';
import {
  adminOrderPaymentUpdateSchema,
  adminOrderTransitionSchema,
  invoiceIdParamSchema,
  orderIdParamSchema,
} from '../validators/orderInvoiceValidator.js';

const router = express.Router();

router.use(authenticate);

// Admin Invoices
router.get('/invoices', requirePermission('invoices.read'), listAdminInvoices);
router.get(
  '/invoices/:id/html',
  requirePermission('invoices.read'),
  validate(invoiceIdParamSchema, 'params'),
  getAdminInvoiceHtml
);

// Admin Orders
router.get('/orders', requirePermission('orders.read'), listAdminOrders);
router.get('/orders/:id', requirePermission('orders.read'), validate(orderIdParamSchema, 'params'), getAdminOrderById);
router.patch(
  '/orders/:id/transition',
  requirePermission('orders.update'),
  validate(orderIdParamSchema, 'params'),
  validate(adminOrderTransitionSchema),
  transitionAdminOrder
);
router.patch(
  '/orders/:id/payment',
  requirePermission('orders.update'),
  validate(orderIdParamSchema, 'params'),
  validate(adminOrderPaymentUpdateSchema),
  updateAdminOrderPayment
);

// Courier partner (Shiprocket): create shipment + AWB for a confirmed order
router.post(
  '/orders/:id/shipments',
  requirePermission('orders.update'),
  validate(orderIdParamSchema, 'params'),
  validate(adminCreateShipmentSchema),
  async (req, res) => {
    try {
      const shipment = await createShipment(BigInt(req.params.id), req.body ?? {});
      await logAudit({
        ...getActorMeta(req),
        action: 'CREATE',
        resource: 'shipments',
        resourceId: shipment.shipmentId,
        payloadAfter: { orderId: Number(req.params.id), awb: shipment.awb, courier: shipment.courier },
      });
      return sendSuccess(res, 201, 'Shipment created with the courier partner.', shipment);
    } catch (err) {
      if (err?.statusCode && err.statusCode !== 500) return sendError(res, err.statusCode, err.message);
      console.error('createShipment error:', err);
      return sendError(res, 500, 'Failed to create shipment.');
    }
  }
);

export default router;
