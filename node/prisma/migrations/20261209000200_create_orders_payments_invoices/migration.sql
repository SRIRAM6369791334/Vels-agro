-- CreateTable: orders
CREATE TABLE `orders` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_number` VARCHAR(32) NOT NULL,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `referrer_partner_id` BIGINT UNSIGNED NULL,
    `commission_rate` DECIMAL(5, 2) NULL,
    `payment_method` VARCHAR(12) NOT NULL,
    `status` VARCHAR(25) NOT NULL DEFAULT 'PLACED',
    `items_mrp_total` DECIMAL(12, 2) NOT NULL,
    `items_total` DECIMAL(12, 2) NOT NULL,
    `coupon_code` VARCHAR(40) NULL,
    `coupon_discount_total` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `shipping_charge` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `tax_total` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `grand_total` DECIMAL(12, 2) NOT NULL,
    `shipping_rate_source` VARCHAR(20) NOT NULL DEFAULT 'STANDARD',
    `ship_name` VARCHAR(150) NOT NULL,
    `ship_phone` VARCHAR(15) NOT NULL,
    `ship_address_line` VARCHAR(255) NOT NULL,
    `ship_area` VARCHAR(150) NOT NULL,
    `ship_landmark` VARCHAR(150) NULL,
    `ship_city_district` VARCHAR(100) NOT NULL,
    `ship_state` VARCHAR(80) NOT NULL,
    `ship_pincode` CHAR(6) NOT NULL,
    `notes` VARCHAR(255) NULL,
    `courier_name` VARCHAR(100) NULL,
    `tracking_number` VARCHAR(100) NULL,
    `tracking_url` VARCHAR(500) NULL,
    `payment_due_at` DATETIME(3) NULL,
    `placed_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `confirmed_at` DATETIME(3) NULL,
    `shipped_at` DATETIME(3) NULL,
    `delivered_at` DATETIME(3) NULL,
    `cancelled_at` DATETIME(3) NULL,
    `cancel_reason` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `orders_order_number_key`(`order_number`),
    INDEX `orders_customer_id_placed_at_idx`(`customer_id`, `placed_at`),
    INDEX `orders_status_placed_at_idx`(`status`, `placed_at`),
    INDEX `orders_ship_state_placed_at_idx`(`ship_state`, `placed_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `orders_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT `orders_referrer_partner_id_fkey` FOREIGN KEY (`referrer_partner_id`) REFERENCES `partner_profiles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: order_items
CREATE TABLE `order_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `product_id` BIGINT UNSIGNED NOT NULL,
    `product_name` VARCHAR(200) NOT NULL,
    `sku` VARCHAR(60) NOT NULL,
    `part_number` VARCHAR(80) NULL,
    `hsn_code` VARCHAR(16) NULL,
    `gst_rate` DECIMAL(5, 2) NOT NULL DEFAULT 18.00,
    `mrp` DECIMAL(12, 2) NOT NULL,
    `unit_price` DECIMAL(12, 2) NOT NULL,
    `quantity` INTEGER UNSIGNED NOT NULL,
    `coupon_discount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `line_total` DECIMAL(12, 2) NOT NULL,
    `cancelled_quantity` INTEGER UNSIGNED NOT NULL DEFAULT 0,
    `return_window_days` INTEGER NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    INDEX `order_items_order_id_idx`(`order_id`),
    INDEX `order_items_product_id_created_at_idx`(`product_id`, `created_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `order_items_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `order_items_product_id_fkey` FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: order_status_history
CREATE TABLE `order_status_history` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `from_status` VARCHAR(25) NULL,
    `to_status` VARCHAR(25) NOT NULL,
    `note` VARCHAR(255) NULL,
    `changed_by_type` VARCHAR(20) NULL,
    `changed_by_id` BIGINT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `order_status_history_order_id_created_at_idx`(`order_id`, `created_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `order_status_history_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: payments
CREATE TABLE `payments` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `order_id` BIGINT UNSIGNED NOT NULL,
    `method` VARCHAR(12) NOT NULL,
    `status` VARCHAR(25) NOT NULL DEFAULT 'CREATED',
    `amount` DECIMAL(12, 2) NOT NULL,
    `gateway` VARCHAR(20) NOT NULL DEFAULT 'RAZORPAY',
    `gateway_order_id` VARCHAR(64) NULL,
    `gateway_payment_id` VARCHAR(64) NULL,
    `gateway_method` VARCHAR(30) NULL,
    `failure_reason` VARCHAR(255) NULL,
    `paid_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `payments_gateway_order_id_key`(`gateway_order_id`),
    UNIQUE INDEX `payments_gateway_payment_id_key`(`gateway_payment_id`),
    INDEX `payments_order_id_idx`(`order_id`),
    INDEX `payments_status_created_at_idx`(`status`, `created_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `payments_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: invoices
CREATE TABLE `invoices` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `invoice_number` VARCHAR(30) NOT NULL,
    `document_type` VARCHAR(20) NOT NULL DEFAULT 'INVOICE',
    `order_id` BIGINT UNSIGNED NOT NULL,
    `seller_name` VARCHAR(180) NOT NULL,
    `seller_gstin` VARCHAR(20) NULL,
    `supply_state` VARCHAR(80) NOT NULL,
    `place_of_supply` VARCHAR(80) NOT NULL,
    `billing_snapshot` JSON NOT NULL,
    `taxable_amount` DECIMAL(12, 2) NOT NULL,
    `cgst_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `sgst_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `igst_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `shipping_amount` DECIMAL(12, 2) NOT NULL DEFAULT 0.00,
    `total_amount` DECIMAL(12, 2) NOT NULL,
    `status` VARCHAR(15) NOT NULL DEFAULT 'ISSUED',
    `issued_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3) ON UPDATE CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `invoices_invoice_number_key`(`invoice_number`),
    INDEX `invoices_order_id_idx`(`order_id`),
    INDEX `invoices_issued_at_idx`(`issued_at`),
    PRIMARY KEY (`id`),
    CONSTRAINT `invoices_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable: invoice_items
CREATE TABLE `invoice_items` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `invoice_id` BIGINT UNSIGNED NOT NULL,
    `order_item_id` BIGINT UNSIGNED NOT NULL,
    `description` VARCHAR(200) NOT NULL,
    `hsn_code` VARCHAR(16) NULL,
    `quantity` INTEGER UNSIGNED NOT NULL,
    `taxable_amount` DECIMAL(12, 2) NOT NULL,
    `gst_rate` DECIMAL(5, 2) NOT NULL,
    `tax_amount` DECIMAL(12, 2) NOT NULL,
    `total_amount` DECIMAL(12, 2) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `invoice_items_invoice_id_idx`(`invoice_id`),
    INDEX `invoice_items_order_item_id_idx`(`order_item_id`),
    PRIMARY KEY (`id`),
    CONSTRAINT `invoice_items_invoice_id_fkey` FOREIGN KEY (`invoice_id`) REFERENCES `invoices`(`id`) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT `invoice_items_order_item_id_fkey` FOREIGN KEY (`order_item_id`) REFERENCES `order_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex: coupon_redemptions.order_id
CREATE INDEX `coupon_redemptions_order_id_idx` ON `coupon_redemptions`(`order_id`);

-- AddForeignKey: coupon_redemptions.order_id -> orders.id
ALTER TABLE `coupon_redemptions` ADD CONSTRAINT `coupon_redemptions_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
