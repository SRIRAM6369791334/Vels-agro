import { z } from 'zod';
import { customerOpenApi } from './customerOpenApi.js';
import { loginSchema as adminLoginSchema } from '../validators/authValidator.js';
import { createBannerSchema, updateBannerSchema } from '../validators/bannerValidator.js';
import { createRoleSchema, updateRoleSchema } from '../validators/roleValidator.js';
import {
  createDashboardUserSchema,
  updateDashboardUserSchema,
  resetPasswordSchema as dashboardResetPasswordSchema,
  statusSchema as dashboardStatusSchema,
} from '../validators/dashboardUserValidator.js';
import {
  loginSchema as portalLoginSchema,
  refreshSchema as portalRefreshSchema,
  changePasswordSchema as portalChangePasswordSchema,
  forgotPasswordSchema as portalForgotPasswordSchema,
  resetPasswordSchema as portalResetPasswordSchema,
} from '../validators/portalAuthValidator.js';
import {
  dealershipUpdateSchema,
  settlementUpdateSchema,
  salesTargetUpdateSchema,
} from '../validators/portalSettingsValidator.js';

const AUTH = [{ bearerAuth: [] }];
const PUBLIC = [];

function toSchema(validator) {
  const { $schema, ...rest } = z.toJSONSchema(validator, {
    io: 'input',
    unrepresentable: 'any',
  });
  return rest;
}

function jsonBody(schema, example, required = true) {
  return {
    required,
    content: {
      'application/json': {
        schema,
        ...(example !== undefined && { example }),
      },
    },
  };
}

function zodBody(validator, example, required = true) {
  return jsonBody(toSchema(validator), example, required);
}

function op(tag, summary, security, { requestBody, parameters, success = 200, example = null, errors = [], description } = {}) {
  const responses = {
    [success]: {
      description: 'Success',
      content: {
        'application/json': {
          example: { success: true, statusCode: success, message: 'Success', data: example },
        },
      },
    },
  };

  const errorList = [...errors, '500 INTERNAL_ERROR'];
  if (security.length > 0) {
    errorList.unshift('401 UNAUTHENTICATED', '403 FORBIDDEN');
  }

  for (const item of errorList) {
    const [status, code] = item.split(' ');
    responses[status] ??= { description: '' };
    responses[status].description += (responses[status].description ? ', ' : '') + code;
  }

  return {
    tags: [tag],
    summary,
    ...(description && { description }),
    security,
    ...(parameters && { parameters }),
    ...(requestBody && { requestBody }),
    responses,
  };
}

const intIdParam = (description) => ({
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer', minimum: 1 },
  description,
});

const stringParam = (name, description) => ({
  name,
  in: 'path',
  required: true,
  schema: { type: 'string' },
  description,
});

const queryParam = (name, type, description, extra = {}) => ({
  name,
  in: 'query',
  required: false,
  schema: { type, ...extra },
  description,
});

const customerPaths = {};
for (const [pathKey, pathItem] of Object.entries(customerOpenApi.paths || {})) {
  const fullPath = `/api/v1/customer${pathKey}`;
  customerPaths[fullPath] = {};
  for (const [method, operationObj] of Object.entries(pathItem)) {
    customerPaths[fullPath][method] = {
      ...operationObj,
      tags: (operationObj.tags || ['Customer']).map((t) => `Customer · ${t}`),
      security: operationObj.security?.length ? AUTH : PUBLIC,
    };
  }
}

const customerTags = (customerOpenApi.tags || []).map((t) => ({
  name: `Customer · ${t.name}`,
  description: 'Customer Android App endpoints',
}));

