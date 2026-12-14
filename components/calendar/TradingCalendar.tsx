'use client'

import { useEffect, useMemo, useState } from 'react'
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import Link from 'next/link'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAccount } from '@/lib/context/AccountContext'
import { dayKey, groupByDay, summarize, type DayStats } from '@/lib/calendar'
import { cn, formatPnL, formatPnLCompact, pnlClass } from '@/lib/utils'
import type { Trade } from '@/types/supabase'
import { DayDrawer } from './DayDrawer'
import { MonthPicker } from './MonthPicker'

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
const EMPTY_DAY: DayStats = { trades: [], pnl: 0, count: 0, wins: 0, losses: 0 }
const isWeekend = (d: Date) => d.getDay() === 0 || d.getDay() === 6

export function TradingCalendar() {
  const supabase = useMemo(() => createClient(), [])
  const { accounts, selectedAccountId, loading: accountsLoading } = useAccount()

  const [month, setMonth] = useState(() => startOfMonth(new Date()))
  const [result, setResult] = useState<{ key: string; trades: Trade[]; error: string | null } | null>(null)
  const [selectedDay, setSelectedDay] = useState<string | null>(null)

  // Visible grid: whole weeks covering the month.
  const gridStart = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
  const gridEnd = endOfWeek(endOfMonth(month), { weekStartsOn: 1 })
  const gridStartKey = gridStart.getTime()
  const gridEndKey = gridEnd.getTime()

  const accountIds = useMemo(
    () => (selectedAccountId === 'all' ? accounts.map((a) => a.id) : [selectedAccountId]),
    [accounts, selectedAccountId]
  )

  // Fetch only the trades closed inside the visible grid.
  const queryKey = `${accountIds.join(',')}|${gridStartKey}|${gridEndKey}`
  useEffect(() => {
    if (accountsLoading || accountIds.length === 0) return
    let cancelled = false

    supabase
      .from('trades')
      .select('*')
      .in('account_id', accountIds)
      .gte('close_time', new Date(gridStartKey).toISOString())
      .lt('close_time', addDays(new Date(gridEndKey), 1).toISOString())
      .order('close_time', { ascending: true })
      .then(({ data, error }) => {
        if (!cancelled) setResult({ key: queryKey, trades: data || [], error: error?.message ?? null })
      })

    return () => {
      cancelled = true
    }
  }, [supabase, accountIds, accountsLoading, gridStartKey, gridEndKey, queryKey])

  const noAccounts = !accountsLoading && accountIds.length === 0
  const loading = accountsLoading || (!noAccounts && result?.key !== queryKey)
  // Keep showing the previous month's data while the next one loads.
  const error = !loading && !noAccounts ? result?.error ?? null : null

  const resultTrades = result?.trades
  const byDay = useMemo(() => groupByDay(noAccounts ? [] : resultTrades ?? []), [noAccounts, resultTrades])

  // Monday-first weeks, Mon–Fri shown. Skip a leading week whose weekdays all fall in the previous month.
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd })
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) {
    const week = days.slice(i, i + 7)
    if (week.slice(0, 5).some((d) => isSameMonth(d, month))) weeks.push(week)
  }

  const monthStats = summarize(
    [...byDay.entries()]
      .filter(([key]) => key.startsWith(format(month, 'yyyy-MM')))
      .map(([, d]) => d)
  )
  const winRate = monthStats.tradingDays ? (monthStats.winDays / monthStats.tradingDays) * 100 : 0

  const statFor = (day: Date) => byDay.get(dayKey(day)) ?? EMPTY_DAY

  return (
    <div className="cal-page">
      {/* Toolbar */}
      <div className="cal-toolbar">
        <div className="cal-nav">
          <button className="btn btn-outline icon-btn" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month">
            <ChevronLeft />
          </button>
          <MonthPicker value={month} onChange={setMonth} />
          <button className="btn btn-outline icon-btn" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
            <ChevronRight />
          </button>
          <button
            className="btn btn-outline"
            onClick={() => setMonth(startOfMonth(new Date()))}
            disabled={isSameMonth(month, new Date())}
          >
            Today
          </button>
        </div>
      </div>

      {/* Monthly stats */}
      <div className="stats">
        <div className="stat">
          <div className="stat-label">Monthly P&amp;L</div>
          <div className={cn('stat-value', pnlClass(monthStats.pnl))}>{formatPnL(monthStats.pnl)}</div>
          <div className="stat-sub">{monthStats.trades} trades</div>
        </div>
        <div className="stat">
          <div className="stat-label">Trading days</div>
          <div className="stat-value">{monthStats.tradingDays}</div>
          <div className="stat-sub">
            <span className="pos">{monthStats.winDays} green</span> · <span className="neg">{monthStats.lossDays} red</span>
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Day win rate</div>
          <div className="stat-value">{winRate.toFixed(0)}%</div>
          <div className="ratio-bar" aria-hidden>
            <span style={{ width: `${monthStats.tradingDays ? (monthStats.winDays / monthStats.tradingDays) * 100 : 0}%` }} />
            <span style={{ width: `${monthStats.tradingDays ? (monthStats.lossDays / monthStats.tradingDays) * 100 : 0}%` }} />
          </div>
        </div>
        <div className="stat">
          <div className="stat-label">Avg green / red day</div>
          <div className="stat-value">
            <span className="pos">{formatPnLCompact(monthStats.avgWinDay)}</span>
            <span style={{ color: 'var(--muted)', fontWeight: 400 }}> / </span>
            <span className="neg">{formatPnLCompact(monthStats.avgLossDay)}</span>
          </div>
          <div className="stat-sub">per trading day</div>
        </div>
        <div className="stat">
          <div className="stat-label">Best / worst day</div>
          <div className="stat-value">
            <span className="pos">{formatPnLCompact(monthStats.bestDay)}</span>
            <span style={{ color: 'var(--muted)', fontWeight: 400 }}> / </span>
            <span className="neg">{formatPnLCompact(monthStats.worstDay)}</span>
          </div>
          <div className="stat-sub">this month</div>
        </div>
      </div>

      {error && <div className="alert">Could not load trades: {error}</div>}

      {/* Calendar */}
      <div className="cal-card-wrap">
        {loading && (
          <div className="cal-loading">
            <div className="spinner" />
          </div>
        )}
        <div className="cal-card">
          <div className="cal-grid" >
            {WEEKDAYS.map((label) => (
              <div key={label} className="cal-head">{label}</div>
            ))}
            <div className="cal-head cal-head-week">Week</div>

            {weeks.map((week, wi) => {
              // Week totals include any weekend trades so they add up to the monthly figure.
              const weekStats = summarize(week.filter((d) => isSameMonth(d, month)).map(statFor))
              return (
                <WeekRow
                  key={wi}
                  index={wi}
                  week={week}
                  month={month}
                  weekStats={weekStats}
                  statFor={statFor}
                  selectedDay={selectedDay}
                  onSelect={setSelectedDay}
                />
              )
            })}
          </div>

          {!loading && accounts.length === 0 && (
            <div className="cal-empty">
              No trading accounts yet. <Link href="/accounts" className="auth-link">Create one</Link> to start
              receiving trades from your EA.
            </div>
          )}
        </div>
      </div>

      {selectedDay && (
        <DayDrawer
          date={new Date(`${selectedDay}T00:00:00`)}
          stats={byDay.get(selectedDay) ?? EMPTY_DAY}
          accounts={accounts}
          showAccount={selectedAccountId === 'all' && accounts.length > 1}
          onClose={() => setSelectedDay(null)}
        />
      )}
    </div>
  )
}

interface WeekRowProps {
  index: number
  week: Date[]
  month: Date
  weekStats: ReturnType<typeof summarize>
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
            <span className="cal-date">{format(day, 'd')}</span>
            {has && (
              <div className="cal-body">
                <span className={cn('cal-pnl', pnlClass(s.pnl))}>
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
        <span className={cn('cal-week-pnl', pnlClass(weekStats.pnl))}>{formatPnL(weekStats.pnl)}</span>
        <span className="cal-week-meta">
          {weekStats.tradingDays} {weekStats.tradingDays === 1 ? 'day' : 'days'} · {weekStats.trades} trades
        </span>
      </div>
    </>
  )
}
