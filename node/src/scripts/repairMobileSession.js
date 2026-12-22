const migration = '20261222000100_mobile_push_session';

export async function repairMobileSession(db) {
  const history = await db.$queryRaw`
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = DATABASE() AND table_name = '_prisma_migrations'`;
  if (!history.length) return;
  const failed = await db.$queryRaw`
    SELECT 1 FROM _prisma_migrations WHERE migration_name = ${migration}
    AND finished_at IS NULL AND rolled_back_at IS NULL`;
  if (!failed.length) return;

  const column = (table, name) => db.$queryRaw`
    SELECT DATA_TYPE AS kind, CHARACTER_MAXIMUM_LENGTH AS len, IS_NULLABLE AS nullable
    FROM information_schema.columns WHERE table_schema = DATABASE()
    AND table_name = ${table} AND column_name = ${name}`;
  for (const [table, name] of [
    ['customer_devices', 'session_id'],
    ['customer_notifications', 'welcome_session_id'],
  ]) {
    // Both identifiers come exclusively from the fixed list above.
    if (!(await column(table, name)).length) {
      await db.$executeRawUnsafe(`ALTER TABLE ${table} ADD COLUMN ${name} CHAR(36) NULL`);
    }
    const [field] = await column(table, name);
    if (field?.kind !== 'char' || Number(field.len) !== 36 || field.nullable !== 'YES') {
      throw new Error(`Unexpected definition for ${table}.${name}`);
    }
  }

  const index = () => db.$queryRaw`
    SELECT COLUMN_NAME AS col, NON_UNIQUE AS nonUnique, SUB_PART AS prefixLength
    FROM information_schema.statistics WHERE table_schema = DATABASE()
    AND table_name = 'customer_notifications'
    AND index_name = 'customer_notifications_welcome_session_id_key'`;
  if (!(await index()).length) {
    await db.$executeRaw`CREATE UNIQUE INDEX customer_notifications_welcome_session_id_key
      ON customer_notifications (welcome_session_id)`;
  }
  const rows = await index();
  if (rows.length !== 1 || rows[0].col !== 'welcome_session_id' ||
      Number(rows[0].nonUnique) !== 0 || rows[0].prefixLength !== null) {
    throw new Error('Unexpected welcome session index definition');
  }
  console.log('Verified mobile session columns and unique index');
  return migration;
}
