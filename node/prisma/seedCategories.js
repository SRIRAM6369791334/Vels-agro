import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';
import { validateCategoryDataUrl } from '../src/utils/categoryImage.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const CAT_ASSETS_DIR = path.join(__dirname, 'seed-assets', 'categories');
const SUB_ASSETS_DIR = path.join(__dirname, 'seed-assets', 'subcategories');

function loadValidatedAsset(dir, filename, label) {
  const filePath = path.join(dir, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing ${label} seed image: ${filePath}`);
  }
  const rawBytes = fs.readFileSync(filePath);
  const ext = path.extname(filename).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const dataUrl = `data:${mime};base64,${rawBytes.toString('base64')}`;
  const check = validateCategoryDataUrl(dataUrl);
  if (!check.ok) {
    throw new Error(`Invalid ${label} 1:1 image (${filename}): ${check.error}`);
  }
  return check;
}

const SEED_CATEGORIES = [
  {
    file: 'cat-1-planting-claws.jpg',
    name: 'Planting Claws',
    slug: 'planting-claws',
    code: 'CAT-CLAW',
    description: 'Genuine RH & LH paddy transplanter planting claws, tips, springs and mounting bolts.',
    icon: 'gear',
    accentColor: '#009140',
    sortOrder: 1,
    isFeatured: true,
    subcategories: [
      {
        file: 'sub-01-rh-assy-claws.jpg',
        name: 'RH Assy Claws',
        slug: 'rh-assy-claws',
        code: 'SUB-CLAW-RH',
        description: 'Right-hand planting claw assemblies for 4-row, 6-row & 8-row paddy transplanters.',
        implementType: '6-Row / 8-Row Paddy Transplanter',
        minHPRange: '12-25 HP',
        sortOrder: 1,
      },
      {
        file: 'sub-02-lh-assy-claws.jpg',
        name: 'LH Assy Claws',
        slug: 'lh-assy-claws',
        code: 'SUB-CLAW-LH',
        description: 'Left-hand planting claw assemblies precision forged for wet paddy soil.',
        implementType: '6-Row / 8-Row Paddy Transplanter',
        minHPRange: '12-25 HP',
        sortOrder: 2,
      },
      {
        file: 'sub-03-claw-tips-springs.jpg',
        name: 'Claw Tips & Springs',
        slug: 'claw-tips-springs',
        code: 'SUB-CLAW-TIP',
        description: 'Hardened stainless replacement claw needles, tension springs and lock pins.',
        implementType: 'Universal Transplanter Head',
        minHPRange: 'All Models',
        sortOrder: 3,
      },
    ],
  },
  {
    file: 'cat-2-planting-arms.jpg',
    name: 'Planting Arms',
    slug: 'planting-arms',
    code: 'CAT-ARM',
    description: 'Rotary planting arms, oil-tight housings, eccentric bushings and pivot pins.',
    icon: 'layers',
    accentColor: '#8f1f78',
    sortOrder: 2,
    isFeatured: true,
    subcategories: [
      {
        file: 'sub-04-rotary-planting-arms.jpg',
        name: 'Rotary Planting Arms',
        slug: 'rotary-planting-arms',
        code: 'SUB-ARM-ROT',
        description: 'Complete rotary planting arm assemblies for high-speed paddy transplanting.',
        implementType: 'Rotary Crank Drive',
        minHPRange: '15-25 HP',
        sortOrder: 1,
      },
      {
        file: 'sub-05-arm-bushings-pins.jpg',
        name: 'Arm Bushings & Pins',
        slug: 'arm-bushings-pins',
        code: 'SUB-ARM-BUSH',
        description: 'Wear-resistant bronze bushings, needle bearings and hardened pivot pins.',
        implementType: 'Rotary Planting Arm',
        minHPRange: 'All Models',
        sortOrder: 2,
      },
      {
        file: 'sub-06-arm-housing-kits.jpg',
        name: 'Arm Housing Kits',
        slug: 'arm-housing-kits',
        code: 'SUB-ARM-HSG',
        description: 'Cast aluminium arm cases, dust covers and waterproof gasket kits.',
        implementType: 'Rotary Planting Arm',
        minHPRange: 'All Models',
        sortOrder: 3,
      },
    ],
  },
  {
    file: 'cat-3-shafts-joints.jpg',
    name: 'Shafts & Joints',
    slug: 'shafts-joints',
    code: 'CAT-SHFT',
    description: 'PTO drive shafts, bevel gears, universal joints, couplers and waterproof oil seals.',
    icon: 'truck',
    accentColor: '#0284c7',
    sortOrder: 3,
    isFeatured: true,
    subcategories: [
      {
        file: 'sub-07-drive-shafts.jpg',
        name: 'Drive Shafts',
        slug: 'drive-shafts',
        code: 'SUB-SHFT-DRV',
        description: 'Precision splined hex and round drive shafts for transplanter gearboxes.',
        implementType: 'Gearbox PTO Drive',
        minHPRange: '12-30 HP',
        sortOrder: 1,
      },
      {
        file: 'sub-08-universal-joints.jpg',
        name: 'Universal Joints & Couplers',
        slug: 'universal-joints-couplers',
        code: 'SUB-SHFT-UJ',
        description: 'Heavy-duty cross joints, yokes and quick-lock shaft couplers.',
        implementType: 'Spline Coupler',
        minHPRange: '12-30 HP',
        sortOrder: 2,
      },
      {
        file: 'sub-09-oil-seals-bearings.jpg',
        name: 'Oil Seals & Bearings',
        slug: 'oil-seals-bearings',
        code: 'SUB-SHFT-SEAL',
        description: 'Double-lip mudproof oil seals and deep-groove ball bearings.',
        implementType: 'Wetland Sealed Hub',
        minHPRange: 'All Models',
        sortOrder: 3,
      },
    ],
  },
  {
    file: 'cat-4-push-mechanism.jpg',
    name: 'Push Mechanism',
    slug: 'push-mechanism',
    code: 'CAT-PUSH',
    description: 'Seedling push rods, forks, cam levers and return springs for accurate mat feeding.',
    icon: 'box',
    accentColor: '#d97706',
    sortOrder: 4,
    isFeatured: true,
    subcategories: [
      {
        file: 'sub-10-push-rods-forks.jpg',
        name: 'Push Rods & Forks',
        slug: 'push-rods-forks',
        code: 'SUB-PUSH-ROD',
        description: 'Chrome-plated seedling push rods and ejector forks for clean seedling release.',
        implementType: 'Transplanter Push Unit',
        minHPRange: 'All Models',
        sortOrder: 1,
      },
      {
        file: 'sub-11-cam-levers.jpg',
        name: 'Cam & Lever Assemblies',
        slug: 'cam-lever-assemblies',
        code: 'SUB-PUSH-CAM',
        description: 'Hardened push cams, rocker arms and roller followers.',
        implementType: 'Transplanter Push Unit',
        minHPRange: 'All Models',
        sortOrder: 2,
      },
      {
        file: 'sub-12-return-springs.jpg',
        name: 'Return Springs',
        slug: 'return-springs',
        code: 'SUB-PUSH-SPR',
        description: 'High-cycle tempered steel push return springs and retainers.',
        implementType: 'Transplanter Push Unit',
        minHPRange: 'All Models',
        sortOrder: 3,
      },
    ],
  },
];

function isUntouchedSeedRow(row) {
  if (!row || row.deletedAt) return false;
  const createdMs = row.createdAt ? new Date(row.createdAt).getTime() : 0;
  const updatedMs = row.updatedAt ? new Date(row.updatedAt).getTime() : 0;
  return Math.abs(updatedMs - createdMs) < 5000;
}

async function backfillUntouchedSeedImages(prisma) {
  let updatedCats = 0;
  let updatedSubs = 0;

  for (const cat of SEED_CATEGORIES) {
    const existingCat = await prisma.category.findUnique({
      where: { slug: cat.slug },
      select: { id: true, name: true, imageMime: true, imageSizeBytes: true, deletedAt: true, createdAt: true, updatedAt: true },
    });

    if (
      existingCat &&
      isUntouchedSeedRow(existingCat) &&
      (!existingCat.imageMime || (existingCat.imageMime === 'image/png' && (existingCat.imageSizeBytes ?? 0) < 8000))
    ) {
      const catImg = loadValidatedAsset(CAT_ASSETS_DIR, cat.file, `category "${cat.name}"`);
      await prisma.category.update({
        where: { id: existingCat.id },
        data: {
          imageUrl: null,
          imageData: catImg.buffer,
          imageMime: catImg.mime,
          imageWidth: catImg.width,
          imageHeight: catImg.height,
          imageSizeBytes: catImg.sizeBytes,
        },
      });
      updatedCats += 1;
      console.log(`🖼️  Upgraded category #${existingCat.id} "${existingCat.name}" image -> 512×512 JPEG`);
    }

    for (const sub of cat.subcategories) {
      const existingSub = await prisma.subcategory.findUnique({
        where: { slug: sub.slug },
        select: { id: true, name: true, imageMime: true, deletedAt: true, createdAt: true, updatedAt: true },
      });

      if (existingSub && isUntouchedSeedRow(existingSub) && !existingSub.imageMime) {
        const subImg = loadValidatedAsset(SUB_ASSETS_DIR, sub.file, `subcategory "${sub.name}"`);
        await prisma.subcategory.update({
          where: { id: existingSub.id },
          data: {
            imageUrl: null,
            imageData: subImg.buffer,
            imageMime: subImg.mime,
            imageWidth: subImg.width,
            imageHeight: subImg.height,
            imageSizeBytes: subImg.sizeBytes,
          },
        });
        updatedSubs += 1;
        console.log(`   🖼️  Added subcategory #${existingSub.id} "${existingSub.name}" image -> 512×512 JPEG`);
      }
    }
  }

  return { updatedCats, updatedSubs };
}

