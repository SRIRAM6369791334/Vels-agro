-- AlterTable
ALTER TABLE `customers`
    MODIFY COLUMN `mobile_verified_at` DATETIME(3) NULL,
    ADD COLUMN `email_verified_at` DATETIME(3) NULL,
    ADD INDEX `customers_email_idx`(`email`);

-- AlterTable
ALTER TABLE `customer_otps`
    MODIFY COLUMN `mobile` VARCHAR(15) NULL,
    ADD COLUMN `channel` VARCHAR(10) NOT NULL DEFAULT 'SMS',
    ADD COLUMN `email` VARCHAR(191) NULL,
    ADD COLUMN `pending_mobile` VARCHAR(15) NULL,
    ADD INDEX `customer_otps_email_created_at_idx`(`email`, `created_at`);
