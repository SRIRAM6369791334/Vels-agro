import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';
import { validateCategoryDataUrl } from '../src/utils/categoryImage.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BRAND_ASSETS_DIR = path.join(__dirname, 'seed-assets', 'brands');

function loadValidatedLogo(filename, brandName) {
  const filePath = path.join(BRAND_ASSETS_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing brand seed logo: ${filePath}`);
  }
  const rawBytes = fs.readFileSync(filePath);
  const ext = path.extname(filename).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const dataUrl = `data:${mime};base64,${rawBytes.toString('base64')}`;
  const check = validateCategoryDataUrl(dataUrl);
  if (!check.ok) {
    throw new Error(`Invalid 1:1 logo for brand "${brandName}": ${check.error}`);
  }
  return check;
}

// Single brand only: Vels (official 512x512 1:1 Vels logo)
const SEED_BRANDS = [
  {
    file: 'brand-1-vels.png',
    name: 'Vels',
    slug: 'vels',
    legacySlugs: ['vels-agro'],
    code: 'BRD-VELS',
    origin: 'Coimbatore, India',
    tier: 'OEM',
    description: 'Official Vels OEM paddy transplanter spares, rotary planting arms, claws, drive shafts & push mechanisms.',
    sortOrder: 1,
    isActive: true,
  },
];

const EXTRA_LEGACY_SLUGS = ['kubota', 'yanmar', 'vst-shakti'];

async function linkCategoriesAndProductsToVels(prisma, velsId) {
  const catRes = await prisma.category.updateMany({
    where: { deletedAt: null, NOT: { brandId: velsId } },
    data: { brandId: velsId },
  });
  if (catRes.count > 0) {
    console.log(`🔗 Linked ${catRes.count} category(s) -> Brand #${velsId} (Vels).`);
  }

  const prodRes = await prisma.product.updateMany({
    where: { deletedAt: null, NOT: { brandId: velsId } },
    data: { brandId: velsId },
  });
  if (prodRes.count > 0) {
    console.log(`🔗 Linked ${prodRes.count} product(s) -> Brand #${velsId} (Vels).`);
  }

  // Safely clean up any earlier multi-brand seed rows so only the single Vels brand remains
  await prisma.brand.deleteMany({
    where: {
      slug: { in: EXTRA_LEGACY_SLUGS },
      id: { not: velsId },
    },
  });
}

async function main() {
  const prisma = getPrisma();
  const force = process.argv.includes('--force');
  const b = SEED_BRANDS[0];

  const existingBrands = await prisma.brand.findMany({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    select: { id: true, slug: true, name: true },
  });

  if (existingBrands.length === 1 && existingBrands[0].slug === b.slug && !force) {
    await linkCategoriesAndProductsToVels(prisma, existingBrands[0].id);
    console.log(`ℹ️  Single brand "${existingBrands[0].name}" already seeded. Skipping. Pass --force to refresh logo.`);
    return;
  }

  const img = loadValidatedLogo(b.file, b.name);
  const imageFields = {
    imageUrl: null,
    imageData: img.buffer,
    imageMime: img.mime,
    imageWidth: img.width,
    imageHeight: img.height,
    imageSizeBytes: img.sizeBytes,
  };

  // Reuse existing Vels/Vels-Agro record if already present so foreign-key IDs remain stable
  const existingVels = await prisma.brand.findFirst({
    where: {
      OR: [{ slug: b.slug }, ...b.legacySlugs.map((s) => ({ slug: s })), { code: b.code }],
    },
    select: { id: true },
  });

  let saved;
  if (existingVels) {
    saved = await prisma.brand.update({
      where: { id: existingVels.id },
      data: {
        name: b.name,
        slug: b.slug,
        code: b.code,
        origin: b.origin,
        tier: b.tier,
        description: b.description,
        sortOrder: b.sortOrder,
        isActive: b.isActive,
        deletedAt: null,
        ...imageFields,
      },
      select: { id: true, name: true, tier: true, imageWidth: true, imageHeight: true },
    });
  } else {
    saved = await prisma.brand.create({
      data: {
        name: b.name,
        slug: b.slug,
        code: b.code,
        origin: b.origin,
        tier: b.tier,
        description: b.description,
        sortOrder: b.sortOrder,
        isActive: b.isActive,
        ...imageFields,
      },
      select: { id: true, name: true, tier: true, imageWidth: true, imageHeight: true },
    });
  }

  console.log(`✅ Seeded single brand #${saved.id}: "${saved.name}" [${saved.tier}] (${saved.imageWidth}×${saved.imageHeight} 1:1 logo)`);
  await linkCategoriesAndProductsToVels(prisma, saved.id);
}

main()
  .catch((error) => {
    console.error('❌ Brand seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
