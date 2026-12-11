import { PrismaClient } from '@prisma/client';

let client;
let override;

export function setPrismaClient(mockClient) {
  override = mockClient;
}

/**
 * Connection pool for many users at once. Prisma's default (CPU x 2 + 1) is too small on a
 * 1 CPU host. DB_POOL_SIZE (default 20) and DB_POOL_TIMEOUT seconds (default 20) are added to
 * DATABASE_URL unless the URL already sets connection_limit / pool_timeout.
 * Keep DB_POOL_SIZE x number of server instances below the database max_connections.
 */
export function withPoolSettings(rawUrl) {
  if (!rawUrl) return rawUrl;
  try {
    const u = new URL(rawUrl);
    if (!u.searchParams.has('connection_limit')) u.searchParams.set('connection_limit', String(Number(process.env.DB_POOL_SIZE) || 20));
    if (!u.searchParams.has('pool_timeout')) u.searchParams.set('pool_timeout', String(Number(process.env.DB_POOL_TIMEOUT) || 20));
    return u.toString();
  } catch {
    return rawUrl;
  }
}

export function getPrisma() {
  if (override) {
    return override;
  }

  if (!client) {
    const url = withPoolSettings(process.env.DATABASE_URL);
    client = new PrismaClient({
      log: process.env.NODE_ENV === 'test' ? [] : ['warn', 'error'],
      ...(url && { datasources: { db: { url } } }),
      // Busy times: wait longer for a free connection instead of failing checkout with 500.
      transactionOptions: { maxWait: 10_000, timeout: 20_000 },
    });
  }

  return client;
}

export async function disconnectPrisma() {
  if (client) {
    await client.$disconnect();
    client = undefined;
  }
}
