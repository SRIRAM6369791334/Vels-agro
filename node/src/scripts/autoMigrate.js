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

// Auto-recover if the earlier multi-ALTER migration partially applied and failed on TiDB Cloud Serverless
async function resolveFailedTiDbEmailOtpMigration() {
  const { pool, closePool } = await import('../config/db.js');
  try {
    const [rows] = await pool.query(
      "SELECT `migration_name` FROM `_prisma_migrations` WHERE `migration_name` = '20261208000300_customer_email_otp' AND `finished_at` IS NULL AND `rolled_back_at` IS NULL LIMIT 1"
    );
    if (rows.length > 0) {
      console.log('\n🩹 Recovering partially applied migration 20261208000300_customer_email_otp on target DB...');

      const getCols = async (table) => {
        const [cols] = await pool.query(
          'SELECT `COLUMN_NAME` AS `name`, `IS_NULLABLE` AS `nullable` FROM `INFORMATION_SCHEMA`.`COLUMNS` WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = ?',
          [table]
        );
        return new Map(cols.map((c) => [c.name, c.nullable === 'YES']));
      };
      const getIndexes = async (table) => {
        const [idxs] = await pool.query(
          'SELECT DISTINCT `INDEX_NAME` AS `name` FROM `INFORMATION_SCHEMA`.`STATISTICS` WHERE `TABLE_SCHEMA` = DATABASE() AND `TABLE_NAME` = ?',
          [table]
        );
        return new Set(idxs.map((i) => i.name));
      };

      const custCols = await getCols('customers');
      const custIdxs = await getIndexes('customers');
      if (custCols.get('mobile_verified_at') === false) {
        await pool.query('ALTER TABLE `customers` MODIFY COLUMN `mobile_verified_at` DATETIME(3) NULL');
      }
      if (!custCols.has('email_verified_at')) {
        await pool.query('ALTER TABLE `customers` ADD COLUMN `email_verified_at` DATETIME(3) NULL');
      }
      if (!custIdxs.has('customers_email_idx')) {
        await pool.query('CREATE INDEX `customers_email_idx` ON `customers`(`email`)');
      }

      const otpCols = await getCols('customer_otps');
      const otpIdxs = await getIndexes('customer_otps');
      if (otpCols.get('mobile') === false) {
        await pool.query('ALTER TABLE `customer_otps` MODIFY COLUMN `mobile` VARCHAR(15) NULL');
      }
      if (!otpCols.has('channel')) {
        await pool.query("ALTER TABLE `customer_otps` ADD COLUMN `channel` VARCHAR(10) NOT NULL DEFAULT 'SMS'");
      }
      if (!otpCols.has('email')) {
        await pool.query('ALTER TABLE `customer_otps` ADD COLUMN `email` VARCHAR(191) NULL');
      }
      if (!otpCols.has('pending_mobile')) {
        await pool.query('ALTER TABLE `customer_otps` ADD COLUMN `pending_mobile` VARCHAR(15) NULL');
      }
      if (!otpIdxs.has('customer_otps_email_created_at_idx')) {
        await pool.query('CREATE INDEX `customer_otps_email_created_at_idx` ON `customer_otps`(`email`, `created_at`)');
      }

      for (const flag of ['--rolled-back', '--applied']) {
        const res = spawnSync(
          process.execPath,
          [prismaCli, 'migrate', 'resolve', flag, '20261208000300_customer_email_otp'],
          { cwd: nodeRoot, stdio: 'inherit', env: process.env }
        );
        if (res.status !== 0) {
          process.exit(res.status ?? 1);
        }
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

// TiDB may have committed the first ALTER before rejecting the combined column/index DDL.
const { PrismaClient } = await import('@prisma/client');
const { repairMobileSession } = await import('./repairMobileSession.js');
const db = new PrismaClient();
try {
  const repaired = await repairMobileSession(db);
  if (repaired) {
    const result = spawnSync(process.execPath,
      [prismaCli, 'migrate', 'resolve', '--applied', repaired],
      { cwd: nodeRoot, stdio: 'inherit' });
    if (result.status !== 0) throw new Error('Failed to resolve ' + repaired);
  }
} finally {
  await db.$disconnect();
}

const steps = [
  { label: 'SQL RBAC migrations', args: [path.join(nodeRoot, 'src/scripts/migrate.js')] },
  { label: 'Prisma schema migrations', args: [prismaCli, 'migrate', 'deploy'] },
  { label: 'Initial banners seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedBanners.js')] },
  { label: 'Initial brands seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedBrands.js')] },
  { label: 'Initial categories seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedCategories.js')] },
  { label: 'Initial products seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedProducts.js')] },
  { label: 'Initial coupons seed (if empty)', args: [path.join(nodeRoot, 'prisma/seedCoupons.js')] },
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
