import crypto from 'node:crypto';
import { getPrisma } from '../config/prismaClient.js';
import { ApiError } from '../utils/customerResponse.js';
import { sha256 } from '../utils/customerTokens.js';
import { evaluateCoupon } from '../controllers/couponController.js';
import { getCart } from './cartWishlistService.js';
import { appOrderFields } from './orderAppView.js';
import { cancelProviderOrder } from './shiprocketService.js';
import { notifyCustomer, notifyEvent } from './notificationService.js';
import {
  createGatewayOrder,
  findGatewayOrder,
  getRazorpayConfig,
  verifyCheckoutSignature,
  verifyWebhookSignature,
} from './razorpayService.js';

function round2(n) {
  return Number(Number(n || 0).toFixed(2));
}

function getFinancialYearCode(date = new Date()) {
  const month = date.getUTCMonth() + 1;
  const year = date.getUTCFullYear() % 100;
  const startYear = month >= 4 ? year : (year + 99) % 100;
  const endYear = (startYear + 1) % 100;
  return `${String(startYear).padStart(2, '0')}-${String(endYear).padStart(2, '0')}`;
}

function generateOrderNumber(now = new Date()) {
  const yy = String(now.getUTCFullYear()).slice(-2);
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0');
  const suffix = crypto.randomBytes(5).toString('hex').toUpperCase();
  return `ORD-${yy}${mm}-${suffix}`;
}

function generateInvoiceNumber(orderId, now = new Date()) {
  const fy = getFinancialYearCode(now);
  return `INV/${fy}/${String(orderId).padStart(6, '0')}`;
}

export function computeShipping(itemsTotal, totalWeightKg, shipState) {
  if (itemsTotal >= 2000) {
    return { shippingCharge: 0, shippingRateSource: 'FREE_THRESHOLD' };
  }
  const normalizedState = String(shipState || '').trim().toLowerCase();
  const baseRate = normalizedState === 'tamil nadu' || normalizedState === 'puducherry' ? 60 : 90;
  const extraKg = Math.max(0, Math.ceil(Number(totalWeightKg || 0) - 2));
  return {
    shippingCharge: round2(baseRate + extraKg * 25),
    shippingRateSource: 'STANDARD',
  };
}

export function serializeInvoice(inv) {
  if (!inv) return null;
  return {
    id: Number(inv.id),
    invoiceNumber: inv.invoiceNumber,
    documentType: inv.documentType,
    orderId: Number(inv.orderId),
    sellerName: inv.sellerName,
    sellerGstin: inv.sellerGstin ?? null,
    supplyState: inv.supplyState,
    placeOfSupply: inv.placeOfSupply,
    billingSnapshot: inv.billingSnapshot,
    taxableAmount: round2(inv.taxableAmount),
    cgstAmount: round2(inv.cgstAmount),
    sgstAmount: round2(inv.sgstAmount),
    igstAmount: round2(inv.igstAmount),
    shippingAmount: round2(inv.shippingAmount),
    totalAmount: round2(inv.totalAmount),
    status: inv.status,
    issuedAt: inv.issuedAt ? new Date(inv.issuedAt).toISOString() : null,
    items: Array.isArray(inv.items)
      ? inv.items.map((it) => ({
          id: Number(it.id),
          orderItemId: Number(it.orderItemId),
          description: it.description,
          hsnCode: it.hsnCode ?? null,
          quantity: Number(it.quantity),
          taxableAmount: round2(it.taxableAmount),
          gstRate: round2(it.gstRate),
          taxAmount: round2(it.taxAmount),
          totalAmount: round2(it.totalAmount),
        }))
      : [],
  };
}

// Keep database transitions intact while separating receipt from capture on the customer timeline.
function trackingEvent(order, h) {
  const event = {
    fromStatus: h.fromStatus ?? null,
    toStatus: h.toStatus,
    note: h.note ?? null,
    createdAt: h.createdAt ? new Date(h.createdAt).toISOString() : null,
  };
  if (h.toStatus === 'PACKED') event.status = 'packed';
  if (h.toStatus === 'CONFIRMED') event.status = 'processing';
  if (order.paymentMethod !== 'ONLINE') return event;
  if (h.toStatus === 'PAYMENT_PENDING' && order.status !== 'PAYMENT_PENDING' &&
      h.note === 'Awaiting online payment confirmation') {
    event.note = 'Order received';
  }
  if (h.fromStatus === 'PAYMENT_PENDING' && h.toStatus === 'PLACED') {
    event.status = 'paymentConfirmed';
    event.note = 'Payment confirmed';
  }
  return event;
}

export function serializeOrder(order, { includeHistory = false, includeInvoices = true } = {}) {
  const latestPayment = Array.isArray(order.payments) && order.payments.length > 0
    ? order.payments.find((p) => p.status === 'PAID') ||
      order.payments.find((p) => p.status === 'REFUNDED') ||
      order.payments[order.payments.length - 1]
    : null;
  const activeInvoice = Array.isArray(order.invoices)
    ? order.invoices.find((i) => i.status === 'ISSUED') || order.invoices[0] || null
    : null;

  return {
    id: Number(order.id),
    orderNumber: order.orderNumber,
    customerId: Number(order.customerId),
    ...(order.customer && {
      customer: {
        id: Number(order.customer.id),
        fullName: order.customer.fullName,
        mobile: order.customer.mobile ?? null,
        email: order.customer.email ?? null,
      },
    }),
    paymentMethod: order.paymentMethod,
    status: order.status,
    dealerDecision: order.assignment?.decision ?? null,
    totals: {
      itemsMrpTotal: round2(order.itemsMrpTotal),
      itemsTotal: round2(order.itemsTotal),
      couponCode: order.couponCode ?? null,
      couponDiscountTotal: round2(order.couponDiscountTotal),
      shippingCharge: round2(order.shippingCharge),
      taxIncluded: round2(order.taxTotal),
      grandTotal: round2(order.grandTotal),
      shippingRateSource: order.shippingRateSource,
    },
    shippingAddress: {
      fullName: order.shipName,
      phone: order.shipPhone,
      addressLine: order.shipAddressLine,
      area: order.shipArea,
      landmark: order.shipLandmark ?? null,
      cityDistrict: order.shipCityDistrict,
      state: order.shipState,
      pincode: order.shipPincode,
    },
    billingAddress: order.billingSnapshot ?? {
      fullName: order.shipName,
      phone: order.shipPhone,
      addressLine: order.shipAddressLine,
      area: order.shipArea,
      landmark: order.shipLandmark ?? null,
      cityDistrict: order.shipCityDistrict,
      state: order.shipState,
      pincode: order.shipPincode,
    },
    billingSameAsShipping: !order.billingSnapshot,
    gstin: order.buyerGstin ?? null,
    tracking: {
      courierName: order.courierName ?? null,
      trackingNumber: order.trackingNumber ?? null,
      trackingUrl: order.trackingUrl ?? null,
    },
    payment: latestPayment
      ? {
          id: Number(latestPayment.id),
          method: latestPayment.method,
          status: latestPayment.status,
          amount: round2(latestPayment.amount),
          gateway: latestPayment.gateway,
          gatewayOrderId: latestPayment.gatewayOrderId ?? null,
          gatewayPaymentId: latestPayment.gatewayPaymentId ?? null,
          gatewayMethod: latestPayment.gatewayMethod ?? null,
          paidAt: latestPayment.paidAt ? new Date(latestPayment.paidAt).toISOString() : null,
          // App names: PaymentStatus pending | success | failed | refunded, PaymentMethod upi | card | netBanking | cod
          appStatus: APP_PAYMENT_STATUS[latestPayment.status] ?? 'pending',
          appMethod: appPaymentMethod(latestPayment),
          transactionId: latestPayment.gatewayPaymentId ?? null,
        }
      : null,
    // App PriceSummary
    summary: {
      mrpTotal: round2(order.itemsMrpTotal),
      itemsTotal: round2(order.itemsTotal),
      couponDiscount: round2(order.couponDiscountTotal),
      shipping: round2(order.shippingCharge),
      gstIncluded: round2(order.taxTotal),
      codFee: 0,
      total: round2(order.grandTotal),
    },
    invoice: includeInvoices ? serializeInvoice(activeInvoice) : null,
    items: Array.isArray(order.items)
      ? order.items.map((it) => ({
          id: Number(it.id),
          productId: Number(it.productId),
          productName: it.productName,
          sku: it.sku,
          partNumber: it.partNumber ?? null,
          hsnCode: it.hsnCode ?? null,
          gstRate: round2(it.gstRate),
          mrp: round2(it.mrp),
          unitPrice: round2(it.unitPrice),
          quantity: Number(it.quantity),
          couponDiscount: round2(it.couponDiscount),
          lineTotal: round2(it.lineTotal),
          cancelledQuantity: Number(it.cancelledQuantity || 0),
          returnWindowDays: it.returnWindowDays ?? null,
          imageUrl: orderItemImage(it),
          ...(it.review !== undefined && { reviewed: Boolean(it.review) }),
        }))
      : [],
    ...(includeHistory &&
      Array.isArray(order.statusHistory) && {
        statusHistory: order.statusHistory.map((h) => ({
          id: Number(h.id),
          ...trackingEvent(order, h),
          changedByType: h.changedByType ?? null,
        })),
      }),
    notes: order.notes ?? null,
    cancelReason: order.cancelReason ?? null,
    paymentDueAt: order.paymentDueAt ? new Date(order.paymentDueAt).toISOString() : null,
    placedAt: order.placedAt ? new Date(order.placedAt).toISOString() : null,
    confirmedAt: order.confirmedAt ? new Date(order.confirmedAt).toISOString() : null,
    shippedAt: order.shippedAt ? new Date(order.shippedAt).toISOString() : null,
    deliveredAt: order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null,
    cancelledAt: order.cancelledAt ? new Date(order.cancelledAt).toISOString() : null,
    // Mobile app view: app status, timeline, cancel/return flags, shipment, return request
    ...(Array.isArray(order.shipments) || Array.isArray(order.returnRequests) ? appOrderFields(order) : {}),
  };
}

