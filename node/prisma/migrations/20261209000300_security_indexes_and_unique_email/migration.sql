DROP INDEX `customers_email_idx` ON `customers`;
CREATE UNIQUE INDEX `customers_email_key` ON `customers`(`email`);
CREATE INDEX `customers_deleted_at_status_idx` ON `customers`(`deleted_at`, `status`);
CREATE INDEX `user_sessions_user_id_revoked_at_idx` ON `user_sessions`(`user_id`, `revoked_at`);
CREATE INDEX `orders_referrer_partner_id_placed_at_idx` ON `orders`(`referrer_partner_id`, `placed_at`);
CREATE INDEX `orders_payment_method_status_idx` ON `orders`(`payment_method`, `status`);
CREATE INDEX `brands_deleted_at_is_active_sort_order_idx` ON `brands`(`deleted_at`, `is_active`, `sort_order`);
CREATE INDEX `categories_deleted_at_is_active_sort_order_idx` ON `categories`(`deleted_at`, `is_active`, `sort_order`);
CREATE INDEX `products_deleted_at_is_active_sort_order_idx` ON `products`(`deleted_at`, `is_active`, `sort_order`);
