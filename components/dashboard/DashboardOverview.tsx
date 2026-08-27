'use client'

import { useState } from 'react'
import {
  TrendingUp,
  TrendingDown,
  Percent,
  Activity,
  Layers,
  ArrowUp,
  ArrowDown,
  Scale,
  Settings,
  ChevronLeft,
  ChevronRight
} from 'lucide-react'
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  Cell,
  ReferenceLine,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from 'recharts'
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths
} from 'date-fns'
import { Trade, TradingAccount } from '@/types/supabase'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import Link from 'next/link'
import { calculateStats, getEquityCurve } from '@/lib/analytics/calculations'
import { formatCurrency, formatPercent, getProfitClass } from '@/lib/utils'
import { cn } from '@/lib/utils'
import { Select } from '@/components/ui/select'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { useAccount } from '@/lib/context/AccountContext'

interface DashboardOverviewProps {
  trades: Trade[]
  user: SupabaseUser
  accounts: TradingAccount[]
}

export function DashboardOverview({ trades, user, accounts }: DashboardOverviewProps) {
  const { locale, t } = useTranslation()
  const { selectedAccountId } = useAccount()
  const [monthlyDate, setMonthlyDate] = useState(new Date())

  const filteredTrades = selectedAccountId === 'all'
    ? trades
    : trades.filter((t) => t.account_id === selectedAccountId)

  const selectedAccount = selectedAccountId === 'all'
    ? null
    : accounts.find(a => a.id === selectedAccountId)

  const startingBalance = selectedAccount
    ? Number(selectedAccount.starting_balance ?? 100000)
    : 100000

  const stats = calculateStats(filteredTrades)
  const equityData = getEquityCurve(filteredTrades, startingBalance)

  // Calculate Monthly Metrics Summary for Dashboard
  const monthStart = startOfMonth(monthlyDate)
  const monthEnd = endOfMonth(monthStart)
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 1 })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 1 })
  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd })

  const weeks: Date[][] = []
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7))
  }

  const getDayStats = (day: Date) => {
    const dayTrades = filteredTrades.filter((t) => {
      if (!t.close_time) return false
      return isSameDay(new Date(t.close_time), day)
    })
    const netPnL = dayTrades.reduce((sum, t) => sum + Number(t.profit) + Number(t.commission) + Number(t.swap), 0)
    return {
      netPnL,
      tradeCount: dayTrades.length
    }
  }

  const getWeeklyStats = (week: Date[]) => {
    let weekPnL = 0
    let weekTradesCount = 0
    week.forEach((day) => {
      const daySt = getDayStats(day)
      weekPnL += daySt.netPnL
      weekTradesCount += daySt.tradeCount
    })
    const weekAvg = weekTradesCount > 0 ? weekPnL / weekTradesCount : 0
    return {
      total: weekPnL,
      avg: weekAvg,
      tradeCount: weekTradesCount
    }
  }

  const monthTrades = filteredTrades.filter((t) => {
    if (!t.close_time) return false
    const d = new Date(t.close_time)
    return d >= monthStart && d <= monthEnd
  })

  const monthTotalPnL = monthTrades.reduce((sum, t) => sum + Number(t.profit) + Number(t.commission) + Number(t.swap), 0)
  const uniqueDays = new Set<string>()
  monthTrades.forEach((t) => {
    if (t.close_time) uniqueDays.add(new Date(t.close_time).toDateString())
  })
  const daysTraded = uniqueDays.size
  const winTrades = monthTrades.filter((t) => Number(t.profit) > 0)
  const monthWinRate = monthTrades.length > 0 ? (winTrades.length / monthTrades.length) * 100 : 0
  const daysInThisMonth = monthEnd.getDate()
  const monthAvgPnL = daysInThisMonth > 0 ? monthTotalPnL / daysInThisMonth : 0
  const monthTradedAvgPnL = daysTraded > 0 ? monthTotalPnL / daysTraded : 0

  const formatMonth = (date: Date) => {
    if (locale === 'vi') {
      const monthNames = [
        'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
        'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'
      ]
      return `${monthNames[date.getMonth()]} ${date.getFullYear()}`
    }
    return format(date, 'MMMM yyyy')
  }

  const weeklyChartData = weeks.map((week, idx) => {
    const weekStats = getWeeklyStats(week)
    return {
      name: locale === 'vi' ? `Tuần ${idx + 1}` : `Week ${idx + 1}`,
      totalPnL: weekStats.total,
      avgPnL: weekStats.avg,
      tradeCount: weekStats.tradeCount,
    }
  })

  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div
          className="text-sm"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.5rem',
            padding: '0.75rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
          }}
        >
          <p className="font-mono text-xs" style={{ color: 'var(--text-muted)', marginBottom: '0.25rem' }}>{payload[0].payload.date}</p>
          <p className="font-semibold font-mono" style={{ color: 'var(--primary)' }}>
            {t('dashboard.charts.balance')}: {formatCurrency(payload[0].value)}
          </p>
        </div>
      )
    }
    return null
  }

  const WeeklyCustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload
      return (
        <div
          className="text-sm"
          style={{
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: '0.5rem',
            padding: '0.75rem',
            boxShadow: '0 8px 24px rgba(0,0,0,0.25)'
          }}
        >
          <p className="font-semibold text-xs" style={{ color: 'var(--text)', marginBottom: '0.35rem' }}>{data.name}</p>
          <p className="font-mono text-xs" style={{ color: data.totalPnL >= 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>
            Total: {data.totalPnL >= 0 ? '+' : ''}{formatCurrency(data.totalPnL)}
          </p>
          <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: '0.15rem' }}>
            Trades: {data.tradeCount} | Avg: {formatCurrency(data.avgPnL)}
          </p>
        </div>
      )
    }
    return null
  }

  const statCards = [
    {
      title: t('dashboard.stats.netProfit'),
      value: formatCurrency(stats.netPnL),
      icon: stats.netPnL >= 0 ? TrendingUp : TrendingDown,
      color: stats.netPnL >= 0 ? 'var(--success)' : 'var(--danger)',
      iconColor: stats.netPnL >= 0 ? 'var(--success)' : 'var(--danger)',
      glowColor: stats.netPnL >= 0 ? 'var(--success-bg)' : 'var(--danger-bg)',
      desc: t('dashboard.stats.totalProfitLoss', { profit: formatCurrency(stats.totalProfit), loss: formatCurrency(stats.totalLoss) })
    },
    {
      title: t('dashboard.stats.winRate'),
      value: formatPercent(stats.winRate),
      icon: Percent,
      color: 'var(--text)',
      iconColor: 'var(--primary)',
      glowColor: 'rgba(2, 132, 199, 0.08)',
      desc: t('dashboard.stats.winsLosses', { wins: stats.winCount, losses: stats.lossCount })
    },
    {
      title: t('dashboard.stats.profitFactor'),
      value: stats.profitFactor.toFixed(2),
      icon: Scale,
      color: 'var(--text)',
      iconColor: 'var(--accent)',
      glowColor: 'rgba(6, 182, 212, 0.08)',
      desc: stats.profitFactor >= 2 
        ? t('dashboard.stats.riskRewardGood')
        : t('dashboard.stats.riskRewardImprove')
    },
    {
      title: t('dashboard.stats.totalTrades'),
      value: stats.totalTrades.toString(),
      icon: Activity,
      color: 'var(--text)',
      iconColor: 'var(--text-secondary)',
      glowColor: 'rgba(148, 163, 184, 0.08)',
      desc: stats.streak > 0 
        ? t('dashboard.stats.streakWins', { count: stats.streak })
        : stats.streak < 0 
          ? t('dashboard.stats.streakLosses', { count: Math.abs(stats.streak) })
          : t('dashboard.stats.noStreak')
    }
  ]

  return (
    <div className="scrollable-page" style={{ padding: '0 0.5rem 2.5rem 0' }}>
      <div className="dashboard-overview-fs animate-fade-in">
        {/* Stats Cards */}
        <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '0.75rem', width: '100%' }}>
        {statCards.map((card) => (
          <div
            key={card.title}
            className="card relative overflow-hidden"
            style={{ padding: '0.75rem 1rem' }}
          >
            <div className="flex items-start justify-between relative" style={{ zIndex: 10 }}>
              <div className="flex flex-col" style={{ gap: '0.25rem' }}>
                <span className="stat-card-title">
                  {card.title}
                </span>
                <span
                  className="stat-card-value font-mono"
                  style={{ color: card.color }}
                >
                  {card.value}
                </span>
              </div>
              <div
                className="stat-card-icon-box"
                style={{
                  background: card.glowColor,
                  borderColor: card.glowColor,
                  color: card.iconColor
                }}
              >
                <card.icon style={{ width: '1.125rem', height: '1.125rem' }} />
              </div>
            </div>
            <p className="stat-card-desc relative" style={{ zIndex: 10, marginTop: '0.25rem' }}>
              {card.desc}
            </p>
          </div>
        ))}
      </div>

      {/* Main Section */}
      <div className="dashboard-grid-fs">
        {/* Equity Curve Chart */}
        <div className="card dashboard-card-fs" style={{ padding: '1.25rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)' }}>{t('dashboard.charts.equityCurve')}</h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {t('dashboard.charts.accumulatedDesc', { balance: formatCurrency(startingBalance) })}
            </p>
          </div>
          <div className="dashboard-card-content-fs" style={{ width: '100%', height: '17rem', minHeight: '270px' }}>
            {filteredTrades.length === 0 ? (
              <div className="h-full w-full flex flex-col items-center justify-center" style={{ color: 'var(--text-muted)' }}>
                <Layers style={{ width: '2.5rem', height: '2.5rem', marginBottom: '0.5rem', strokeWidth: 1 }} />
                <p className="text-sm">{t('dashboard.charts.noTrades')}</p>
                <p className="text-xs" style={{ marginTop: '0.25rem' }}>{t('dashboard.charts.importPrompt')}</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={equityData}
                  margin={{ top: 10, right: 5, left: 10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="var(--border)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="date"
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dy={10}
                  />
                  <YAxis
                    stroke="var(--text-muted)"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    dx={-10}
                    domain={['auto', 'auto']}
                    tickFormatter={(val) => `$${Number(val).toLocaleString()}`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Area
                    type="monotone"
                    dataKey="balance"
                    stroke="var(--primary)"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorBalance)"
                    dot={equityData.length <= 40 ? { r: 3, fill: 'var(--primary)', stroke: '#ffffff', strokeWidth: 1 } : false}
                    activeDot={{ r: 6, fill: 'var(--primary)', stroke: '#ffffff', strokeWidth: 2 }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Trade distribution / stats */}
        <div className="card dashboard-card-fs" style={{ padding: '1.25rem' }}>
          <div style={{ marginBottom: '0.5rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)' }}>
              {t('dashboard.metrics.title')}
            </h3>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              {t('dashboard.metrics.subtitle')}
            </p>
          </div>

          <div className="dashboard-card-scroll-fs" style={{ paddingRight: '0.25rem' }}>
            <div className="metrics-list" style={{ gap: '0.5rem', padding: 0 }}>
              <div className="metric-row" style={{ paddingBottom: '0.5rem' }}>
                <span className="metric-label">{t('dashboard.metrics.avgWin')}</span>
                <span className="metric-value font-mono" style={{ color: 'var(--success)' }}>
                  +{formatCurrency(stats.avgWin)}
                </span>
              </div>
              <div className="metric-row" style={{ paddingBottom: '0.5rem' }}>
                <span className="metric-label">{t('dashboard.metrics.avgLoss')}</span>
                <span className="metric-value font-mono" style={{ color: 'var(--danger)' }}>
                  -{formatCurrency(stats.avgLoss)}
                </span>
              </div>
              <div className="metric-row" style={{ paddingBottom: '0.5rem' }}>
                <span className="metric-label">{t('dashboard.metrics.bestTrade')}</span>
                <span className="metric-value font-mono" style={{ color: 'var(--success)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ArrowUp style={{ width: '0.75rem', height: '0.75rem' }} />
                  {formatCurrency(stats.bestTrade)}
                </span>
              </div>
              <div className="metric-row" style={{ paddingBottom: '0.5rem' }}>
                <span className="metric-label">{t('dashboard.metrics.worstTrade')}</span>
                <span className="metric-value font-mono" style={{ color: 'var(--danger)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <ArrowDown style={{ width: '0.75rem', height: '0.75rem' }} />
                  {formatCurrency(stats.worstTrade)}
                </span>
              </div>
              <div className="metric-row" style={{ borderBottom: 'none', paddingBottom: 0 }}>
                <span className="metric-label">{t('dashboard.metrics.maxDrawdown')}</span>
                <span className="metric-value font-mono text-amber-500">
                  -{formatCurrency(stats.maxDrawdown)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Monthly Performance Visual Dashboard (Card & Chart Grid) */}
        <div className="card dashboard-card-fs" style={{ gridColumn: 'span 2', padding: '1.5rem', gap: '1.25rem' }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
            <div>
              <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)' }}>
                {t('calendar.monthlySummary.title')}
              </h3>
              <p className="text-xs" style={{ color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                {t('calendar.monthlySummary.desc', { month: formatMonth(monthlyDate) })}
              </p>
            </div>
            <div className="calendar-nav-controls" style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
              <button
                onClick={() => setMonthlyDate(subMonths(monthlyDate, 1))}
                className="calendar-nav-btn"
                title={locale === 'vi' ? 'Tháng trước' : 'Previous month'}
              >
                <ChevronLeft style={{ width: '1.125rem', height: '1.125rem' }} />
              </button>
              <span className="calendar-month-label" style={{ fontSize: '0.9375rem', fontWeight: 700, minWidth: '7.5rem', textAlign: 'center' }}>
                {formatMonth(monthlyDate)}
              </span>
              <button
                onClick={() => setMonthlyDate(addMonths(monthlyDate, 1))}
                className="calendar-nav-btn"
                title={locale === 'vi' ? 'Tháng sau' : 'Next month'}
              >
                <ChevronRight style={{ width: '1.125rem', height: '1.125rem' }} />
              </button>
            </div>
          </div>

          {/* 4 Summary Mini-Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(13rem, 1fr))', gap: '0.75rem' }}>
            {/* Total Monthly PnL */}
            <div style={{ background: 'var(--surface-2)', padding: '0.875rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {t('calendar.monthlySummary.totalPnL')}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.5rem' }}>
                <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: monthTotalPnL >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                  {monthTotalPnL >= 0 ? '+' : ''}{formatCurrency(monthTotalPnL)}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 500 }}>
                  ({monthWinRate.toFixed(1)}% Win)
                </span>
              </div>
            </div>

            {/* Days Traded */}
            <div style={{ background: 'var(--surface-2)', padding: '0.875rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {t('calendar.monthlySummary.daysTraded')}
              </span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '0.35rem' }}>
                <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text)' }}>
                  {daysTraded}
                </span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  / {daysInThisMonth} {locale === 'vi' ? 'ngày' : 'days'}
                </span>
              </div>
            </div>

            {/* Avg PnL per Day */}
            <div style={{ background: 'var(--surface-2)', padding: '0.875rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {t('calendar.monthlySummary.avgPnL')}
              </span>
              <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: monthAvgPnL >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {monthAvgPnL >= 0 ? '+' : ''}{formatCurrency(monthAvgPnL)}
              </span>
            </div>

            {/* Traded Avg PnL */}
            <div style={{ background: 'var(--surface-2)', padding: '0.875rem 1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                {t('calendar.monthlySummary.tradedAvgPnL')}
              </span>
              <span className="font-mono" style={{ fontSize: '1.25rem', fontWeight: 800, color: monthTradedAvgPnL >= 0 ? 'var(--success)' : 'var(--danger)' }}>
                {monthTradedAvgPnL >= 0 ? '+' : ''}{formatCurrency(monthTradedAvgPnL)}
              </span>
            </div>
          </div>

          {/* Weekly Performance Bar Chart */}
          <div style={{ background: 'var(--surface-2)', padding: '1.25rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 700, color: 'var(--text)' }}>
                  {locale === 'vi' ? 'Biểu đồ PnL theo tuần' : 'Weekly PnL Performance Chart'}
                </h4>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                  {locale === 'vi' ? 'Trực quan hóa mức sinh lời từng tuần trong tháng' : 'Visual breakdown of profit/loss per week'}
                </p>
              </div>
            </div>

            <div style={{ width: '100%', height: '14rem' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyChartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={{ stroke: 'var(--border)' }} />
                  <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} axisLine={{ stroke: 'var(--border)' }} tickFormatter={(v) => `$${v}`} />
                  <Tooltip content={<WeeklyCustomTooltip />} />
                  <ReferenceLine y={0} stroke="var(--border-hover)" />
                  <Bar dataKey="totalPnL" radius={[4, 4, 0, 0]}>
                    {weeklyChartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.totalPnL > 0 ? 'var(--success)' : entry.totalPnL < 0 ? 'var(--danger)' : 'var(--text-muted)'}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Weekly Grid Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: `repeat(auto-fit, minmax(10rem, 1fr))`, gap: '0.75rem' }}>
            {weeks.map((week, idx) => {
              const weekStats = getWeeklyStats(week)
              const isProfit = weekStats.total > 0
              const isLoss = weekStats.total < 0
              return (
                <div
                  key={`week-card-${idx}`}
                  style={{
                    background: 'var(--surface-2)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-sm)',
                    padding: '0.875rem',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '0.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--text)' }}>
                      {locale === 'vi' ? `Tuần ${idx + 1}` : `Week ${idx + 1}`}
                    </span>
                    <span className="tv-pill info" style={{ fontSize: '0.6875rem' }}>
                      {weekStats.tradeCount} {weekStats.tradeCount === 1 ? 'trade' : 'trades'}
                    </span>
                  </div>

                  <div>
                    <div className="font-mono" style={{ fontSize: '1rem', fontWeight: 800, color: isProfit ? 'var(--success)' : isLoss ? 'var(--danger)' : 'var(--text)' }}>
                      {weekStats.total >= 0 ? '+' : ''}{formatCurrency(weekStats.total)}
                    </div>
                    {weekStats.tradeCount > 0 && (
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                        Avg: <strong style={{ color: weekStats.avg >= 0 ? 'var(--success)' : 'var(--danger)' }}>{weekStats.avg >= 0 ? '+' : ''}{formatCurrency(weekStats.avg)}</strong>/trade
                      </div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
    </div>
  )
}
