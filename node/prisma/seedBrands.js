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
  const dataUrl = `data:image/jpeg;base64,${rawBytes.toString('base64')}`;
  const check = validateCategoryDataUrl(dataUrl);
  if (!check.ok) {
    throw new Error(`Invalid 1:1 logo for brand "${brandName}": ${check.error}`);
  }
  return check;
}

const SEED_BRANDS = [
  {
    file: 'brand-1-vels-agro.jpg',
    name: 'Vels Agro',
    slug: 'vels-agro',
    code: 'BRD-VELS',
    origin: 'Coimbatore, India',
    tier: 'OEM',
    description: 'Flagship OEM paddy transplanter spares, rotary arms, planting claws & drive shafts.',
    sortOrder: 1,
    isActive: true,
  },
  {
    file: 'brand-2-kubota.jpg',
    name: 'Kubota',
    slug: 'kubota',
    code: 'BRD-KUB',
    origin: 'Osaka, Japan / India',
    tier: 'PARTNER',
    description: 'Genuine & OEM-grade spares for Kubota SPV-6MD / NSPU-68C paddy transplanters.',
    sortOrder: 2,
    isActive: true,
  },
  {
    file: 'brand-3-yanmar.jpg',
    name: 'Yanmar',
    slug: 'yanmar',
    code: 'BRD-YAN',
    origin: 'Japan / India',
    tier: 'COMPATIBLE',
    description: 'Precision compatible claws, seals & cam assemblies for Yanmar YR/VP series.',
    sortOrder: 3,
    isActive: true,
  },
  {
    file: 'brand-4-vst-shakti.jpg',
    name: 'VST Shakti',
    slug: 'vst-shakti',
    code: 'BRD-VST',
    origin: 'Bengaluru, India',
    tier: 'PARTNER',
    description: 'Power tiller, 8-row paddy transplanter & rotary spares from VST Shakti.',
    sortOrder: 4,
    isActive: true,
  },
];

async function linkUnassignedSeededCategories(prisma, defaultBrandId) {
  const result = await prisma.category.updateMany({
    where: { brandId: null, deletedAt: null },
    data: { brandId: defaultBrandId },
  });
  if (result.count > 0) {
    console.log(`🔗 Linked ${result.count} existing category(s) without a brand -> Brand #${defaultBrandId} (Vels Agro).`);
  }
}

async function main() {
  const prisma = getPrisma();
  const force = process.argv.includes('--force');

  const existingCount = await prisma.brand.count({ where: { deletedAt: null } });
  if (existingCount > 0 && !force) {
    const firstBrand = await prisma.brand.findFirst({
      where: { deletedAt: null },
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
      select: { id: true },
    });
    if (firstBrand) {
      await linkUnassignedSeededCategories(prisma, firstBrand.id);
    }
    console.log(`ℹ️  Brands already seeded (${existingCount} brand(s)). Skipping. Pass --force to refresh seeded items.`);
    return;
  }

  let primaryBrandId = null;

  for (const b of SEED_BRANDS) {
    const img = loadValidatedLogo(b.file, b.name);
    const imageFields = {
      imageUrl: null,
      imageData: img.buffer,
      imageMime: img.mime,
      imageWidth: img.width,
      imageHeight: img.height,
      imageSizeBytes: img.sizeBytes,
    };

    const saved = await prisma.brand.upsert({
      where: { slug: b.slug },
      create: {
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
      update: {
        name: b.name,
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

    if (primaryBrandId === null) primaryBrandId = saved.id;
    console.log(`✅ Seeded brand #${saved.id}: "${saved.name}" [${saved.tier}] (${saved.imageWidth}×${saved.imageHeight} 1:1)`);
  }

  if (primaryBrandId !== null) {
    await linkUnassignedSeededCategories(prisma, primaryBrandId);
  }
}

main()
  .catch((error) => {
    console.error('❌ Brand seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
