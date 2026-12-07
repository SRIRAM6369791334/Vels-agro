-- Supports the daily OTP ceiling, which counts all requests of the last 24 hours.
CREATE INDEX `customer_otps_created_at_idx` ON `customer_otps`(`created_at`);
