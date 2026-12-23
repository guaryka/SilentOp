'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { ZoneClock } from '@/lib/timezone'
import type { EconomicEvent } from '@/types/supabase'

const HOUR = 3_600_000

interface Result {
  from: string
  to: string
  events: EconomicEvent[]
  /** There are events saved from before this range. */
  hasOlder: boolean
  error: string | null
}

function friendlyError(err: { code?: string; message: string }) {
  if (err.code === 'PGRST205' || err.code === '42P01')
    return 'News isn’t set up in the database yet. Run migration 007_economic_events.sql.'
  return `Could not load news: ${err.message}`
}

/**
 * Economic events on the days [from, to) of the clock's time zone. While new days load, the previous
 * result stays visible. Change `refresh` to fetch the same days again.
 */
export function useEvents(from: string, to: string, clock: ZoneClock, refresh: number) {
  const [result, setResult] = useState<Result | null>(null)
  const isCurrent = (r: Result | null) => r?.from === from && r.to === to

  useEffect(() => {
    let cancelled = false
    // Days start up to 14 hours before UTC and end up to 12 hours after it, depending on the time zone.
    // With all of that loaded, another time zone shows without a new download.
    const fromIso = new Date(Date.parse(from) - 14 * HOUR).toISOString()
    const toIso = new Date(Date.parse(to) + 12 * HOUR).toISOString()
    const table = createClient().from('economic_events')
    Promise.all([
      table.select('*').gte('event_time', fromIso).lt('event_time', toIso).order('event_time').order('id'),
      table.select('id').lt('event_time', fromIso).limit(1),
    ]).then(([week, older]) => {
      if (cancelled) return
      const error = week.error && friendlyError(week.error)
      setResult((prev) =>
        // A failed background refresh keeps what is on screen.
        error && prev?.from === from && prev.to === to && !prev.error
          ? prev
          : { from, to, events: week.data ?? [], hasOlder: !!older.data?.length, error }
      )
    })
    return () => {
      cancelled = true
    }
  }, [from, to, refresh])

  return {
    events:
      result?.events.filter((e) => {
        const { day } = clock(new Date(e.event_time))
        return day >= result.from && day < result.to
      }) ?? [],
    hasOlder: result?.hasOlder ?? false,
    loading: !isCurrent(result),
    error: isCurrent(result) ? result!.error : null,
  }
}
