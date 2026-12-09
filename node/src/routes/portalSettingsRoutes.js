import express from 'express';
import { portalAuthenticate, portalAuthorize } from '../middlewares/portalAuth.js';
import { portalValidate } from '../middlewares/portalValidate.js';
import * as portalSettingsController from '../controllers/portalSettingsController.js';
import {
  dealershipCodeParamSchema,
  dealershipUpdateSchema,
  salesTargetPeriodParamSchema,
  salesTargetUpdateSchema,
  settlementIdParamSchema,
  settlementUpdateSchema,
} from '../validators/portalSettingsValidator.js';

const router = express.Router();

router.get(
  '/dealerships/:dealerCode',
  portalAuthenticate,
  portalValidate(dealershipCodeParamSchema, 'params'),
  portalSettingsController.getDealership,
);
router.patch(
  '/dealerships/:dealerCode',
  portalAuthenticate,
  portalAuthorize('dealer', 'super_admin'),
  portalValidate(dealershipCodeParamSchema, 'params'),
  portalValidate(dealershipUpdateSchema),
  portalSettingsController.updateDealership,
);

router.get(
  '/settlement-accounts/:id',
  portalAuthenticate,
  portalAuthorize('dealer', 'super_admin'),
  portalValidate(settlementIdParamSchema, 'params'),
  portalSettingsController.getSettlementAccount,
);
router.patch(
  '/settlement-accounts/:id',
  portalAuthenticate,
  portalAuthorize('dealer', 'super_admin'),
  portalValidate(settlementIdParamSchema, 'params'),
  portalValidate(settlementUpdateSchema),
  portalSettingsController.updateSettlementAccount,
);

router.get('/sales-targets', portalAuthenticate, portalSettingsController.listSalesTargets);
router.put(
  '/sales-targets/:period',
  portalAuthenticate,
  portalAuthorize('dealer', 'super_admin'),
  portalValidate(salesTargetPeriodParamSchema, 'params'),
  portalValidate(salesTargetUpdateSchema),
  portalSettingsController.upsertSalesTarget,
);

export default router;
