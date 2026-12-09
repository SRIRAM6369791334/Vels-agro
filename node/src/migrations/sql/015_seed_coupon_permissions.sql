-- Migration: 015_seed_coupon_permissions
-- Description: Seed CRUD permissions for coupons and promotional offers

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('coupons.create', 'coupons', 'Create promotional coupon codes (C)'),
('coupons.read', 'coupons', 'View coupons and coupon redemptions (R)'),
('coupons.update', 'coupons', 'Edit, activate or deactivate coupons (U)'),
('coupons.delete', 'coupons', 'Soft delete coupons (D)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Map Admin Manager (Role ID 1 -> All Coupon CRUD permissions)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`
WHERE `code` IN ('coupons.create', 'coupons.read', 'coupons.update', 'coupons.delete');

-- Map Inventory Specialist (Role ID 2 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions`
WHERE `code` = 'coupons.read';

-- Map Sales Representative (Role ID 3 -> CRU on Coupons)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 3, `id` FROM `permissions`
WHERE `code` IN ('coupons.create', 'coupons.read', 'coupons.update');

-- Map Read Only Auditor (Role ID 4 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions`
WHERE `code` = 'coupons.read';
