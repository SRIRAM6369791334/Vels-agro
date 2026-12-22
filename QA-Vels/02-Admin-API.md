# Admin API • Test cases

Express on loopback • mocked catalog and role fixtures. Portal authentication and settings are excluded.

Pass **110**

P0 covers critical access and transaction paths. P1 covers key workflows. P2 covers secondary checks. Priorities are QA estimates.
Use disposable accounts and sandbox providers. Never record OTPs, tokens or private keys. No production writes are required.

## Execution checklist

### AA-brandApi-01 · /api/v1/admin/brands, /api/v1/admin/categories, /api/v1/admin/subcategories
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in brandApi.test.js at line 353
- **Steps** — From node/ run node --test tests/brandApi.test.js. Check case 1 and its assertions.
- **Expected outcome** — Creates brands with 1:1 logos, links categories & subcategories, and serves cascading hierarchy APIs • HTTP 201, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/brandApi.txt • line 1
- **Source** — node/tests/brandApi.test.js:353

### AA-brandApi-02 · /api/v1/admin/brands, /api/v1/admin/categories, /api/v1/admin/brands/1
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in brandApi.test.js at line 444
- **Steps** — From node/ run node --test tests/brandApi.test.js. Check case 2 and its assertions.
- **Expected outcome** — Rejects non-1:1 logos with 422 and enforces 409 delete guard while categories are linked • HTTP 422, 201, 409, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/brandApi.txt • line 2
- **Source** — node/tests/brandApi.test.js:444

### AA-categoryApi-01 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 192
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 1 and its assertions.
- **Expected outcome** — Accepts a valid 512x512 (1:1) PNG within 2 MB
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 1
- **Source** — node/tests/categoryApi.test.js:192

### AA-categoryApi-02 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 200
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 2 and its assertions.
- **Expected outcome** — Rejects non-square images (e.g. 600x400)
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 2
- **Source** — node/tests/categoryApi.test.js:200

### AA-categoryApi-03 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 206
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 3 and its assertions.
- **Expected outcome** — Rejects square images smaller than 200x200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 3
- **Source** — node/tests/categoryApi.test.js:206

### AA-categoryApi-04 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 212
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 4 and its assertions.
- **Expected outcome** — Rejects images larger than 2 MB
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 4
- **Source** — node/tests/categoryApi.test.js:212

### AA-categoryApi-05 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 220
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 5 and its assertions.
- **Expected outcome** — Rejects unsupported MIME types (e.g. image/gif)
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 5
- **Source** — node/tests/categoryApi.test.js:220

### AA-categoryApi-06 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 267
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 6 and its assertions.
- **Expected outcome** — Creates category with 1:1 image, creates subcategories, serves mobile API and streams image • HTTP 201, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 7
- **Source** — node/tests/categoryApi.test.js:267

### AA-categoryApi-07 · categoryApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in categoryApi.test.js at line 355
- **Steps** — From node/ run node --test tests/categoryApi.test.js. Check case 7 and its assertions.
- **Expected outcome** — Rejects non-1:1 category image with 422 • HTTP 422
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/categoryApi.txt • line 8
- **Source** — node/tests/categoryApi.test.js:355

### AA-productApi-01 · /api/v1/admin/products, /api/v1/admin/products/1/images, /api/v1/admin/products/1/images/reorder
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in productApi.test.js at line 414
- **Steps** — From node/ run node --test tests/productApi.test.js. Check case 1 and its assertions.
- **Expected outcome** — Creates product under Brand -> Category -> Subcategory, manages 1:1 gallery images & stock, and serves public catalog • HTTP 201, 200, 422
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/productApi.txt • line 1
- **Source** — node/tests/productApi.test.js:414

### AA-productApi-02 · /api/v1/admin/products
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in productApi.test.js at line 524
- **Steps** — From node/ run node --test tests/productApi.test.js. Check case 2 and its assertions.
- **Expected outcome** — Rejects hierarchy mismatch (subcategory under wrong category) and sellingPrice > mrp with 422 • HTTP 422, 400
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/productApi.txt • line 2
- **Source** — node/tests/productApi.test.js:524

### AA-bannerApi-01 · bannerApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 149
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 1 and its assertions.
- **Expected outcome** — Accepts valid 1200x400 PNG within 5 MB
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 1
- **Source** — node/tests/bannerApi.test.js:149

### AA-bannerApi-02 · bannerApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 157
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 2 and its assertions.
- **Expected outcome** — Rejects images whose dimensions are not 1200x400
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 2
- **Source** — node/tests/bannerApi.test.js:157

### AA-bannerApi-03 · bannerApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 163
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 3 and its assertions.
- **Expected outcome** — Rejects images larger than 5 MB
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 3
- **Source** — node/tests/bannerApi.test.js:163

