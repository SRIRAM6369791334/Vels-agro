import dotenv from 'dotenv';
import env from '../src/config/env.js';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';
import { hashPassword } from '../src/utils/portalPassword.js';
import { encryptSecret } from '../src/utils/portalCrypto.js';

dotenv.config();

const DEALERSHIP_SEED = {
  dealerCode: 'VELS-DLR-TN-042',
  tradeName: 'Vels Agro Machinery & Equipment Hub',
  legalName: 'Vels Agro Equipments Private Limited',
  gstin: '33AAAAA0000A1Z5',
  category: 'Grade-A 3S Facility (Sales, Service & Spares)',
  address: 'SF No. 402/1A, Pollachi Main Road, Kinathukadavu',
  city: 'Coimbatore',
  state: 'Tamil Nadu',
  postalPin: '642109',
  hubPhone: '+91 422 261 9000',
  hubEmail: 'dealership@velsagrohub.in',
  territory: 'Coimbatore, Tiruppur, Erode & Nilgiris Agri Belts',
  serviceBays: '6 Heavy Tractor Bays + 2 Harvester Lifts',
  sparesArea: '4,500 sq.ft High-Density Spare Parts Depot',
  certification: 'Vels Gold Partner 2026-2027',
  workingHours: 'Mon - Sat: 8:00 AM - 7:30 PM (Sun: Emergency breakdown)',
  emergencyHotline: '1800 425 9090',
};

const SETTLEMENT_SEED = {
  accountNumber: '982400192830114',
  holderName: 'Vels Agro Equipments Pvt Ltd - Dealer Clearing',
  bankName: 'HDFC Bank Ltd',
  branch: 'Pollachi Main Road Branch, Coimbatore',
  ifsc: 'HDFC0001842',
  accountType: 'Current Account (Overdraft & Auto-Sweep Active)',
  upiId: 'velshub@hdfcbank',
  autoSchedule: 'Daily Instant Settlement (7:00 PM)',
  minThreshold: 500,
};

async function main() {
  const email = process.env.SUPERADMIN_DEFAULT_EMAIL ?? env.SUPERADMIN.EMAIL;
  const password = process.env.SUPERADMIN_DEFAULT_PASSWORD ?? env.SUPERADMIN.PASSWORD;
  const fullName = process.env.SUPERADMIN_DEFAULT_FULL_NAME ?? 'Vels Super Administrator';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();

  const passwordHash = await hashPassword(password);
  const prisma = getPrisma();

  const dealership = await prisma.dealership.upsert({
    where: { dealerCode: DEALERSHIP_SEED.dealerCode },
    update: DEALERSHIP_SEED,
    create: DEALERSHIP_SEED,
  });

  const user = await prisma.user.upsert({
    where: { email: email.toLowerCase() },
    update: {
      fullName,
      initials,
      role: 'super_admin',
      passwordHash,
      accountTier: 'Tier 1 Dealer Hub (Full Spares, Orders & Commission Access)',
      securityProtocol: 'JWT Bearer + SHA-256 Auth Shield',
      dealershipId: dealership.id,
    },
    create: {
      email: email.toLowerCase(),
      fullName,
      initials,
      role: 'super_admin',
      passwordHash,
      accountTier: 'Tier 1 Dealer Hub (Full Spares, Orders & Commission Access)',
      securityProtocol: 'JWT Bearer + SHA-256 Auth Shield',
      dealershipId: dealership.id,
    },
  });

  const existingAccount = await prisma.settlementAccount.findFirst({
    where: { userId: user.id },
    select: { id: true },
  });

  const settlementData = {
    ...SETTLEMENT_SEED,
    userId: user.id,
    dealershipId: dealership.id,
    accountNumber: encryptSecret(SETTLEMENT_SEED.accountNumber),
  };

  const settlementAccount = existingAccount
    ? await prisma.settlementAccount.update({
        where: { id: existingAccount.id },
        data: settlementData,
      })
    : await prisma.settlementAccount.create({ data: settlementData });

  const period = new Date().toISOString().slice(0, 7);
  const target = await prisma.salesTarget.upsert({
    where: { userId_period: { userId: user.id, period } },
    update: { targetAmount: 1000000 },
    create: { userId: user.id, period, targetAmount: 1000000 },
  });

  console.log(`Seeded portal super admin: ${user.email}`);
  console.log(`Seeded dealership: ${dealership.dealerCode}`);
  console.log(`Seeded settlement account: ${settlementAccount.id}`);
  console.log(`Seeded sales target: ${target.period} = 1000000`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