const APP_PAYMENT_STATUS = {
  PAID: 'success', COD_COLLECTED: 'success', FAILED: 'failed', EXPIRED: 'failed', REFUNDED: 'refunded',
  PENDING: 'pending', CREATED: 'pending', COD_PENDING: 'pending',
};

function appPaymentMethod(p) {
  if (p.method === 'COD') return 'cod';
  const m = String(p.gatewayMethod ?? '').toLowerCase();
  if (m === 'card' || m === 'emi') return 'card';
  if (m === 'netbanking') return 'netBanking';
  return 'upi';
}

function orderItemImage(item) {
  const img = item.product?.images?.[0];
  if (!img) return null;
  if (img.imageMime) {
    const v = img.updatedAt ? new Date(img.updatedAt).getTime() : 0;
    return `/api/v1/products/images/${Number(img.id)}?v=${v}`;
  }
  return img.imageUrl ?? null;
}

const fullOrderInclude = {
  assignment: { select: { decision:true } },
  customer: { select: { id: true, fullName: true, mobile: true, email: true } },
  items: {
    orderBy: { id: 'asc' },
    include: {
      product: {
        select: {
          images: {
            select: { id: true, imageUrl: true, imageMime: true, updatedAt: true },
            orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }, { id: 'asc' }],
            take: 1,
          },
        },
      },
      review: { select: { id: true } },
    },
  },
  shipments: { orderBy: { id: 'desc' }, take: 1 },
  returnRequests: { orderBy: { id: 'desc' }, take: 1 },
  payments: { orderBy: { id: 'asc' } },
  invoices: { include: { items: { orderBy: { id: 'asc' } } }, orderBy: { id: 'desc' } },
  statusHistory: { orderBy: { createdAt: 'asc' } },
};

