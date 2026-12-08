-- Migration: 012_seed_banner_permissions
-- Description: Seed CRUD permissions for promotional banners management

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('banners.create', 'banners', 'Create promotional banners and featured spotlights (C)'),
('banners.read', 'banners', 'View promotional banners and deep link configurations (R)'),
('banners.update', 'banners', 'Edit, reorder, activate or deactivate promotional banners (U)'),
('banners.delete', 'banners', 'Soft delete promotional banners (D)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Map Admin Manager (Role ID 1 -> All Banner CRUD permissions)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`
WHERE `code` IN ('banners.create', 'banners.read', 'banners.update', 'banners.delete');

-- Map Read Only Auditor (Role ID 4 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions`
WHERE `code` = 'banners.read';
