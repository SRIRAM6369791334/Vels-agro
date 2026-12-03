import { getPrisma } from '../config/prismaClient.js';
import { PortalError, portalForbidden } from '../utils/portalErrors.js';
import { decryptSecret, encryptSecret } from '../utils/portalCrypto.js';

function toNumber(value) {
  if (value === null || value === undefined) {
    return null;
  }
  return typeof value === 'number' ? value : Number(value.toString());
}

function serializeDealership(dealership) {
  return {
    dealerCode: dealership.dealerCode,
    tradeName: dealership.tradeName,
    legalName: dealership.legalName,
    gstin: dealership.gstin,
    category: dealership.category,
    address: dealership.address,
    city: dealership.city,
    state: dealership.state,
    pin: dealership.postalPin,
    hubPhone: dealership.hubPhone,
    hubEmail: dealership.hubEmail,
    territory: dealership.territory,
    serviceBays: dealership.serviceBays,
    sparesArea: dealership.sparesArea,
    certification: dealership.certification,
    workingHours: dealership.workingHours,
    emergencyHotline: dealership.emergencyHotline,
  };
}

function serializeSettlementAccount(account) {
  return {
    id: account.id,
    userId: account.userId,
    accountNumber: decryptSecret(account.accountNumber),
    holderName: account.holderName,
    bankName: account.bankName,
    branch: account.branch,
    ifsc: account.ifsc,
    accountType: account.accountType,
    upiId: account.upiId,
    autoSchedule: account.autoSchedule,
    minThreshold: toNumber(account.minThreshold),
    settlementBalance: 0,
  };
}

function assertDealershipAccess(dealership, req) {
  if (req.user.role === 'super_admin') {
    return;
  }

  if (req.currentUser?.dealershipId !== dealership.id) {
    throw portalForbidden('You cannot access a different dealership');
  }
}

function assertSettlementAccess(account, req) {
  if (req.user.role === 'super_admin') {
    return;
  }

  const sameOwner = account.userId === req.user.id;
  const sameDealership =
    account.dealershipId !== null && account.dealershipId === req.currentUser?.dealershipId;

  if (!sameOwner && !sameDealership) {
    throw portalForbidden('You cannot access this settlement account');
  }
}

function mapDealershipUpdate(payload) {
  const data = {};

  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined) {
      continue;
    }
    data[key === 'pin' ? 'postalPin' : key] = value;
  }

  if (data.gstin) {
    data.gstin = data.gstin.toUpperCase();
  }

  return data;
}

function mapSettlementUpdate(payload) {
  const data = { ...payload };

  if (data.accountNumber !== undefined) {
    data.accountNumber = encryptSecret(data.accountNumber);
  }
  if (data.ifsc) {
    data.ifsc = data.ifsc.toUpperCase();
  }

  return data;
}

async function findDealership(dealerCode, req) {
  const prisma = getPrisma();
  const dealership = await prisma.dealership.findUnique({
    where: { dealerCode },
  });

  if (!dealership) {
    throw new PortalError(404, 'Dealership was not found', 'DEALERSHIP_NOT_FOUND');
  }

  assertDealershipAccess(dealership, req);
  return dealership;
}

export async function getDealership(dealerCode, req) {
  return serializeDealership(await findDealership(dealerCode, req));
}

export async function updateDealership(dealerCode, payload, req) {
  const dealership = await findDealership(dealerCode, req);
  const prisma = getPrisma();

  const updated = await prisma.dealership.update({
    where: { id: dealership.id },
    data: mapDealershipUpdate(payload),
  });

  return serializeDealership(updated);
}

async function findSettlementAccount(id, req) {
  const prisma = getPrisma();
  const account = await prisma.settlementAccount.findUnique({
    where: { id },
  });

  if (!account) {
    throw new PortalError(404, 'Settlement account was not found', 'SETTLEMENT_ACCOUNT_NOT_FOUND');
  }

  assertSettlementAccess(account, req);
  return account;
}

export async function getSettlementAccount(id, req) {
  return serializeSettlementAccount(await findSettlementAccount(id, req));
}

export async function updateSettlementAccount(id, payload, req) {
  const account = await findSettlementAccount(id, req);
  const prisma = getPrisma();

  const updated = await prisma.settlementAccount.update({
    where: { id: account.id },
    data: mapSettlementUpdate(payload),
  });

  return serializeSettlementAccount(updated);
}

function serializeSalesTarget(target) {
  return {
    id: target.id,
    userId: target.userId,
    period: target.period,
    targetAmount: toNumber(target.targetAmount),
  };
}

export async function listSalesTargets(req) {
  const prisma = getPrisma();
  const where =
    req.user.role === 'super_admin' ? {} : { userId: req.user.id };

  const targets = await prisma.salesTarget.findMany({
    where,
    orderBy: [{ userId: 'asc' }, { period: 'desc' }],
  });

  return targets.map(serializeSalesTarget);
}

export async function upsertSalesTarget(period, payload, req) {
  const prisma = getPrisma();
  const userId = req.user.role === 'super_admin' && payload.userId ? Number(payload.userId) : req.user.id;

  if (userId !== req.user.id && req.user.role !== 'super_admin') {
    throw portalForbidden('You cannot set a target for another user');
  }

  const target = await prisma.salesTarget.upsert({
    where: { userId_period: { userId, period } },
    create: { userId, period, targetAmount: payload.targetAmount },
    update: { targetAmount: payload.targetAmount },
  });

  return serializeSalesTarget(target);
}
