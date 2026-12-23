'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { EconomicEvent } from '@/types/supabase'

interface Result {
  key: string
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
 * Economic events in [from, to). While a new range loads, the previous result stays visible.
 * Change `refresh` to fetch the same range again.
 */
export function useEvents(from: Date, to: Date, refresh: number) {
  const [result, setResult] = useState<Result | null>(null)

  const fromIso = from.toISOString()
  const toIso = to.toISOString()
  const key = `${fromIso}|${toIso}`

  useEffect(() => {
    let cancelled = false
    const table = createClient().from('economic_events')
    Promise.all([
      table.select('*').gte('event_time', fromIso).lt('event_time', toIso).order('event_time').order('id'),
      table.select('id').lt('event_time', fromIso).limit(1),
    ]).then(([week, older]) => {
      if (cancelled) return
      const error = week.error && friendlyError(week.error)
      setResult((prev) =>
        // A failed background refresh keeps what is on screen.
        error && prev?.key === key && !prev.error
          ? prev
          : { key, events: week.data ?? [], hasOlder: !!older.data?.length, error }
      )
    })
    return () => {
      cancelled = true
    }
  }, [fromIso, toIso, key, refresh])

  return {
    events: result?.events ?? [],
    hasOlder: result?.hasOlder ?? false,
    loading: result?.key !== key,
    error: result?.key === key ? result.error : null,
  }
}
