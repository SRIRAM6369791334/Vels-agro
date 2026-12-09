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

export default router;