async function computeQuoteInternal(db, customerId, { addressId, couponCode, paymentMethod = 'ONLINE' }) {
  const address = await db.customerAddress.findFirst({
    where: { id: BigInt(addressId), customerId: BigInt(customerId), deletedAt: null },
  });
  if (!address) {
    throw new ApiError('NOT_FOUND', [{ field: 'addressId', message: 'Delivery address not found' }]);
  }

  const cartState = await getCart({ type: 'CUSTOMER', customerId: BigInt(customerId), guestSessionId: null }, db);
  if (!cartState.items || cartState.items.length === 0) {
    throw new ApiError('CART_EMPTY');
  }

  const unavailable = cartState.items.filter((i) => !i.isAvailable || i.quantity > (i.product?.stockQty ?? 0));
  if (unavailable.length > 0) {
    throw new ApiError('OUT_OF_STOCK', [
      {
        field: 'cart',
        message: unavailable.map((u) => `${u.product?.name || `Product #${u.productId}`} has insufficient stock`).join('; '),
      },
    ]);
  }

  let appliedCoupon = null;
  let couponDiscountTotal = 0;
  if (couponCode) {
    const evaluation = await evaluateCoupon(db, {
      code: couponCode,
      customerId: BigInt(customerId),
      cartState,
    });
    if (!evaluation.valid) {
      throw new ApiError('COUPON_INVALID', [{ field: 'couponCode', message: evaluation.message }], null, evaluation.message);
    }
    appliedCoupon = evaluation.coupon;
    couponDiscountTotal = evaluation.discountAmount;
  }

  const eligibleLines = cartState.items.filter((i) => {
    if (!appliedCoupon) return true;
    if (appliedCoupon.productId && Number(i.product.id) !== Number(appliedCoupon.productId)) return false;
    if (appliedCoupon.categoryId && Number(i.product.categoryId) !== Number(appliedCoupon.categoryId)) return false;
    return true;
  });
  const eligibleSubtotal = round2(eligibleLines.reduce((sum, i) => sum + Number(i.lineTotal), 0));

  let remainingDiscount = couponDiscountTotal;
  const lastEligibleId = eligibleLines.length > 0 ? eligibleLines[eligibleLines.length - 1].productId : null;

  let totalWeightKg = 0;
  let taxTotal = 0;
  const lines = cartState.items.map((item) => {
    const prod = item.product;
    const qty = Number(item.quantity);
    const grossLine = round2(item.lineTotal);
    const gstRate = round2(prod.gstRate ?? 18);
    totalWeightKg += Number(prod.weightKg ?? 1) * qty;

    let lineDiscount = 0;
    if (couponDiscountTotal > 0 && eligibleSubtotal > 0 && eligibleLines.some((e) => e.productId === item.productId)) {
      if (item.productId === lastEligibleId) {
        lineDiscount = round2(Math.min(remainingDiscount, grossLine));
      } else {
        lineDiscount = round2(Math.min(grossLine, (grossLine / eligibleSubtotal) * couponDiscountTotal));
        remainingDiscount = round2(remainingDiscount - lineDiscount);
      }
    }

    const netLineTotal = round2(Math.max(0, grossLine - lineDiscount));
    const taxable = round2(netLineTotal / (1 + gstRate / 100));
    const lineTax = round2(netLineTotal - taxable);
    taxTotal = round2(taxTotal + lineTax);

    return {
      productId: Number(prod.id),
      productName: prod.name,
      sku: prod.sku,
      partNumber: prod.partNumber ?? null,
      hsnCode: prod.hsnCode ?? null,
      gstRate,
      mrp: round2(prod.mrp),
      unitPrice: round2(prod.sellingPrice),
      quantity: qty,
      stockQty: Number(prod.stockQty),
      couponDiscount: lineDiscount,
      lineTotal: netLineTotal,
      taxableAmount: taxable,
      taxAmount: lineTax,
      returnWindowDays: prod.isReturnable ? prod.returnWindowDays ?? 7 : null,
    };
  });

  const shipping = computeShipping(cartState.itemsTotal, totalWeightKg, address.state);
  let { shippingCharge, shippingRateSource } = shipping;
  let shippingDiscount = 0;
  if (appliedCoupon?.discountType === 'FREE_SHIPPING' && shippingCharge > 0) {
    shippingDiscount = shippingCharge;
    shippingCharge = 0;
    shippingRateSource = 'FREE_COUPON';
  }
  // Products can switch off Cash on Delivery (app shows "COD available" per product).
  const codBlocked = cartState.items
    .filter((i) => i.isAvailable && i.product && i.product.codAvailable === false)
    .map((i) => ({ productId: Number(i.product.id), name: i.product.name }));
  if (paymentMethod === 'COD' && codBlocked.length > 0) {
    throw new ApiError(
      'VALIDATION_FAILED',
      [{ field: 'paymentMethod', message: `Cash on Delivery is not available for: ${codBlocked.map((c) => c.name).join(', ')}` }],
      null,
      'Cash on Delivery is not available for some items in your cart.',
    );
  }
  const grandTotal = round2(Math.max(0, cartState.itemsTotal - couponDiscountTotal + shippingCharge));

  const quoteHash = sha256(
    JSON.stringify({
      customerId: Number(customerId),
      addressId: Number(address.id),
      paymentMethod,
      couponCode: appliedCoupon?.code ?? null,
      items: lines.map((l) => [l.productId, l.quantity, l.unitPrice]),
      grandTotal,
    })
  ).slice(0, 32);

  return {
    address,
    appliedCoupon,
    quote: {
      quoteHash,
      paymentMethod,
      itemsMrpTotal: cartState.mrpTotal,
      itemsTotal: cartState.itemsTotal,
      couponCode: appliedCoupon?.code ?? null,
      couponDiscount: couponDiscountTotal,
      shippingCharge,
      shippingDiscount,
      freeShipping: shippingCharge === 0,
      shippingRateSource,
      taxIncluded: taxTotal,
      grandTotal,
      codAvailable: codBlocked.length === 0,
      codUnavailableItems: codBlocked,
      codFee: 0,
      estimatedDays: address.state === 'Tamil Nadu' || address.state === 'Puducherry' ? 2 : 5,
      items: lines,
    },
  };
}

export async function getCheckoutQuote(customerId, input, prisma = getPrisma()) {
  const { quote } = await computeQuoteInternal(prisma, customerId, input);
  return quote;
}

export async function issueOrderInvoice(tx, orderId) {
  const existing = await tx.invoice.findFirst({
    where: { orderId: BigInt(orderId), status: 'ISSUED' },
    include: { items: { orderBy: { id: 'asc' } } },
  });
  if (existing) return existing;

  const order = await tx.order.findFirst({
    where: { id: BigInt(orderId) },
    include: { items: { orderBy: { id: 'asc' } } },
  });
  if (!order) {
    throw new ApiError('NOT_FOUND', null, null, 'Order not found for invoicing.');
  }

  const dealership = typeof tx.dealership?.findFirst === 'function' ? await tx.dealership.findFirst() : null;
  const sellerName = dealership?.legalName || dealership?.tradeName || 'Vels Agro Spares Pvt Ltd';
  const sellerGstin = dealership?.gstin || '33AABCV1234F1Z5';
  const supplyState = dealership?.state || 'Tamil Nadu';
  const placeOfSupply = order.shipState;
  const isIntraState = supplyState.trim().toLowerCase() === placeOfSupply.trim().toLowerCase();

  let totalTaxable = 0;
  let totalTax = 0;
  const invoiceItemsData = order.items.map((item) => {
    const netTotal = round2(item.lineTotal);
    const gstRate = round2(item.gstRate);
    const taxable = round2(netTotal / (1 + gstRate / 100));
    const tax = round2(netTotal - taxable);
    totalTaxable = round2(totalTaxable + taxable);
    totalTax = round2(totalTax + tax);
    return {
      orderItemId: item.id,
      description: item.productName,
      hsnCode: item.hsnCode ?? null,
      quantity: item.quantity,
      taxableAmount: taxable,
      gstRate,
      taxAmount: tax,
      totalAmount: netTotal,
    };
  });

  const cgstAmount = isIntraState ? round2(totalTax / 2) : 0;
  const sgstAmount = isIntraState ? round2(totalTax - cgstAmount) : 0;
  const igstAmount = isIntraState ? 0 : totalTax;

  return tx.invoice.create({
    data: {
      invoiceNumber: generateInvoiceNumber(order.id),
      documentType: 'INVOICE',
      orderId: order.id,
      sellerName,
      sellerGstin,
      supplyState,
      placeOfSupply,
      billingSnapshot: order.billingSnapshot
        ? { ...order.billingSnapshot, name: order.billingSnapshot.fullName, gstin: order.buyerGstin ?? null }
        : {
            name: order.shipName,
            phone: order.shipPhone,
            addressLine: order.shipAddressLine,
            area: order.shipArea,
            cityDistrict: order.shipCityDistrict,
            state: order.shipState,
            pincode: order.shipPincode,
            gstin: order.buyerGstin ?? null,
          },
      taxableAmount: totalTaxable,
      cgstAmount,
      sgstAmount,
      igstAmount,
      shippingAmount: round2(order.shippingCharge),
      totalAmount: round2(order.grandTotal),
      status: 'ISSUED',
      items: { create: invoiceItemsData },
    },
    include: { items: { orderBy: { id: 'asc' } } },
  });
}

export async function placeOrder(customerId, input, idempotencyKey = null, prisma = getPrisma()) {
  const idemKey = idempotencyKey ? String(idempotencyKey).trim().slice(0, 80) : null;
  const requestHash = idemKey ? sha256(JSON.stringify(input)) : null;

  let txResult;
  try {
    txResult = await prisma.$transaction(async (tx) => {
      // One checkout per customer at a time (double tap / two phones). Must be the FIRST statement:
      // reads after this lock see the other checkout's result (empty cart) instead of an old snapshot.
      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM customers WHERE id = ${BigInt(customerId)} FOR UPDATE`;
      }
      if (idemKey && typeof tx.idempotencyKey?.findUnique === 'function') {
        const key = { scope: 'PLACE_ORDER', ownerId: BigInt(customerId), idemKey };
        const earlier = await tx.idempotencyKey.findUnique({ where: { scope_ownerId_idemKey: key } });
        if (earlier && earlier.expiresAt > new Date()) {
          if (earlier.requestHash !== requestHash || earlier.responseStatus === 0) {
            throw new ApiError('DUPLICATE_REQUEST');
          }
          return { replayed: true, payload: earlier.responseBody };
        }
      }

      const { address, appliedCoupon, quote } = await computeQuoteInternal(tx, customerId, input);
      if (input.quoteHash && input.quoteHash !== quote.quoteHash) {
        throw new ApiError('QUOTE_CHANGED');
      }

      if (appliedCoupon && typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM coupons WHERE id = ${BigInt(appliedCoupon.id)} FOR UPDATE`;
        // Locking read bypasses stale REPEATABLE READ MVCC snapshots on concurrent checkouts.
        const lockedRedemptions = await tx.$queryRaw`
          SELECT id, customer_id AS customerId
          FROM coupon_redemptions
          WHERE coupon_id = ${BigInt(appliedCoupon.id)} AND released_at IS NULL
          FOR UPDATE
        `;
        const lockedRows = Array.isArray(lockedRedemptions) ? lockedRedemptions : [];
        const totalCap = appliedCoupon.usageLimitTotal ?? appliedCoupon.usageLimit ?? null;
        if (totalCap != null && (lockedRows.length > 0 || tx.couponRedemption?.count)) {
          const ormUsed = tx.couponRedemption?.count
            ? await tx.couponRedemption.count({
                where: { couponId: BigInt(appliedCoupon.id), releasedAt: null },
              })
            : 0;
          const totalUsed = Math.max(lockedRows.length, ormUsed);
          if (totalUsed >= totalCap) {
            throw new ApiError(
              'COUPON_INVALID',
              [{ field: 'couponCode', message: 'This coupon has reached its maximum usage limit.' }],
              null,
              'This coupon has reached its maximum usage limit.'
            );
          }
        }
        const userCap = appliedCoupon.usageLimitPerCustomer ?? appliedCoupon.perUserLimit ?? null;
        if (userCap != null && (lockedRows.length > 0 || tx.couponRedemption?.count)) {
          const lockedUserUsed = lockedRows.filter((r) => String(r.customerId) === String(customerId)).length;
          const ormUserUsed = tx.couponRedemption?.count
            ? await tx.couponRedemption.count({
                where: { couponId: BigInt(appliedCoupon.id), customerId: BigInt(customerId), releasedAt: null },
              })
            : 0;
          const userUsed = Math.max(lockedUserUsed, ormUserUsed);
          if (userUsed >= userCap) {
            throw new ApiError(
              'COUPON_INVALID',
              [{ field: 'couponCode', message: 'You have already reached the usage limit for this coupon.' }],
              null,
              'You have already reached the usage limit for this coupon.'
            );
          }
        }
      }

      const customer = await tx.customer.findUnique({
        where: { id: BigInt(customerId) },
        select: { id: true, referrerPartnerId: true, referrer: { select: { partnerType: true } } },
      });

      let billingSnapshot = null;
      if (input.billingAddressId && Number(input.billingAddressId) !== Number(address.id)) {
        const billing = await tx.customerAddress.findFirst({
          where: { id: BigInt(input.billingAddressId), customerId: BigInt(customerId), deletedAt: null },
        });
        if (!billing) {
          throw new ApiError('NOT_FOUND', [{ field: 'billingAddressId', message: 'Billing address not found' }]);
        }
        billingSnapshot = {
          fullName: billing.fullName,
          phone: billing.phone,
          addressLine: billing.addressLine,
          area: billing.area,
          landmark: billing.landmark ?? null,
          cityDistrict: billing.cityDistrict,
          state: billing.state,
          pincode: billing.pincode,
        };
      }

      const isCod = quote.paymentMethod === 'COD';
      const initialStatus = isCod ? 'PLACED' : 'PAYMENT_PENDING';
      const now = new Date();
      const paymentDueAt = isCod ? null : new Date(now.getTime() + 15 * 60 * 1000);
      const orderNumber = generateOrderNumber(now);

      // Always lock products in the same (id) order, so carts "A+B" and "B+A" cannot deadlock.
      const linesInLockOrder = [...quote.items].sort((x, y) => x.productId - y.productId);
      for (const line of linesInLockOrder) {
        let beforeQty;
        let afterQty;
        if (typeof tx.product.updateMany === 'function') {
          const dec = await tx.product.updateMany({
            where: {
              id: BigInt(line.productId),
              deletedAt: null,
              isActive: true,
              stockQty: { gte: line.quantity },
            },
            data: { stockQty: { decrement: line.quantity } },
          });
          if (dec.count === 0) {
            throw new ApiError('OUT_OF_STOCK');
          }
          const afterProd = await tx.product.findFirst({
            where: { id: BigInt(line.productId) },
            select: { id: true, stockQty: true },
          });
          afterQty = Number(afterProd?.stockQty ?? 0);
          beforeQty = afterQty + line.quantity;
        } else {
          const freshProd = await tx.product.findFirst({
            where: { id: BigInt(line.productId), deletedAt: null, isActive: true },
            select: { id: true, stockQty: true },
          });
          if (!freshProd || Number(freshProd.stockQty) < line.quantity) {
            throw new ApiError('OUT_OF_STOCK');
          }
          beforeQty = Number(freshProd.stockQty);
          afterQty = beforeQty - line.quantity;
          await tx.product.update({
            where: { id: freshProd.id },
            data: { stockQty: afterQty },
          });
        }
        await tx.stockMovement.create({
          data: {
            productId: BigInt(line.productId),
            movementType: 'ORDER_RESERVED',
            quantityChange: -line.quantity,
            balanceBefore: beforeQty,
            balanceAfter: afterQty,
            reason: `Reserved for order ${orderNumber}`,
            reference: orderNumber,
            createdByType: 'CUSTOMER',
            createdById: BigInt(customerId),
          },
        });
      }

    const createdOrder = await tx.order.create({
      data: {
        orderNumber,
        customerId: BigInt(customerId),
        referrerPartnerId: customer?.referrerPartnerId ?? null,
        commissionRate: customer?.referrerPartnerId ? (await tx.partnerRate.findUniqueOrThrow({ where: { partnerType: customer.referrer.partnerType } })).rate : null,
        paymentMethod: quote.paymentMethod,
        status: initialStatus,
        itemsMrpTotal: quote.itemsMrpTotal,
        itemsTotal: quote.itemsTotal,
        couponCode: quote.couponCode,
        couponDiscountTotal: quote.couponDiscount,
        shippingCharge: quote.shippingCharge,
        taxTotal: quote.taxIncluded,
        grandTotal: quote.grandTotal,
        shippingRateSource: quote.shippingRateSource,
        shipName: address.fullName,
        shipPhone: address.phone,
        shipAddressLine: address.addressLine,
        shipArea: address.area,
        shipLandmark: address.landmark ?? null,
        shipCityDistrict: address.cityDistrict,
        shipState: address.state,
        shipPincode: address.pincode,
        notes: input.notes ?? null,
        billingSnapshot: billingSnapshot ?? undefined,
        buyerGstin: input.gstin ?? null,
        paymentDueAt,
        placedAt: now,
        items: {
          create: quote.items.map((l) => ({
            productId: BigInt(l.productId),
            productName: l.productName,
            sku: l.sku,
            partNumber: l.partNumber,
            hsnCode: l.hsnCode,
            gstRate: l.gstRate,
            mrp: l.mrp,
            unitPrice: l.unitPrice,
            quantity: l.quantity,
            couponDiscount: l.couponDiscount,
            lineTotal: l.lineTotal,
            returnWindowDays: l.returnWindowDays,
          })),
        },
        statusHistory: {
          create: [
            {
              fromStatus: null,
              toStatus: initialStatus,
              note: isCod ? 'Cash on Delivery order placed' : 'Awaiting online payment confirmation',
              changedByType: 'CUSTOMER',
              changedById: BigInt(customerId),
            },
          ],
        },
      },
      include: fullOrderInclude,
    });

    const paymentRow = await tx.payment.create({
      data: {
        orderId: createdOrder.id,
        method: quote.paymentMethod,
        status: isCod ? 'COD_PENDING' : 'CREATED',
        amount: quote.grandTotal,
        gateway: isCod ? 'COD' : 'RAZORPAY',
        gatewayOrderId: null,
      },
    });

    if (appliedCoupon) {
      await tx.couponRedemption.create({
        data: {
          couponId: BigInt(appliedCoupon.id),
          customerId: BigInt(customerId),
          orderId: createdOrder.id,
          discountAmount: round2(quote.couponDiscount + (quote.shippingDiscount ?? 0)),
        },
      });
    }

    await tx.cartItem.deleteMany({ where: { customerId: BigInt(customerId) } });

    if (isCod) {
      await issueOrderInvoice(tx, createdOrder.id);
    }

    const hydrated = await tx.order.findFirst({
      where: { id: createdOrder.id },
      include: fullOrderInclude,
    });

    const snapshot = serializeOrder(hydrated, { includeHistory: true });
    // Commit a replayable order with the stock reservation. A restart during
    // notification or gateway initialization must not strand a pending key.
    if (idemKey && tx.idempotencyKey?.upsert) {
      const key = { scope: 'PLACE_ORDER', ownerId: BigInt(customerId), idemKey };
      const record = {
        requestHash,
        responseStatus: 201,
        responseBody: {
          order: snapshot,
          ...(!isCod && { razorpay: null, retryEndpoint: `/api/v1/customer/orders/${createdOrder.id}/payment` }),
        },
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      };
      await tx.idempotencyKey.upsert({
        where: { scope_ownerId_idemKey: key }, create: { ...key, ...record }, update: record,
      });
    }

    return {
      replayed: false,
      isCod,
      orderId: createdOrder.id,
      orderNumber: createdOrder.orderNumber,
      paymentId: paymentRow.id,
      amountPaise: Math.round(quote.grandTotal * 100),
      order: snapshot,
    };
  }, { maxWait: 10_000, timeout: 30_000 });
  } catch (err) {
    if (err?.code === 'P2002' && idemKey) {
      throw new ApiError('DUPLICATE_REQUEST');
    }
    throw err;
  }

  if (txResult.replayed) {
    return txResult.payload;
  }

  await notifyEvent(prisma, customerId, 'ORDER', txResult.isCod ? 'Order placed' : 'Order created',
    txResult.isCod ? `Order ${txResult.orderNumber} is confirmed for cash on delivery.`
      : `Complete payment for order ${txResult.orderNumber}.`, txResult.orderId);

  let responsePayload = { order: txResult.order };

  if (!txResult.isCod) {
    try {
      const gwOrder = await createGatewayOrder({
        amountPaise: txResult.amountPaise,
        currency: 'INR',
        receipt: txResult.orderNumber,
        notes: {
          orderId: String(txResult.orderId),
          orderNumber: txResult.orderNumber,
        },
      });

      await prisma.payment.update({
        where: { id: txResult.paymentId },
        data: { gatewayOrderId: gwOrder.gatewayOrderId, failureReason: null },
      });

      const refreshed = await prisma.order.findFirst({
        where: { id: txResult.orderId },
        include: fullOrderInclude,
      });

      responsePayload = {
        order: serializeOrder(refreshed, { includeHistory: true }),
        razorpay: {
          gateway: 'RAZORPAY',
          keyId: gwOrder.keyId || getRazorpayConfig().keyId,
          gatewayOrderId: gwOrder.gatewayOrderId,
          amountPaise: gwOrder.amountPaise,
          currency: gwOrder.currency,
          sandboxMode: Boolean(gwOrder.sandboxMode),
        },
      };
    } catch (gwErr) {
      console.error('[orders] placeOrder gateway init failed:', gwErr?.message || gwErr);
      await prisma.payment.update({
        where: { id: txResult.paymentId },
        data: { failureReason: gwErr.message?.slice(0, 255) || 'Gateway initialization failed' },
      });
      responsePayload = {
        order: txResult.order,
        razorpay: null,
        paymentInitFailed: true,
        retryEndpoint: `/api/v1/customer/orders/${Number(txResult.orderId)}/payment`,
      };
    }
  }

  if (idemKey && typeof prisma.idempotencyKey?.upsert === 'function') {
    const key = { scope: 'PLACE_ORDER', ownerId: BigInt(customerId), idemKey };
    const stored = {
      requestHash,
      responseStatus: 201,
      responseBody: responsePayload,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
    };
    await prisma.idempotencyKey.upsert({
      where: { scope_ownerId_idemKey: key },
      create: { ...key, ...stored },
      update: stored,
    });
  }

  return responsePayload;
}

