import { advanceOrder } from '../services/advanceOrder.js';
import { notifyEvent } from '../services/notificationService.js';
import { PortalError } from '../utils/portalErrors.js';
import { partnerDashboard } from '../services/partnerDashboard.js';
import { upsertSalesTarget } from '../services/portalSettingsService.js';
import { salesTargetPeriodParamSchema, salesTargetUpdateSchema } from '../validators/portalSettingsValidator.js';
import express from 'express';
import { z } from 'zod';
import { portalValidate } from '../middlewares/portalValidate.js';
import { authTightLimiter } from '../middlewares/securityLimits.js';
import { portalAsyncHandler } from '../utils/portalAsyncHandler.js';
import { sendPortalSuccess } from '../utils/portalResponse.js';
import { portalUnauthorized, portalForbidden } from '../utils/portalErrors.js';
import { approvedPartner, partnerAccessSelect } from '../utils/portalAccess.js';
import { hashRefreshToken } from '../utils/portalJwt.js';
import { getPrisma } from '../config/prismaClient.js';
import { changePasswordSchema } from '../validators/portalAuthValidator.js';
import { login, serializeUser, changePassword, listSessions, revokeSession, revokeOtherSessions } from '../services/portalAuthService.js';

const router = express.Router();
const name = 'vels_partner';
const options = { httpOnly: true, sameSite: 'strict', secure: process.env.NODE_ENV === 'production', path: '/api/v1/auth/partner' };
const credentials = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(128),
  role: z.enum(['dealer', 'mechanic']),
  rememberMe: z.boolean().default(false),
});

router.use((req, res, next) => {
  res.set('Cache-Control', 'private, no-store');
  if (req.get('X-Requested-With') !== 'PartnerPortal') return next(portalForbidden('Partner portal request required.'));
  next();
});

function sessionWhere(req) {
  const token = req.headers.cookie?.split(/;\s*/).find(c => c.startsWith(name + '='))?.slice(name.length + 1);
  if (!token || !/^[a-f0-9]{96}$/.test(token)) return null;
  return { refreshTokenHash: hashRefreshToken(token), revokedAt: null, expiresAt: { gt: new Date() } };
}

async function revoke(req) {
  const where = sessionWhere(req);
  if (where) await getPrisma().userSession.updateMany({ where, data: { revokedAt: new Date() } });
}

router.post('/login', authTightLimiter, portalValidate(credentials), portalAsyncHandler(async (req, res) => {
  const session = await login(req.body, req);
  await revoke(req);
  const expiry = req.body.rememberMe ? { expires: new Date(session.refreshTokenExpiresAt) } : {};
  res.cookie(name, session.refreshToken, { ...options, ...expiry });
  return sendPortalSuccess(res, { data: session.user });
}));

router.post('/logout', portalAsyncHandler(async (req, res) => {
  await revoke(req);
  res.clearCookie(name, options);
  return sendPortalSuccess(res, { data: { loggedOut: true } });
}));

router.use(portalAsyncHandler(async (req, res, next) => {
  const where = sessionWhere(req);
  const session = where && await getPrisma().userSession.findFirst({
    where, select: { id: true, user: { select: {
      id: true, role: true, email: true, phone: true, fullName: true, jobTitle: true, initials: true,
      accountTier: true, securityProtocol: true, partnerProfile: partnerAccessSelect,
    } } },
  });
  if (!approvedPartner(session?.user)) throw portalUnauthorized('Please sign in with an approved account.');
  req.user = { id: session.user.id, role: session.user.role, sessionId: session.id };
  req.currentUser = session.user;
  next();
}));

router.get('/dashboard', portalAsyncHandler(async (req, res) => {
  return sendPortalSuccess(res, { data: await partnerDashboard(req.user) });
}));

