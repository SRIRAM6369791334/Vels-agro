import zlib from 'node:zlib';
import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';
import { validateCategoryDataUrl } from '../src/utils/categoryImage.js';

dotenv.config();

/** Build a valid 512x512 (1:1) PNG icon badge with soft tinted background + centered ring emblem. */
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c ^= buf[i];
    for (let k = 0; k < 8; k += 1) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function generateSquarePng(size, bgHex, fgHex) {
  const [bgR, bgG, bgB] = hexToRgb(bgHex);
  const [fgR, fgG, fgB] = hexToRgb(fgHex);
  const raw = Buffer.alloc((size * 3 + 1) * size);
  const cx = size / 2;
  const cy = size / 2;
  const outerR = size * 0.34;
  const innerR = size * 0.22;
  const coreR = size * 0.1;

  for (let y = 0; y < size; y += 1) {
    const rowStart = y * (size * 3 + 1);
    raw[rowStart] = 0; // filter type None
    for (let x = 0; x < size; x += 1) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      const isEmblem = (dist <= outerR && dist >= innerR) || dist <= coreR;
      const px = rowStart + 1 + x * 3;
      if (isEmblem) {
        raw[px] = fgR;
        raw[px + 1] = fgG;
        raw[px + 2] = fgB;
      } else {
        raw[px] = bgR;
        raw[px + 1] = bgG;
        raw[px + 2] = bgB;
      }
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}

const SEED_CATEGORIES = [
  {
    name: 'Planting Claws',
    slug: 'planting-claws',
    code: 'CAT-CLAW',
    description: 'Genuine RH & LH paddy transplanter planting claws, tips, springs and mounting bolts.',
    icon: 'gear',
    accentColor: '#009140',
    bgTint: '#e8f5ee',
    sortOrder: 1,
    isFeatured: true,
    subcategories: [
      {
        name: 'RH Assy Claws',
        slug: 'rh-assy-claws',
        code: 'SUB-CLAW-RH',
        description: 'Right-hand planting claw assemblies for 4-row, 6-row & 8-row paddy transplanters.',
        implementType: '6-Row / 8-Row Paddy Transplanter',
        minHPRange: '12-25 HP',
        sortOrder: 1,
      },
      {
        name: 'LH Assy Claws',
        slug: 'lh-assy-claws',
        code: 'SUB-CLAW-LH',
        description: 'Left-hand planting claw assemblies precision forged for wet paddy soil.',
        implementType: '6-Row / 8-Row Paddy Transplanter',
        minHPRange: '12-25 HP',
        sortOrder: 2,
      },
      {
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
    name: 'Planting Arms',
    slug: 'planting-arms',
    code: 'CAT-ARM',
    description: 'Rotary planting arms, oil-tight housings, eccentric bushings and pivot pins.',
    icon: 'layers',
    accentColor: '#8f1f78',
    bgTint: '#f7ebf4',
    sortOrder: 2,
    isFeatured: true,
    subcategories: [
      {
        name: 'Rotary Planting Arms',
        slug: 'rotary-planting-arms',
        code: 'SUB-ARM-ROT',
        description: 'Complete rotary planting arm assemblies for high-speed paddy transplanting.',
        implementType: 'Rotary Crank Drive',
        minHPRange: '15-25 HP',
        sortOrder: 1,
      },
      {
        name: 'Arm Bushings & Pins',
        slug: 'arm-bushings-pins',
        code: 'SUB-ARM-BUSH',
        description: 'Wear-resistant bronze bushings, needle bearings and hardened pivot pins.',
        implementType: 'Rotary Planting Arm',
        minHPRange: 'All Models',
        sortOrder: 2,
      },
      {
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
    name: 'Shafts & Joints',
    slug: 'shafts-joints',
    code: 'CAT-SHFT',
    description: 'PTO drive shafts, bevel gears, universal joints, couplers and waterproof oil seals.',
    icon: 'truck',
    accentColor: '#0284c7',
    bgTint: '#e6f3fb',
    sortOrder: 3,
    isFeatured: true,
    subcategories: [
      {
        name: 'Drive Shafts',
        slug: 'drive-shafts',
        code: 'SUB-SHFT-DRV',
        description: 'Precision splined hex and round drive shafts for transplanter gearboxes.',
        implementType: 'Gearbox PTO Drive',
        minHPRange: '12-30 HP',
        sortOrder: 1,
      },
      {
        name: 'Universal Joints & Couplers',
        slug: 'universal-joints-couplers',
        code: 'SUB-SHFT-UJ',
        description: 'Heavy-duty cross joints, yokes and quick-lock shaft couplers.',
        implementType: 'Spline Coupler',
        minHPRange: '12-30 HP',
        sortOrder: 2,
      },
      {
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
    name: 'Push Mechanism',
    slug: 'push-mechanism',
    code: 'CAT-PUSH',
    description: 'Seedling push rods, forks, cam levers and return springs for accurate mat feeding.',
    icon: 'box',
    accentColor: '#d97706',
    bgTint: '#fef4e6',
    sortOrder: 4,
    isFeatured: true,
    subcategories: [
      {
        name: 'Push Rods & Forks',
        slug: 'push-rods-forks',
        code: 'SUB-PUSH-ROD',
        description: 'Chrome-plated seedling push rods and ejector forks for clean seedling release.',
        implementType: 'Transplanter Push Unit',
        minHPRange: 'All Models',
        sortOrder: 1,
      },
      {
        name: 'Cam & Lever Assemblies',
        slug: 'cam-lever-assemblies',
        code: 'SUB-PUSH-CAM',
        description: 'Hardened push cams, rocker arms and roller followers.',
        implementType: 'Transplanter Push Unit',
        minHPRange: 'All Models',
        sortOrder: 2,
      },
      {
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

async function main() {
  const prisma = getPrisma();
  const force = process.argv.includes('--force');

  const existingCount = await prisma.category.count({ where: { deletedAt: null } });
  if (existingCount > 0 && !force) {
    console.log(`ℹ️  Categories already seeded (${existingCount} category record(s)). Skipping. Pass --force to add missing items.`);
    return;
  }

  for (const cat of SEED_CATEGORIES) {
    const pngBuffer = generateSquarePng(512, cat.bgTint, cat.accentColor);
    const dataUrl = `data:image/png;base64,${pngBuffer.toString('base64')}`;
    const imgCheck = validateCategoryDataUrl(dataUrl);
    if (!imgCheck.ok) {
      throw new Error(`Invalid generated 1:1 image for ${cat.name}: ${imgCheck.error}`);
    }

    const savedCat = await prisma.category.upsert({
      where: { slug: cat.slug },
      create: {
        name: cat.name,
        slug: cat.slug,
        code: cat.code,
        description: cat.description,
        icon: cat.icon,
        accentColor: cat.accentColor,
        imageData: imgCheck.buffer,
        imageMime: imgCheck.mime,
        imageWidth: imgCheck.width,
        imageHeight: imgCheck.height,
        imageSizeBytes: imgCheck.sizeBytes,
        sortOrder: cat.sortOrder,
        isFeatured: cat.isFeatured,
        isActive: true,
      },
      update: {
        name: cat.name,
        description: cat.description,
        accentColor: cat.accentColor,
        sortOrder: cat.sortOrder,
        isFeatured: cat.isFeatured,
        isActive: true,
        deletedAt: null,
      },
      select: { id: true, name: true, slug: true, imageWidth: true, imageHeight: true },
    });

    console.log(`✅ Seeded category #${savedCat.id}: "${savedCat.name}" (${savedCat.imageWidth}×${savedCat.imageHeight} 1:1)`);

    for (const sub of cat.subcategories) {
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
        },
        select: { id: true, name: true },
      });
      console.log(`   ↳ subcategory #${savedSub.id}: "${savedSub.name}"`);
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