export const fullOpenApi = {
  openapi: '3.1.0',
  info: {
    title: 'Vels Agro Enterprise API',
    version: '1.0.0',
    description: [
      'Complete REST API documentation for **Vels Agro Machinery** across Admin Panel, Banners, RBAC, Dealer Portal, and Customer App.',
      '',
      '### How to Authenticate in Swagger UI',
      '1. Call `POST /api/v1/admin/auth/login` (Admin Panel) or `POST /api/v1/auth/login` (Dealer Portal) or `POST /api/v1/customer/auth/otp/verify` (Customer App).',
      '2. Copy the returned `token` or `accessToken`.',
      '3. Click **Authorize** at the top right and paste the token.',
    ].join('\n'),
  },
  servers: [
    {
      url: '/',
      description: 'Current API Server',
    },
  ],
  tags: [
    { name: 'Health & System', description: 'Uptime, Render cron health check, and database connectivity' },
    { name: 'Admin Auth', description: 'Admin & Staff authentication and session management' },
    { name: 'Admin Banners', description: 'Promotional banners CRUD (1200×400 px, max 5 MB, Deep Links)' },
    { name: 'Public Banners', description: 'Public storefront active banners & binary image streaming' },
    { name: 'Admin Roles & Permissions', description: 'RBAC roles and permission catalog' },
    { name: 'Admin Dashboard Users', description: 'Staff user management, passwords, and active status' },
    { name: 'Admin Audit & Security', description: 'Audit logs and login attempt history' },
    { name: 'Portal Auth', description: 'Dealer & Mechanic Portal authentication and sessions' },
    { name: 'Portal Settings', description: 'Dealership profile, encrypted settlement accounts, and sales targets' },
    ...customerTags,
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Paste JWT Bearer token from Admin Login, Portal Login, or Customer OTP Verify',
      },
    },
  },
  paths: {
    '/': {
      get: op('Health & System', 'API server status', PUBLIC, {
        example: { environment: 'production', version: '1.0.0', timestamp: '2026-12-08T10:00:00.000Z' },
      }),
    },
    '/health': {
      get: {
        tags: ['Health & System'],
        summary: 'Lightweight uptime & cron keep-alive health check',
        security: PUBLIC,
        responses: {
          200: {
            description: 'Server is awake and healthy',
            content: {
              'application/json': {
                example: { status: 'ok', timestamp: '2026-12-08T10:00:00.000Z' },
              },
            },
          },
        },
      },
    },
    '/api/health': {
      get: op('Health & System', 'Database & server health check', PUBLIC, {
        example: { status: 'healthy', database: { status: 'connected' }, uptime: 120.5 },
      }),
    },

    // --- Admin Auth ---
    '/api/v1/admin/auth/login': {
      post: op('Admin Auth', 'Unified Admin / Staff login', PUBLIC, {
        requestBody: zodBody(adminLoginSchema, { email: 'admin@velsagro.com', password: 'YourPassword123' }),
        example: { token: '<jwt>', user: { id: 1, email: 'admin@velsagro.com', userType: 'SUPER_ADMIN', role: 'Super Administrator' } },
        errors: ['400 VALIDATION_ERROR', '401 INVALID_CREDENTIALS', '429 LOCKED'],
      }),
    },
    '/api/v1/admin/auth/admin/login': {
      post: op('Admin Auth', 'Superadmin dedicated login', PUBLIC, {
        requestBody: zodBody(adminLoginSchema, { email: 'admin@velsagro.com', password: 'YourPassword123' }),
        example: { token: '<jwt>', user: { id: 1, email: 'admin@velsagro.com', userType: 'SUPER_ADMIN' } },
        errors: ['400 VALIDATION_ERROR', '401 INVALID_CREDENTIALS', '429 LOCKED'],
      }),
    },
    '/api/v1/admin/auth/dashboard/login': {
      post: op('Admin Auth', 'Dashboard staff dedicated login', PUBLIC, {
        requestBody: zodBody(adminLoginSchema, { email: 'staff@velsagro.com', password: 'StaffPassword123' }),
        example: { token: '<jwt>', user: { id: 2, email: 'staff@velsagro.com', userType: 'DASHBOARD_USER' } },
        errors: ['400 VALIDATION_ERROR', '401 INVALID_CREDENTIALS', '429 LOCKED'],
      }),
    },
    '/api/v1/admin/auth/me': {
      get: op('Admin Auth', 'Get current admin/staff profile', AUTH, {
        example: { user: { id: 1, email: 'admin@velsagro.com', role: 'Super Administrator' } },
      }),
      put: op('Admin Auth', 'Update current admin/staff profile', AUTH, {
        requestBody: jsonBody(
          {
            type: 'object',
            properties: {
              first_name: { type: 'string' },
              last_name: { type: 'string' },
              phone: { type: 'string' },
              job_title: { type: 'string' },
            },
          },
          { first_name: 'Vels', last_name: 'Admin', phone: '+919876543210', job_title: 'Operations Lead' }
        ),
      }),
    },
    '/api/v1/admin/auth/sessions': {
      get: op('Admin Auth', 'List active admin sessions', AUTH, {
        example: { sessions: [{ id: 'uuid', ip_address: '127.0.0.1', is_current: true }] },
      }),
    },
    '/api/v1/admin/auth/sessions/revoke-others': {
      post: op('Admin Auth', 'Revoke all other admin sessions', AUTH),
    },
    '/api/v1/admin/auth/logout': {
      post: op('Admin Auth', 'Logout current admin session', AUTH),
    },

    // --- Admin Banners ---
    '/api/v1/admin/banners': {
      get: op('Admin Banners', 'List all banners (with optional filters)', AUTH, {
        parameters: [
          queryParam('placement', 'string', 'Filter by placement (HOME, PROMO, MOBILE_CAROUSEL, CATEGORY_HEADER)'),
          queryParam('isActive', 'string', 'Filter active status: true or false'),
          queryParam('search', 'string', 'Search title, subtitle, CTA or deep link'),
        ],
        example: [
          {
            id: 1,
            title: 'Pongal Tractor Discount',
            subtitle: 'Flat ₹25,000 off',
            placement: 'HOME',
            imageUrl: '/api/v1/banners/1/image?v=1765180000000',
            imageWidth: 1200,
            imageHeight: 400,
            buttonText: 'Claim Discount',
            linkType: 'DISCOUNT',
            linkTargetId: 'disc-01',
            deepLink: 'velsagro://discounts/disc-01',
            isActive: true,
          },
        ],
      }),
      post: op('Admin Banners', 'Create a banner (requires exact 1200×400 px image, max 5 MB)', AUTH, {
        success: 201,
        requestBody: zodBody(createBannerSchema, {
          title: 'Pongal Tractor Discount',
          subtitle: 'Flat ₹25,000 off on booking',
          badgeText: 'Pongal Special',
          placement: 'HOME',
          buttonText: 'Claim Discount',
          linkType: 'DISCOUNT',
          linkTargetId: 'disc-01',
          sortOrder: 1,
          isActive: true,
          imageDataUrl: 'data:image/png;base64,...(1200x400 image)',
        }),
        errors: ['400 VALIDATION_ERROR', '422 INVALID_IMAGE_OR_DEEPLINK'],
      }),
    },
    '/api/v1/admin/banners/{id}': {
      get: op('Admin Banners', 'Get single banner by ID', AUTH, {
        parameters: [intIdParam('Banner ID')],
        errors: ['404 NOT_FOUND'],
      }),
      patch: op('Admin Banners', 'Update banner or toggle Active / Deactive', AUTH, {
        parameters: [intIdParam('Banner ID')],
        requestBody: zodBody(updateBannerSchema, {
          isActive: false,
          buttonText: 'Apply Coupon',
          linkType: 'COUPON',
          linkTargetId: 'KISAN5000',
        }),
        errors: ['400 VALIDATION_ERROR', '404 NOT_FOUND', '422 INVALID_IMAGE_OR_DEEPLINK'],
      }),
      delete: op('Admin Banners', 'Soft delete a banner', AUTH, {
        parameters: [intIdParam('Banner ID')],
        errors: ['404 NOT_FOUND'],
      }),
    },

    // --- Public Banners ---
    '/api/v1/banners': {
      get: op('Public Banners', 'List active banners for storefront & mobile app', PUBLIC, {
        parameters: [queryParam('placement', 'string', 'Optional placement filter')],
        example: [
          {
            id: 1,
            title: 'Pongal Tractor Discount',
            imageUrl: '/api/v1/banners/1/image?v=1765180000000',
            buttonText: 'Claim Discount',
            linkType: 'DISCOUNT',
            linkTargetId: 'disc-01',
            deepLink: 'velsagro://discounts/disc-01',
          },
        ],
      }),
    },
    '/api/v1/banners/{id}/image': {
      get: {
        tags: ['Public Banners'],
        summary: 'Serve uploaded banner image binary (or redirect external URL)',
        security: PUBLIC,
        parameters: [intIdParam('Banner ID')],
        responses: {
          200: { description: 'Binary image stream (image/png, image/jpeg, image/webp)' },
          302: { description: 'Redirect to external imageUrl' },
          404: { description: 'Banner image not found' },
        },
      },
    },

    // --- Admin Roles & Permissions ---
    '/api/v1/admin/roles': {
      get: op('Admin Roles & Permissions', 'List all RBAC roles', AUTH),
      post: op('Admin Roles & Permissions', 'Create a custom role', AUTH, {
        success: 201,
        requestBody: zodBody(createRoleSchema, { name: 'Warehouse Lead', description: 'Inventory & orders', permission_ids: [1, 2] }),
        errors: ['400 VALIDATION_ERROR', '409 DUPLICATE_ROLE'],
      }),
    },
    '/api/v1/admin/roles/permissions': {
      get: op('Admin Roles & Permissions', 'List all system permissions', AUTH),
    },
    '/api/v1/admin/roles/{id}': {
      get: op('Admin Roles & Permissions', 'Get role by ID', AUTH, { parameters: [intIdParam('Role ID')], errors: ['404 NOT_FOUND'] }),
      put: op('Admin Roles & Permissions', 'Update role & permissions', AUTH, {
        parameters: [intIdParam('Role ID')],
        requestBody: zodBody(updateRoleSchema, { name: 'Warehouse Manager', permission_ids: [1, 2, 3] }),
      }),
      delete: op('Admin Roles & Permissions', 'Delete a custom role', AUTH, { parameters: [intIdParam('Role ID')], errors: ['404 NOT_FOUND'] }),
    },

    // --- Admin Dashboard Users ---
    '/api/v1/admin/dashboard-users': {
      get: op('Admin Dashboard Users', 'List dashboard staff users', AUTH, {
        parameters: [queryParam('q', 'string', 'Search by name or email')],
      }),
      post: op('Admin Dashboard Users', 'Create a dashboard staff user', AUTH, {
        success: 201,
        requestBody: zodBody(createDashboardUserSchema, {
          email: 'staff@velsagro.com',
          first_name: 'Ravi',
          last_name: 'Kumar',
          role_id: 2,
          job_title: 'Inventory Specialist',
        }),
      }),
    },
    '/api/v1/admin/dashboard-users/{id}': {
      get: op('Admin Dashboard Users', 'Get staff user by ID', AUTH, { parameters: [intIdParam('Staff user ID')] }),
      put: op('Admin Dashboard Users', 'Update staff user details', AUTH, {
        parameters: [intIdParam('Staff user ID')],
        requestBody: zodBody(updateDashboardUserSchema, { job_title: 'Senior Specialist', role_id: 2 }),
      }),
    },
    '/api/v1/admin/dashboard-users/{id}/reset-password': {
      patch: op('Admin Dashboard Users', 'Reset staff user password', AUTH, {
        parameters: [intIdParam('Staff user ID')],
        requestBody: zodBody(dashboardResetPasswordSchema, { new_password: 'NewStrongPassword@123' }),
      }),
    },
    '/api/v1/admin/dashboard-users/{id}/status': {
      patch: op('Admin Dashboard Users', 'Activate or deactivate staff user', AUTH, {
        parameters: [intIdParam('Staff user ID')],
        requestBody: zodBody(dashboardStatusSchema, { is_active: true }),
      }),
    },

    // --- Admin Audit & Security ---
    '/api/v1/admin/audit-logs': {
      get: op('Admin Audit & Security', 'Get paginated audit logs', AUTH, {
        parameters: [
          queryParam('page', 'integer', 'Page number'),
          queryParam('limit', 'integer', 'Page size (max 100)'),
          queryParam('actor_type', 'string', 'Filter by actor_type'),
          queryParam('action', 'string', 'Filter by action'),
          queryParam('resource', 'string', 'Filter by resource'),
        ],
      }),
    },
    '/api/v1/admin/login-attempts': {
      get: op('Admin Audit & Security', 'Get login attempt logs', AUTH),
    },

    // --- Portal Auth ---
    '/api/v1/auth/login': {
      post: op('Portal Auth', 'Dealer / Mechanic Portal login', PUBLIC, {
        requestBody: zodBody(portalLoginSchema, { email: 'dealer@velsagro.com', password: 'Password@123', rememberMe: true }),
      }),
    },
    '/api/v1/auth/refresh': {
      post: op('Portal Auth', 'Rotate portal refresh token', PUBLIC, {
        requestBody: zodBody(portalRefreshSchema, { refreshToken: '<refresh_token>' }),
      }),
    },
    '/api/v1/auth/forgot-password': {
      post: op('Portal Auth', 'Request portal password reset', PUBLIC, {
        requestBody: zodBody(portalForgotPasswordSchema, { email: 'dealer@velsagro.com' }),
      }),
    },
    '/api/v1/auth/reset-password': {
      post: op('Portal Auth', 'Reset portal password using token', PUBLIC, {
        requestBody: zodBody(portalResetPasswordSchema, {
          token: '<reset_token>',
          newPassword: 'NewPassword@123',
          confirmPassword: 'NewPassword@123',
        }),
      }),
    },
    '/api/v1/auth/me': {
      get: op('Portal Auth', 'Get current portal user', AUTH),
    },
    '/api/v1/auth/password': {
      put: op('Portal Auth', 'Change portal password', AUTH, {
        requestBody: zodBody(portalChangePasswordSchema, {
          currentPassword: 'Password@123',
          newPassword: 'NewPassword@123',
          confirmPassword: 'NewPassword@123',
        }),
      }),
    },
    '/api/v1/auth/sessions': {
      get: op('Portal Auth', 'List active portal sessions', AUTH),
    },
    '/api/v1/auth/sessions/others': {
      delete: op('Portal Auth', 'Revoke other portal sessions (DELETE)', AUTH),
    },
    '/api/v1/auth/sessions/revoke-others': {
      post: op('Portal Auth', 'Revoke other portal sessions (POST)', AUTH),
    },
    '/api/v1/auth/sessions/{id}': {
      delete: op('Portal Auth', 'Revoke a specific portal session', AUTH, {
        parameters: [stringParam('id', 'Portal session UUID')],
      }),
    },
    '/api/v1/auth/logout': {
      post: op('Portal Auth', 'Logout portal session', AUTH),
    },

    // --- Portal Settings ---
    '/api/v1/dealerships/{dealerCode}': {
      get: op('Portal Settings', 'Get dealership profile', AUTH, {
        parameters: [stringParam('dealerCode', 'Dealership code (e.g. VELS-DLR-TN-042)')],
      }),
      patch: op('Portal Settings', 'Update dealership profile', AUTH, {
        parameters: [stringParam('dealerCode', 'Dealership code')],
        requestBody: zodBody(dealershipUpdateSchema, { city: 'Coimbatore', state: 'Tamil Nadu' }),
      }),
    },
    '/api/v1/settlement-accounts/{id}': {
      get: op('Portal Settings', 'Get settlement bank account', AUTH, {
        parameters: [intIdParam('Settlement account ID')],
      }),
      patch: op('Portal Settings', 'Update settlement bank account', AUTH, {
        parameters: [intIdParam('Settlement account ID')],
        requestBody: zodBody(settlementUpdateSchema, { bankName: 'HDFC Bank Ltd', ifsc: 'HDFC0001842' }),
      }),
    },
    '/api/v1/sales-targets': {
      get: op('Portal Settings', 'List sales targets', AUTH),
    },
    '/api/v1/sales-targets/{period}': {
      put: op('Portal Settings', 'Upsert monthly sales target (YYYY-MM)', AUTH, {
        parameters: [stringParam('period', 'Period in YYYY-MM format (e.g. 2026-12)')],
        requestBody: zodBody(salesTargetUpdateSchema, { targetAmount: 1000000 }),
      }),
    },

    // --- Customer App APIs ---
    ...customerPaths,
  },
};

export default fullOpenApi;
