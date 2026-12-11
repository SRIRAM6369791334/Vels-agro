import express from 'express';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { logAudit } from '../services/auditService.js';
import { getActorMeta } from '../controllers/categoryController.js';
import { adminListReviews, adminModerateReview } from '../services/reviewService.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { adminModerateReviewSchema, adminReviewsQuerySchema, idParamSchema } from '../validators/appValidator.js';

// Admin moderation of mobile app product reviews.
const router = express.Router();
router.use(authenticate);

const fail = (res, err, fallback) => {
  if (err?.statusCode && err.statusCode < 500) return sendError(res, err.statusCode, err.message);
  console.error(`${fallback}:`, err);
  return sendError(res, 500, fallback);
};

router.get('/', requirePermission('reviews.read'), validate(adminReviewsQuerySchema, 'query'), async (req, res) => {
  try {
    const parsed = adminReviewsQuerySchema.parse(req.query);
    const result = await adminListReviews(parsed);
    return sendSuccess(res, 200, 'Reviews fetched successfully.', result.items, result.meta);
  } catch (err) {
    return fail(res, err, 'Failed to fetch reviews.');
  }
});

router.patch(
  '/:id/status',
  requirePermission('reviews.update'),
  validate(idParamSchema, 'params'),
  validate(adminModerateReviewSchema),
  async (req, res) => {
    try {
      const id = BigInt(req.params.id);
      const result = await adminModerateReview(id, req.body.status);
      await logAudit({
        ...getActorMeta(req),
        action: 'UPDATE',
        resource: 'product_reviews',
        resourceId: result.id,
        payloadAfter: { status: result.status },
      });
      return sendSuccess(res, 200, `Review ${result.status.toLowerCase()}.`, result);
    } catch (err) {
      return fail(res, err, 'Failed to update review.');
    }
  },
);

export default router;