router.put('/targets/:period', portalValidate(salesTargetUpdateSchema), portalAsyncHandler(async (req, res) => {
  if (req.user.role !== 'dealer') throw portalForbidden('Dealer access required.');
  const result = salesTargetPeriodParamSchema.safeParse(req.params);
  if (!result.success) return res.status(422).json({ success: false, message: 'Select a valid month.' });
  return sendPortalSuccess(res, { data: await upsertSalesTarget(result.data.period, req.body, req) });
}));

router.get('/session', (req, res) => sendPortalSuccess(res, { data: serializeUser(req.currentUser) }));
router.put('/password', authTightLimiter, portalValidate(changePasswordSchema), portalAsyncHandler(async (req, res) => {
  return sendPortalSuccess(res, { data: await changePassword(req.body, req) });
}));
router.get('/sessions', portalAsyncHandler(async (req, res) => {
  return sendPortalSuccess(res, { data: await listSessions(req) });
}));
router.delete('/sessions/others', portalAsyncHandler(async (req, res) => {
  return sendPortalSuccess(res, { data: await revokeOtherSessions(req) });
}));
router.delete('/sessions/:id', portalAsyncHandler(async (req, res) => {
  return sendPortalSuccess(res, { data: await revokeSession(req.params.id, req) });

}));


const fulfilment = z.object({
  number:z.string().min(1).max(32), assignedAt:z.string().datetime(),
  action:z.enum(['ACCEPT','REJECT','PACKED','SHIPPED','DELIVERED']),
  reason:z.string().trim().min(2).max(255).optional(),
  courierName:z.string().trim().min(1).max(100).optional(),
  trackingNumber:z.string().trim().min(1).max(100).optional(),
});
router.post('/fulfilment', portalValidate(fulfilment), portalAsyncHandler(async(req,res)=>{
  if(req.user.role!=='dealer') throw portalForbidden('Dealer access required.');
  const {number,assignedAt,action,reason,courierName,trackingNumber}=req.body;
  const db=getPrisma();
  const conflict=()=>{throw new PortalError(409,'Assignment or order changed. Refresh and retry.','ORDER_CHANGED');};
  const result=await db.$transaction(async tx=>{
    const row=await tx.dealerAssignment.findFirst({
      where:{assignedAt:new Date(assignedAt),order:{orderNumber:number},dealer:{userId:req.user.id,status:'ACTIVE',partnerType:'DEALER'}},
      include:{order:true},
    });
    if(!row || row.decision==='REJECTED') throw portalForbidden('Order unavailable.');
    const {order}=row;
    let status=action;
    if(action==='ACCEPT'||action==='REJECT'){
      if(row.decision!=='PENDING'||!['PLACED','CONFIRMED'].includes(order.status)) conflict();
      if(action==='REJECT'&&!reason) throw new PortalError(422,'Provide a rejection reason.','REASON_REQUIRED');
      await tx.dealerAssignment.update({where:{orderId:order.id},data:{
        decision:action==='ACCEPT'?'ACCEPTED':'REJECTED',reason:action==='REJECT'?reason:null,decidedAt:new Date(),
      }});
      status=action==='REJECT'?order.status:'CONFIRMED';
    } else if(row.decision!=='ACCEPTED'||({CONFIRMED:'PACKED',PACKED:'SHIPPED',SHIPPED:'DELIVERED'})[order.status]!==action) conflict();
    if(status!==order.status) await advanceOrder(tx,order,{status,courierName,trackingNumber},{id:req.user.id,user_type:'DEALER'});
    return {status,id:order.id,customerId:order.customerId};
  },{isolationLevel:'Serializable'}).catch(err=>{
    if(['P2034','P2025'].includes(err.code)) conflict();
    throw err;
  });
  const message=action==='REJECT'?'Awaiting dealer reassignment':action==='ACCEPT'?'Accepted by dealer':action.toLowerCase();
  await notifyEvent(db,result.customerId,'ORDER','Order update',number+' · '+message,result.id);
  return sendPortalSuccess(res,{data:{status:result.status}});
}));
export default router;
