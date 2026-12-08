-- CreateTable
CREATE TABLE `categories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(140) NOT NULL,
    `code` VARCHAR(40) NULL,
    `description` VARCHAR(500) NULL,
    `icon` VARCHAR(40) NULL,
    `accent_color` VARCHAR(20) NULL,
    `image_url` VARCHAR(500) NULL,
    `image_data` MEDIUMBLOB NULL,
    `image_mime` VARCHAR(50) NULL,
    `image_width` INTEGER NULL,
    `image_height` INTEGER NULL,
    `image_size_bytes` INTEGER NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_featured` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `deleted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `categories_slug_key`(`slug`),
    UNIQUE INDEX `categories_code_key`(`code`),
    INDEX `categories_is_active_sort_order_idx`(`is_active`, `sort_order`),
    INDEX `categories_is_featured_is_active_idx`(`is_featured`, `is_active`),
    INDEX `categories_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `subcategories` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `category_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `slug` VARCHAR(140) NOT NULL,
    `code` VARCHAR(40) NULL,
    `description` VARCHAR(500) NULL,
    `implement_type` VARCHAR(120) NULL,
    `min_hp_range` VARCHAR(60) NULL,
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

    UNIQUE INDEX `subcategories_slug_key`(`slug`),
    UNIQUE INDEX `subcategories_code_key`(`code`),
    UNIQUE INDEX `subcategories_category_id_name_key`(`category_id`, `name`),
    INDEX `subcategories_category_id_is_active_sort_order_idx`(`category_id`, `is_active`, `sort_order`),
    INDEX `subcategories_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `subcategories` ADD CONSTRAINT `subcategories_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
