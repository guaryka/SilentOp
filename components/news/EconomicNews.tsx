'use client'

import { useEffect, useMemo, useState } from 'react'
import { addDays, addWeeks, format, isSameMonth, isWeekend, parseISO, startOfWeek, subWeeks } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { SizeControl, useSize } from '@/components/ui/SizeControl'
import { dayKey } from '@/lib/calendar'
import { CURRENCIES, DEFAULT_FILTERS, EVENT_TYPES, countdown, groupNews, matches, type NewsFilters } from '@/lib/news'
import { zoneClock } from '@/lib/timezone'
import { cn } from '@/lib/utils'
import { Impact } from './Impact'
import { NewsFilter } from './NewsFilter'
import { TimeZonePicker } from './TimeZonePicker'
import { useEvents } from './useEvents'

const FILTERS_KEY = 'silentop_news_filters'
const ZONE_KEY = 'silentop_timezone'
const SIZE_KEY = 'silentop_news_size'
const MINUTE = 60_000
/** An open tab fetches again this often, to pick up new times and forecasts. */
const REFRESH = 30 * MINUTE
/** The database updates every hour; past this, something is wrong and the page says so. */
const STALE = 6 * 60 * MINUTE

function loadFilters(): NewsFilters {
  try {
    const saved = JSON.parse(localStorage.getItem(FILTERS_KEY) ?? '')
    if ([saved.impacts, saved.types, saved.currencies].every(Array.isArray)) return saved
  } catch {}
  return DEFAULT_FILTERS
}

/** The time zone picked before; null = follow the device. */
function loadZone(): string | null {
  try {
    const saved = localStorage.getItem(ZONE_KEY)
    if (saved) zoneClock(saved) // throws when this browser doesn't know the zone
    return saved || null
  } catch {
    return null
  }
}

