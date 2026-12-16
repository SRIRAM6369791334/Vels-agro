import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';

dotenv.config();

const DEFAULT_COUPONS = [
  {
    code: 'VELS100',
    title: '₹100 Off Genuine Vels Spares',
    description: 'Flat ₹100 instant discount on spare part orders of ₹999 or more.',
    discountType: 'FLAT',
    discountValue: '100.00',
    minOrderAmount: '999.00',
    maxDiscountAmount: '100.00',
    audience: 'ALL',
    usageLimitPerCustomer: 3,
    isActive: true,
  },
  {
    code: 'HARVEST10',
    title: '10% Harvest Season Savings',
    description: 'Save 10% up to ₹500 on orders above ₹1,500 across Vels OEM spares.',
    discountType: 'PERCENT',
    discountValue: '10.00',
    minOrderAmount: '1500.00',
    maxDiscountAmount: '500.00',
    audience: 'ALL',
    usageLimitPerCustomer: 2,
    isActive: true,
  },
  {
    code: 'VELSWELCOME',
    title: 'Welcome ₹150 First Order Offer',
    description: 'Flat ₹150 off for registered Vels Agro customers on orders above ₹1,200.',
    discountType: 'FLAT',
    discountValue: '150.00',
    minOrderAmount: '1200.00',
    maxDiscountAmount: '150.00',
    audience: 'CUSTOMER',
    usageLimitPerCustomer: 1,
    isActive: true,
  },
  {
    code: 'KISAN500',
    title: 'Extra ₹500 Off on Bulk Spares',
    description: 'Flat ₹500 off on bulk spare part orders of ₹3,000 or more.',
    discountType: 'FLAT',
    discountValue: '500.00',
    minOrderAmount: '3000.00',
    maxDiscountAmount: '500.00',
    audience: 'ALL',
    usageLimitPerCustomer: 2,
    isActive: true,
  },
];

async function main() {
  const prisma = getPrisma();
  const existingCount = await prisma.coupon.count({ where: { deletedAt: null } });
  if (existingCount > 0) {
    console.log(`⏭️  Coupons table already has ${existingCount} active row(s); skipping seed.`);
    return;
  }

  const now = new Date();
  const endsAt = new Date(now.getTime() + 365 * 24 * 60 * 60 * 1000);

  for (const item of DEFAULT_COUPONS) {
    await prisma.coupon.upsert({
      where: { code: item.code },
      update: {},
      create: {
        ...item,
        startsAt: now,
        endsAt,
      },
    });
  }

  console.log(`✅ Seeded ${DEFAULT_COUPONS.length} default promotional coupon(s).`);
}

main()
  .catch((err) => {
    console.error('❌ seedCoupons failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await disconnectPrisma();
  });
