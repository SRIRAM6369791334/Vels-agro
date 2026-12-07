-- CreateTable
CREATE TABLE `partner_profiles` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` INTEGER NOT NULL,
    `partner_type` VARCHAR(10) NOT NULL,
    `referral_code` VARCHAR(20) NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    `source` VARCHAR(10) NOT NULL,
    `address` VARCHAR(255) NOT NULL,
    `area` VARCHAR(150) NOT NULL,
    `pincode` CHAR(6) NOT NULL,
    `gstin` VARCHAR(15) NULL,
    `rejection_reason` VARCHAR(255) NULL,
    `approved_at` DATETIME(3) NULL,
    `approved_by_type` VARCHAR(20) NULL,
    `approved_by_id` BIGINT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `partner_profiles_user_id_key`(`user_id`),
    UNIQUE INDEX `partner_profiles_referral_code_key`(`referral_code`),
    INDEX `partner_profiles_status_partner_type_idx`(`status`, `partner_type`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customers` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `full_name` VARCHAR(150) NOT NULL,
    `mobile` VARCHAR(15) NULL,
    `email` VARCHAR(191) NULL,
    `referrer_partner_id` BIGINT UNSIGNED NULL,
    `status` VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    `mobile_verified_at` DATETIME(3) NOT NULL,
    `deleted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `customers_mobile_key`(`mobile`),
    INDEX `customers_referrer_partner_id_idx`(`referrer_partner_id`),
    INDEX `customers_status_created_at_idx`(`status`, `created_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_otps` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `mobile` VARCHAR(15) NOT NULL,
    `otp_hash` CHAR(64) NOT NULL,
    `purpose` VARCHAR(20) NOT NULL DEFAULT 'LOGIN',
    `attempt_count` TINYINT UNSIGNED NOT NULL DEFAULT 0,
    `expires_at` DATETIME(3) NOT NULL,
    `consumed_at` DATETIME(3) NULL,
    `ip_address` VARCHAR(45) NULL,
    `provider_message_id` VARCHAR(100) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `customer_otps_mobile_created_at_idx`(`mobile`, `created_at`),
    INDEX `customer_otps_ip_address_created_at_idx`(`ip_address`, `created_at`),
    INDEX `customer_otps_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_sessions` (
    `id` CHAR(36) NOT NULL,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `refresh_token_hash` CHAR(64) NOT NULL,
    `previous_token_hash` CHAR(64) NULL,
    `device_label` VARCHAR(180) NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `last_active_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `revoked_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `customer_sessions_refresh_token_hash_key`(`refresh_token_hash`),
    INDEX `customer_sessions_customer_id_revoked_at_idx`(`customer_id`, `revoked_at`),
    INDEX `customer_sessions_previous_token_hash_idx`(`previous_token_hash`),
    INDEX `customer_sessions_expires_at_idx`(`expires_at`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_devices` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `push_token` VARCHAR(255) NOT NULL,
    `app_version` VARCHAR(20) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `customer_devices_push_token_key`(`push_token`),
    INDEX `customer_devices_customer_id_is_active_idx`(`customer_id`, `is_active`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `customer_addresses` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `customer_id` BIGINT UNSIGNED NOT NULL,
    `full_name` VARCHAR(150) NOT NULL,
    `phone` VARCHAR(15) NOT NULL,
    `pincode` CHAR(6) NOT NULL,
    `address_line` VARCHAR(255) NOT NULL,
    `area` VARCHAR(150) NOT NULL,
    `landmark` VARCHAR(150) NULL,
    `city_district` VARCHAR(100) NOT NULL,
    `state` VARCHAR(80) NOT NULL,
    `address_type` VARCHAR(10) NOT NULL DEFAULT 'HOME',
    `is_default` BOOLEAN NOT NULL DEFAULT false,
    `deleted_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `customer_addresses_customer_id_deleted_at_is_default_idx`(`customer_id`, `deleted_at`, `is_default`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `idempotency_keys` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `scope` VARCHAR(40) NOT NULL,
    `owner_id` BIGINT UNSIGNED NOT NULL,
    `idem_key` VARCHAR(80) NOT NULL,
    `request_hash` CHAR(64) NOT NULL,
    `response_status` SMALLINT UNSIGNED NULL,
    `response_body` JSON NULL,
    `expires_at` DATETIME(3) NOT NULL,
    `created_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updated_at` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `idempotency_keys_expires_at_idx`(`expires_at`),
    UNIQUE INDEX `idempotency_keys_scope_owner_id_idem_key_key`(`scope`, `owner_id`, `idem_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `partner_profiles` ADD CONSTRAINT `partner_profiles_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customers` ADD CONSTRAINT `customers_referrer_partner_id_fkey` FOREIGN KEY (`referrer_partner_id`) REFERENCES `partner_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_sessions` ADD CONSTRAINT `customer_sessions_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_devices` ADD CONSTRAINT `customer_devices_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `customer_addresses` ADD CONSTRAINT `customer_addresses_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `customers`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- Check constraints (not expressible in the Prisma schema)
ALTER TABLE `partner_profiles`
  ADD CONSTRAINT `chk_partner_type` CHECK (`partner_type` IN ('DEALER','MECHANIC')),
  ADD CONSTRAINT `chk_partner_status` CHECK (`status` IN ('PENDING','ACTIVE','REJECTED','DEACTIVATED')),
  ADD CONSTRAINT `chk_partner_code` CHECK (`status` <> 'ACTIVE' OR `referral_code` IS NOT NULL);
ALTER TABLE `customers`
  ADD CONSTRAINT `chk_customer_status` CHECK (`status` IN ('ACTIVE','BLOCKED','DELETED'));
ALTER TABLE `customer_otps`
  ADD CONSTRAINT `chk_otp_purpose` CHECK (`purpose` IN ('LOGIN','REGISTER'));
ALTER TABLE `customer_addresses`
  ADD CONSTRAINT `chk_address_type` CHECK (`address_type` IN ('HOME','FARM','SHOP','WORK')),
  ADD CONSTRAINT `chk_address_pincode` CHECK (`pincode` REGEXP '^[0-9]{6}$');
