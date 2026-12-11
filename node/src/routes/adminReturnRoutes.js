import express from 'express';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { logAudit } from '../services/auditService.js';
import { getActorMeta } from '../controllers/categoryController.js';
import { adminListReturns, adminUpdateReturn } from '../services/returnService.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { adminReturnsQuerySchema, adminUpdateReturnSchema, idParamSchema } from '../validators/appValidator.js';

// Admin handling of mobile app Return / Replace requests.
const router = express.Router();
router.use(authenticate);

const fail = (res, err, fallback) => {
  if (err?.statusCode && err.statusCode < 500) return sendError(res, err.statusCode, err.message);
  console.error(`${fallback}:`, err);
  return sendError(res, 500, fallback);
};

router.get('/', requirePermission('returns.read'), validate(adminReturnsQuerySchema, 'query'), async (req, res) => {
  try {
    const result = await adminListReturns(adminReturnsQuerySchema.parse(req.query));
    return sendSuccess(res, 200, 'Return requests fetched successfully.', result.items, result.meta);
  } catch (err) {
    return fail(res, err, 'Failed to fetch return requests.');
  }
});

router.patch(
  '/:id/status',
  requirePermission('returns.update'),
  validate(idParamSchema, 'params'),
  validate(adminUpdateReturnSchema),
  async (req, res) => {
    try {
      const body = adminUpdateReturnSchema.parse(req.body);
      const result = await adminUpdateReturn(BigInt(req.params.id), body, { userId: req.user?.id ?? null });
      await logAudit({
        ...getActorMeta(req),
        action: 'UPDATE',
        resource: 'return_requests',
        resourceId: result.id,
        payloadAfter: { status: result.status, refundReference: result.refundReference, refundAmount: result.refundAmount },
      });
      return sendSuccess(res, 200, `Return ${result.returnNumber} is now ${result.status}.`, result);
    } catch (err) {
      return fail(res, err, 'Failed to update return request.');
    }
  },
);

export default router;
