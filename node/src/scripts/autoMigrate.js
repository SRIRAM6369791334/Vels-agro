import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nodeRoot = path.resolve(__dirname, '../..');

dotenv.config({ path: path.join(nodeRoot, '.env') });

/**
 * Automated, idempotent DB sync executed during `npm run build` (e.g. Render deploy).
 * - Only applies NEW SQL & Prisma migrations (never drops tables or deletes existing data).
 * - Only seeds initial banners/categories when those tables are empty (never overwrites manual data).
 * - Set SKIP_DB_MIGRATE=true to skip during offline/CI builds.
 */
if (process.env.SKIP_DB_MIGRATE === 'true' || process.env.NODE_ENV === 'test') {
  console.log('⏭️  Skipping auto DB migration (SKIP_DB_MIGRATE=true or test env).');
  process.exit(0);
}

if (!process.env.DATABASE_URL || !process.env.DB_HOST) {
  if (process.env.RENDER) {
    console.error('❌ Missing DATABASE_URL or DB_HOST on Render during build.');
    process.exit(1);
  }
  console.log('⏭️  Skipping auto DB migration (DATABASE_URL / DB_HOST not configured locally).');
  process.exit(0);
}

const prismaCli = path.join(nodeRoot, 'node_modules', 'prisma', 'build', 'index.js');

// Auto-recover if the earlier multi-ALTER migration failed on TiDB Cloud Serverless
async function resolveFailedTiDbEmailOtpMigration() {
  const { pool, closePool } = await import('../config/db.js');
  try {
    const [rows] = await pool.query(
      "SELECT `migration_name` FROM `_prisma_migrations` WHERE `migration_name` = '20261208000300_customer_email_otp' AND `finished_at` IS NULL AND `rolled_back_at` IS NULL LIMIT 1"
    );
    if (rows.length > 0) {
      console.log('\n🩹 Recovering failed migration 20261208000300_customer_email_otp on target DB...');
      const res = spawnSync(
        process.execPath,
        [prismaCli, 'migrate', 'resolve', '--rolled-back', '20261208000300_customer_email_otp'],
        { cwd: nodeRoot, stdio: 'inherit', env: process.env }
      );
      if (res.status !== 0) {
        process.exit(res.status ?? 1);
      }
    }
  } catch (err) {
    // Table _prisma_migrations may not exist on a fresh DB yet; safe to proceed.
    if (err?.code !== 'ER_NO_SUCH_TABLE') {
      console.warn('⚠️  Skipped failed-migration precheck:', err.message);
    }
  } finally {
    await closePool();
  }
}

await resolveFailedTiDbEmailOtpMigration();

const steps = [
  { label: 'SQL RBAC migrations', args: [path.join(nodeRoot, 'src/scripts/migrate.js')] },
  { label: 'Prisma schema migrations', args: [prismaCli, 'migrate', 'deploy'] },
  { label: 'Initial banners seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedBanners.js')] },
  { label: 'Initial categories seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedCategories.js')] },
];

console.log('\n🔄 Running automated idempotent DB migrations & safe seeds...');

for (const step of steps) {
  console.log(`\n▶ ${step.label}`);
  const result = spawnSync(process.execPath, step.args, {
    cwd: nodeRoot,
    stdio: 'inherit',
    env: process.env,
  });

  if (result.error) {
    console.error(`❌ Failed to start "${step.label}":`, result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error(`❌ Step "${step.label}" exited with code ${result.status}`);
    process.exit(result.status ?? 1);
  }
}

console.log('\n✅ Automated DB sync complete (existing data untouched).\n');
