-- Migration 004: Cascade delete trades when trading_account is deleted
ALTER TABLE public.trades DROP CONSTRAINT IF EXISTS trades_account_id_fkey;

ALTER TABLE public.trades
  ADD CONSTRAINT trades_account_id_fkey
  FOREIGN KEY (account_id)
  REFERENCES public.trading_accounts(id)
  ON DELETE CASCADE;
