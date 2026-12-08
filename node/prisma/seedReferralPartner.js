import { randomBytes } from 'node:crypto';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';

dotenv.config();

// Demo Dealer for testing GET /api/v1/customer/auth/referral/VELS1234 and register with referralCode.
const DEMO = {
  email: 'demo.dealer.vels1234@velsagro.test',
  fullName: 'Sri Agro Spares (Demo Dealer)',
  referralCode: 'VELS1234',
  partnerType: 'DEALER',
  address: '21, Mettupalayam Road',
  area: 'R.S. Puram',
  pincode: '641002',
};

async function main() {
  const prisma = getPrisma();

  const taken = await prisma.partnerProfile.findUnique({
    where: { referralCode: DEMO.referralCode },
    include: { user: { select: { email: true } } },
  });
  if (taken && taken.user.email !== DEMO.email) {
    console.log(`ℹ️  Referral code ${DEMO.referralCode} already belongs to another partner (${taken.user.email}). Skipping.`);
    return;
  }

  // Login is never used for this demo account, so the password is random and not stored anywhere.
  const passwordHash = await bcrypt.hash(randomBytes(24).toString('hex'), 10);
  const user = await prisma.user.upsert({
    where: { email: DEMO.email },
    create: { email: DEMO.email, passwordHash, fullName: DEMO.fullName, role: 'dealer', initials: 'SA' },
    update: { fullName: DEMO.fullName },
  });

  const profile = {
    partnerType: DEMO.partnerType,
    referralCode: DEMO.referralCode,
    status: 'ACTIVE',
    source: 'ADMIN',
    address: DEMO.address,
    area: DEMO.area,
    pincode: DEMO.pincode,
    approvedAt: new Date(),
    approvedByType: 'SYSTEM',
  };
  const partner = await prisma.partnerProfile.upsert({
    where: { userId: user.id },
    create: { userId: user.id, ...profile },
    update: profile,
  });

  console.log(`✅ Demo ${partner.partnerType} "${user.fullName}" is ACTIVE with referral code ${partner.referralCode} (partner #${partner.id})`);
}

main()
  .catch((error) => {
    console.error('❌ Referral partner seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
