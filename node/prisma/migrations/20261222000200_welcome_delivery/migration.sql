ALTER TABLE customer_notifications ADD COLUMN welcome_state VARCHAR(16) NULL;
ALTER TABLE customer_notifications ADD COLUMN welcome_attempts INT NOT NULL DEFAULT 0;
ALTER TABLE customer_notifications ADD COLUMN welcome_due_at DATETIME(3) NULL;
ALTER TABLE customer_notifications ADD COLUMN welcome_accepted_at DATETIME(3) NULL;
CREATE INDEX welcome_due_idx ON customer_notifications (welcome_state, welcome_due_at);
