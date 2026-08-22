-- =============================================
-- Migration 002: Unique constraint on trading_accounts(account_id)
-- Ensure no two users can claim the same MT5 account_id
-- =============================================

CREATE UNIQUE INDEX IF NOT EXISTS idx_trading_accounts_account_id_unique 
ON public.trading_accounts (account_id) 
WHERE account_id IS NOT NULL AND account_id != '';