### AA-bannerApi-04 · bannerApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 172
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 4 and its assertions.
- **Expected outcome** — Rejects unsupported MIME types
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 4
- **Source** — node/tests/bannerApi.test.js:172

### AA-bannerApi-05 · bannerApi
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 178
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 5 and its assertions.
- **Expected outcome** — Builds canonical deep links for DISCOUNT, COUPON, OFFER, CATEGORY, PRODUCT, DEALER and blocks XSS
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 5
- **Source** — node/tests/bannerApi.test.js:178

### AA-bannerApi-06 · /api/v1/admin/banners, /api/v1/banners, /api/v1/admin/banners/1
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 238
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 6 and its assertions.
- **Expected outcome** — Creates, lists, streams image, toggles active/deactive, and soft deletes a banner • HTTP 201, 200
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 7
- **Source** — node/tests/bannerApi.test.js:238

### AA-bannerApi-07 · /api/v1/admin/banners
**P1 · Isolated Node suite · Pass**

- **Preconditions & data** — Test fixtures in bannerApi.test.js at line 298
- **Steps** — From node/ run node --test tests/bannerApi.test.js. Check case 7 and its assertions.
- **Expected outcome** — Rejects wrong image dimensions via API with 422 • HTTP 422
- **Cleanup** — Exit test process. Discard mocks.
- **Actual outcome** — All assertions passed in the local fixture.
- **Evidence** — evidence/bannerApi.txt • line 8
- **Source** — node/tests/bannerApi.test.js:298

### AA-401-030 · POST /api/v1/admin/auth/logout
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 45
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-031 · GET /api/v1/admin/auth/me
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 46
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-032 · PUT /api/v1/admin/auth/me
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 47
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-033 · GET /api/v1/admin/auth/sessions
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 48
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-034 · POST /api/v1/admin/auth/sessions/revoke-others
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 49
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-035 · GET /api/v1/admin/dashboard-users
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 50
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-036 · GET /api/v1/admin/dashboard-users/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 51
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-037 · POST /api/v1/admin/dashboard-users
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 52
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-038 · PUT /api/v1/admin/dashboard-users/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 53
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-039 · PATCH /api/v1/admin/dashboard-users/1/reset-password
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 54
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-040 · PATCH /api/v1/admin/dashboard-users/1/status
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 55
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-041 · GET /api/v1/admin/roles
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 56
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-042 · GET /api/v1/admin/roles/permissions
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 57
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-043 · GET /api/v1/admin/roles/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 58
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-044 · POST /api/v1/admin/roles
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 59
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-045 · PUT /api/v1/admin/roles/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 60
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-046 · DELETE /api/v1/admin/roles/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 61
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-047 · GET /api/v1/admin/audit-logs
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 62
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-048 · GET /api/v1/admin/login-attempts
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 63
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-049 · GET /api/v1/admin/banners
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 64
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-050 · GET /api/v1/admin/banners/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 65
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-051 · POST /api/v1/admin/banners
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 66
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-052 · PATCH /api/v1/admin/banners/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 67
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-053 · DELETE /api/v1/admin/banners/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 68
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-054 · GET /api/v1/admin/brands
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 69
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-055 · GET /api/v1/admin/brands/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 70
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-056 · POST /api/v1/admin/brands
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 71
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-057 · PATCH /api/v1/admin/brands/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 72
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-058 · DELETE /api/v1/admin/brands/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 73
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-059 · GET /api/v1/admin/categories
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 74
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-060 · GET /api/v1/admin/categories/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 75
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-061 · POST /api/v1/admin/categories
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 76
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-062 · PATCH /api/v1/admin/categories/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 77
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-063 · DELETE /api/v1/admin/categories/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 78
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-064 · GET /api/v1/admin/subcategories
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 79
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-065 · GET /api/v1/admin/subcategories/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 80
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-066 · POST /api/v1/admin/subcategories
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 81
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-067 · PATCH /api/v1/admin/subcategories/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 82
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-068 · DELETE /api/v1/admin/subcategories/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 83
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-069 · GET /api/v1/admin/products
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 84
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-070 · GET /api/v1/admin/products/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 85
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-071 · POST /api/v1/admin/products
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 86
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-072 · PATCH /api/v1/admin/products/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 87
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-073 · DELETE /api/v1/admin/products/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 88
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-074 · POST /api/v1/admin/products/1/stock/adjust
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 89
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-075 · POST /api/v1/admin/products/1/images
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 90
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-076 · DELETE /api/v1/admin/products/1/images/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 91
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-077 · PUT /api/v1/admin/products/1/images/reorder
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 92
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-078 · GET /api/v1/admin/coupons
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 93
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-079 · GET /api/v1/admin/coupons/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 94
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-080 · GET /api/v1/admin/coupons/1/usages
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 95
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-081 · POST /api/v1/admin/coupons
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 96
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-082 · PATCH /api/v1/admin/coupons/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 97
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-083 · DELETE /api/v1/admin/coupons/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 98
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-084 · GET /api/v1/admin/invoices
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 99
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-085 · GET /api/v1/admin/invoices/1/html
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 100
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-086 · GET /api/v1/admin/orders
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 101
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-087 · GET /api/v1/admin/orders/1
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 102
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-088 · PATCH /api/v1/admin/orders/1/transition
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 103
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-401-089 · PATCH /api/v1/admin/orders/1/payment
**P0 · Guest · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Omit Authorization. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 401. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 401 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 104
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-001 · GET /api/v1/admin/dashboard-users
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 142
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-002 · POST /api/v1/admin/dashboard-users
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 143
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-003 · PUT /api/v1/admin/dashboard-users/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 144
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-004 · PATCH /api/v1/admin/dashboard-users/1/reset-password
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 145
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-005 · PATCH /api/v1/admin/dashboard-users/1/status
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 146
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-006 · GET /api/v1/admin/roles
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 147
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-007 · POST /api/v1/admin/roles
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 148
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-008 · PUT /api/v1/admin/roles/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PUT to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 149
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-009 · DELETE /api/v1/admin/roles/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 150
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-010 · GET /api/v1/admin/audit-logs
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 151
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-011 · GET /api/v1/admin/login-attempts
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 152
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-012 · POST /api/v1/admin/banners
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 153
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-013 · PATCH /api/v1/admin/banners/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 154
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-014 · DELETE /api/v1/admin/banners/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 155
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-015 · POST /api/v1/admin/brands
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 156
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-016 · PATCH /api/v1/admin/brands/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 157
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-017 · DELETE /api/v1/admin/brands/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 158
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-018 · POST /api/v1/admin/categories
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 159
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-019 · PATCH /api/v1/admin/categories/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 160
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-020 · DELETE /api/v1/admin/categories/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 161
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-021 · POST /api/v1/admin/subcategories
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 162
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-022 · DELETE /api/v1/admin/subcategories/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 163
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-023 · POST /api/v1/admin/products
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 164
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-024 · DELETE /api/v1/admin/products/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 165
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-025 · POST /api/v1/admin/coupons
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send POST to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 166
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-026 · DELETE /api/v1/admin/coupons/1
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send DELETE to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 167
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-027 · GET /api/v1/admin/orders
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 168
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-028 · PATCH /api/v1/admin/orders/1/transition
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send PATCH to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 169
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-403-029 · GET /api/v1/admin/invoices
**P0 · Restricted staff · Pass**

