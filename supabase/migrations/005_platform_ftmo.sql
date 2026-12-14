-- Allow 'ftmo' as a trading account platform (UI offers The5ers and FTMO).
ALTER TABLE public.trading_accounts DROP CONSTRAINT IF EXISTS trading_accounts_platform_check;

ALTER TABLE public.trading_accounts
  ADD CONSTRAINT trading_accounts_platform_check
  CHECK (platform IN ('mt5', 'topstep', 'the5er_mt5', 'ftmo', 'csv', 'other'));
