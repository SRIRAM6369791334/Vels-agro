import express from 'express';
import { z } from 'zod';
import { authenticate, requirePermission } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import { getPrisma } from '../config/prismaClient.js';
import { getActorMeta } from '../controllers/categoryController.js';
import { logAudit } from '../services/auditService.js';
import { sendError, sendSuccess } from '../utils/response.js';
import { optionalHttpsUrl } from '../validators/urlHelper.js';

const router = express.Router();
router.use(authenticate, requirePermission('brands.read'));

const id = z.string().regex(/^[1-9]\d{0,18}$/);
const modelParams = validate(z.object({ id }), 'params');
const ruleParams = validate(z.object({ id, subId: id }), 'params');
const model = z.object({
  brandId: id,
  name: z.string().trim().min(1).max(120),
  modelCode: z.string().trim().min(1).max(60),
  horsePower: z.number().int().min(10).max(250),
  driveType: z.enum(['2WD', '4WD']),
  ptoRPM: z.union([z.literal(540), z.literal(1000)]),
  hitchCategory: z.enum(['Cat-1', 'Cat-2', 'Cat-3']),
  price: z.number().nonnegative().max(999999999999.99).multipleOf(0.01),
  imageUrl: optionalHttpsUrl(),
}).strict();
const rule = z.object({ status: z.enum(['compatible', 'not_recommended', 'incompatible']) }).strict();

const serialize = ({ brand, id, brandId, price, ...specs }) => ({
  ...specs, id: String(id), brandId: String(brandId), brandName: brand.name, price: Number(price),
});
const include = { brand: { select: { name: true } } };
const liveSub = { deletedAt: null, category: { deletedAt: null } };

function handle(fn) {
  return async (req, res) => {
    try {
      await fn(req, res, getPrisma());
    } catch (err) {
      if (err.code === 'P2002') return sendError(res, 409, 'Model code or model name for this brand already exists.');
      if (err.code === 'P2025' || err.code === 'P2003') return sendError(res, 404, 'Linked catalog record not found. Refresh the matrix.');
      console.error('Compatibility request failed', err);
      return sendError(res, 500, 'Unable to process compatibility data.');
    }
  };
}

router.get('/', handle(async (req, res, db) => {
  const [models, rules] = await db.$transaction([
    db.compatibilityModel.findMany({ include, orderBy: { id: 'asc' } }),
    db.compatibilityRule.findMany({ where: { subcategory: liveSub } }),
  ]);
  sendSuccess(res, 200, 'Compatibility matrix loaded.', {
    models: models.map(serialize),
    rules: rules.map(r => ({ modelId: String(r.modelId), implementId: String(r.subcategoryId), status: r.status })),
  });
}));

const saveModel = handle(async (req, res, db) => {
  const id = req.params.id;
  const data = { ...req.body, brandId: BigInt(req.body.brandId) };
  const brand = await db.brand.findFirst({ where: { id: data.brandId, deletedAt: null }, select: { id: true } });
  if (!brand) return sendError(res, 404, 'Brand not found.');
  const saved = serialize(id
    ? await db.compatibilityModel.update({ where: { id: BigInt(id) }, data, include })
    : await db.compatibilityModel.create({ data, include }));
  await logAudit({ ...getActorMeta(req), resource: 'compatibility_models', resourceId: saved.id,
    action: id ? 'UPDATE' : 'CREATE', payloadAfter: saved });
  sendSuccess(res, id ? 200 : 201, 'Model saved.', saved);
});
router.post('/models', requirePermission('brands.create'), validate(model), saveModel);
router.put('/models/:id', requirePermission('brands.update'), modelParams, validate(model), saveModel);
router.delete('/models/:id', requirePermission('brands.delete'), modelParams, handle(async (req, res, db) => {
  const removed = await db.compatibilityModel.delete({ where: { id: BigInt(req.params.id) }, include });
  await logAudit({ ...getActorMeta(req), resource: 'compatibility_models', action: 'DELETE',
    resourceId: req.params.id, payloadBefore: serialize(removed) });
  sendSuccess(res, 200, 'Model and linked rules deleted.', { id: req.params.id });
}));

const changeRule = handle(async (req, res, db) => {
  const { id, subId } = req.params;
  const pair = { modelId: BigInt(id), subcategoryId: BigInt(subId) };
  const where = { modelId_subcategoryId: pair };
  const remove = req.method === 'DELETE';
  if (remove) {
    await db.compatibilityRule.delete({ where });
  } else {
    const sub = await db.subcategory.findFirst({ where: { ...liveSub, id: pair.subcategoryId }, select: { id: true } });
    if (!sub) return sendError(res, 404, 'Subcategory not found.');
    await db.compatibilityRule.upsert({ where, create: { ...pair, ...req.body }, update: req.body });
  }
  const result = { modelId: id, implementId: subId, status: remove ? null : req.body.status };
  await logAudit({ ...getActorMeta(req), resource: 'compatibility_rules', resourceId: id,
    action: remove ? 'DELETE' : 'UPDATE', payloadAfter: result });
  sendSuccess(res, 200, 'Rule saved.', result);
});
router.put('/rules/:id/:subId', requirePermission('brands.update'), ruleParams, validate(rule), changeRule);
router.delete('/rules/:id/:subId', requirePermission('brands.delete'), ruleParams, changeRule);
export default router;
