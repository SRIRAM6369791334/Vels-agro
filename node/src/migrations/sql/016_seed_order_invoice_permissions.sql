-- Migration: 016_seed_order_invoice_permissions
-- Description: Seed CRUD & management permissions for customer orders and GST invoices

INSERT INTO `permissions` (`code`, `module`, `description`) VALUES
('orders.read', 'orders', 'View customer orders, payment status, and history (R)'),
('orders.update', 'orders', 'Confirm, ship, deliver, or cancel orders and update payment status (U)'),
('invoices.read', 'invoices', 'View and download GST tax invoices (R)'),
('invoices.create', 'invoices', 'Generate or regenerate GST invoices for orders (C)'),
('invoices.update', 'invoices', 'Cancel or update GST invoice status (U)')
ON DUPLICATE KEY UPDATE `description` = VALUES(`description`), `module` = VALUES(`module`);

-- Map Admin Manager (Role ID 1 -> All Order & Invoice permissions)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 1, `id` FROM `permissions`
WHERE `code` IN ('orders.read', 'orders.update', 'invoices.read', 'invoices.create', 'invoices.update');

-- Map Inventory Specialist (Role ID 2 -> Read/Update Orders, Read Invoices)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 2, `id` FROM `permissions`
WHERE `code` IN ('orders.read', 'orders.update', 'invoices.read');

-- Map Sales Representative (Role ID 3 -> Orders RU + Invoices RC)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 3, `id` FROM `permissions`
WHERE `code` IN ('orders.read', 'orders.update', 'invoices.read', 'invoices.create');

-- Map Read Only Auditor (Role ID 4 -> Read only)
INSERT IGNORE INTO `role_permissions` (`role_id`, `permission_id`)
SELECT 4, `id` FROM `permissions`
WHERE `code` IN ('orders.read', 'invoices.read');
