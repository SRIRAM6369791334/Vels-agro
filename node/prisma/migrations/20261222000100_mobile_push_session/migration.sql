ALTER TABLE customer_devices ADD COLUMN session_id CHAR(36) NULL;
ALTER TABLE customer_notifications ADD COLUMN welcome_session_id CHAR(36) NULL;
ALTER TABLE customer_notifications
  ADD UNIQUE INDEX customer_notifications_welcome_session_id_key (welcome_session_id);
