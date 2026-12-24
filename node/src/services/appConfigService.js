import { getPrisma } from '../config/prismaClient.js';

/**
 * Public settings for the mobile app (Help Center, checkout rules, forced update).
 * Values come from env first, then the dealership record. Cached for 5 minutes.
 */
const TTL_MS = 5 * 60 * 1000;
let cache = { value: null, expiresAt: 0 };

const FAQS = [
  {
    question: 'How do I find the right part for my machine?',
    answer: 'Use "Find Parts by Machine" on the home screen, or search with the part number printed on the old part. Every product page lists the machine models it fits.',
  },
  {
    question: 'When will my order be delivered?',
    answer: 'Enter your PIN code on the product page to see the expected delivery date. Most orders arrive in 2 to 7 days.',
  },
  {
    question: 'Can I cancel my order?',
    answer: 'Yes. You can cancel from Orders > Order Details > Cancel Order until the courier picks up the parcel.',
  },
  {
    question: 'How do returns and refunds work?',
    answer: 'Returnable items can be returned or replaced within the return window shown on the order. After pickup and a quality check, refunds go back to the original payment method in 5 to 7 working days.',
  },
  {
    question: 'How do I get an invoice?',
    answer: 'Every order has a GST invoice. Open Orders > Order Details > Download Invoice. Add your GSTIN in Edit Profile or at checkout to get a business invoice.',
  },
  {
    question: 'Is it safe to pay online?',
    answer: 'Yes. Payments are handled by Razorpay, an RBI-authorised and PCI-DSS certified payment gateway. We never see or store your card or bank details.',
  },
];

export async function getAppConfig(prisma = getPrisma()) {
  if (cache.value && cache.expiresAt > Date.now()) return cache.value;

  let dbFailed = false;
  const dealership =
    typeof prisma.dealership?.findFirst === 'function'
      ? await prisma.dealership.findFirst({ select: { tradeName: true, hubPhone: true, hubEmail: true } }).catch(() => {
          dbFailed = true;
          return null;
        })
      : null;
  const env = process.env;

  const value = {
    storeName: dealership?.tradeName ?? 'Vels Agro Spares',
    support: {
      phone: env.SUPPORT_PHONE || dealership?.hubPhone || null,
      whatsapp: env.SUPPORT_WHATSAPP || null,
      email: env.SUPPORT_EMAIL || dealership?.hubEmail || null,
      hours: env.SUPPORT_HOURS || 'Mon–Sat, 9 AM – 7 PM',
    },
    checkout: {
      freeShippingAbove: 2000,
      codFee: 0,
      paymentMethods: ['ONLINE', 'COD'],
      maxQtyPerLine: 99,
    },
    returns: {
      defaultWindowDays: 7,
      actions: ['RETURN', 'REPLACE'],
      reasons: RETURN_REASONS,
    },
    app: {
      minVersion: env.APP_MIN_VERSION || '1.0.0',
      latestVersion: env.APP_LATEST_VERSION || env.APP_MIN_VERSION || '1.0.0',
      forceUpdate: env.APP_FORCE_UPDATE === 'true',
    },
    faqs: FAQS,
  };
  if (!dbFailed) {
    cache = { value, expiresAt: Date.now() + TTL_MS };
  }
  return value;
}

export const RETURN_REASONS = [
  'Part does not fit my machine',
  'Received damaged product',
  'Wrong item delivered',
  'Quality not as expected',
  'Missing parts / accessories',
  'Other',
];

export function resetAppConfigCache() {
  cache = { value: null, expiresAt: 0 };
}
