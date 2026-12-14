'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  addDays,
  addMonths,
  addYears,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
  startOfYear,
} from 'date-fns'
import Link from 'next/link'
import { CalendarCheck, ChevronLeft, ChevronRight, ImageDown, MoreHorizontal } from 'lucide-react'
import { useAccount } from '@/lib/context/AccountContext'
import { dayKey, groupByDay, summarize, type DayStats, type PeriodStats } from '@/lib/calendar'
import { Select } from '@/components/ui/select'
import { Menu } from '@/components/ui/Menu'
import { cn, formatPnL, formatPnLCompact, pnlClass } from '@/lib/utils'
import { DayDrawer } from './DayDrawer'
import { ExportDialog } from './ExportDialog'
import { MonthPicker } from './MonthPicker'
import { YearView } from './YearView'
import { useTrades } from './useTrades'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const EMPTY_DAY: DayStats = { trades: [], pnl: 0, count: 0, wins: 0, losses: 0 }
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6

type View = 'month' | 'year'
const VIEW_KEY = 'silentop_calendar_view'

export function TradingCalendar() {
  const { accounts, selectedAccountId, setSelectedAccountId } = useAccount()

  // Only rendered on the client (after auth), so localStorage is available here.
  const [view, setView] = useState<View>(() => (localStorage.getItem(VIEW_KEY) === 'year' ? 'year' : 'month'))
  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [selectedDay, setSelectedDay] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(VIEW_KEY, view)
    } catch {}
  }, [view])

  // Month view: whole Monday-first weeks covering the month. Year view: Jan 1 → Jan 1 next year.
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  const yearStart = startOfYear(month)
  const from = view === 'month' ? gridStart : yearStart
  const to = view === 'month' ? addDays(gridEnd, 1) : addYears(yearStart, 1)

  const { trades, loading, error } = useTrades(from, to)
  const byDay = useMemo(() => groupByDay(trades), [trades])

  const periodPrefix = view === 'month' ? format(month, 'yyyy-MM') : format(month, 'yyyy')
  const periodStats = summarize([...byDay.entries()].filter(([k]) => k.startsWith(periodPrefix)).map(([, d]) => d))

  const step = (n: number) => setMonth((m) => (view === 'month' ? addMonths(m, n) : addYears(m, n)))
  const now = new Date()
  const isCurrent = view === 'month' ? isSameMonth(month, now) : month.getFullYear() === now.getFullYear()
  const goToday = () => setMonth(startOfMonth(new Date()))

  // Keyboard: ← → step, T today, M / Y switch view, E export. Ignored while typing or a dialog is open.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || exporting || selectedDay) return
      const t = e.target as HTMLElement | null
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return
      if (document.querySelector('.driver-active, .modal-backdrop')) return
      const k = e.key.toLowerCase()
      if (e.key === 'ArrowLeft') step(-1)
      else if (e.key === 'ArrowRight') step(1)
      else if (k === 't') goToday()
      else if (k === 'm') setView('month')
      else if (k === 'y') setView('year')
      else if (k === 'e' && !loading) setExporting(true)
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <div className="cal-page">
      {/* Toolbar */}
      <div className="cal-toolbar">
        <div className="cal-nav" data-tour="cal-nav">
          <button className="btn btn-ghost icon-btn" onClick={() => step(-1)} aria-label={`Previous ${view}`} title="Previous (←)">
            <ChevronLeft />
          </button>
          {view === 'month' ? (
            <MonthPicker value={month} onChange={setMonth} />
          ) : (
            <h1 className="cal-month cal-year">{format(month, 'yyyy')}</h1>
          )}
          <button className="btn btn-ghost icon-btn" onClick={() => step(1)} aria-label={`Next ${view}`} title="Next (→)">
            <ChevronRight />
          </button>
        </div>

        <div className="cal-toolbar-right">
          {accounts.length > 0 && (
            <div className="cal-account" data-tour="account-select">
              <Select
                aria-label="Trading account"
                value={selectedAccountId}
                onChange={setSelectedAccountId}
                options={accounts.map((a) => ({ value: a.id, label: a.status === 'active' ? a.name : `${a.name} · Closed` }))}
              />
            </div>
          )}

          <Menu
            label="Calendar options"
            trigger={<MoreHorizontal />}
            data-tour="cal-more"
            items={[
              { type: 'label', label: 'View' },
              { label: 'Month', hint: 'M', checked: view === 'month', onSelect: () => setView('month') },
              { label: 'Year', hint: 'Y', checked: view === 'year', onSelect: () => setView('year') },
              { type: 'divider' },
              { label: 'Go to today', icon: <CalendarCheck />, hint: 'T', disabled: isCurrent, onSelect: goToday },
              { label: 'Export as image', icon: <ImageDown />, hint: 'E', disabled: loading, onSelect: () => setExporting(true) },
            ]}
          />
        </div>
      </div>

      <StatsRow stats={periodStats} period={view} />

      {error && <div className="alert">Could not load trades: {error}</div>}

      <div className="cal-card-wrap">
        {loading && (
          <div className="cal-loading">
            <div className="spinner" />
          </div>
        )}

        {view === 'month' ? (
          <MonthGrid month={month} gridStart={gridStart} gridEnd={gridEnd} byDay={byDay} selectedDay={selectedDay} onSelect={setSelectedDay} />
        ) : (
          <YearView
            year={month.getFullYear()}
            byDay={byDay}
            onOpenMonth={(m) => {
              setMonth(m)
              setView('month')
            }}
          />
        )}

        {!loading && accounts.length === 0 && (
          <div className="cal-empty">
            No trading accounts yet. <Link href="/accounts" className="auth-link">Create one</Link> to start receiving
            trades from your EA.
          </div>
        )}
      </div>

      {view === 'month' && selectedDay && (
        <DayDrawer
          date={new Date(`${selectedDay}T00:00:00`)}
          stats={byDay.get(selectedDay) ?? EMPTY_DAY}
          onClose={() => setSelectedDay(null)}
        />
      )}

      {exporting && (
        <ExportDialog
          view={view}
          date={month}
          byDay={byDay}
          accountName={accounts.find((a) => a.id === selectedAccountId)?.name}
          onClose={() => setExporting(false)}
        />
      )}
    </div>
  )
}

