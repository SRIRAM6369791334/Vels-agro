-- AlterTable
ALTER TABLE `customers` ADD COLUMN `business_name` VARCHAR(150) NULL,
    ADD COLUMN `business_type` VARCHAR(40) NULL,
    ADD COLUMN `gstin` VARCHAR(15) NULL,
    ADD COLUMN `pan` VARCHAR(10) NULL;

-- AlterTable
ALTER TABLE `products` ADD COLUMN `cod_available` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `deal_ends_at` DATETIME(3) NULL,
    ADD COLUMN `discount_pct` DECIMAL(5, 2) NOT NULL DEFAULT 0,
    ADD COLUMN `highlights` JSON NULL,
    ADD COLUMN `is_deal_of_day` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `max_per_order` SMALLINT UNSIGNED NOT NULL DEFAULT 10,
    ADD COLUMN `unit` VARCHAR(20) NOT NULL DEFAULT 'Piece',
    ADD COLUMN `warranty` VARCHAR(80) NULL;

-- AlterTable
ALTER TABLE `orders` ADD COLUMN `billing_snapshot` JSON NULL,
    ADD COLUMN `buyer_gstin` VARCHAR(15) NULL;

-- AlterTable
ALTER TABLE `product_reviews` ADD COLUMN `helpful_count` INTEGER UNSIGNED NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE `review_helpful_votes` (
    `review_id` BIGINT UNSIGNED NOT NULL,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `review_helpful_votes_customer_id_idx`(`customer_id`),
    PRIMARY KEY (`review_id`, `customer_id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `return_requests` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `return_number` VARCHAR(32) NOT NULL,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `action` VARCHAR(12) NOT NULL,
    `reason` VARCHAR(120) NOT NULL,
    `comments` VARCHAR(500) NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'REQUESTED',
    `refund_amount` DECIMAL(12, 2) NULL,
    `refund_status` VARCHAR(20) NULL,
    `refund_reference` VARCHAR(64) NULL,
    `admin_note` VARCHAR(255) NULL,
    `decided_at` DATETIME(3) NULL,
    `completed_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `return_requests_return_number_key`(`return_number`),
    INDEX `return_requests_customer_id_created_at_idx`(`customer_id`, `created_at`),
    INDEX `return_requests_order_id_idx`(`order_id`),
    INDEX `return_requests_status_created_at_idx`(`status`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `return_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `return_id` BIGINT UNSIGNED NOT NULL,
    `order_item_id` BIGINT UNSIGNED NOT NULL,
    `quantity` INTEGER UNSIGNED NOT NULL,
    `amount` DECIMAL(12, 2) NOT NULL,

    INDEX `return_items_return_id_idx`(`return_id`),
    INDEX `return_items_order_item_id_idx`(`order_item_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE INDEX `products_is_deal_of_day_is_active_idx` ON `products`(`is_deal_of_day`, `is_active`);

-- CreateIndex
CREATE INDEX `products_is_active_discount_pct_idx` ON `products`(`is_active`, `discount_pct`);

-- CreateIndex
CREATE INDEX `products_is_active_rating_avg_idx` ON `products`(`is_active`, `rating_avg`);

-- AddForeignKey
ALTER TABLE `review_helpful_votes` ADD CONSTRAINT `review_helpful_votes_review_id_fkey` FOREIGN KEY (`review_id`) REFERENCES `product_reviews`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `review_helpful_votes` ADD CONSTRAINT `review_helpful_votes_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `return_requests` ADD CONSTRAINT `return_requests_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `return_requests` ADD CONSTRAINT `return_requests_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `return_items` ADD CONSTRAINT `return_items_return_id_fkey` FOREIGN KEY (`return_id`) REFERENCES `return_requests`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `return_items` ADD CONSTRAINT `return_items_order_item_id_fkey` FOREIGN KEY (`order_item_id`) REFERENCES `order_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;


-- Backfill: discount % for existing products (kept up to date by the API on every price change)
UPDATE `products` SET `discount_pct` = ROUND((`mrp` - `selling_price`) / `mrp` * 100, 2) WHERE `mrp` > 0 AND `mrp` > `selling_price`;
