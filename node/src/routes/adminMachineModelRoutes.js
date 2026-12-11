import express from 'express';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { logAudit } from '../services/auditService.js';
import { getActorMeta } from '../controllers/categoryController.js';
import { adminDeleteMachineModel, adminListMachineModels, adminSaveMachineModel } from '../services/appCatalogService.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { adminCreateMachineSchema, adminUpdateMachineSchema, idParamSchema } from '../validators/appValidator.js';

// Admin: make / type / years for the app's Machine Finder.
const router = express.Router();
router.use(authenticate);

const fail = (res, err, fallback) => {
  if (err?.statusCode && err.statusCode < 500) return sendError(res, err.statusCode, err.message);
  console.error(`${fallback}:`, err);
  return sendError(res, 500, fallback);
};

const audit = (req, action, id, payloadAfter) =>
  logAudit({ ...getActorMeta(req), action, resource: 'machine_models', resourceId: id, payloadAfter });

router.get('/', requirePermission('products.read'), async (req, res) => {
  try {
    return sendSuccess(res, 200, 'Machine models fetched successfully.', await adminListMachineModels());
  } catch (err) {
    return fail(res, err, 'Failed to fetch machine models.');
  }
});

router.post('/', requirePermission('products.create'), validate(adminCreateMachineSchema), async (req, res) => {
  try {
    const row = await adminSaveMachineModel(null, adminCreateMachineSchema.parse(req.body));
    await audit(req, 'CREATE', row.id, row);
    return sendSuccess(res, 201, 'Machine model created.', row);
  } catch (err) {
    return fail(res, err, 'Failed to create machine model.');
  }
});

router.patch('/:id', requirePermission('products.update'), validate(idParamSchema, 'params'), validate(adminUpdateMachineSchema), async (req, res) => {
  try {
    const row = await adminSaveMachineModel(req.params.id, adminUpdateMachineSchema.parse(req.body));
    await audit(req, 'UPDATE', row.id, row);
    return sendSuccess(res, 200, 'Machine model updated.', row);
  } catch (err) {
    return fail(res, err, 'Failed to update machine model.');
  }
});

router.delete('/:id', requirePermission('products.delete'), validate(idParamSchema, 'params'), async (req, res) => {
  try {
    const result = await adminDeleteMachineModel(req.params.id);
    await audit(req, 'DELETE', result.id, null);
    return sendSuccess(res, 200, 'Machine model deleted.', result);
  } catch (err) {
    return fail(res, err, 'Failed to delete machine model.');
  }
});

export default router;
