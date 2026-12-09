import express from 'express';
import { handlePublicTrackOrder } from '../controllers/orderInvoiceController.js';
import { validate } from '../middlewares/validate.js';
import { trackOrderQuerySchema } from '../validators/orderInvoiceValidator.js';

const router = express.Router();

router.get('/track', validate(trackOrderQuerySchema, 'query'), handlePublicTrackOrder);

export default router;
