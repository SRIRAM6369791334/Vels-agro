import { z } from 'zod';
import { getPrisma } from '../config/prismaClient.js';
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

// Cursor pagination keeps a consistent traversal when new records arrive.
function ledger(model, select, filter = () => ({})) {
  return async (req, res, next) => {
    try {
      const cursor = req.query.before;
      if (cursor !== undefined && !/^[1-9]\d{0,19}$/.test(String(cursor))) {
        return sendError(res, 400, 'Invalid page cursor.');
      }
      const rows = await getPrisma()[model].findMany({
        select, where: { ...filter(), ...(cursor && { id: { lt: BigInt(cursor) } }) },
        orderBy: { id: 'desc' }, take: 501,
      });
      const items = rows.slice(0, 500).map(row => ({ ...row, id: String(row.id),
        ...(row.productId != null && { productId: String(row.productId) }) }));
      return sendSuccess(res, 200, 'Records fetched.', {
        items, next: rows.length > 500 ? items[499].id : null,
      });
    } catch (err) { next(err); }
  };
}
router.get('/stock-movements', requirePermission('products.read'), ledger('stockMovement', {
  id: true, productId: true, quantityChange: true, movementType: true, createdAt: true,
}, () => ({ createdAt: { gte: new Date(Date.now() - 366 * 86400000) } })));

router.get('/shipments', requirePermission('orders.read'), ledger('shipment', {
  id: true, courierName: true, awb: true, status: true, createdAt: true, updatedAt: true,
  estimatedDeliveryDate: true, deliveredAt: true, order: { select: { orderNumber: true } },
}));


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


const eligibleDealer = { partnerType: 'DEALER', status: 'ACTIVE', user: { role: 'dealer' } };
const assignable = ['PLACED', 'CONFIRMED'];
const dealerFields = { id: true, area: true, user: { select: { fullName: true } } };
const option = p => ({ id: String(p.id), name: p.user.fullName, area: p.area });
const assignmentPath = '/orders/:id/assignment';
router.get(assignmentPath, requirePermission('orders.read'), validate(orderIdParamSchema, 'params'), async (req,res) => {
  res.set('Cache-Control','private, no-store');
  const db = getPrisma();
  const order = await db.order.findUnique({ where: { id: req.valid.params.id },
    select: { status:true, assignment:{ select:{decision:true,reason:true,dealer:{select:dealerFields}} } } });
  if (!order) return sendError(res,404,'Order not found.');
  const editable = assignable.includes(order.status) && (req.user.user_type === 'SUPER_ADMIN' ||
    req.user.permissions.some(p=>['*','orders.update'].includes(p)));
  const dealers = editable ? await db.partnerProfile.findMany({ where:eligibleDealer, select:dealerFields, orderBy:{user:{fullName:'asc'}} }) : [];
  return sendSuccess(res,200,'Assignment loaded.',{ editable, decision:order.assignment?.decision, reason:order.assignment?.reason, current:order.assignment ? option(order.assignment.dealer) : null, dealers:dealers.map(option) });
});

const partnerId = z.string().regex(/^[1-9]\d{0,17}$/).nullable();
router.patch(assignmentPath, requirePermission('orders.update'), validate(orderIdParamSchema,'params'),
  validate(z.object({ dealerId:partnerId, previous:partnerId })), async (req,res) => {
    const orderId = req.valid.params.id;
    const {dealerId, previous} = req.valid.body;
    try {
      const error = await getPrisma().$transaction(async tx=>{
        const order = await tx.order.findUnique({where:{id:orderId},select:{status:true,assignment:true}});
        if (!order || !assignable.includes(order.status)) return 'Order cannot be assigned at this stage.';
        if ((order.assignment ? String(order.assignment.dealerId) : null) !== previous) return 'Assignment changed. Reload this order.';
        if (!dealerId) {
          await tx.dealerAssignment.deleteMany({where:{orderId}});
          return;
        }
        const dealer = await tx.partnerProfile.findFirst({where:{...eligibleDealer,id:BigInt(dealerId)},select:{id:true}});
        if (!dealer) return 'Choose an active dealer.';
        const data = {decision:"PENDING",reason:null,decidedAt:null,dealerId:dealer.id, assignedAt:new Date(), assignedBy:req.user.user_type+':'+req.user.id};
        await tx.dealerAssignment.upsert({where:{orderId},create:{orderId,...data},update:data});
      },{isolationLevel:'Serializable'});
      if(error) return sendError(res,409,error);
      return sendSuccess(res,200,'Assignment saved.',{dealerId});
    } catch(error) {
      if(['P2034','P2002'].includes(error.code)) return sendError(res,409,'Assignment changed. Reload this order.');
      throw error;
    }
  });
export default router;
