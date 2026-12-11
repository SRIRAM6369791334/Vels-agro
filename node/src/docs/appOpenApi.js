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
      '### Customer Authentication Flow (Phone SMS or Email SMTP)',
      '1. New customer: `POST /api/v1/customer/auth/register` (`channel: "sms"` or `"email"`) → `POST /api/v1/customer/auth/otp/verify`',
      '2. Existing customer: `POST /api/v1/customer/auth/otp/request` (`channel: "sms"` or `"email"`) → `POST /api/v1/customer/auth/otp/verify`',
      '3. Click **Authorize** and paste the returned `accessToken`.',
      '',
      '> **OTP Delivery:** Phone (`sms`) uses `DEV_DEFAULT_OTP=1234` while `SMS_PROVIDER=console`. Email (`email`) sends a live 4-digit OTP to the recipient inbox when `MAIL_MAILER=smtp` is configured.',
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
    {
      name: 'Brands',
      description: 'Active OEM & partner machinery brands and cascading Brand -> Category -> Subcategory catalog tree',
    },
    {
      name: 'Categories',
      description: 'Active storefront & mobile app categories, nested subcategories, and 1:1 category images',
    },
    {
      name: 'Products',
      description: 'Direct agricultural machinery & spare-part products under Brand -> Category -> Subcategory (No Variants)',
    },
    {
      name: 'Storefront',
      description: 'Combined storefront home feed',
    },
    {
      name: 'Order Tracking',
      description: 'Public order tracking by Order Number + customer mobile/email',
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
      guestSessionHeader: {
        type: 'apiKey',
        in: 'header',
        name: 'X-Guest-Session',
        description: 'Guest storefront session ID from POST /api/v1/storefront/guest-session (used when not signed in)',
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

    // --- Brands (/api/v1/brands/*) ---
    '/api/v1/brands': {
      get: {
        tags: ['Brands'],
        summary: 'API-C019 List active brands (optional Brand -> Category -> Subcategory tree)',
        description:
          'Returns all active machinery & spare-parts brands ordered by `sortOrder` ascending. Pass `?includeTree=true` for full cascading `Brand -> Categories -> Subcategories` hierarchy.',
        security: PUBLIC,
        parameters: [
          {
            name: 'includeTree',
            in: 'query',
            required: false,
            schema: { type: 'boolean' },
            description: 'Pass `true` to embed active categories and subcategories under each brand',
          },
          {
            name: 'tier',
            in: 'query',
            required: false,
            schema: { type: 'string', enum: ['OEM', 'PARTNER', 'COMPATIBLE'] },
            description: 'Optional brand tier filter',
          },
        ],
        responses: {
          200: { description: 'Active brands fetched successfully' },
          500: { description: 'INTERNAL_ERROR' },
        },
      },
    },
    '/api/v1/brands/{slugOrId}/categories': {
      get: {
        tags: ['Brands'],
        summary: 'Get a brand with its active categories and nested subcategories',
        security: PUBLIC,
        parameters: [
          {
            name: 'slugOrId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            example: 'vels',
            description: 'Brand numeric ID or slug (e.g. `1` or `vels`)',
          },
        ],
        responses: {
          200: { description: 'Brand categories fetched successfully' },
          404: { description: 'Brand not found' },
        },
      },
    },
    '/api/v1/brands/{id}/image': {
      get: {
        tags: ['Brands'],
        summary: 'Get brand logo image (1:1 square)',
        security: PUBLIC,
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
            description: 'Brand ID',
          },
        ],
        responses: {
          200: { description: 'Binary 1:1 image stream (image/jpeg, image/png, image/webp)' },
          404: { description: 'Brand image not found' },
        },
      },
    },

    // --- Categories & Subcategories (/api/v1/categories/*) ---
    '/api/v1/categories': {
      get: {
        tags: ['Categories'],
        summary: 'API-C018 List active categories with subcategories',
        description:
          'Returns all active categories ordered by `sortOrder` ascending, including nested active `subcategories`. Pass `?featured=true` for home screen quick-category icons, or `?brandId=1` to cascade from a selected brand.',
        security: PUBLIC,
        parameters: [
          {
            name: 'brandId',
            in: 'query',
            required: false,
            schema: { type: 'integer', minimum: 1 },
            description: 'Optional parent brand ID to filter categories under that brand',
          },
          {
            name: 'featured',
            in: 'query',
            required: false,
            schema: { type: 'boolean' },
            description: 'Optional filter: pass `true` to return featured home screen categories only',
          },
        ],
        responses: {
          200: {
            description: 'Active categories fetched successfully',
            content: {
              'application/json': {
                example: {
                  success: true,
                  statusCode: 200,
                  message: 'Active categories fetched successfully.',
                  data: [
                    {
                      id: 1,
                      name: 'Planting Claws',
                      slug: 'planting-claws',
                      code: 'CAT-CLAW',
                      description: 'Genuine RH & LH paddy transplanter planting claws',
                      icon: 'gear',
                      accentColor: '#009140',
                      imageUrl: '/api/v1/categories/1/image?v=1765180000000',
                      imageWidth: 512,
                      imageHeight: 512,
                      sortOrder: 1,
                      isFeatured: true,
                      isActive: true,
                      subCategoryCount: 3,
                      subcategories: [
                        {
                          id: 1,
                          categoryId: 1,
                          name: 'RH Assy Claws',
                          slug: 'rh-assy-claws',
                          code: 'SUB-CLAW-RH',
                          imageUrl: null,
                          sortOrder: 1,
                          isActive: true,
                        },
                      ],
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
    '/api/v1/categories/{slugOrId}/subcategories': {
      get: {
        tags: ['Categories'],
        summary: 'Get a category with its active subcategories',
        security: PUBLIC,
        parameters: [
          {
            name: 'slugOrId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            example: 'planting-claws',
            description: 'Category numeric ID or slug (e.g. `1` or `planting-claws`)',
          },
        ],
        responses: {
          200: { description: 'Category and its active subcategories fetched successfully' },
          404: { description: 'Category not found' },
        },
      },
    },
    '/api/v1/categories/{id}/image': {
      get: {
        tags: ['Categories'],
        summary: 'Get category image (1:1 square)',
        security: PUBLIC,
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
            description: 'Category ID',
          },
        ],
        responses: {
          200: { description: 'Binary 1:1 image stream (image/jpeg, image/png, image/webp)' },
          404: { description: 'Category image not found' },
        },
      },
    },
    '/api/v1/categories/subcategories/{id}/image': {
      get: {
        tags: ['Categories'],
        summary: 'Get subcategory image (1:1 square)',
        security: PUBLIC,
        parameters: [
          {
            name: 'id',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
            description: 'Subcategory ID',
          },
        ],
        responses: {
          200: { description: 'Binary 1:1 image stream (image/jpeg, image/png, image/webp)' },
          404: { description: 'Subcategory image not found' },
        },
      },
    },

    // =====================================================================
    // PUBLIC / MOBILE APP PRODUCTS (API-C020 to C021)
    // =====================================================================
    '/api/v1/products': {
      get: {
        tags: ['Products'],
        summary: 'Search and list active products (API-C020)',
        security: PUBLIC,
        parameters: [
          { name: 'q', in: 'query', required: false, schema: { type: 'string', maxLength: 100 }, description: 'Search by name, SKU, part number, or machine model' },
          { name: 'brandId', in: 'query', required: false, schema: { type: 'integer', minimum: 1 }, description: 'Filter by Brand ID' },
          { name: 'categoryId', in: 'query', required: false, schema: { type: 'integer', minimum: 1 }, description: 'Filter by Category ID' },
          { name: 'subcategoryId', in: 'query', required: false, schema: { type: 'integer', minimum: 1 }, description: 'Filter by Subcategory ID' },
          { name: 'minPrice', in: 'query', required: false, schema: { type: 'number', minimum: 0 } },
          { name: 'maxPrice', in: 'query', required: false, schema: { type: 'number', minimum: 0 } },
          { name: 'inStock', in: 'query', required: false, schema: { type: 'boolean' } },
          { name: 'featured', in: 'query', required: false, schema: { type: 'boolean' } },
          { name: 'brandIds', in: 'query', required: false, schema: { type: 'string', example: '1,4,7' }, description: 'Several brands at once (comma separated, max 20)' },
          { name: 'machine', in: 'query', required: false, schema: { type: 'string', maxLength: 80 }, description: 'Machine Finder: model name from GET /api/v1/customer/catalog/machines' },
          { name: 'machineId', in: 'query', required: false, schema: { type: 'string', maxLength: 80, example: 'kubota-nsp-4w' }, description: 'Machine Finder: `id` from GET /api/v1/customer/catalog/machines' },
          { name: 'dealsOnly', in: 'query', required: false, schema: { type: 'string', enum: ['true', 'false'] }, description: 'Only live Deals of the Day' },
          { name: 'minRating', in: 'query', required: false, schema: { type: 'number', minimum: 1, maximum: 5, example: 4 }, description: '4 = "4★ & above"' },
          { name: 'minDiscount', in: 'query', required: false, schema: { type: 'number', minimum: 1, maximum: 100, example: 10 }, description: '10 = "10% off or more"' },
          { name: 'sort', in: 'query', required: false, schema: { type: 'string', enum: ['relevance', 'price_asc', 'price_desc', 'newest', 'rating', 'discount'], default: 'relevance' } },
          { name: 'page', in: 'query', required: false, schema: { type: 'integer', minimum: 1, default: 1 } },
          { name: 'limit', in: 'query', required: false, schema: { type: 'integer', minimum: 1, maximum: 50, default: 20 } },
        ],
        responses: {
          200: { description: 'Active products fetched with pagination metadata' },
          500: { description: 'INTERNAL_ERROR' },
        },
      },
    },
    '/api/v1/products/{slugOrId}': {
      get: {
        tags: ['Products'],
        summary: 'Get full product detail, gallery images, and related products (API-C021)',
        security: PUBLIC,
        parameters: [
          {
            name: 'slugOrId',
            in: 'path',
            required: true,
            schema: { type: 'string' },
            example: 'vels-titanium-planting-claw-kit-va-clw-001',
            description: 'Product numeric ID or slug',
          },
        ],
        responses: {
          200: { description: 'Product detail fetched successfully' },
          404: { description: 'Product not found' },
        },
      },
    },
    '/api/v1/products/images/{imageId}': {
      get: {
        tags: ['Products'],
        summary: 'Get product gallery image (1:1 square)',
        security: PUBLIC,
        parameters: [
          {
            name: 'imageId',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
            description: 'ProductImage ID',
          },
        ],
        responses: {
          200: { description: 'Binary 1:1 image stream (image/jpeg, image/png, image/webp)' },
          404: { description: 'Product image not found' },
        },
      },
    },

    // --- Storefront Home (/api/v1/storefront/*) ---
    '/api/v1/storefront/home': {
      get: {
        tags: ['Storefront'],
        summary: 'Combined storefront home payload (banners, brands, categories with live productCount, featured, new arrivals, coupons)',
        description: 'Also returns `dealsOfDay` (live Deals of the Day, biggest discount first) and `dealsEndAt` for the countdown. Banners carry `cta`, brands carry `tagline`.',
        security: PUBLIC,
        responses: {
          200: { description: 'Storefront home payload returned cleanly' },
        },
      },
    },

    // --- Coupons (/api/v1/coupons/*) ---
    '/api/v1/coupons': {
      get: {
        tags: ['Coupons'],
        summary: 'List active promotional coupons & offers',
        security: PUBLIC,
        responses: { 200: { description: 'Active coupons fetched successfully' } },
      },
    },
    '/api/v1/coupons/validate': {
      post: {
        tags: ['Coupons'],
        summary: 'Validate coupon code for authenticated customer cart or subtotal',
        security: AUTH,
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: {
                type: 'object',
                required: ['code'],
                properties: {
                  code: { type: 'string', example: 'VELS100' },
                  subtotal: { type: 'number', example: 1500 },
                },
              },
            },
          },
        },
        responses: { 200: { description: 'Coupon is valid' }, 422: { description: 'Coupon invalid or ineligible' } },
      },
    },
    // --- Public Order Tracking (/api/v1/orders/track) ---
    '/api/v1/orders/track': {
      get: {
        tags: ['Order Tracking'],
        summary: 'Track an order publicly using orderNumber + mobile or email',
        security: PUBLIC,
        parameters: [
          { name: 'orderNumber', in: 'query', required: true, schema: { type: 'string', example: 'ORD-2612-A1B2C3' } },
          { name: 'contact', in: 'query', required: true, schema: { type: 'string', example: '+919800000099' } },
        ],
        responses: {
          200: { description: 'Order status and timeline returned' },
          404: { description: 'Order or contact mismatch' },
        },
      },
    },
  },
};

export default appOpenApi;
