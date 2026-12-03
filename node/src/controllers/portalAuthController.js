import { portalAsyncHandler } from '../utils/portalAsyncHandler.js';
import { sendPortalSuccess } from '../utils/portalResponse.js';
import * as portalAuthService from '../services/portalAuthService.js';

export const login = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.login(req.body, req);
  return sendPortalSuccess(res, { data, message: 'Login successful' });
});

export const refresh = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.refresh(req.body, req);
  return sendPortalSuccess(res, { data, message: 'Access token refreshed' });
});

export const logout = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.logout(req);
  return sendPortalSuccess(res, { data, message: 'Logged out successfully' });
});

export const me = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.me(req.user.id);
  return sendPortalSuccess(res, { data, message: 'Current user loaded' });
});

export const changePassword = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.changePassword(req.body, req);
  return sendPortalSuccess(res, { data, message: 'Password updated successfully' });
});

export const listSessions = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.listSessions(req);
  return sendPortalSuccess(res, { data, message: 'Active sessions loaded' });
});

export const revokeSession = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.revokeSession(req.params.id, req);
  return sendPortalSuccess(res, { data, message: 'Session revoked' });
});

export const revokeOtherSessions = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.revokeOtherSessions(req);
  return sendPortalSuccess(res, { data, message: 'Other sessions revoked' });
});

export const forgotPassword = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.forgotPassword(req.body);
  return sendPortalSuccess(res, { data, message: data.message });
});

export const resetPassword = portalAsyncHandler(async (req, res) => {
  const data = await portalAuthService.resetPassword(req.body);
  return sendPortalSuccess(res, { data, message: 'Password reset successfully' });
});
