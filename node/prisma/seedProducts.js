import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';
import { validateCategoryDataUrl } from '../src/utils/categoryImage.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROD_ASSETS_DIR = path.join(__dirname, 'seed-assets', 'products');

function loadProductAsset(filename, label) {
  const filePath = path.join(PROD_ASSETS_DIR, filename);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing product seed image: ${filePath}`);
  }
  const rawBytes = fs.readFileSync(filePath);
  const ext = path.extname(filename).toLowerCase();
  const mime = ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
  const dataUrl = `data:${mime};base64,${rawBytes.toString('base64')}`;
  const check = validateCategoryDataUrl(dataUrl);
  if (!check.ok) {
    throw new Error(`Invalid product 1:1 image (${label}): ${check.error}`);
  }
  return check;
}

const SEED_PRODUCTS = [
  {
    sku: 'VA-CLW-001',
    partNumber: '5T051-53110',
    modelCode: 'SPV-6MD / NSPU-68C',
    name: 'Vels Titanium RH Planting Claw Assembly',
    slug: 'vels-titanium-rh-planting-claw-assembly-va-clw-001',
    categorySlug: 'planting-claws',
    subcategorySlug: 'rh-assy-claws',
    description:
      'Precision drop-forged right-hand planting claw assembly engineered for 6-row & 8-row paddy transplanters.',
    specifications: [
      { label: 'Material', value: 'Boron & Stainless Tip Alloy' },
      { label: 'Fitment', value: 'Kubota SPV-6MD / NSPU-68C / Vels 6R' },
      { label: 'Hardness', value: '52-55 HRC Tip Treatment' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, Kubota NSPU-68C, Yanmar VP6D',
    hsnCode: '84329090',
    mrp: 1450.0,
    sellingPrice: 1180.0,
    wholesalePrice: 980.0,
    costPrice: 760.0,
    gstRate: 12.0,
    stockQty: 120,
    lowStockThreshold: 15,
    weightKg: 0.42,
    lengthCm: 18.0,
    widthCm: 8.0,
    heightCm: 4.5,
    sortOrder: 1,
    isFeatured: true,
    imageFiles: ['prod-1-rh-claw.jpg', 'prod-2-lh-claw.jpg'],
  },
  {
    sku: 'VA-CLW-002',
    partNumber: '5T051-53120',
    modelCode: 'SPV-6MD / NSPU-68C',
    name: 'Vels Forged LH Planting Claw Assembly',
    slug: 'vels-forged-lh-planting-claw-assembly-va-clw-002',
    categorySlug: 'planting-claws',
    subcategorySlug: 'lh-assy-claws',
    description: 'Heavy-duty left-hand planting claw with anti-clog geometry for deep wet paddy soils.',
    specifications: [
      { label: 'Material', value: 'Tempered Carbon Steel' },
      { label: 'Row Side', value: 'Left Hand (LH)' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, NSPU-68C, VST 8-Row',
    hsnCode: '84329090',
    mrp: 1450.0,
    sellingPrice: 1180.0,
    wholesalePrice: 980.0,
    costPrice: 760.0,
    gstRate: 12.0,
    stockQty: 95,
    lowStockThreshold: 15,
    weightKg: 0.42,
    lengthCm: 18.0,
    widthCm: 8.0,
    heightCm: 4.5,
    sortOrder: 2,
    isFeatured: true,
    imageFiles: ['prod-2-lh-claw.jpg'],
  },
  {
    sku: 'VA-ARM-001',
    partNumber: '5T051-51202',
    modelCode: 'NSPU-68C / SPV',
    name: 'Vels High-Speed Rotary Planting Arm Case',
    slug: 'vels-high-speed-rotary-planting-arm-case-va-arm-001',
    categorySlug: 'planting-arms',
    subcategorySlug: 'rotary-planting-arms',
    description:
      'Dynamically balanced rotary planting arm housing with factory-pressed needle bearings and double-lip oil seal.',
    specifications: [
      { label: 'Housing', value: 'Die-Cast Aluminium Alloy' },
      { label: 'RPM Rating', value: 'Up to 650 Strokes/min' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, NSPU-68C',
    hsnCode: '84329090',
    mrp: 4850.0,
    sellingPrice: 4190.0,
    wholesalePrice: 3650.0,
    costPrice: 2950.0,
    gstRate: 18.0,
    stockQty: 38,
    lowStockThreshold: 6,
    weightKg: 1.85,
    lengthCm: 28.0,
    widthCm: 14.0,
    heightCm: 12.0,
    sortOrder: 3,
    isFeatured: true,
    imageFiles: ['prod-3-arm-case.jpg', 'prod-4-bushings-pins.jpg'],
  },
  {
    sku: 'VA-ARM-002',
    partNumber: '5T051-51340',
    modelCode: 'ARM-BUSH-4PC',
    name: 'Vels Eccentric Bushing & Pivot Pin Kit',
    slug: 'vels-eccentric-bushing-pivot-pin-kit-va-arm-002',
    categorySlug: 'planting-arms',
    subcategorySlug: 'arm-bushings-pins',
    description:
      'Precision-machined phosphor bronze bushings, hardened pivot pins, and brass grease nipples for rotary planting arms.',
    specifications: [
      { label: 'Kit Contents', value: '4 Bushings + 4 Pivot Pins + 4 Grease Nipples' },
      { label: 'Alloy', value: 'SAE 660 Phosphor Bronze' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, NSPU-68C, Yanmar VP6D',
    hsnCode: '84833000',
    mrp: 980.0,
    sellingPrice: 790.0,
    wholesalePrice: 660.0,
    costPrice: 480.0,
    gstRate: 18.0,
    stockQty: 84,
    lowStockThreshold: 12,
    weightKg: 0.48,
    lengthCm: 14.0,
    widthCm: 10.0,
    heightCm: 4.0,
    sortOrder: 4,
    isFeatured: false,
    imageFiles: ['prod-4-bushings-pins.jpg'],
  },
  {
    sku: 'VA-SHF-001',
    partNumber: '5T051-41150',
    modelCode: '6-SPLINE',
    name: 'Vels Splined Planting Drive Shaft',
    slug: 'vels-splined-planting-drive-shaft-va-shf-001',
    categorySlug: 'shafts-joints',
    subcategorySlug: 'drive-shafts',
    description: 'Induction-hardened transmission drive shaft for zero-backlash rotary arm synchronization.',
    specifications: [
      { label: 'Steel Grade', value: '20MnCr5 Case Hardened' },
      { label: 'Spline Profile', value: '6-Spline Precision Ground' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, Yanmar VP6D',
    hsnCode: '84831099',
    mrp: 2950.0,
    sellingPrice: 2490.0,
    wholesalePrice: 2150.0,
    costPrice: 1700.0,
    gstRate: 18.0,
    stockQty: 44,
    lowStockThreshold: 8,
    weightKg: 1.45,
    lengthCm: 42.0,
    widthCm: 6.0,
    heightCm: 6.0,
    sortOrder: 5,
    isFeatured: false,
    imageFiles: ['prod-5-drive-shaft.jpg'],
  },
  {
    sku: 'VA-SEAL-001',
    partNumber: '5T051-51900',
    modelCode: 'OIL-KIT-6R',
    name: 'Vels Arm Case Oil Seal & Bearing Overhaul Kit',
    slug: 'vels-arm-case-oil-seal-bearing-kit-va-seal-001',
    categorySlug: 'shafts-joints',
    subcategorySlug: 'oil-seals-bearings',
    description: 'Complete seasonal overhaul seal & double-sealed bearing kit for 6-row & 8-row planting arm housings.',
    specifications: [
      { label: 'Seal Type', value: 'FKM Double-Lip Mud-Shielded' },
      { label: 'Bearings', value: 'Chrome-Steel 2RS Sealed' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, NSPU-68C',
    hsnCode: '84821090',
    mrp: 1650.0,
    sellingPrice: 1390.0,
    wholesalePrice: 1180.0,
    costPrice: 880.0,
    gstRate: 18.0,
    stockQty: 62,
    lowStockThreshold: 10,
    weightKg: 0.55,
    lengthCm: 15.0,
    widthCm: 15.0,
    heightCm: 6.0,
    sortOrder: 6,
    isFeatured: true,
    imageFiles: ['prod-6-oil-seal-kit.jpg'],
  },
  {
    sku: 'VA-PSH-001',
    partNumber: '5T051-53410',
    modelCode: 'FEED-ROD',
    name: 'Vels Seedling Push Rod & Fork Kit',
    slug: 'vels-seedling-push-rod-fork-kit-va-psh-001',
    categorySlug: 'push-mechanism',
    subcategorySlug: 'push-rods-forks',
    description: 'Wear-resistant push rod & nylon-tipped fork kit ensuring clean mat separation at high planting speeds.',
    specifications: [
      { label: 'Kit Contents', value: '2 Push Rods + 2 Nylon Forks + E-Clips' },
      { label: 'Coating', value: 'Hard Chrome Plated' },
    ],
    compatibleModels: 'All Vels 6-Row & 8-Row Paddy Transplanters',
    hsnCode: '84329090',
    mrp: 780.0,
    sellingPrice: 640.0,
    wholesalePrice: 520.0,
    costPrice: 390.0,
    gstRate: 12.0,
    stockQty: 150,
    lowStockThreshold: 20,
    weightKg: 0.25,
    lengthCm: 16.0,
    widthCm: 5.0,
    heightCm: 4.0,
    sortOrder: 7,
    isFeatured: false,
    imageFiles: ['prod-7-push-rod.jpg', 'prod-8-cam-lever.jpg'],
  },
  {
    sku: 'VA-CAM-001',
    partNumber: '5T051-53520',
    modelCode: 'CAM-SPR-SET',
    name: 'Vels Hardened Cam Lever & Return Spring Set',
    slug: 'vels-hardened-cam-lever-return-spring-set-va-cam-001',
    categorySlug: 'push-mechanism',
    subcategorySlug: 'cam-levers',
    description: 'Forged cam actuator lever paired with twin stainless tension return springs for accurate seedling stroke reset.',
    specifications: [
      { label: 'Lever Material', value: 'Forged Chrome-Moly Steel' },
      { label: 'Springs', value: '2x SS304 High-Tension Coils' },
    ],
    compatibleModels: 'Vels 6R, Kubota SPV-6MD, NSPU-68C',
    hsnCode: '84329090',
    mrp: 890.0,
    sellingPrice: 720.0,
    wholesalePrice: 590.0,
    costPrice: 430.0,
    gstRate: 12.0,
    stockQty: 74,
    lowStockThreshold: 12,
    weightKg: 0.34,
    lengthCm: 14.0,
    widthCm: 8.0,
    heightCm: 3.5,
    sortOrder: 8,
    isFeatured: true,
    imageFiles: ['prod-8-cam-lever.jpg'],
  },
];

async function main() {
  const prisma = getPrisma();
  const force = process.argv.includes('--force');

  const existingCount = await prisma.product.count({ where: { deletedAt: null } });
  const refreshImages = force || (existingCount > 0 && existingCount < SEED_PRODUCTS.length);
  if (existingCount >= SEED_PRODUCTS.length && !force) {
    console.log(`ℹ️  Products already seeded (${existingCount} product(s)). Skipping. Pass --force to refresh.`);
    return;
  }

  const velsBrand = await prisma.brand.findFirst({
    where: { deletedAt: null },
    orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    select: { id: true, name: true },
  });

  const categories = await prisma.category.findMany({
    where: { deletedAt: null },
    select: {
      id: true,
      brandId: true,
      name: true,
      slug: true,
      subcategories: { select: { id: true, name: true, slug: true } },
    },
  });
  if (categories.length === 0) {
    console.warn('⚠️  No active categories found; skipping product seed.');
    return;
  }

  const catBySlug = new Map(categories.map((c) => [c.slug, c]));

  let inserted = 0;
  for (const item of SEED_PRODUCTS) {
    const category = catBySlug.get(item.categorySlug) || categories[0];
    const sub =
      category.subcategories?.find((s) => s.slug === item.subcategorySlug) || category.subcategories?.[0] || null;
    const brandId = velsBrand?.id ?? category.brandId ?? null;
    const brandName = velsBrand?.name ?? 'Vels';

    const searchText = [
      brandName,
      item.name,
      item.sku,
      item.partNumber,
      item.modelCode,
      item.compatibleModels,
      category.name,
      sub?.name,
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    const imageCreates = item.imageFiles.map((file, idx) => {
      const img = loadProductAsset(file, item.name);
      return {
        imageData: img.buffer,
        imageMime: img.mime,
        imageWidth: img.width,
        imageHeight: img.height,
        imageSizeBytes: img.sizeBytes,
        sortOrder: idx,
        isPrimary: idx === 0,
      };
    });

    const created = await prisma.product.upsert({
      where: { sku: item.sku },
      update: {
        brandId,
        categoryId: category.id,
        subcategoryId: sub?.id ?? null,
        partNumber: item.partNumber,
        modelCode: item.modelCode,
        name: item.name,
        slug: item.slug,
        description: item.description,
        specifications: item.specifications,
        compatibleModels: item.compatibleModels,
        searchText: `${searchText} ${searchText.replace(/\s+/g, '')}`,
        hsnCode: item.hsnCode,
        mrp: item.mrp,
        sellingPrice: item.sellingPrice,
        wholesalePrice: item.wholesalePrice,
        costPrice: item.costPrice,
        gstRate: item.gstRate,
        stockQty: item.stockQty,
        lowStockThreshold: item.lowStockThreshold,
        weightKg: item.weightKg,
        lengthCm: item.lengthCm,
        widthCm: item.widthCm,
        heightCm: item.heightCm,
        sortOrder: item.sortOrder,
        isFeatured: item.isFeatured,
        isActive: true,
        deletedAt: null,
      },
      create: {
        brandId,
        categoryId: category.id,
        subcategoryId: sub?.id ?? null,
        sku: item.sku,
        partNumber: item.partNumber,
        modelCode: item.modelCode,
        name: item.name,
        slug: item.slug,
        description: item.description,
        specifications: item.specifications,
        compatibleModels: item.compatibleModels,
        searchText: `${searchText} ${searchText.replace(/\s+/g, '')}`,
        hsnCode: item.hsnCode,
        mrp: item.mrp,
        sellingPrice: item.sellingPrice,
        wholesalePrice: item.wholesalePrice,
        costPrice: item.costPrice,
        gstRate: item.gstRate,
        stockQty: item.stockQty,
        lowStockThreshold: item.lowStockThreshold,
        weightKg: item.weightKg,
        lengthCm: item.lengthCm,
        widthCm: item.widthCm,
        heightCm: item.heightCm,
        sortOrder: item.sortOrder,
        isFeatured: item.isFeatured,
        isActive: true,
        images: { create: imageCreates },
      },
      select: { id: true, stockQty: true },
    });

    if (refreshImages) {
      await prisma.productImage.deleteMany({ where: { productId: created.id } });
      await prisma.productImage.createMany({
        data: imageCreates.map((img) => ({ productId: created.id, ...img })),
      });
    }

    const existingMoves = await prisma.stockMovement.count({ where: { productId: created.id } });
    if (existingMoves === 0 && created.stockQty > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: created.id,
          movementType: 'STOCK_IN',
          quantityChange: created.stockQty,
          balanceBefore: 0,
          balanceAfter: created.stockQty,
          reason: 'Initial seeded inventory',
          createdByType: 'SYSTEM',
        },
      });
    }

    inserted += 1;
    console.log(`✅ Seeded [${brandName}] -> [${category.name}] -> [${sub?.name || 'General'}]: ${item.name} (${imageCreates.length} 1:1 image(s))`);
  }

  console.log(`\n🎉 Seeded ${inserted} product(s) into DB.`);
}

main()
  .catch((err) => {
    console.error('❌ Failed to seed products:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
