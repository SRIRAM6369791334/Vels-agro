import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { getPrisma, disconnectPrisma } from '../src/config/prismaClient.js';
import { validateBannerDataUrl } from '../src/utils/bannerImage.js';
import { resolveBannerDeepLink } from '../src/utils/bannerDeepLink.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ASSETS_DIR = path.join(__dirname, 'seed-assets', 'banners');

const SEED_BANNERS = [
  {
    file: 'banner-1-paddy-spares.jpg',
    mime: 'image/jpeg',
    title: 'Paddy Transplanter Spares',
    subtitle: 'Genuine claws, arms, shafts & seals',
    badgeText: 'OEM Genuine',
    placement: 'HOME',
    buttonText: 'Shop Now',
    linkType: 'CATEGORY',
    linkTargetId: 'planting-claws',
    sortOrder: 1,
    isActive: true,
  },
  {
    file: 'banner-2-deals-discount.jpg',
    mime: 'image/jpeg',
    title: 'Deals of the Day — Up to 20% Off',
    subtitle: 'Save big on RH & LH Assy Claws, bushings & wear kits',
    badgeText: '20% OFF',
    placement: 'HOME',
    buttonText: 'Grab Offer',
    linkType: 'DISCOUNT',
    linkTargetId: 'deals-of-the-day',
    sortOrder: 2,
    isActive: true,
  },
  {
    file: 'banner-3-bulk-coupon.jpg',
    mime: 'image/jpeg',
    title: 'Extra ₹500 Off on Bulk Spares',
    subtitle: 'Apply coupon KISAN500 on shafts, joints & push mechanisms',
    badgeText: 'Coupon Special',
    placement: 'HOME',
    buttonText: 'Apply Coupon',
    linkType: 'COUPON',
    linkTargetId: 'KISAN500',
    sortOrder: 3,
    isActive: true,
  },
];

async function main() {
  const prisma = getPrisma();
  const force = process.argv.includes('--force');

  const existingCount = await prisma.banner.count({
    where: { deletedAt: null },
  });

  if (existingCount > 0 && !force) {
    console.log(`ℹ️  Banners already seeded (${existingCount} active/saved banner(s)). Skipping. Pass --force to add anyway.`);
    return;
  }

  for (const item of SEED_BANNERS) {
    const filePath = path.join(ASSETS_DIR, item.file);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing banner seed image: ${filePath}`);
    }

    const rawBytes = fs.readFileSync(filePath);
    const dataUrl = `data:${item.mime};base64,${rawBytes.toString('base64')}`;
    const imgCheck = validateBannerDataUrl(dataUrl);
    if (!imgCheck.ok) {
      throw new Error(`Invalid seed banner image ${item.file}: ${imgCheck.error}`);
    }

    const linkCheck = resolveBannerDeepLink({
      linkType: item.linkType,
      linkTargetId: item.linkTargetId,
    });
    if (!linkCheck.ok) {
      throw new Error(`Invalid seed banner deep link for "${item.title}": ${linkCheck.error}`);
    }

    const created = await prisma.banner.create({
      data: {
        title: item.title,
        subtitle: item.subtitle,
        badgeText: item.badgeText,
        placement: item.placement,
        imageUrl: null,
        imageData: imgCheck.buffer,
        imageMime: imgCheck.mime,
        imageWidth: imgCheck.width,
        imageHeight: imgCheck.height,
        imageSizeBytes: imgCheck.sizeBytes,
        buttonText: item.buttonText,
        linkType: linkCheck.linkType,
        linkTargetId: linkCheck.linkTargetId,
        deepLink: linkCheck.deepLink,
        sortOrder: item.sortOrder,
        isActive: item.isActive,
      },
      select: { id: true, title: true, deepLink: true, imageWidth: true, imageHeight: true, imageSizeBytes: true },
    });

    console.log(
      `✅ Seeded banner #${created.id}: "${created.title}" (${created.imageWidth}x${created.imageHeight}, ${(created.imageSizeBytes / 1024).toFixed(1)} KB) -> ${created.deepLink}`
    );
  }
}

main()
  .catch((error) => {
    console.error('❌ Banner seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectPrisma();
  });
