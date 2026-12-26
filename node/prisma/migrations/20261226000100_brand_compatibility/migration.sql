-- CreateTable
CREATE TABLE `compatibility_models` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `brand_id` BIGINT UNSIGNED NOT NULL,
    `name` VARCHAR(120) NOT NULL,
    `model_code` VARCHAR(60) NOT NULL,
    `horse_power` INTEGER NOT NULL,
    `drive_type` VARCHAR(3) NOT NULL,
    `pto_rpm` INTEGER NOT NULL,
    `hitch_category` VARCHAR(5) NOT NULL,
    `price` DECIMAL(14, 2) NOT NULL,
    `image_url` VARCHAR(500) NULL,

    UNIQUE INDEX `compatibility_models_model_code_key`(`model_code`),
    UNIQUE INDEX `compatibility_models_brand_id_name_key`(`brand_id`, `name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `compatibility_rules` (
    `model_id` BIGINT UNSIGNED NOT NULL,
    `subcategory_id` BIGINT UNSIGNED NOT NULL,
    `status` VARCHAR(20) NOT NULL,

    INDEX `compatibility_rules_subcategory_id_idx`(`subcategory_id`),
    PRIMARY KEY (`model_id`, `subcategory_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `compatibility_models` ADD CONSTRAINT `compatibility_models_brand_id_fkey` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `compatibility_rules` ADD CONSTRAINT `compatibility_rules_model_id_fkey` FOREIGN KEY (`model_id`) REFERENCES `compatibility_models`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `compatibility_rules` ADD CONSTRAINT `compatibility_rules_subcategory_id_fkey` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
