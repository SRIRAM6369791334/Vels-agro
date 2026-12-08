-- CreateTable
CREATE TABLE `brands` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(140) NOT NULL,
    `code` VARCHAR(40) NULL,
    `origin` VARCHAR(120) NULL,
    `tier` VARCHAR(20) NOT NULL DEFAULT 'OEM',
    `description` VARCHAR(500) NULL,
    `image_url` VARCHAR(500) NULL,
    `image_data` MEDIUMBLOB NULL,
    `image_mime` VARCHAR(50) NULL,
    `image_width` INTEGER NULL,
    `image_height` INTEGER NULL,
    `image_size_bytes` INTEGER NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `deleted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `brands_name_key`(`name`),
    UNIQUE INDEX `brands_slug_key`(`slug`),
    UNIQUE INDEX `brands_code_key`(`code`),
    INDEX `brands_is_active_sort_order_idx`(`is_active`, `sort_order`),
    INDEX `brands_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Single DDL statements for TiDB Cloud Serverless compatibility
ALTER TABLE `categories` ADD COLUMN `brand_id` BIGINT UNSIGNED NULL;
CREATE INDEX `categories_brand_id_is_active_sort_order_idx` ON `categories`(`brand_id`, `is_active`, `sort_order`);
ALTER TABLE `categories` ADD CONSTRAINT `categories_brand_id_fkey` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