async function main() {
  const prisma = getPrisma();
  const force = process.argv.includes('--force');

  const existingCount = await prisma.category.count({ where: { deletedAt: null } });
  if (existingCount > 0 && !force) {
    const { updatedCats, updatedSubs } = await backfillUntouchedSeedImages(prisma);
    if (updatedCats === 0 && updatedSubs === 0) {
      console.log(`ℹ️  Categories already seeded (${existingCount} category record(s)). Skipping. Pass --force to refresh seeded items.`);
    } else {
      console.log(`✅ Backfilled images for ${updatedCats} category(s) and ${updatedSubs} subcategory(s) without overwriting manual edits.`);
    }
    return;
  }

  const defaultBrand = await prisma.brand.findFirst({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    select: { id: true },
  });

  for (const cat of SEED_CATEGORIES) {
    const catImg = loadValidatedAsset(CAT_ASSETS_DIR, cat.file, `category "${cat.name}"`);
    const catImageFields = {
      imageUrl: null,
      imageData: catImg.buffer,
      imageMime: catImg.mime,
      imageWidth: catImg.width,
      imageHeight: catImg.height,
      imageSizeBytes: catImg.sizeBytes,
    };

    const savedCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      create: {
        brandId: defaultBrand?.id ?? null,
        name: cat.name,
        slug: cat.slug,
        code: cat.code,
        description: cat.description,
        icon: cat.icon,
        accentColor: cat.accentColor,
        sortOrder: cat.sortOrder,
        isFeatured: cat.isFeatured,
        isActive: true,
        ...catImageFields,
      },
      update: {
        name: cat.name,
        description: cat.description,
        icon: cat.icon,
        accentColor: cat.accentColor,
        sortOrder: cat.sortOrder,
        isFeatured: cat.isFeatured,
        isActive: true,
        deletedAt: null,
        ...catImageFields,
      },
      select: { id: true, name: true, slug: true, imageWidth: true, imageHeight: true, imageSizeBytes: true },
    });

    console.log(
      `✅ Seeded category #${savedCat.id}: "${savedCat.name}" (${savedCat.imageWidth}×${savedCat.imageHeight} 1:1, ${(savedCat.imageSizeBytes / 1024).toFixed(1)} KB)`
    );

    for (const sub of cat.subcategories) {
      const subImg = loadValidatedAsset(SUB_ASSETS_DIR, sub.file, `subcategory "${sub.name}"`);
      const subImageFields = {
        imageUrl: null,
        imageData: subImg.buffer,
        imageMime: subImg.mime,
        imageWidth: subImg.width,
        imageHeight: subImg.height,
        imageSizeBytes: subImg.sizeBytes,
      };

      const savedSub = await prisma.subcategory.upsert({
        where: { slug: sub.slug },
        create: {
          categoryId: savedCat.id,
          name: sub.name,
          slug: sub.slug,
          code: sub.code,
          description: sub.description,
          implementType: sub.implementType,
          minHPRange: sub.minHPRange,
          sortOrder: sub.sortOrder,
          isActive: true,
          ...subImageFields,
        },
        update: {
          categoryId: savedCat.id,
          name: sub.name,
          description: sub.description,
          implementType: sub.implementType,
          minHPRange: sub.minHPRange,
          sortOrder: sub.sortOrder,
          isActive: true,
          deletedAt: null,
          ...subImageFields,
        },
        select: { id: true, name: true, imageWidth: true, imageHeight: true, imageSizeBytes: true },
      });
      console.log(
        `   ↳ subcategory #${savedSub.id}: "${savedSub.name}" (${savedSub.imageWidth}×${savedSub.imageHeight} 1:1, ${(savedSub.imageSizeBytes / 1024).toFixed(1)} KB)`
      );
    }
  }
}

main()
  .catch((error) => {
    console.error('❌ Category seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
