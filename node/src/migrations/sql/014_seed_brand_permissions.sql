-- Migration: 014_seed_brand_permissions
-- Description: Seed CRUD permissions for brands management

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('brands.create', 'brands', 'Create machinery and spare part brands (C)'),
('brands.read', 'brands', 'View brands and brand-category hierarchy (R)'),
('brands.update', 'brands', 'Edit, reorder, activate or deactivate brands (U)'),
('brands.delete', 'brands', 'Soft delete brands (D)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Map Admin Manager (Role ID 1 -> All Brand CRUD permissions)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`
WHERE `code` IN ('brands.create', 'brands.read', 'brands.update', 'brands.delete');

-- Map Inventory Specialist (Role ID 2 -> CRU on Brands)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions`
WHERE `code` IN ('brands.create', 'brands.read', 'brands.update');

-- Map Sales Representative (Role ID 3 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 3, `id` FROM `permissions`
WHERE `code` = 'brands.read';

-- Map Read Only Auditor (Role ID 4 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions`
WHERE `code` = 'brands.read';
