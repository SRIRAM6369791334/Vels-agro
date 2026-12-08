-- Migration: 013_seed_category_permissions
-- Description: Seed CRUD permissions for categories and subcategories management

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('categories.create', 'categories', 'Create product categories and subcategories (C)'),
('categories.read', 'categories', 'View product categories and subcategories (R)'),
('categories.update', 'categories', 'Edit, reorder, activate or feature categories and subcategories (U)'),
('categories.delete', 'categories', 'Soft delete categories and subcategories (D)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Map Admin Manager (Role ID 1 -> All Category CRUD permissions)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`
WHERE `code` IN ('categories.create', 'categories.read', 'categories.update', 'categories.delete');

-- Map Inventory Specialist (Role ID 2 -> CRU on Categories)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions`
WHERE `code` IN ('categories.create', 'categories.read', 'categories.update');

-- Map Sales Representative (Role ID 3 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 3, `id` FROM `permissions`
WHERE `code` = 'categories.read';

-- Map Read Only Auditor (Role ID 4 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions`
WHERE `code` = 'categories.read';