async function captureTransaction(prisma, work) {
  let paidOrder;
  const result = await prisma.$transaction(tx => work(tx, order => { paidOrder = order; }));
  if (paidOrder) {
    await notifyEvent(prisma, paidOrder.customerId, 'PAYMENT', 'Payment received',
      `Payment for order ${paidOrder.orderNumber} was successful.`, paidOrder.id);
  }
  return result;
}

async function markPaymentCaptured(tx, order, payment, onPaid, { gatewayPaymentId, gatewayMethod, actorType, actorId, note }) {
  // Customer cancelled while the payment was still going through: keep the order cancelled,
  // issue NO invoice, and flag the money for refund (same convention as cancelling a paid order).
  if (order.status === 'CANCELLED') {
    if (payment.status !== 'REFUNDED') {
      await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: 'REFUNDED',
          gatewayPaymentId,
          gatewayMethod: gatewayMethod || 'upi',
          paidAt: payment.paidAt || new Date(),
          failureReason: 'Paid after the order was cancelled: refund required',
        },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: 'CANCELLED',
          toStatus: 'CANCELLED',
          note: `Payment ${gatewayPaymentId} received after cancellation; refund required`,
          changedByType: actorType,
          changedById: actorId != null ? BigInt(actorId) : null,
        },
      });
    }
    const existingOrder = await tx.order.findFirst({ where: { id: order.id }, include: fullOrderInclude });
    return serializeOrder(existingOrder, { includeHistory: true });
  }
  if (payment.status === 'PAID' && order.status !== 'PAYMENT_PENDING') {
    const existingOrder = await tx.order.findFirst({ where: { id: order.id }, include: fullOrderInclude });
    return serializeOrder(existingOrder, { includeHistory: true });
  }

  const now = new Date();
  const captured = await tx.payment.updateMany({
    where: { id: payment.id, status: { notIn: ['PAID', 'REFUNDED'] } },
    data: {
      status: 'PAID',
      gatewayPaymentId,
      gatewayMethod: gatewayMethod || 'upi',
      failureReason: null,
      paidAt: payment.paidAt || now,
    },
  });

  if (captured.count) onPaid(order);
  if (order.status === 'PAYMENT_PENDING') {
    await tx.order.update({
      where: { id: order.id },
      data: { status: 'PLACED' },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: 'PAYMENT_PENDING',
        toStatus: 'PLACED',
        note: note || `Online payment verified (${gatewayPaymentId})`,
        changedByType: actorType,
        changedById: actorId != null ? BigInt(actorId) : null,
      },
    });
  }

  await issueOrderInvoice(tx, order.id);

  const hydrated = await tx.order.findFirst({
    where: { id: order.id },
    include: fullOrderInclude,
  });
  return serializeOrder(hydrated, { includeHistory: true });
}