/* -------------------------------------------------------------------------- */

/** Tells the CSS how many characters the value has, so it can shrink to fit the card. */
const fit = (text: string) => ({ '--chars': text.length }) as React.CSSProperties

function StatPair({ good, bad }: { good: number; bad: number }) {
  const a = formatPnLCompact(good)
  const b = formatPnLCompact(bad)
  return (
    <div className="stat-value" style={fit(`${a} / ${b}`)} title={`${formatPnL(good)} / ${formatPnL(bad)}`}>
      <span className="pos">{a}</span>
      <span className="stat-sep"> / </span>
      <span className="neg">{b}</span>
    </div>
  )
}

function StatsRow({ stats, period }: { stats: PeriodStats; period: View }) {
  const winRate = stats.tradingDays ? (stats.winDays / stats.tradingDays) * 100 : 0
  const lossRate = stats.tradingDays ? (stats.lossDays / stats.tradingDays) * 100 : 0
  const label = period === 'month' ? 'Monthly' : 'Yearly'

  return (
    <div className="stats" data-tour="cal-stats">
      <div className="stat">
        <div className="stat-label">{label} P&amp;L</div>
        <div className={cn('stat-value', pnlClass(stats.pnl))} style={fit(formatPnL(stats.pnl))}>
          {formatPnL(stats.pnl)}
        </div>
        <div className="stat-sub">{stats.trades} trades</div>
      </div>
      <div className="stat">
        <div className="stat-label">Trading days</div>
        <div className="stat-value">{stats.tradingDays}</div>
        <div className="stat-sub">
          <span className="pos">{stats.winDays} green</span> · <span className="neg">{stats.lossDays} red</span>
        </div>
      </div>
      <div className="stat">
        <div className="stat-label">Day win rate</div>
        <div className="stat-value">{winRate.toFixed(0)}%</div>
        <div className="ratio-bar" aria-hidden>
          <span style={{ width: `${winRate}%` }} />
          <span style={{ width: `${lossRate}%` }} />
        </div>
      </div>
      <div className="stat">
        <div className="stat-label">Avg green / red day</div>
        <StatPair good={stats.avgWinDay} bad={stats.avgLossDay} />
        <div className="stat-sub">per trading day</div>
      </div>
      <div className="stat">
        <div className="stat-label">Best / worst day</div>
        <StatPair good={stats.bestDay} bad={stats.worstDay} />
        <div className="stat-sub">this {period}</div>
      </div>
    </div>
  )
}

