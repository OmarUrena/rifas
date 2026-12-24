ALTER TABLE sorteos.bank_accounts ADD COLUMN holder_document text
  CHECK (holder_document IS NULL OR (NOT is_demo AND holder_document ~ '^[0-9]{11}$'));

-- Los registros históricos sin cédula conservan su identidad y sus referencias.
CREATE UNIQUE INDEX bank_accounts_published_number
  ON sorteos.bank_accounts (lower(bank_name), account_display)
  WHERE holder_document IS NOT NULL;

GRANT INSERT (bank_name, holder_name, account_type, account_display, holder_document, active),
  UPDATE (holder_document) ON sorteos.bank_accounts TO sorteos_runtime;

CREATE POLICY runtime_publish_bank_account ON sorteos.bank_accounts
  FOR INSERT TO sorteos_runtime WITH CHECK (
    active AND NOT is_demo AND holder_document IS NOT NULL
    AND account_display ~ '^[0-9]{1,34}$'
    AND EXISTS (
      SELECT 1 FROM sorteos.admin_users
      WHERE id = nullif(current_setting('app.actor_id', true), '')::uuid
        AND role = 'OWNER' AND active
    )
  );

CREATE POLICY runtime_add_bank_holder_document ON sorteos.bank_accounts
  FOR UPDATE TO sorteos_runtime USING (
    active AND NOT is_demo AND holder_document IS NULL
    AND EXISTS (
      SELECT 1 FROM sorteos.admin_users
      WHERE id = nullif(current_setting('app.actor_id', true), '')::uuid
        AND role = 'OWNER' AND active
    )
  ) WITH CHECK (active AND NOT is_demo AND holder_document IS NOT NULL);
