-- Ejecutar en transacción. Con cuentas configuradas, preservar sus datos y corregir hacia delante.
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM sorteos.bank_accounts WHERE holder_document IS NOT NULL) THEN
    RAISE EXCEPTION 'Rollback de cuentas bloqueado: existen cédulas de titulares configuradas';
  END IF;
END $$;

DROP POLICY runtime_add_bank_holder_document ON sorteos.bank_accounts;
DROP POLICY runtime_publish_bank_account ON sorteos.bank_accounts;
REVOKE INSERT (bank_name, holder_name, account_type, account_display, holder_document, active),
  UPDATE (holder_document) ON sorteos.bank_accounts FROM sorteos_runtime;
DROP INDEX sorteos.bank_accounts_published_number;
ALTER TABLE sorteos.bank_accounts DROP COLUMN holder_document;