- **Preconditions & data** — Local mock API. Use test fixture ID 1 for detail paths.
- **Steps** — Use the fixture staff bearer token with zero permissions. Send GET to the listed route. Compare the HTTP status with the access rule.
- **Expected outcome** — HTTP 403. Access is denied before the operation.
- **Cleanup** — Discard test session
- **Actual outcome** — HTTP 403 asserted in local route matrix.
- **Evidence** — evidence/apiMatrixAndRbac.txt • line 170
- **Source** — node/tests/apiMatrixAndRbac.test.js

### AA-LOGIN-1 · POST /api/v1/admin/auth/login
**P0 · Guest · Pass**

- **Preconditions & data** — Local Express test instance
- **Steps** — Send JSON {} without credentials. Inspect status and response.
- **Expected outcome** — HTTP 400 with validation errors. No session token is issued.
- **Cleanup** — Stop test server
- **Actual outcome** — HTTP 400, field errors present, token absent.
- **Evidence** — evidence/login.txt • login
- **Source** — node/src/routes/authRoutes.js

### AA-LOGIN-2 · POST /api/v1/admin/auth/admin/login
**P0 · Guest · Pass**

- **Preconditions & data** — Local Express test instance
- **Steps** — Send JSON {} without credentials. Inspect status and response.
- **Expected outcome** — HTTP 400 with validation errors. No session token is issued.
- **Cleanup** — Stop test server
- **Actual outcome** — HTTP 400, field errors present, token absent.
- **Evidence** — evidence/login.txt • admin/login
- **Source** — node/src/routes/authRoutes.js

### AA-LOGIN-3 · POST /api/v1/admin/auth/dashboard/login
**P0 · Guest · Pass**

- **Preconditions & data** — Local Express test instance
- **Steps** — Send JSON {} without credentials. Inspect status and response.
- **Expected outcome** — HTTP 400 with validation errors. No session token is issued.
- **Cleanup** — Stop test server
- **Actual outcome** — HTTP 400, field errors present, token absent.
- **Evidence** — evidence/login.txt • dashboard/login
- **Source** — node/src/routes/authRoutes.js
