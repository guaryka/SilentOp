-- Migration 003: Remove user_id from trades table and link trades strictly to account_id

-- 1. Remove old constraint / index on (ticket, user_id)
ALTER TABLE public.trades DROP CONSTRAINT IF EXISTS trades_ticket_user_id_key;
DROP INDEX IF EXISTS idx_trades_ticket_user_id;

-- 2. Make account_id required (delete orphan trades if any exist without account_id)
DELETE FROM public.trades WHERE account_id IS NULL;

ALTER TABLE public.trades 
  ALTER COLUMN account_id SET NOT NULL;

-- 3. Drop all old policies on trades table that depend on user_id
DROP POLICY IF EXISTS "Users can manage own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can manage trades" ON public.trades;
DROP POLICY IF EXISTS "Users can view their own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can insert their own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can update their own trades" ON public.trades;
DROP POLICY IF EXISTS "Users can delete their own trades" ON public.trades;
DROP POLICY IF EXISTS "Enable all access for trades" ON public.trades;

-- 4. Drop user_id column from public.trades (dùng CASCADE để tự động xóa các policy phụ thuộc)
ALTER TABLE public.trades 
  DROP COLUMN IF EXISTS user_id CASCADE;

-- 5. Add UNIQUE constraint on (ticket, account_id)
ALTER TABLE public.trades 
  ADD CONSTRAINT trades_ticket_account_id_key UNIQUE (ticket, account_id);

-- 6. Re-enable Row Level Security (RLS) and create new policies via trading_accounts
ALTER TABLE public.trades ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view trades of their accounts"
  ON public.trades FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.trading_accounts
      WHERE trading_accounts.id = trades.account_id
        AND trading_accounts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can insert trades to their accounts"
  ON public.trades FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.trading_accounts
      WHERE trading_accounts.id = trades.account_id
        AND trading_accounts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update trades of their accounts"
  ON public.trades FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.trading_accounts
      WHERE trading_accounts.id = trades.account_id
        AND trading_accounts.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can delete trades of their accounts"
  ON public.trades FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.trading_accounts
      WHERE trading_accounts.id = trades.account_id
        AND trading_accounts.user_id = auth.uid()
    )
  );
