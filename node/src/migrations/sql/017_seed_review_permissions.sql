-- Migration: 017_seed_review_permissions
-- Description: Permissions for moderating mobile app product reviews

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('reviews.read', 'reviews', 'View customer product reviews (R)'),
('reviews.update', 'reviews', 'Approve or reject customer product reviews (U)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Admin Manager (1) and Sales Representative (3): read + moderate
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.`role_id`, p.`id` FROM `permissions` p
JOIN (SELECT 1 AS `role_id` UNION ALL SELECT 3) r
WHERE p.`code` IN ('reviews.read', 'reviews.update');

-- Inventory Specialist (2) and Read Only Auditor (4): read only
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT r.`role_id`, p.`id` FROM `permissions` p
JOIN (SELECT 2 AS `role_id` UNION ALL SELECT 4) r
WHERE p.`code` = 'reviews.read';