export async function retryOrderPayment(customerId, orderId, prisma = getPrisma()) {
  const order = await prisma.order.findFirst({
    where: { id: BigInt(orderId), customerId: BigInt(customerId) },
    include: { payments: true },
  });
  if (!order) {
    throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
  }
  if (order.paymentMethod !== 'ONLINE' || order.status !== 'PAYMENT_PENDING') {
    throw new ApiError('PAYMENT_INVALID_STATE');
  }
  if (order.paymentDueAt && new Date() > new Date(order.paymentDueAt)) {
    throw new ApiError('PAYMENT_LATE');
  }

  const amountPaise = Math.round(round2(order.grandTotal) * 100);
  const payment = order.payments.find(p => p.gatewayOrderId && p.status === 'CREATED')
    ?? order.payments.find(p => p.status === 'CREATED');
  if (order.payments.some(p => p.status === 'PAID')) throw new ApiError('PAYMENT_INVALID_STATE');

  // A gateway order can outlive a process that died before saving its ID.
  // Recover only the exact receipt, never a customer's most recent cart.
  const existing = await findGatewayOrder(order.orderNumber, payment?.gatewayOrderId);
  if (existing && (!existing.id || existing.receipt !== order.orderNumber || existing.amount !== amountPaise ||
      existing.currency !== 'INR' || !['created', 'attempted'].includes(existing.status) ||
      (existing.amount_paid ?? 0) !== 0 || existing.amount_due !== amountPaise ||
      String(existing.notes?.orderId) !== String(order.id))) {
    throw new ApiError('PAYMENT_INVALID_STATE');
  }
  const gwOrder = existing ? {
    gatewayOrderId: existing.id,
    amountPaise,
    currency: existing.currency,
    sandboxMode: getRazorpayConfig().keyId.startsWith('rzp_test_'),
  } : await createGatewayOrder({
    amountPaise,
    currency: 'INR',
    receipt: order.orderNumber,
    notes: { orderId: String(order.id), orderNumber: order.orderNumber, retry: 'true' },
  });

  const matching = order.payments.find(p => p.gatewayOrderId === gwOrder.gatewayOrderId);
  if (!matching && payment) {
    await prisma.payment.updateMany({
      where: { id: payment.id, status: 'CREATED', gatewayOrderId: null },
      data: { gatewayOrderId: gwOrder.gatewayOrderId, failureReason: null },
    });
  } else if (!matching) {
    await prisma.payment.create({
      data: { orderId: order.id, method: 'ONLINE', status: 'CREATED', amount: order.grandTotal,
        gateway: 'RAZORPAY', gatewayOrderId: gwOrder.gatewayOrderId },
    });
  }
  const current = await prisma.order.findFirst({
    where: { id: order.id, customerId: BigInt(customerId) }, include: { payments: true },
  });
  if (current?.status !== 'PAYMENT_PENDING' ||
      !current.payments.some(p => p.gatewayOrderId === gwOrder.gatewayOrderId && p.status !== 'PAID')) {
    throw new ApiError('PAYMENT_INVALID_STATE');
  }
  if (current.paymentDueAt && new Date() > new Date(current.paymentDueAt)) throw new ApiError('PAYMENT_LATE');

  return {
    orderId: Number(order.id),
    orderNumber: order.orderNumber,
    paymentDueAt: order.paymentDueAt ? new Date(order.paymentDueAt).toISOString() : null,
    razorpay: {
      gateway: 'RAZORPAY',
      keyId: gwOrder.keyId || getRazorpayConfig().keyId,
      gatewayOrderId: gwOrder.gatewayOrderId,
      amountPaise: gwOrder.amountPaise,
      currency: gwOrder.currency,
      sandboxMode: Boolean(gwOrder.sandboxMode),
    },
  };
}

