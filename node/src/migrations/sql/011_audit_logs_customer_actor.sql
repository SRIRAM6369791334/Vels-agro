-- Allow customer and partner actors in the audit trail
ALTER TABLE `audit_logs`
  MODIFY `actor_type` ENUM('SUPER_ADMIN', 'DASHBOARD_USER', 'SYSTEM', 'PARTNER', 'CUSTOMER') NOT NULL;
