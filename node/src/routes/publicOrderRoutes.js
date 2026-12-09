import express from 'express';
import { handlePublicTrackOrder } from '../controllers/orderInvoiceController.js';
import { validate } from '../middlewares/validate.js';
import { trackOrderLimiter } from '../middlewares/securityLimits.js';
import { trackOrderQuerySchema } from '../validators/orderInvoiceValidator.js';

const router = express.Router();

router.get('/track', trackOrderLimiter, validate(trackOrderQuerySchema, 'query'), handlePublicTrackOrder);

export default router;