export async function verifyOrderPayment(customerId, orderId, input, prisma = getPrisma()) {
  return captureTransaction(prisma, async (tx, onPaid) => {
    if (typeof tx.$queryRaw === 'function') {
      await tx.$queryRaw`SELECT id FROM orders WHERE id = ${BigInt(orderId)} FOR UPDATE`;
    }
    const order = await tx.order.findFirst({
      where: { id: BigInt(orderId), customerId: BigInt(customerId) },
      include: { payments: true },
    });
    if (!order) {
      throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
    }
    if (order.status !== 'PAYMENT_PENDING') {
      throw new ApiError('PAYMENT_INVALID_STATE');
    }
    if (order.paymentDueAt && new Date() > new Date(order.paymentDueAt)) {
      throw new ApiError('PAYMENT_LATE');
    }

    const payment = order.payments.find((p) => p.gatewayOrderId === input.gatewayOrderId) || order.payments[0];
    if (!payment || !payment.gatewayOrderId || payment.gatewayOrderId !== input.gatewayOrderId) {
      throw new ApiError('PAYMENT_FAILED', [{ field: 'gatewayOrderId', message: 'Gateway order ID mismatch' }]);
    }

    if (
      !verifyCheckoutSignature({
        gatewayOrderId: input.gatewayOrderId,
        gatewayPaymentId: input.gatewayPaymentId,
        signature: input.signature,
      })
    ) {
      await tx.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED', failureReason: 'Signature verification failed' },
      });
      throw new ApiError('PAYMENT_FAILED');
    }

    return markPaymentCaptured(tx, order, payment, onPaid, {
      gatewayPaymentId: input.gatewayPaymentId,
      gatewayMethod: input.gatewayMethod,
      actorType: 'CUSTOMER',
      actorId: customerId,
      note: `Online payment verified (${input.gatewayPaymentId})`,
    });
  });
}

export async function handleRazorpayWebhook(rawBody, signatureHeader, bodyObj, prisma = getPrisma()) {
  if (!verifyWebhookSignature(rawBody, signatureHeader)) {
    throw new ApiError('PAYMENT_FAILED', null, null, 'Invalid Razorpay webhook signature.');
  }

  const eventName = String(bodyObj?.event || '');
  const paymentEntity = bodyObj?.payload?.payment?.entity;
  const orderEntity = bodyObj?.payload?.order?.entity;
  const gatewayOrderId = paymentEntity?.order_id || orderEntity?.id;
  const gatewayPaymentId = paymentEntity?.id || null;

  if (!gatewayOrderId) {
    return { handled: false, reason: 'No gateway order ID in webhook payload.' };
  }

  const payment = await prisma.payment.findFirst({
    where: { gatewayOrderId },
    include: { order: true },
  });
  if (!payment || !payment.order) {
    return { handled: false, reason: 'No matching payment record found.' };
  }

  if (eventName === 'payment.captured' || eventName === 'order.paid') {
    await captureTransaction(prisma, async (tx, onPaid) => {
      if (typeof tx.$queryRaw === 'function') {
        await tx.$queryRaw`SELECT id FROM orders WHERE id = ${payment.order.id} FOR UPDATE`;
      }
      const [freshOrder, freshPayment] = await Promise.all([
        tx.order.findFirst({ where: { id: payment.order.id } }),
        tx.payment.findFirst({ where: { id: payment.id } }),
      ]);
      await markPaymentCaptured(tx, freshOrder || payment.order, freshPayment || payment, onPaid, {
        gatewayPaymentId: gatewayPaymentId || payment.gatewayPaymentId || `wh_${gatewayOrderId}`,
        gatewayMethod: paymentEntity?.method || 'online',
        actorType: 'SYSTEM',
        actorId: null,
        note: `Captured via Razorpay webhook (${eventName})`,
      });
    });
    return { handled: true, event: eventName, status: 'PAID' };
  }

  if (eventName === 'payment.failed') {
    if (['PAID', 'REFUNDED', 'FAILED'].includes(payment.status)) {
      return { handled: true, event: eventName, status: payment.status, ignored: true };
    }
    if (typeof prisma.payment.updateMany === 'function') {
      const updated = await prisma.payment.updateMany({
        where: { id: payment.id, status: { notIn: ['PAID', 'REFUNDED', 'FAILED'] } },
        data: {
          status: 'FAILED',
          failureReason: paymentEntity?.error_description || paymentEntity?.error_reason || 'Payment failed at gateway',
        },
      });
      if (updated.count === 0) {
        return { handled: true, event: eventName, status: payment.status, ignored: true };
      }
    } else if (payment.status !== 'PAID') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: 'FAILED',
          failureReason: paymentEntity?.error_description || paymentEntity?.error_reason || 'Payment failed at gateway',
        },
      });
    }
    await notifyEvent(prisma, payment.order.customerId, 'PAYMENT', 'Payment failed',
      `Payment for order ${payment.order.orderNumber} failed.`, payment.order.id);
    return { handled: true, event: eventName, status: 'FAILED' };
  }

  return { handled: true, event: eventName, ignored: true };
}

const OPEN_RETURN_STATUSES = ['REQUESTED', 'APPROVED', 'PICKED_UP', 'RECEIVED', 'REFUNDED', 'REPLACED'];

