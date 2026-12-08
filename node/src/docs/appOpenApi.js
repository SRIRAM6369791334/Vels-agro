import { customerOpenApi } from './customerOpenApi.js';
import { BANNER_PLACEMENTS } from '../utils/bannerDeepLink.js';

const AUTH = [{ bearerAuth: [] }];
const PUBLIC = [];

const customerPaths = {};
for (const [pathKey, pathItem] of Object.entries(customerOpenApi.paths || {})) {
  const fullPath = `/api/v1/customer${pathKey}`;
  customerPaths[fullPath] = {};
  for (const [method, operationObj] of Object.entries(pathItem)) {
    customerPaths[fullPath][method] = {
      ...operationObj,
      security: operationObj.security?.length ? AUTH : PUBLIC,
    };
  }
}

export const appOpenApi = {
  openapi: '3.1.0',
  info: {
    title: 'Vels Agro E-Commerce App API',
    version: '1.0.0',
    description: [
      'Public & customer-facing REST APIs for the **Vels Agro E-Commerce App / Storefront**.',
      '',
      '### Customer Authentication Flow',
      '1. New customer: `POST /api/v1/customer/auth/register` → `POST /api/v1/customer/auth/otp/verify`',
      '2. Existing customer: `POST /api/v1/customer/auth/otp/request` → `POST /api/v1/customer/auth/otp/verify`',
      '3. Click **Authorize** and paste the returned `accessToken`.',
      '',
      '> **Dev/Staging OTP:** While `SMS_PROVIDER=console` (`DEV_DEFAULT_OTP=1234`), you can verify OTP with `1234`. Set `DEV_DEFAULT_OTP=off` and configure a real `SMS_PROVIDER` before production SMS launch.',
    ].join('\n'),
  },
  servers: [
    {
      url: '/',
      description: 'Vels Agro E-Commerce API Server',
    },
  ],
  tags: [
    ...(customerOpenApi.tags || []),
    {
      name: 'Banners',
      description: 'Active homepage/storefront banners, deep links, and banner image delivery',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Customer access token from OTP verify (15 minutes TTL)',
      },
    },
  },
  paths: {
    // --- Customer Auth, Account & Addresses (/api/v1/customer/*) ---
    ...customerPaths,

    // --- Banners (/api/v1/banners/*) ---
    '/api/v1/banners': {
      get: {
        tags: ['Banners'],
        summary: 'List active storefront & mobile app banners',
        description:
          'Returns all active banners ordered by `sortOrder` ascending. Use `linkType`, `linkTargetId`, and `deepLink` (`velsagro://...`) to navigate to Discounts, Coupons, Offers, Categories, Products, or Dealers.',
        security: PUBLIC,
        parameters: [
          {
            name: 'placement',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: BANNER_PLACEMENTS },
            description: 'Optional placement filter (HOME, PROMO, MOBILE_CAROUSEL, CATEGORY_HEADER)',
          },
        ],
        responses: {
          200: {
            description: 'Active banners fetched successfully',
            content: {
              'application/json': {
                example: {
                  success: true,
                  statusCode: 200,
                  message: 'Active banners fetched successfully.',
                  data: [
                    {
                      id: 1,
                      title: 'Pongal Tractor Discount',
                      subtitle: 'Flat ₹25,000 off on booking',
                      badgeText: 'Pongal Special',
                      placement: 'HOME',
                      imageUrl: '/api/v1/banners/1/image?v=1765180000000',
                      imageWidth: 1200,
                      imageHeight: 400,
                      buttonText: 'Claim Discount',
                      linkType: 'DISCOUNT',
                      linkTargetId: 'disc-01',
                      deepLink: 'velsagro://discounts/disc-01',
                      sortOrder: 1,
                      isActive: true,
                    },
                  ],
                },
              },
            },
          },
          500: { description: 'INTERNAL_ERROR' },
        },
      },
    },
    '/api/v1/banners/{id}/image': {
      get: {
        tags: ['Banners'],
        summary: 'Get banner image (1200×400 px)',
        security: PUBLIC,
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
            description: 'Banner ID',
          },
        ],
        responses: {
          200: { description: 'Binary image stream (image/jpeg, image/png, image/webp)' },
          302: { description: 'Redirect to external imageUrl' },
          404: { description: 'Banner image not found' },
        },
      },
    },

    // --- Upcoming E-Commerce Modules (plug in paths as implemented) ---
    // Categories (/api/v1/categories)
    // Subcategories (/api/v1/subcategories)
    // Products (/api/v1/products)
    // Offers & Coupons (/api/v1/offers, /api/v1/coupons)
    // Cart & Orders (/api/v1/cart, /api/v1/orders)
  },
};

export default appOpenApi;
