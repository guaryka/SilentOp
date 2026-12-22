import { format } from 'date-fns'
import type { Trade } from '@/types/supabase'

/** Net result of a trade: profit plus commission and swap (both usually negative). */
export function netPnL(trade: Trade): number {
  return Number(trade.profit) + Number(trade.commission || 0) + Number(trade.swap || 0)
}

/** Local-time day key (yyyy-MM-dd) a trade belongs to, by its close time. */
export function dayKey(date: Date | string): string {
  return format(typeof date === 'string' ? new Date(date) : date, 'yyyy-MM-dd')
}

export interface DayStats {
  trades: Trade[]
  pnl: number
  count: number
  wins: number
  losses: number
}

export function groupByDay(trades: Trade[]): Map<string, DayStats> {
  const days = new Map<string, DayStats>()
  for (const t of trades) {
    if (!t.close_time) continue
    const key = dayKey(t.close_time)
    let d = days.get(key)
    if (!d) {
      d = { trades: [], pnl: 0, count: 0, wins: 0, losses: 0 }
      days.set(key, d)
    }
    const pnl = netPnL(t)
    d.trades.push(t)
    d.pnl += pnl
    d.count += 1
    if (pnl > 0) d.wins += 1
    else if (pnl < 0) d.losses += 1
  }
  for (const d of days.values()) {
    d.trades.sort((a, b) => a.close_time.localeCompare(b.close_time))
  }
  return days
}

export interface PeriodStats {
  pnl: number
  trades: number
  tradingDays: number
  winDays: number
  lossDays: number
  /** Trades that made / lost money (break-even trades count in neither). */
  tradeWins: number
  tradeLosses: number
  bestDay: number
  worstDay: number
  avgWinDay: number
  avgLossDay: number
}

export function summarize(days: DayStats[]): PeriodStats {
  const traded = days.filter((d) => d.count > 0)
  const winners = traded.filter((d) => d.pnl > 0)
  const losers = traded.filter((d) => d.pnl < 0)
  const sum = (xs: DayStats[]) => xs.reduce((s, d) => s + d.pnl, 0)

  return {
    pnl: sum(traded),
    trades: traded.reduce((s, d) => s + d.count, 0),
    tradingDays: traded.length,
    winDays: winners.length,
    lossDays: losers.length,
    tradeWins: traded.reduce((s, d) => s + d.wins, 0),
    tradeLosses: traded.reduce((s, d) => s + d.losses, 0),
    bestDay: winners.length ? Math.max(...winners.map((d) => d.pnl)) : 0,
    worstDay: losers.length ? Math.min(...losers.map((d) => d.pnl)) : 0,
    avgWinDay: winners.length ? sum(winners) / winners.length : 0,
    avgLossDay: losers.length ? sum(losers) / losers.length : 0,
  }
}