export async function listCustomerOrders(customerId, { page = 1, limit = 20, status, filter = 'all', q } = {}, prisma = getPrisma()) {
  const and = [];
  // App tabs: Active = still moving, Delivered, Closed = cancelled / returned / RTO
  if (filter === 'active') {
    and.push({ status: { in: ['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED'] } });
    and.push({ NOT: { shipments: { some: { status: { in: ['RTO', 'RTO_DELIVERED', 'LOST', 'DAMAGED'] } } } } });
  } else if (filter === 'delivered') {
    and.push({ status: 'DELIVERED' }, { NOT: { returnRequests: { some: { status: { in: OPEN_RETURN_STATUSES } } } } });
  } else if (filter === 'closed') {
    and.push({
      OR: [
        { status: 'CANCELLED' },
        { returnRequests: { some: { status: { in: OPEN_RETURN_STATUSES } } } },
        { shipments: { some: { status: { in: ['RTO', 'RTO_DELIVERED', 'LOST', 'DAMAGED'] } } } },
      ],
    });
  }
  const text = String(q ?? '').trim();
  if (text) {
    and.push({
      OR: [
        { orderNumber: { contains: text.toUpperCase() } },
        { items: { some: { productName: { contains: text } } } },
        { items: { some: { partNumber: { contains: text } } } },
      ],
    });
  }
  const where = {
    customerId: BigInt(customerId),
    ...(status ? { status } : {}),
    ...(and.length && { AND: and }),
  };
  const skip = (page - 1) * limit;
  const [total, rows] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({
      where,
      include: fullOrderInclude,
      orderBy: [{ placedAt: 'desc' }, { id: 'desc' }],
      skip,
      take: limit,
    }),
  ]);
  return {
    items: rows.map((r) => serializeOrder(r)),
    meta: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

export async function getCustomerOrderDetail(customerId, orderId, prisma = getPrisma()) {
  const order = await prisma.order.findFirst({
    where: { id: BigInt(orderId), customerId: BigInt(customerId) },
    include: fullOrderInclude,
  });
  if (!order) {
    throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
  }
  return serializeOrder(order, { includeHistory: true });
}

export async function cancelOrderInternal(tx, order, reason, { actorType, actorId }) {
  // Locking read: returns the latest committed status even if this transaction read the order
  // earlier (a plain read could see an old snapshot and cancel the same order twice).
  let currentStatus = order.status;
  if (typeof tx.$queryRaw === 'function') {
    const locked = await tx.$queryRaw`SELECT status FROM orders WHERE id = ${order.id} FOR UPDATE`;
    currentStatus = locked?.[0]?.status ?? currentStatus;
  } else {
    const latestOrder = await tx.order.findFirst({ where: { id: order.id }, select: { status: true } });
    currentStatus = latestOrder?.status ?? currentStatus;
  }
  if (!['PAYMENT_PENDING', 'PLACED', 'CONFIRMED', 'PACKED'].includes(currentStatus)) {
    throw new ApiError('NOT_CANCELLABLE', null, null, `Order in status "${currentStatus}" cannot be cancelled.`);
  }
  // A shipment that the courier has already picked up cannot be cancelled from here.
  if (typeof tx.shipment?.findMany === 'function') {
    const openShipments = await tx.shipment.findMany({
      where: { orderId: order.id, status: { notIn: ['CANCELLED'] } },
      select: { id: true, status: true },
    });
    if (openShipments.some((sh) => !['CREATED', 'AWB_ASSIGNED', 'PICKUP_SCHEDULED'].includes(sh.status))) {
      throw new ApiError('NOT_CANCELLABLE', null, null, 'This order has already been picked up by the courier.');
    }
    if (openShipments.length > 0) {
      await tx.shipment.updateMany({
        where: { id: { in: openShipments.map((sh) => sh.id) } },
        data: { status: 'CANCELLED' },
      });
    }
  }

  for (const item of order.items || []) {
    const restoreQty = Math.max(0, Number(item.quantity) - Number(item.cancelledQuantity || 0));
    if (restoreQty <= 0) continue;

    // Atomic increment: never overwrite stock with an old value (other buyers may have just bought).
    const restored = typeof tx.product.updateMany === 'function'
      ? await tx.product.updateMany({ where: { id: item.productId }, data: { stockQty: { increment: restoreQty } } })
      : await (async () => { // simple clients without updateMany (unit-test doubles)
        const row = await tx.product.findFirst({ where: { id: item.productId }, select: { id: true, stockQty: true } });
        if (!row) return { count: 0 };
        await tx.product.update({ where: { id: row.id }, data: { stockQty: Number(row.stockQty) + restoreQty } });
        return { count: 1 };
      })();
    const prod = restored.count > 0
      ? await tx.product.findFirst({ where: { id: item.productId }, select: { id: true, stockQty: true } })
      : null;
    if (prod) {
      const afterQty = Number(prod.stockQty);
      const beforeQty = afterQty - restoreQty;
      await tx.stockMovement.create({
        data: {
          productId: prod.id,
          movementType: 'ORDER_CANCEL_RESTORE',
          quantityChange: restoreQty,
          balanceBefore: beforeQty,
          balanceAfter: afterQty,
          reason: `Stock restored on order ${order.orderNumber} cancellation`,
          reference: order.orderNumber,
          createdByType: actorType,
          createdById: actorId != null ? BigInt(actorId) : null,
        },
      });
    }
    await tx.orderItem.update({
      where: { id: item.id },
      data: { cancelledQuantity: item.quantity },
    });
  }

  await tx.couponRedemption.updateMany({
    where: { orderId: order.id, releasedAt: null },
    data: { releasedAt: new Date() },
  });

  await tx.invoice.updateMany({
    where: { orderId: order.id, status: 'ISSUED' },
    data: { status: 'CANCELLED' },
  });

  await tx.payment.updateMany({
    where: { orderId: order.id, status: 'PAID' },
    data: { status: 'REFUNDED', failureReason: `Refund triggered on cancellation: ${reason}` },
  });

  await tx.order.update({
    where: { id: order.id },
    data: {
      status: 'CANCELLED',
      cancelledAt: new Date(),
      cancelReason: reason,
    },
  });

  await tx.orderStatusHistory.create({
    data: {
      orderId: order.id,
      fromStatus: currentStatus,
      toStatus: 'CANCELLED',
      note: reason,
      changedByType: actorType,
      changedById: actorId != null ? BigInt(actorId) : null,
    },
  });

  return tx.order.findFirst({
    where: { id: order.id },
    include: fullOrderInclude,
  });
}

export async function cancelCustomerOrder(customerId, orderId, reason, prisma = getPrisma()) {
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findFirst({
      where: { id: BigInt(orderId), customerId: BigInt(customerId) },
      include: { items: true },
    });
    if (!order) {
      throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
    }
    const updated = await cancelOrderInternal(tx, order, reason, {
      actorType: 'CUSTOMER',
      actorId: customerId,
    });
    return serializeOrder(updated, { includeHistory: true });
  });
  await notifyEvent(prisma, customerId, 'ORDER', 'Order cancelled',
    `Order ${result.orderNumber} was cancelled.`, orderId);
  cancelCourierBooking(orderId, prisma);
  return result;
}

/** Best effort: tell Shiprocket the order is cancelled (after our DB commit). Never throws. */
function cancelCourierBooking(orderId, prisma) {
  if (typeof prisma.shipment?.findMany !== 'function') return;
  prisma.shipment
    .findMany({ where: { orderId: BigInt(orderId), status: 'CANCELLED', providerOrderId: { not: null } }, select: { providerOrderId: true } })
    .then((rows) => Promise.all(rows.map((r) => cancelProviderOrder(r.providerOrderId))))
    .catch((err) => console.warn('[courier] cancel booking failed:', err?.message));
}

export async function trackPublicOrder(orderNumber, contact, prisma = getPrisma()) {
  const cleanedOrderNum = String(orderNumber || '').trim().toUpperCase();
  const cleanedContact = String(contact || '').trim().toLowerCase();
  const normalizedPhone = cleanedContact.startsWith('+91') ? cleanedContact : `+91${cleanedContact}`;

  const order = await prisma.order.findFirst({
    where: { orderNumber: cleanedOrderNum },
    include: fullOrderInclude,
  });
  if (!order) {
    throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
  }

  const phoneMatch = order.shipPhone?.toLowerCase() === cleanedContact || order.shipPhone?.toLowerCase() === normalizedPhone;
  const custPhoneMatch =
    order.customer?.mobile?.toLowerCase() === cleanedContact || order.customer?.mobile?.toLowerCase() === normalizedPhone;
  const emailMatch = order.customer?.email?.toLowerCase() === cleanedContact;

  if (!phoneMatch && !custPhoneMatch && !emailMatch) {
    throw new ApiError('NOT_FOUND', null, null, 'No order matched the given order number and contact.');
  }

  return {
    orderNumber: order.orderNumber,
    status: order.status,
    paymentMethod: order.paymentMethod,
    placedAt: order.placedAt ? new Date(order.placedAt).toISOString() : null,
    confirmedAt: order.confirmedAt ? new Date(order.confirmedAt).toISOString() : null,
    shippedAt: order.shippedAt ? new Date(order.shippedAt).toISOString() : null,
    deliveredAt: order.deliveredAt ? new Date(order.deliveredAt).toISOString() : null,
    cancelledAt: order.cancelledAt ? new Date(order.cancelledAt).toISOString() : null,
    tracking: {
      courierName: order.courierName ?? null,
      trackingNumber: order.trackingNumber ?? null,
      trackingUrl: order.trackingUrl ?? null,
    },
    destination: {
      cityDistrict: order.shipCityDistrict,
      state: order.shipState,
      pincode: order.shipPincode,
    },
    itemCount: Array.isArray(order.items) ? order.items.reduce((s, it) => s + Number(it.quantity || 0), 0) : 0,
    statusHistory: (order.statusHistory || []).map(h => trackingEvent(order, h)),
  };
}

