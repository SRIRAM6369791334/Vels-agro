import { machineNamesOf, machineSlug, parseMachine } from '../utils/machineModels.js';

const active = { deletedAt: null, isActive: true };
const productFields = { id: true, subcategoryId: true, modelCode: true, compatibleModels: true };

// Use the same matching logic for counts, listing filters and product details.
// Matrix IDs survive renames. Matching legacy labels cannot override an unrated
// or negative matrix cell, and a code alone never grants fitment.
export async function loadFitment(prisma) {
  const [models, details] = await Promise.all([
    prisma.compatibilityModel.findMany({
      where: { brand: active },
      select: {
        id: true, name: true, modelCode: true, horsePower: true, driveType: true,
        brand: { select: { name: true } },
        rules: {
          where: { status: 'compatible', subcategory: { ...active, category: active } },
          select: { subcategoryId: true },
        },
      },
      orderBy: { id: 'asc' },
    }),
    prisma.machineModel.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }] }),
  ]);
  const metadata = new Map(details.map(d => [d.slug, d]));
  const aliases = new Map();
  const bySub = new Map();
  const machines = new Map();
  for (const row of models) {
    const make = row.brand.name;
    const name = row.name.toLowerCase().startsWith(make.toLowerCase() + ' ') ? row.name : make + ' ' + row.name;
    const slug = machineSlug(name);
    const d = metadata.get(slug);
    const id = 'matrix:' + row.id;
    const model = row.name === name ? row.name.slice(make.length + 1) : row.name;
    machines.set(id, { id, name, make, model, label: name, type: d?.type || 'Machinery',
      years: d?.years ?? null, modelCode: row.modelCode, horsePower: row.horsePower, driveType: row.driveType });
    for (const alias of [slug, machineSlug(row.modelCode), machineSlug(make + ' ' + row.modelCode)]) {
      if (alias) aliases.set(alias, id);
    }
    for (const rule of row.rules) {
      const key = String(rule.subcategoryId);
      if (!bySub.has(key)) bySub.set(key, []);
      bySub.get(key).push(id);
    }
  }

  function matches(row) {
    const ids = new Set(bySub.get(String(row.subcategoryId)));
    for (const name of machineNamesOf(row)) {
      const base = parseMachine(name);
      if (!base.id || aliases.has(base.id)) continue;
      const d = metadata.get(base.id);
      if (!machines.has(base.id)) machines.set(base.id, {
        ...base, ...(d && { make: d.make, model: d.model, label: d.make + ' ' + d.model }),
        type: d?.type || 'Paddy Transplanter', years: d?.years ?? null,
      });
      ids.add(base.id);
    }
    return [...ids];
  }

  async function productFilter(input) {
    const key = input.startsWith('matrix:') ? input : machineSlug(input);
    const id = aliases.get(key) || key;
    if (id.startsWith('matrix:')) {
      return { subcategoryId: { in: [...bySub].filter(([, ids]) => ids.includes(id)).map(([sub]) => BigInt(sub)) } };
    }
    const rows = await prisma.product.findMany({ where: active, select: productFields });
    return { id: { in: rows.filter(row => matches(row).includes(id)).map(row => row.id) } };
  }

  async function list() {
    const rows = await prisma.product.findMany({ where: active, select: productFields });
    const counts = new Map();
    for (const row of rows) {
      for (const id of matches(row)) counts.set(id, (counts.get(id) || 0) + 1);
    }
    const order = new Map(details.map((d, index) => [d.slug, index]));
    const rank = m => order.get(machineSlug(m.name)) ?? Number.MAX_SAFE_INTEGER;
    return [...machines.values()].map(m => ({ ...m, productCount: counts.get(m.id) || 0 }))
      .sort((a, b) => rank(a) - rank(b) || b.productCount - a.productCount || a.name.localeCompare(b.name));
  }

  function fields(row) {
    const compatibleModelIds = matches(row);
    const compatibleMachines = compatibleModelIds.map(id => machines.get(id));
    return { compatibleModelIds, compatibleMachines, compatibleModels: compatibleMachines.map(m => m.label).join(', ') || null };
  }
  return { fields, productFilter, list };
}
