-- Register form data waits here until the OTP is verified. Cleared when the OTP is used or replaced.
ALTER TABLE `customer_otps`
  ADD COLUMN `pending_full_name` VARCHAR(150) NULL,
  ADD COLUMN `pending_email` VARCHAR(191) NULL,
  ADD COLUMN `pending_referrer_id` BIGINT UNSIGNED NULL;