export async function getCustomerOrderInvoice(customerId, orderId, prisma = getPrisma()) {
  const order = await prisma.order.findFirst({
    where: { id: BigInt(orderId), customerId: BigInt(customerId) },
    include: { invoices: { include: { items: { orderBy: { id: 'asc' } } }, orderBy: { id: 'desc' } } },
  });
  if (!order) {
    throw new ApiError('NOT_FOUND', null, null, 'Order not found.');
  }
  let invoice = order.invoices.find((i) => i.status === 'ISSUED') || order.invoices[0];
  if (!invoice && ['PLACED', 'CONFIRMED', 'PACKED', 'SHIPPED', 'DELIVERED'].includes(order.status)) {
    invoice = await issueOrderInvoice(prisma, order.id);
  }
  if (!invoice) {
    throw new ApiError('NOT_FOUND', null, null, 'Invoice has not been issued for this order yet.');
  }
  return serializeInvoice(invoice);
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

export function renderGstInvoiceHtml(inv, orderNumber = '') {
  const b = inv.billingSnapshot || {};
  const rowsHtml = (inv.items || [])
    .map(
      (it, idx) => `
      <tr>
        <td>${idx + 1}</td>
        <td>${escapeHtml(it.description)}</td>
        <td>${escapeHtml(it.hsnCode || '-')}</td>
        <td style="text-align:right">${it.quantity}</td>
        <td style="text-align:right">₹${Number(it.taxableAmount).toFixed(2)}</td>
        <td style="text-align:right">${Number(it.gstRate).toFixed(0)}%</td>
        <td style="text-align:right">₹${Number(it.taxAmount).toFixed(2)}</td>
        <td style="text-align:right"><strong>₹${Number(it.totalAmount).toFixed(2)}</strong></td>
      </tr>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Tax Invoice ${escapeHtml(inv.invoiceNumber)}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #1e293b; margin: 24px; max-width: 820px; }
    .head { display: flex; justify-content: space-between; border-bottom: 2px solid #009140; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { font-size: 20px; font-weight: 700; color: #009140; }
    .meta { text-align: right; font-size: 13px; }
    table { width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 13px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px; }
    th { background: #f1f5f9; text-align: left; }
    .summary { width: 320px; margin-left: auto; font-size: 13px; }
    .summary td { border: none; padding: 4px 8px; }
    .total { border-top: 2px solid #0f172a; font-size: 15px; font-weight: 700; }
  </style>
</head>
<body>
  <div class="head">
    <div>
      <div class="brand">${escapeHtml(inv.sellerName)}</div>
      <div>GSTIN: ${escapeHtml(inv.sellerGstin || 'N/A')}</div>
      <div>Supply State: ${escapeHtml(inv.supplyState)}</div>
    </div>
    <div class="meta">
      <div><strong>TAX INVOICE</strong> (${escapeHtml(inv.status)})</div>
      <div>Invoice No: <strong>${escapeHtml(inv.invoiceNumber)}</strong></div>
      ${orderNumber ? `<div>Order No: ${escapeHtml(orderNumber)}</div>` : ''}
      <div>Date: ${escapeHtml(String(inv.issuedAt || '').slice(0, 10))}</div>
    </div>
  </div>
  <div style="font-size:13px; margin-bottom:14px;">
    <strong>Bill &amp; Ship To:</strong> ${escapeHtml(b.name || '')} (${escapeHtml(b.phone || '')})<br/>
    ${escapeHtml(b.addressLine || '')}, ${escapeHtml(b.area || '')}, ${escapeHtml(b.cityDistrict || '')}, ${escapeHtml(b.state || '')} - ${escapeHtml(b.pincode || '')}
    <div>Place of Supply: <strong>${escapeHtml(inv.placeOfSupply)}</strong></div>
  </div>
  <table>
    <thead>
      <tr>
        <th>#</th><th>Item Description</th><th>HSN</th><th style="text-align:right">Qty</th>
        <th style="text-align:right">Taxable</th><th style="text-align:right">GST</th>
        <th style="text-align:right">Tax</th><th style="text-align:right">Amount</th>
      </tr>
    </thead>
    <tbody>${rowsHtml}</tbody>
  </table>
  <table class="summary">
    <tr><td>Taxable Value</td><td style="text-align:right">₹${Number(inv.taxableAmount).toFixed(2)}</td></tr>
    <tr><td>CGST</td><td style="text-align:right">₹${Number(inv.cgstAmount).toFixed(2)}</td></tr>
    <tr><td>SGST</td><td style="text-align:right">₹${Number(inv.sgstAmount).toFixed(2)}</td></tr>
    <tr><td>IGST</td><td style="text-align:right">₹${Number(inv.igstAmount).toFixed(2)}</td></tr>
    <tr><td>Shipping</td><td style="text-align:right">₹${Number(inv.shippingAmount).toFixed(2)}</td></tr>
    <tr class="total"><td>Grand Total</td><td style="text-align:right">₹${Number(inv.totalAmount).toFixed(2)}</td></tr>
  </table>
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Unpaid online orders: give the stock back when the payment window closes.
// ---------------------------------------------------------------------------

/** Minutes after paymentDueAt before cancelling, so a payment that is still being captured can land first. */
const EXPIRY_GRACE_MS = Number(process.env.UNPAID_ORDER_GRACE_MINUTES ?? 5) * 60 * 1000;
export const UNPAID_EXPIRY_REASON = 'Payment not completed in time';

/**
 * Cancels ONLINE orders still PAYMENT_PENDING after paymentDueAt + grace: stock and coupon come back,
 * open payment rows are marked EXPIRED, the customer gets a notification.
 * Safe to run on several servers at once: cancelOrderInternal locks the order and re-checks its status,
 * so an order paid a moment earlier is skipped. Money that still arrives later is flagged for refund
 * (see markPaymentCaptured).
 */
export async function expireUnpaidOrders({ now = new Date(), batchSize = 50 } = {}, prisma = getPrisma()) {
  const cutoff = new Date(now.getTime() - EXPIRY_GRACE_MS);
  const due = await prisma.order.findMany({
    where: { paymentMethod: 'ONLINE', status: 'PAYMENT_PENDING', paymentDueAt: { lt: cutoff } },
    select: { id: true },
    orderBy: { paymentDueAt: 'asc' },
    take: batchSize,
  });
  const expired = [];
  for (const { id } of due) {
    try {
      const order = await prisma.$transaction(async (tx) => {
        await tx.$queryRaw`SELECT id FROM orders WHERE id = ${id} FOR UPDATE`;
        const row = await tx.order.findFirst({ where: { id }, include: { items: true } });
        if (!row || row.status !== 'PAYMENT_PENDING') return null; // paid or cancelled meanwhile
        const cancelled = await cancelOrderInternal(tx, row, UNPAID_EXPIRY_REASON, { actorType: 'SYSTEM', actorId: null });
        await tx.payment.updateMany({
          where: { orderId: id, status: { in: ['CREATED', 'FAILED'] } },
          data: { status: 'EXPIRED', failureReason: UNPAID_EXPIRY_REASON },
        });
        return cancelled;
      });
      if (!order) continue;
      expired.push(order.orderNumber);
      notifyCustomer(order.customerId, {
        type: 'ORDER',
        title: 'Order cancelled',
        body: `Payment for order ${order.orderNumber} was not completed, so the order was cancelled. If money was deducted, it will be refunded.`,
        referenceType: 'ORDER',
        referenceId: order.id,
      }, prisma).catch((err) => console.warn('[orders] expiry notify failed:', err?.message));
    } catch (err) {
      if (err?.code !== 'NOT_CANCELLABLE') console.warn(`[orders] could not expire order ${id}:`, err?.message);
    }
  }
  return { checked: due.length, expired };
}

/** Runs expireUnpaidOrders every minute (default). Returns a stop function. Off when UNPAID_ORDER_SWEEP=off. */
export function startUnpaidOrderSweeper({ intervalMs = Number(process.env.UNPAID_ORDER_SWEEP_MS || 60_000) } = {}) {
  if (process.env.UNPAID_ORDER_SWEEP === 'off' || process.env.NODE_ENV === 'test') return () => {};
  let running = false;
  const tick = async () => {
    if (running) return; // a slow run is never overlapped
    running = true;
    try {
      const { expired } = await expireUnpaidOrders();
      if (expired.length) console.log(`[orders] expired ${expired.length} unpaid order(s): ${expired.join(', ')}`);
    } catch (err) {
      console.warn('[orders] unpaid order sweep failed:', err?.message);
    } finally {
      running = false;
    }
  };
  const timer = setInterval(tick, intervalMs);
  timer.unref();
  setTimeout(tick, 5_000).unref(); // also soon after start-up (orders left over from a restart)
  return () => clearInterval(timer);
}
