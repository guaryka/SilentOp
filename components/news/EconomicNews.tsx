'use client'

import { useEffect, useState } from 'react'
import { addDays, addWeeks, format, isSameDay, isSameMonth, isWeekend, startOfDay, startOfWeek, subWeeks } from 'date-fns'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { dayKey } from '@/lib/calendar'
import { CURRENCIES, DEFAULT_FILTERS, EVENT_TYPES, countdown, groupNews, matches, type NewsFilters } from '@/lib/news'
import { cn } from '@/lib/utils'
import { Impact } from './Impact'
import { NewsFilter } from './NewsFilter'
import { useEvents } from './useEvents'

const FILTERS_KEY = 'silentop_news_filters'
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

export function EconomicNews() {
  const [now, setNow] = useState(() => new Date())
  /** 0 = this week, 1 = last week, … */
  const [weeksBack, setWeeksBack] = useState(0)
  // Only rendered on the client (after auth), so localStorage is available here.
  const [filters, setFilters] = useState(loadFilters)

  // Keeps the countdown moving
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), MINUTE / 2)
    return () => clearInterval(id)
  }, [])

  const from = subWeeks(startOfWeek(now), weeksBack)
  const to = addWeeks(from, 1)
  const lastDay = addDays(from, 6)
  const { events, hasOlder, loading, error } = useEvents(from, to, Math.floor(now.getTime() / REFRESH))

  const changeFilters = (next: NewsFilters) => {
    setFilters(next)
    try {
      localStorage.setItem(FILTERS_KEY, JSON.stringify(next))
    } catch {}
  }

  const thisWeek = weeksBack === 0
  const days = groupNews(events.filter((e) => matches(e, filters)))
  const nextTime = thisWeek ? days.flatMap((d) => d.slots).find((s) => s.time && s.time > now)?.time : null

  // Keep today in the list even when it is empty: "nothing today" is worth knowing.
  if (thisWeek && days.length && !isWeekend(now) && !days.some((d) => isSameDay(d.date, now))) {
    days.push({ key: dayKey(now), date: startOfDay(now), slots: [] })
    days.sort((a, b) => a.key.localeCompare(b.key))
  }

  const updated = thisWeek && events.length ? new Date(Math.max(...events.map((e) => Date.parse(e.updated_at)))) : null
  const stale = !!updated && now.getTime() - updated.getTime() > STALE

  return (
    <div className="page">
      <div className="page-head news-head">
        <div>
          <h1 className="page-title">Economic news</h1>
          <p className="page-sub">
            Times in {format(now, 'O')}
            {updated && (
              <span className={cn(stale && 'neg')}>
                {' '}
                · Updated {format(updated, isSameDay(updated, now) ? 'HH:mm' : 'MMM d, HH:mm')}
              </span>
            )}
          </p>
        </div>

        <div className="cal-nav" data-tour="news-nav">
          <button
            className="btn btn-ghost icon-btn"
            onClick={() => setWeeksBack((n) => n + 1)}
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
            onClick={() => setWeeksBack((n) => n - 1)}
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
                        {format(day.date, 'EEE, MMM d')}
                        {isSameDay(day.date, now) && <span className="cal-today">Today</span>}
                      </th>
                    </tr>
                    {day.slots.length === 0 && (
                      <tr className="is-past">
                        <td colSpan={6}>Nothing scheduled</td>
                      </tr>
                    )}
                    {day.slots.map(({ time, events }) => {
                      const next = !!time && time === nextTime
                      const past = thisWeek && (time ? time <= now : day.date < startOfDay(now))
                      return events.map((e, i) => (
                        <tr key={e.id} className={cn(next && 'is-next', past && 'is-past')}>
                          <td className={cn('news-time', i > 0 && 'is-repeat')}>
                            {time ? format(time, 'HH:mm') : 'All day'}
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
