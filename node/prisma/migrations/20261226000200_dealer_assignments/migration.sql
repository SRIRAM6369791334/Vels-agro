CREATE TABLE dealer_assignments (
 order_id BIGINT UNSIGNED NOT NULL PRIMARY KEY,
 dealer_id BIGINT UNSIGNED NOT NULL,
 assigned_at DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
 assigned_by VARCHAR(64) NOT NULL,
 INDEX dealer_assignments_dealer_id_assigned_at_idx (dealer_id,assigned_at),
 CONSTRAINT dealer_assignments_order_id_fkey FOREIGN KEY(order_id) REFERENCES orders(id) ON DELETE CASCADE ON UPDATE CASCADE,
 CONSTRAINT dealer_assignments_dealer_id_fkey FOREIGN KEY(dealer_id) REFERENCES partner_profiles(id) ON DELETE RESTRICT ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
