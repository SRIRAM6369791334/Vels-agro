-- Split into single DDL statements for TiDB Cloud Serverless compatibility
ALTER TABLE `customers` MODIFY COLUMN `mobile_verified_at` DATETIME(3) NULL;
ALTER TABLE `customers` ADD COLUMN `email_verified_at` DATETIME(3) NULL;
CREATE INDEX `customers_email_idx` ON `customers`(`email`);

ALTER TABLE `customer_otps` MODIFY COLUMN `mobile` VARCHAR(15) NULL;
ALTER TABLE `customer_otps` ADD COLUMN `channel` VARCHAR(10) NOT NULL DEFAULT 'SMS';
ALTER TABLE `customer_otps` ADD COLUMN `email` VARCHAR(191) NULL;
ALTER TABLE `customer_otps` ADD COLUMN `pending_mobile` VARCHAR(15) NULL;
CREATE INDEX `customer_otps_email_created_at_idx` ON `customer_otps`(`email`, `created_at`);
