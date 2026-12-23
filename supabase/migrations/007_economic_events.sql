-- Economic calendar for the News page: a copy of Forex Factory's weekly export.
--
-- Browsers can't read that file directly (it sends no CORS header) and forexfactory.com is
-- blocked on some networks, so the database downloads it and the app only talks to Supabase.
-- The file only holds the current week; past weeks add up here from the day this first runs.
--
-- Safe to run again. The last line loads this week right away and says what happened.

CREATE EXTENSION IF NOT EXISTS http WITH SCHEMA extensions;
CREATE EXTENSION IF NOT EXISTS pg_cron WITH SCHEMA pg_catalog;
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA cron TO postgres;

CREATE TABLE IF NOT EXISTS public.economic_events (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  event_time TIMESTAMPTZ NOT NULL,
  currency TEXT NOT NULL, -- USD, EUR, … or All (OPEC, G7, …)
  title TEXT NOT NULL,
  impact TEXT NOT NULL,   -- High, Medium, Low, Holiday
  forecast TEXT,
  previous TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_economic_events_time ON public.economic_events(event_time);

-- Signed-in users can read. Nobody can write through the API; only the job below does.
ALTER TABLE public.economic_events ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.economic_events FROM anon, authenticated;
GRANT SELECT ON public.economic_events TO authenticated;

DROP POLICY IF EXISTS "Signed-in users can view economic events" ON public.economic_events;
CREATE POLICY "Signed-in users can view economic events" ON public.economic_events
  FOR SELECT TO authenticated USING (true);

-- Downloads the file and replaces that week's rows, so rescheduled and cancelled events don't
-- leave ghosts behind. Returns what happened; when anything fails, the old rows stay.
CREATE OR REPLACE FUNCTION public.refresh_economic_events()
RETURNS TEXT
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  res extensions.http_response;
  feed JSONB;
  first_event TIMESTAMP; -- New York wall clock
  last_event TIMESTAMP;
  loaded INTEGER;
BEGIN
  -- One refresh at a time
  LOCK TABLE public.economic_events IN SHARE ROW EXCLUSIVE MODE;

  -- The file changes once an hour, and asking more often than that gets refused (HTTP 429).
  IF EXISTS (SELECT 1 FROM public.economic_events WHERE updated_at > NOW() - INTERVAL '55 minutes') THEN
    RETURN 'Already up to date';
  END IF;

  PERFORM extensions.http_set_curlopt('CURLOPT_CONNECTTIMEOUT_MS', '10000');
  PERFORM extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '20000');
  res := extensions.http_get('https://nfs.faireconomy.media/ff_calendar_thisweek.json');
  IF res.status <> 200 THEN
    RETURN 'Not updated: Forex Factory answered HTTP ' || res.status;
  END IF;

  feed := res.content::JSONB;
  SELECT MIN(t), MAX(t) INTO first_event, last_event
  FROM (
    SELECT (e->>'date')::TIMESTAMPTZ AT TIME ZONE 'America/New_York' AS t
    FROM jsonb_array_elements(feed) AS e
  ) AS times;
  IF first_event IS NULL THEN
    RETURN 'Not updated: the file has no events';
  END IF;

  -- Forex Factory weeks run Sunday to Saturday, New York time.
  DELETE FROM public.economic_events
  WHERE event_time >= (date_trunc('week', first_event + INTERVAL '1 day') - INTERVAL '1 day') AT TIME ZONE 'America/New_York'
    AND event_time < (date_trunc('week', last_event + INTERVAL '1 day') + INTERVAL '6 days') AT TIME ZONE 'America/New_York';

  INSERT INTO public.economic_events (event_time, currency, title, impact, forecast, previous)
  SELECT (e->>'date')::TIMESTAMPTZ, e->>'country', e->>'title', e->>'impact',
         NULLIF(e->>'forecast', ''), NULLIF(e->>'previous', '')
  FROM jsonb_array_elements(feed) WITH ORDINALITY AS item(e, n)
  ORDER BY n;

  GET DIAGNOSTICS loaded = ROW_COUNT;
  RETURN 'Loaded ' || loaded || ' events';
EXCEPTION WHEN OTHERS THEN
  RETURN 'Not updated: ' || SQLERRM;
END;
$$;

REVOKE ALL ON FUNCTION public.refresh_economic_events() FROM PUBLIC, anon, authenticated;

-- Runs every 15 minutes but downloads at most once an hour (see the check above);
-- the runs in between only matter after a failed download, as retries.
SELECT cron.schedule('refresh-economic-events', '7,22,37,52 * * * *', 'SELECT public.refresh_economic_events()');

SELECT public.refresh_economic_events() AS result;
