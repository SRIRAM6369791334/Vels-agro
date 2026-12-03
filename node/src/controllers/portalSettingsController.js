import { portalAsyncHandler } from '../utils/portalAsyncHandler.js';
import { sendPortalSuccess } from '../utils/portalResponse.js';
import * as portalSettingsService from '../services/portalSettingsService.js';

export const getDealership = portalAsyncHandler(async (req, res) => {
  const data = await portalSettingsService.getDealership(req.params.dealerCode, req);
  return sendPortalSuccess(res, { data, message: 'Dealership loaded' });
});

export const updateDealership = portalAsyncHandler(async (req, res) => {
  const data = await portalSettingsService.updateDealership(req.params.dealerCode, req.body, req);
  return sendPortalSuccess(res, { data, message: 'Dealership profile updated' });
});

export const getSettlementAccount = portalAsyncHandler(async (req, res) => {
  const data = await portalSettingsService.getSettlementAccount(req.params.id, req);
  return sendPortalSuccess(res, { data, message: 'Settlement account loaded' });
});

export const updateSettlementAccount = portalAsyncHandler(async (req, res) => {
  const data = await portalSettingsService.updateSettlementAccount(req.params.id, req.body, req);
  return sendPortalSuccess(res, { data, message: 'Bank settings updated' });
});

export const listSalesTargets = portalAsyncHandler(async (req, res) => {
  const data = await portalSettingsService.listSalesTargets(req);
  return sendPortalSuccess(res, { data, message: 'Sales targets loaded' });
});

export const upsertSalesTarget = portalAsyncHandler(async (req, res) => {
  const data = await portalSettingsService.upsertSalesTarget(req.params.period, req.body, req);
  return sendPortalSuccess(res, { data, message: 'Sales target saved' });
});
