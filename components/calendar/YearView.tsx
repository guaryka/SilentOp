'use client'

import { eachDayOfInterval, endOfMonth, format, isSameMonth, isToday, startOfWeek } from 'date-fns'
import { dayKey, summarize, type DayStats } from '@/lib/calendar'
import { cn, formatPnL, pnlClass } from '@/lib/utils'

const LETTERS = ['M', 'T', 'W', 'T', 'F']

interface YearViewProps {
  year: number
  byDay: Map<string, DayStats>
  onOpenMonth: (month: Date) => void
}

/** Twelve mini month calendars (Mon–Fri). Cell colour strength scales with the day's P&L. */
export function YearView({ year, byDay, onOpenMonth }: YearViewProps) {
  // Scale colour intensity against the biggest absolute day of the year.
  let maxAbs = 0
  for (const [key, d] of byDay) if (key.startsWith(String(year))) maxAbs = Math.max(maxAbs, Math.abs(d.pnl))

  return (
    <div className="year-grid" data-tour="cal-grid">
      {Array.from({ length: 12 }, (_, i) => (
        <MonthCard key={i} month={new Date(year, i, 1)} byDay={byDay} maxAbs={maxAbs} onOpen={onOpenMonth} />
      ))}
    </div>
  )
}

function MonthCard({
  month,
  byDay,
  maxAbs,
  onOpen,
}: {
  month: Date
  byDay: Map<string, DayStats>
  maxAbs: number
  onOpen: (month: Date) => void
}) {
  const days = eachDayOfInterval({ start: startOfWeek(month, { weekStartsOn: 1 }), end: endOfMonth(month) }).filter(
    (d) => d.getDay() !== 0 && d.getDay() !== 6
  )
  const prefix = format(month, 'yyyy-MM')
  const stats = summarize([...byDay.entries()].filter(([k]) => k.startsWith(prefix)).map(([, d]) => d))
  const greenPct = stats.tradingDays ? Math.round((stats.winDays / stats.tradingDays) * 100) : 0
  const now = new Date()
  const isFuture = month > now && !isSameMonth(month, now)

  return (
    <button
      type="button"
      className={cn('ym-card', isSameMonth(month, now) && 'is-current', isFuture && 'is-future')}
      onClick={() => onOpen(month)}
      aria-label={`${format(month, 'MMMM')}: ${formatPnL(stats.pnl)}, ${stats.tradingDays} trading days. Open month.`}
    >
      <div className="ym-head">
        <span className="ym-name">{format(month, 'MMMM')}</span>
        {stats.tradingDays > 0 && <span className={cn('ym-pnl', pnlClass(stats.pnl))}>{formatPnL(stats.pnl)}</span>}
      </div>
      <div className="ym-sub">
        {stats.tradingDays > 0 ? `${stats.tradingDays} days · ${greenPct}% green` : 'No trades'}
      </div>

      <div className="ym-grid">
        {LETTERS.map((l, i) => (
          <span key={i} className="ym-letter">{l}</span>
        ))}
        {days.map((day) => {
          const key = dayKey(day)
          const s = byDay.get(key)
          const inMonth = isSameMonth(day, month)
          const has = inMonth && !!s && s.count > 0
          // 25% → 100% strength depending on size of the day.
          const strength = has && maxAbs > 0 ? 25 + Math.round((Math.abs(s.pnl) / maxAbs) * 75) : 0
          return (
            <span
              key={key}
              className={cn(
                'ym-day',
                !inMonth && 'is-blank',
                has && (s.pnl > 0 ? 'is-win' : s.pnl < 0 ? 'is-loss' : 'is-flat'),
                inMonth && isToday(day) && 'is-today'
              )}
              style={has ? ({ '--s': `${strength}%` } as React.CSSProperties) : undefined}
              title={has ? `${format(day, 'MMM d')}: ${formatPnL(s.pnl)} · ${s.count} trades` : inMonth ? format(day, 'MMM d') : undefined}
            />
          )
        })}
      </div>
    </button>
  )
}
