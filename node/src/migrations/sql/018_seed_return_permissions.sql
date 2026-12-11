-- Migration: 018_seed_return_permissions
-- Description: Permissions for handling mobile app Return / Replace requests

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('returns.read', 'returns', 'View customer return / replace requests (R)'),
('returns.update', 'returns', 'Approve, receive and refund return / replace requests (U)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Admin Manager (1), Inventory Specialist (2), Sales Representative (3): read + update
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.`role_id`, p.`id` FROM `permissions` p
JOIN (SELECT 1 AS `role_id` UNION ALL SELECT 2 UNION ALL SELECT 3) r
WHERE p.`code` IN ('returns.read', 'returns.update');

-- Read Only Auditor (4): read only
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, p.`id` FROM `permissions` p WHERE p.`code` = 'returns.read';