export function EconomicNews() {
  const [now, setNow] = useState(() => new Date())
  /** First day of the past week on screen; null = this week */
  const [pastWeek, setPastWeek] = useState<string | null>(null)
  // Only rendered on the client (after auth), so localStorage is available here.
  const [filters, setFilters] = useState(loadFilters)
  const [zone, setZone] = useState(loadZone)
  const clock = useMemo(() => zoneClock(zone), [zone])
  const [size, setSize] = useSize(SIZE_KEY)

  // Keeps the countdown moving
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), MINUTE / 2)
    return () => clearInterval(id)
  }, [])

  // Days of the chosen time zone. date-fns only counts them, it never sees a time.
  const today = clock(now).day
  const current = startOfWeek(parseISO(today))
  const thisWeek = !pastWeek || pastWeek >= dayKey(current)
  const from = thisWeek ? current : parseISO(pastWeek)
  const to = addWeeks(from, 1)
  const lastDay = addDays(from, 6)
  const { events, hasOlder, loading, error } = useEvents(dayKey(from), dayKey(to), clock, Math.floor(now.getTime() / REFRESH))

  const changeFilters = (next: NewsFilters) => {
    setFilters(next)
    try {
      localStorage.setItem(FILTERS_KEY, JSON.stringify(next))
    } catch {}
  }

  const changeZone = (next: string | null) => {
    setZone(next)
    try {
      if (next) localStorage.setItem(ZONE_KEY, next)
      else localStorage.removeItem(ZONE_KEY)
    } catch {}
  }

  const showWeek = (start: Date) => setPastWeek(start < current ? dayKey(start) : null)

  const days = groupNews(events.filter((e) => matches(e, filters)), clock)
  const nextTime = thisWeek ? days.flatMap((d) => d.slots).find((s) => s.time && s.time > now)?.time : null

  // Keep today in the list even when it is empty: "nothing today" is worth knowing.
  if (thisWeek && days.length && !isWeekend(parseISO(today)) && !days.some((d) => d.key === today)) {
    days.push({ key: today, slots: [] })
    days.sort((a, b) => a.key.localeCompare(b.key))
  }

  const updated = thisWeek && events.length ? new Date(Math.max(...events.map((e) => Date.parse(e.updated_at)))) : null
  const updatedAt = updated && clock(updated)
  const stale = !!updated && now.getTime() - updated.getTime() > STALE

  return (
    <div className="page" style={{ '--scale': size / 100 } as React.CSSProperties}>
      <div className="page-head news-head">
        <div>
          <h1 className="page-title">Economic news</h1>
          <div className="page-sub news-times">
            Times in <TimeZonePicker value={zone} offset={clock(now).offset} onChange={changeZone} />
            {updatedAt && (
              <span className={cn(stale && 'neg')}>
                {' '}
                · Updated {updatedAt.day !== today && format(parseISO(updatedAt.day), 'MMM d, ')}
                {updatedAt.time}
              </span>
            )}
          </div>
        </div>

        <div className="cal-nav" data-tour="news-nav">
          <button
            className="btn btn-ghost icon-btn"
            onClick={() => showWeek(subWeeks(from, 1))}
            disabled={loading || !hasOlder}
            aria-label="Previous week"
            title="Previous week"
          >
            <ChevronLeft />
          </button>
          <span className="news-week">
            {format(from, 'MMM d')} – {format(lastDay, isSameMonth(from, lastDay) ? 'd, yyyy' : 'MMM d, yyyy')}
          </span>
          <button
            className="btn btn-ghost icon-btn"
            onClick={() => showWeek(addWeeks(from, 1))}
            disabled={thisWeek}
            aria-label="Next week"
            title="Next week"
          >
            <ChevronRight />
          </button>
        </div>
      </div>

      <div className="news-bar">
        <p className="news-showing">
          <strong>{listed(filters.currencies, CURRENCIES, 'currencies')}</strong>
          {filters.impacts.length ? filters.impacts.map((i) => <Impact key={i} level={i} />) : <span>No impact</span>}
          {filters.types.length < EVENT_TYPES.length && (
            <span>
              {filters.types.length} of {EVENT_TYPES.length} event types
            </span>
          )}
        </p>
        <NewsFilter value={filters} onChange={changeFilters} />
      </div>

      <SizeControl label="News size" value={size} onChange={setSize} />

      {error ? (
        <div className="alert">{error}</div>
      ) : (
        <div className="cal-card-wrap">
          {loading && (
            <div className="cal-loading">
              <div className="spinner" />
            </div>
          )}
          <div className="cal-card news-card">
            {days.length ? (
              <table className="news-table" data-tour="news-list">
                <thead>
                  <tr>
                    <th>Time</th>
                    <th>Currency</th>
                    <th>Impact</th>
                    <th>Event</th>
                    <th className="right">Forecast</th>
                    <th className="right">Previous</th>
                  </tr>
                </thead>
                {days.map((day) => (
                  <tbody key={day.key}>
                    <tr className="news-day">
                      <th colSpan={6} scope="rowgroup">
                        {format(parseISO(day.key), 'EEE, MMM d')}
                        {day.key === today && <span className="cal-today">Today</span>}
                      </th>
                    </tr>
                    {day.slots.length === 0 && (
                      <tr className="is-past">
                        <td colSpan={6}>Nothing scheduled</td>
                      </tr>
                    )}
                    {day.slots.map(({ time, events }) => {
                      const next = !!time && time === nextTime
                      const past = thisWeek && (time ? time <= now : day.key < today)
                      return events.map((e, i) => (
                        <tr key={e.id} className={cn(next && 'is-next', past && 'is-past')}>
                          <td className={cn('news-time', i > 0 && 'is-repeat')}>
                            {time ? clock(time).time : 'All day'}
                            {next && i === 0 && <span className="news-in">in {countdown(time.getTime() - now.getTime())}</span>}
                          </td>
                          <td className="news-currency">{e.currency}</td>
                          <td className="news-impact">
                            <Impact level={e.impact} />
                          </td>
                          <td className={cn('news-title', e.impact === 'High' && 'is-high')}>{e.title}</td>
                          <td className="news-value num" data-label="Forecast">
                            {e.forecast}
                          </td>
                          <td className="news-value num" data-label="Previous">
                            {e.previous}
                          </td>
                        </tr>
                      ))
                    })}
                  </tbody>
                ))}
              </table>
            ) : (
              !loading && (
                <p className="news-empty">
                  {events.length ? 'Nothing this week matches these filters.' : 'No events for this week yet.'}
                </p>
              )
            )}
          </div>
        </div>
      )}

      <p className="news-source">
        Source:{' '}
        <a href="https://www.forexfactory.com/calendar" target="_blank" rel="noreferrer">
          Forex Factory
        </a>{' '}
        weekly export. It has no actual results, only forecast and previous.
      </p>
    </div>
  )
}

/** "USD, EUR", "All currencies" or "No currencies" */
function listed(on: string[], all: string[], name: string) {
  if (!on.length) return `No ${name}`
  return on.length === all.length ? `All ${name}` : on.join(', ')
}
