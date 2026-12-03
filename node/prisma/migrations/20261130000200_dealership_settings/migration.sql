-- Dealership, settlement account and sales target tables

CREATE TABLE `dealerships` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `dealer_code` VARCHAR(50) NOT NULL,
    `trade_name` VARCHAR(180) NOT NULL,
    `legal_name` VARCHAR(180) NOT NULL,
    `gstin` VARCHAR(20) NULL,
    `category` VARCHAR(100) NULL,
    `address` VARCHAR(255) NOT NULL,
    `city` VARCHAR(100) NOT NULL,
    `state` VARCHAR(80) NOT NULL,
    `postal_pin` VARCHAR(10) NOT NULL,
    `hub_phone` VARCHAR(30) NULL,
    `hub_email` VARCHAR(255) NULL,
    `territory` VARCHAR(255) NULL,
    `service_bays` VARCHAR(150) NULL,
    `spares_area` VARCHAR(150) NULL,
    `certification` VARCHAR(100) NULL,
    `working_hours` VARCHAR(180) NULL,
    `emergency_hotline` VARCHAR(30) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    UNIQUE INDEX `dealerships_dealer_code_key`(`dealer_code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `settlement_accounts` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `dealership_id` INT NULL,
    `account_number` VARCHAR(255) NOT NULL,
    `holder_name` VARCHAR(180) NOT NULL,
    `bank_name` VARCHAR(120) NOT NULL,
    `branch` VARCHAR(180) NULL,
    `ifsc` VARCHAR(20) NOT NULL,
    `account_type` VARCHAR(80) NOT NULL,
    `upi_id` VARCHAR(120) NULL,
    `auto_schedule` VARCHAR(80) NULL,
    `min_threshold` DECIMAL(12, 2) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL,

    INDEX `settlement_accounts_user_id_idx`(`user_id`),
    INDEX `settlement_accounts_dealership_id_idx`(`dealership_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE `sales_targets` (
    `id` INT NOT NULL AUTO_INCREMENT,
    `user_id` INT NOT NULL,
    `period` VARCHAR(7) NOT NULL,
    `target_amount` DECIMAL(12, 2) NOT NULL,

    UNIQUE INDEX `sales_targets_user_id_period_key`(`user_id`, `period`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `users` ADD CONSTRAINT `users_dealership_id_fkey`
FOREIGN KEY (`dealership_id`) REFERENCES `dealerships`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `settlement_accounts` ADD CONSTRAINT `settlement_accounts_user_id_fkey`
FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE `settlement_accounts` ADD CONSTRAINT `settlement_accounts_dealership_id_fkey`
FOREIGN KEY (`dealership_id`) REFERENCES `dealerships`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE `sales_targets` ADD CONSTRAINT `sales_targets_user_id_fkey`
FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
