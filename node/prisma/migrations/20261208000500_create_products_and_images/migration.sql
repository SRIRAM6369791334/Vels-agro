-- CreateTable: products (Direct Products Only — No Variants; Brand -> Category -> Subcategory -> Product)
CREATE TABLE `products` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `brand_id` BIGINT UNSIGNED NULL,
    `category_id` BIGINT UNSIGNED NOT NULL,
    `subcategory_id` BIGINT UNSIGNED NULL,
    `sku` VARCHAR(60) NOT NULL,
    `part_number` VARCHAR(80) NULL,
    `model_code` VARCHAR(80) NULL,
    `name` VARCHAR(200) NOT NULL,
    `slug` VARCHAR(220) NOT NULL,
    `description` TEXT NULL,
    `specifications` JSON NULL,
    `compatible_models` TEXT NULL,
    `search_text` TEXT NOT NULL,
    `hsn_code` VARCHAR(16) NULL,
    `mrp` DECIMAL(12, 2) NOT NULL,
    `selling_price` DECIMAL(12, 2) NOT NULL,
    `wholesale_price` DECIMAL(12, 2) NULL,
    `cost_price` DECIMAL(12, 2) NULL,
    `gst_rate` DECIMAL(5, 2) NOT NULL DEFAULT 18.00,
    `stock_qty` INTEGER NOT NULL DEFAULT 0,
    `low_stock_threshold` INTEGER NOT NULL DEFAULT 5,
    `weight_kg` DECIMAL(8, 3) NOT NULL DEFAULT 1.000,
    `length_cm` DECIMAL(8, 2) NOT NULL DEFAULT 10.00,
    `width_cm` DECIMAL(8, 2) NOT NULL DEFAULT 10.00,
    `height_cm` DECIMAL(8, 2) NOT NULL DEFAULT 10.00,
    `is_returnable` BOOLEAN NOT NULL DEFAULT true,
    `return_window_days` INTEGER NULL DEFAULT 7,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_featured` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `deleted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `products_sku_key`(`sku`),
    UNIQUE INDEX `products_slug_key`(`slug`),
    INDEX `products_brand_id_is_active_sort_order_idx`(`brand_id`, `is_active`, `sort_order`),
    INDEX `products_category_id_subcategory_id_is_active_idx`(`category_id`, `subcategory_id`, `is_active`),
    INDEX `products_is_active_selling_price_idx`(`is_active`, `selling_price`),
    INDEX `products_is_featured_is_active_idx`(`is_featured`, `is_active`),
    INDEX `products_part_number_idx`(`part_number`),
    INDEX `products_deleted_at_idx`(`deleted_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `products_brand_id_fkey` FOREIGN KEY (`brand_id`) REFERENCES `brands`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `products_category_id_fkey` FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `products_subcategory_id_fkey` FOREIGN KEY (`subcategory_id`) REFERENCES `subcategories`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: product_images
CREATE TABLE `product_images` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `image_url` VARCHAR(500) NULL,
    `image_data` MEDIUMBLOB NULL,
    `image_mime` VARCHAR(50) NULL,
    `image_width` INTEGER NULL,
    `image_height` INTEGER NULL,
    `image_size_bytes` INTEGER NULL,
    `sort_order` INTEGER NOT NULL DEFAULT 0,
    `is_primary` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    INDEX `product_images_product_id_sort_order_idx`(`product_id`, `sort_order`),
    PRIMARY KEY (`id`),
    CONSTRAINT `product_images_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: stock_movements
CREATE TABLE `stock_movements` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `movement_type` VARCHAR(30) NOT NULL,
    `quantity_change` INTEGER NOT NULL,
    `balance_before` INTEGER NOT NULL,
    `balance_after` INTEGER NOT NULL,
    `reason` VARCHAR(255) NOT NULL,
    `reference` VARCHAR(120) NULL,
    `created_by_type` VARCHAR(20) NULL,
    `created_by_id` BIGINT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `stock_movements_product_id_created_at_idx`(`product_id`, `created_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `stock_movements_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
