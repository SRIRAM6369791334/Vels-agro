-- CreateTable
CREATE TABLE `banners` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `title` VARCHAR(120) NOT NULL,
    `subtitle` VARCHAR(200) NULL,
    `badge_text` VARCHAR(60) NULL,
    `placement` VARCHAR(30) NOT NULL DEFAULT 'HOME',
    `image_url` VARCHAR(500) NULL,
    `image_data` MEDIUMBLOB NULL,
    `image_mime` VARCHAR(50) NULL,
    `image_width` INTEGER NOT NULL DEFAULT 1200,
    `image_height` INTEGER NOT NULL DEFAULT 400,
    `image_size_bytes` INTEGER NULL,
    `button_text` VARCHAR(40) NULL,
    `link_type` VARCHAR(20) NOT NULL DEFAULT 'NONE',
    `link_target_id` VARCHAR(100) NULL,
    `deep_link` VARCHAR(500) NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `deleted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    INDEX `banners_placement_is_active_sort_order_idx`(`placement`, `is_active`, `sort_order`),
    INDEX `banners_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