/* -------------------------------------------------------------------------- */

interface MonthGridProps {
  month: Date
  gridStart: Date
  gridEnd: Date
  byDay: Map<string, DayStats>
  selectedDay: string | null
  onSelect: (key: string) => void
}

function MonthGrid({ month, gridStart, gridEnd, byDay, selectedDay, onSelect }: MonthGridProps) {
  const statFor = (day: Date) => byDay.get(dayKey(day)) ?? EMPTY_DAY

  // Mon–Fri shown. Skip a leading week whose weekdays all fall in the previous month.
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7)
    if (week.slice(0, 5).some((d) => isSameMonth(d, month))) weeks.push(week)
  }

  return (
    <div className="cal-card">
      <div className="cal-grid" data-tour="cal-grid">
        {WEEKDAYS.map((label) => (
          <div key={label} className="cal-head">{label}</div>
        ))}
        <div className="cal-head cal-head-week">Week</div>

        {weeks.map((week, wi) => (
          <WeekRow
            key={wi}
            index={wi}
            week={week}
            month={month}
            // Week totals include any weekend trades so they add up to the monthly figure.
            weekStats={summarize(week.filter((d) => isSameMonth(d, month)).map(statFor))}
            statFor={statFor}
            selectedDay={selectedDay}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  )
}

interface WeekRowProps {
  index: number
  week: Date[]
  month: Date
  weekStats: PeriodStats
  statFor: (day: Date) => DayStats
  selectedDay: string | null
  onSelect: (key: string) => void
}

function WeekRow({ index, week, month, weekStats, statFor, selectedDay, onSelect }: WeekRowProps) {
  return (
    <>
      {week.filter((d) => !isWeekend(d)).map((day) => {
        const key = dayKey(day)
        const s = statFor(day)
        const inMonth = isSameMonth(day, month)
        const has = s.count > 0
        const tone = !has ? '' : s.pnl > 0 ? 'is-win' : s.pnl < 0 ? 'is-loss' : 'is-flat'
        const winPct = has ? Math.round((s.wins / s.count) * 100) : 0

        return (
          <div
            key={key}
            className={cn(
              'cal-cell',
              tone,
              has && 'has-trades',
              !inMonth && 'is-outside',
              isToday(day) && 'is-today',
              selectedDay === key && 'is-selected'
            )}
            role={has ? 'button' : undefined}
            tabIndex={has ? 0 : undefined}
            aria-label={has ? `${format(day, 'MMMM d')}: ${formatPnL(s.pnl)}, ${s.count} trades` : undefined}
            onClick={has ? () => onSelect(key) : undefined}
            onKeyDown={
              has
                ? (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      onSelect(key)
                    }
                  }
                : undefined
            }
          >
            <span className="cal-date">
              {format(day, 'd')}
              {isToday(day) && <span className="cal-today">Today</span>}
            </span>
            {has && (
              <div className="cal-body">
                <span className={cn('cal-pnl', pnlClass(s.pnl))} style={fit(formatPnL(s.pnl))} title={formatPnL(s.pnl)}>
                  <span className="cal-pnl-full">{formatPnL(s.pnl)}</span>
                  <span className="cal-pnl-short">{formatPnLCompact(s.pnl)}</span>
                </span>
                <span className="cal-meta">
                  {s.count} {s.count === 1 ? 'trade' : 'trades'} · {winPct}%
                </span>
              </div>
            )}
          </div>
        )
      })}

      <div className="cal-week">
        <span className="cal-week-label">Week {index + 1}</span>
        <span className={cn('cal-week-pnl', pnlClass(weekStats.pnl))} style={fit(formatPnL(weekStats.pnl))}>
          {formatPnL(weekStats.pnl)}
        </span>
        <span className="cal-week-meta">
          {weekStats.tradingDays} {weekStats.tradingDays === 1 ? 'day' : 'days'} · {weekStats.trades} trades
        </span>
      </div>
    </>
  )
}
