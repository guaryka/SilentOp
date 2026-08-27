'use client'

import { useState, useEffect, useRef } from 'react'
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Layers
} from 'lucide-react'
import { Trade, TradingAccount } from '@/types/supabase'
import { formatCurrency, getProfitClass } from '@/lib/utils'
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameDay,
  startOfWeek,
  endOfWeek
} from 'date-fns'
import { cn } from '@/lib/utils'
import { Select } from '@/components/ui/select'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { useAccount } from '@/lib/context/AccountContext'

interface CalendarViewProps {
  trades: Trade[]
  accounts: TradingAccount[]
}

export function CalendarView({ trades, accounts }: CalendarViewProps) {
  const { locale, t } = useTranslation()
  const { selectedAccountId } = useAccount()
  const [currentDate, setCurrentDate] = useState(new Date())
  const [selectedDayTrades, setSelectedDayTrades] = useState<Trade[]>([])
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
  const [showModal, setShowModal] = useState(false)
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; day: Date; trades: Trade[] } | null>(null)

  const contextMenuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (contextMenuRef.current && !contextMenuRef.current.contains(e.target as Node)) {
        setContextMenu(null)
      } else if (!contextMenuRef.current) {
        setContextMenu(null)
      }
    }
    window.addEventListener('click', handleGlobalClick)
    return () => window.removeEventListener('click', handleGlobalClick)
  }, [])

  // Filter trades based on selected account
  const filteredTrades = selectedAccountId === 'all'
    ? trades
    : trades.filter((t) => t.account_id === selectedAccountId)

  // Options states matching references
  const [startFromMonday, setStartFromMonday] = useState(true)
  const [hideWeekends, setHideWeekends] = useState(false)

  // Calendar Calculations
  const monthStart = startOfMonth(currentDate)
  const monthEnd = endOfMonth(monthStart)

  // Find start and end of week boundaries based on settings
  const weekStartOption = hideWeekends || startFromMonday ? 1 : 0 // 1 = Monday, 0 = Sunday
  const gridStart = startOfWeek(monthStart, { weekStartsOn: weekStartOption as any })
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: weekStartOption as any })

  // All calendar grid days
  const allDays = eachDayOfInterval({ start: gridStart, end: gridEnd })

  // Group trades by date closed for rendering
  const getDayStats = (day: Date) => {
    const dayTrades = filteredTrades.filter((t) => {
      if (!t.close_time) return false
      const closeDate = new Date(t.close_time)
      return isSameDay(closeDate, day)
    })

    const netPnL = dayTrades.reduce((sum, t) => sum + Number(t.profit) + Number(t.commission) + Number(t.swap), 0)
    const winTrades = dayTrades.filter((t) => Number(t.profit) > 0)
    const lossTrades = dayTrades.filter((t) => Number(t.profit) < 0)

    return {
      trades: dayTrades,
      netPnL,
      tradeCount: dayTrades.length,
      winCount: winTrades.length,
      lossCount: lossTrades.length
    }
  }

  // Chunk grid days into weeks of 7 days
  const weeks: Date[][] = []
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7))
  }

  // Filter weekends if needed
  const filteredWeeks = weeks.map((week) => {
    if (hideWeekends) {
      return week.filter((day) => day.getDay() !== 0 && day.getDay() !== 6)
    }
    return week
  })

  // Calculate weekly summary stats (for column 8)
  const getWeeklyStats = (week: Date[]) => {
    let weekPnL = 0
    let weekTradesCount = 0
    
    week.forEach((day) => {
      const stats = getDayStats(day)
      weekPnL += stats.netPnL
      weekTradesCount += stats.tradeCount
    })

    const weekAvg = weekTradesCount > 0 ? weekPnL / weekTradesCount : 0

    return {
      total: weekPnL,
      avg: weekAvg,
      tradeCount: weekTradesCount
    }
  }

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

  const formatSelectedDate = (date: Date) => {
    if (locale === 'vi') {
      return format(date, 'dd/MM/yyyy')
    }
    return format(date, 'MMMM d, yyyy')
  }

  const handleOpenDetails = (day: Date, dayTrades: Trade[]) => {
    setSelectedDayTrades(dayTrades)
    setSelectedDate(day)
    setShowModal(true)
    setContextMenu(null)
  }

  // Header weekdays columns
  const rawWeekdayLabels = hideWeekends
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Weekly Summary']
    : startFromMonday
    ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Weekly Summary']
    : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Weekly Summary']

  const getDayLabel = (lbl: string) => {
    const map: Record<string, string> = {
      'Mon': 'mon', 'Tue': 'tue', 'Wed': 'wed', 'Thu': 'thu',
      'Fri': 'fri', 'Sat': 'sat', 'Sun': 'sun', 'Weekly Summary': 'weeklySummary'
    }
    const key = map[lbl] || 'mon'
    return t(`calendar.days.${key}`)
  }

  const gridCols = hideWeekends ? 6 : 8

  return (
    <div className="scrollable-page" style={{ padding: '0 0.5rem 2rem 0' }}>
      <div className="dashboard-overview-fs animate-fade-in">
        {/* Top Header Controls */}
        <div className="dashboard-header-row" style={{ justifyContent: 'flex-start', alignItems: 'center' }}>
          {/* Calendar Month Navigation */}
          <div className="calendar-nav-controls" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button
              onClick={() => setCurrentDate(subMonths(currentDate, 1))}
              className="calendar-nav-btn"
            >
              <ChevronLeft style={{ width: '1.25rem', height: '1.25rem' }} />
            </button>
            <span className="calendar-month-label" style={{ fontSize: '1.125rem', fontWeight: 700 }}>
              {formatMonth(currentDate)}
            </span>
            <button
              onClick={() => setCurrentDate(addMonths(currentDate, 1))}
              className="calendar-nav-btn"
            >
              <ChevronRight style={{ width: '1.25rem', height: '1.25rem' }} />
            </button>
          </div>
        </div>

        {/* Full-width Calendar Card */}
        <div className="card flex flex-col" style={{ padding: '1.5rem', gap: '1.25rem', width: '100%', minHeight: 0 }}>
          {/* Calendar Grid wrapper */}
          <div className="calendar-days-container">
            {/* Weekdays Labels Row */}
            <div 
              className="calendar-weekdays-grid" 
              style={{ 
                gridTemplateColumns: `repeat(${gridCols}, 1fr)`
              }}
            >
              {rawWeekdayLabels.map((lbl, idx) => (
                <div key={lbl} style={{ color: idx === gridCols - 1 ? 'var(--primary)' : undefined, fontWeight: 700 }}>
                  {getDayLabel(lbl)}
                </div>
              ))}
            </div>

            {/* Days Grid Rows */}
            <div className="calendar-days-container">
              {filteredWeeks.map((week, weekIdx) => {
                const weekStats = getWeeklyStats(week)
                const isWeekProfit = weekStats.total > 0
                const isWeekLoss = weekStats.total < 0
                
                return (
                  <div 
                    key={`week-${weekIdx}`} 
                    className="calendar-days-row"
                    style={{ 
                      gridTemplateColumns: `repeat(${gridCols}, 1fr)`
                    }}
                  >
                    {/* Days of the Week */}
                    {week.map((day) => {
                      const isCurrentMonth = day.getMonth() === currentDate.getMonth()
                      const dayStats = getDayStats(day)
                      const isProfit = dayStats.netPnL > 0
                      const isLoss = dayStats.netPnL < 0
                      const isSelected = selectedDate !== null && isSameDay(selectedDate, day)

                      let cellClass = 'day-neutral'

                      if (dayStats.tradeCount > 0) {
                        if (isProfit) {
                          cellClass = 'day-profit'
                        } else if (isLoss) {
                          cellClass = 'day-loss'
                        } else {
                          cellClass = 'day-neutral'
                        }
                      }

                      return (
                        <div
                          key={day.toString()}
                          onClick={() => {
                            if (dayStats.tradeCount > 0 && typeof window !== 'undefined' && window.innerWidth < 768) {
                              setSelectedDate(day)
                              setSelectedDayTrades(dayStats.trades)
                              setShowModal(true)
                            }
                          }}
                          onContextMenu={(e) => {
                            if (dayStats.tradeCount > 0) {
                              e.preventDefault()
                              setContextMenu({
                                x: e.clientX,
                                y: e.clientY,
                                day,
                                trades: dayStats.trades
                              })
                            }
                          }}
                          className={cn('calendar-day-cell', cellClass, isSelected && 'selected')}
                          style={{
                            opacity: isCurrentMonth ? 1 : 0.35,
                            cursor: dayStats.tradeCount > 0 ? 'pointer' : 'default',
                            minHeight: '4.5rem',
                            padding: '0.375rem 0.5rem',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between'
                          }}
                          title={dayStats.tradeCount > 0 ? (locale === 'vi' ? 'Chuột phải để xem chi tiết' : 'Right-click to view details') : undefined}
                        >
                          {/* Top Date Indicator */}
                          <div className="flex justify-between items-start" style={{ width: '100%' }}>
                            <span className="calendar-day-number" style={{ fontSize: '0.875rem', fontWeight: 700, fontFamily: '"Times New Roman", Times, serif' }}>
                              {format(day, 'd')}
                            </span>
                          </div>

                          {/* Bottom-Right Values */}
                          {dayStats.tradeCount > 0 ? (
                            <div 
                              style={{ 
                                marginTop: 'auto', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: 'flex-end', 
                                textAlign: 'right', 
                                gap: '0.1rem' 
                              }}
                            >
                              <span 
                                className="calendar-cell-pnl-val" 
                                style={{ 
                                  fontSize: '0.8125rem', 
                                  fontWeight: 700, 
                                  color: isProfit ? 'var(--success)' : isLoss ? 'var(--danger)' : 'var(--text)' 
                                }}
                              >
                                {dayStats.netPnL >= 0 ? '+' : ''}
                                {formatCurrency(dayStats.netPnL)}
                              </span>
                              <span 
                                className="calendar-cell-subtext" 
                                style={{ fontSize: '0.6875rem', fontWeight: 500, color: 'var(--text-secondary)' }}
                              >
                                {dayStats.tradeCount} {dayStats.tradeCount === 1 ? t('calendar.cell.trade') : t('calendar.cell.trades')}
                              </span>
                              <span 
                                className="calendar-cell-subtext" 
                                style={{ fontSize: '0.6875rem', fontWeight: 500, color: 'var(--text-muted)' }}
                              >
                                W: {dayStats.winCount} L: {dayStats.lossCount}
                              </span>
                            </div>
                          ) : (
                            <div style={{ height: '1.5rem' }} />
                          )}
                        </div>
                      )
                    })}

                    {/* Column 8: Weekly Summary cell */}
                    <div
                      className={cn(
                        'weekly-summary-cell',
                        weekStats.tradeCount > 0 ? (isWeekProfit ? 'profit' : isWeekLoss ? 'loss' : '') : ''
                      )}
                      style={{ minHeight: '6.5rem', padding: '0.625rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}
                    >
                      <span className="weekly-summary-label" style={{ fontSize: '0.75rem', fontWeight: 700 }}>{t('calendar.cell.total')}</span>
                      <span className={cn('tv-pill', weekStats.total > 0 ? 'profit' : weekStats.total < 0 ? 'loss' : 'neutral')} style={{ fontSize: '0.875rem', fontWeight: 700 }}>
                        {formatCurrency(weekStats.total)}
                      </span>
                      
                      {weekStats.tradeCount > 0 && weekStats.total !== 0 && (
                        <>
                          <span className="weekly-summary-label" style={{ marginTop: '0.35rem', fontSize: '0.75rem', fontWeight: 700 }}>{t('calendar.cell.avg')}</span>
                          <span className={cn('tv-pill', weekStats.avg > 0 ? 'profit' : weekStats.avg < 0 ? 'loss' : 'neutral')} style={{ fontSize: '0.8125rem', fontWeight: 600 }}>
                            {formatCurrency(weekStats.avg)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Bottom Controls / Checkboxes */}
          <div className="flex items-center" style={{ gap: '2rem', padding: '0.5rem 0.25rem', borderTop: '1px solid var(--border)', marginTop: '0.5rem' }}>
            <label className="flex items-center" style={{ gap: '0.5rem', cursor: 'pointer', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={startFromMonday}
                onChange={(e) => setStartFromMonday(e.target.checked)}
                disabled={hideWeekends}
                className="form-checkbox"
                style={{ accentColor: 'var(--primary)' }}
              />
              {t('calendar.controls.startMon')}
            </label>

            <label className="flex items-center" style={{ gap: '0.5rem', cursor: 'pointer', fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
              <input
                type="checkbox"
                checked={hideWeekends}
                onChange={(e) => setHideWeekends(e.target.checked)}
                className="form-checkbox"
                style={{ accentColor: 'var(--primary)' }}
              />
              {t('calendar.controls.hideWeekends')}
            </label>
          </div>
        </div>
      </div>

      {/* Right-Click Context Menu Popup */}
      {contextMenu && (
        <div
          ref={contextMenuRef}
          style={{
            position: 'fixed',
            top: contextMenu.y,
            left: contextMenu.x,
            zIndex: 100,
            background: 'var(--surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-sm)',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
            padding: '0.35rem',
            minWidth: '10rem'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            onClick={() => handleOpenDetails(contextMenu.day, contextMenu.trades)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              width: '100%',
              padding: '0.5rem 0.75rem',
              fontSize: '0.84375rem',
              fontWeight: 500,
              color: 'var(--text)',
              background: 'transparent',
              border: 'none',
              borderRadius: '0.375rem',
              cursor: 'pointer',
              textAlign: 'left'
            }}
            className="dropdown-item"
          >
            <Eye style={{ width: '1rem', height: '1rem', color: 'var(--primary)' }} />
            {t('calendar.details.viewDetails')}
          </button>
        </div>
      )}

      {/* Day Details Modal Dialog */}
      {showModal && selectedDate && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 999,
            background: 'rgba(0, 0, 0, 0.65)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem'
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            className="card animate-fade-in"
            style={{
              maxWidth: '850px',
              width: '100%',
              maxHeight: '85vh',
              display: 'flex',
              flexDirection: 'column',
              padding: '1.5rem',
              gap: '1rem',
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius)',
              boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid var(--border)', paddingBottom: '0.875rem' }}>
              <div>
                <h3 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)' }}>
                  {t('calendar.details.tradesForDate', { date: formatSelectedDate(selectedDate) })}
                </h3>
                {(() => {
                  const buyCount = selectedDayTrades.filter(t => t.direction === 'buy').length
                  const sellCount = selectedDayTrades.filter(t => t.direction === 'sell').length
                  const totalVolume = selectedDayTrades.reduce((sum, t) => sum + Number(t.lots), 0)
                  const totalPnL = selectedDayTrades.reduce((sum, t) => sum + Number(t.profit) + Number(t.commission) + Number(t.swap), 0)
                  return (
                    <div style={{ display: 'flex', gap: '1.25rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', marginTop: '0.35rem' }}>
                      <div>{t('calendar.details.buy')}: <strong style={{ color: 'var(--success)' }}>{buyCount}</strong></div>
                      <div>{t('calendar.details.sell')}: <strong style={{ color: 'var(--danger)' }}>{sellCount}</strong></div>
                      <div>{t('calendar.details.volume')}: <strong style={{ color: 'var(--text)' }}>{totalVolume.toFixed(2)} lots</strong></div>
                      <div>PnL: <strong style={{ color: totalPnL >= 0 ? 'var(--success)' : 'var(--danger)' }}>{totalPnL >= 0 ? '+' : ''}{formatCurrency(totalPnL)}</strong></div>
                    </div>
                  )
                })()}
              </div>

              <button
                onClick={() => setShowModal(false)}
                className="close-details-btn"
                style={{ position: 'static', padding: '0.375rem', borderRadius: '0.375rem', cursor: 'pointer' }}
                title="Đóng"
              >
                <X style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
            </div>

            {/* Modal Table Content */}
            <div style={{ flex: 1, overflowY: 'auto', maxHeight: '55vh' }}>
              <table className="trades-table" style={{ width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>{t('dashboard.table.symbol')}</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>{t('dashboard.table.type')}</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>{t('calendar.details.vol')}</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>{t('calendar.details.entry')}</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>SL</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>TP</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px' }}>{t('calendar.details.close')}</th>
                    <th style={{ padding: '0.625rem 0.5rem', fontSize: '11px', textAlign: 'right' }}>{t('dashboard.table.profit')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y text-sm">
                  {selectedDayTrades.map((trade) => {
                    const isBuy = trade.direction === 'buy'
                    const pnlClass = getProfitClass(trade.profit)
                    const slFormatted = trade.sl !== null && trade.sl !== undefined ? Number(trade.sl).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 4 }) : '-'
                    const tpFormatted = trade.tp !== null && trade.tp !== undefined ? Number(trade.tp).toLocaleString(undefined, { minimumFractionDigits: 1, maximumFractionDigits: 4 }) : '-'
                    return (
                      <tr key={trade.id} style={{ height: '2.5rem' }}>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem' }} className="font-semibold">
                          {trade.symbol}
                        </td>
                        <td style={{ padding: '0.5rem' }}>
                          <span
                            className={cn(
                              'trade-badge',
                              isBuy ? 'trade-badge-buy' : 'trade-badge-sell'
                            )}
                            style={{ fontSize: '9px', padding: '0.15rem 0.4rem' }}
                          >
                            {trade.direction}
                          </span>
                        </td>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem' }} className="font-mono">{Number(trade.lots).toFixed(2)}</td>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem' }} className="font-mono">${Number(trade.open_price).toLocaleString()}</td>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }} className="font-mono">{slFormatted}</td>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem', color: 'var(--text-muted)' }} className="font-mono">{tpFormatted}</td>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem' }} className="font-mono">${Number(trade.close_price).toLocaleString()}</td>
                        <td style={{ padding: '0.5rem', fontSize: '0.8125rem' }} className={cn('text-right font-semibold font-mono', pnlClass)}>
                          {trade.profit >= 0 ? '+' : ''}
                          {formatCurrency(trade.profit)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
