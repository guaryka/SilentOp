-- Account names show up in the accounts table, the calendar's account picker and dialogs.
-- Cap them at 32 characters (same limit as the UI). NOT VALID: existing rows are not checked,
-- only new inserts and updates, so this never fails on old data.
ALTER TABLE public.trading_accounts
  DROP CONSTRAINT IF EXISTS trading_accounts_name_length_check;

ALTER TABLE public.trading_accounts
  ADD CONSTRAINT trading_accounts_name_length_check
  CHECK (char_length(btrim(name)) BETWEEN 1 AND 32) NOT VALID;
