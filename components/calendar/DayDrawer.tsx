'use client'

import { useEffect } from 'react'
import { format } from 'date-fns'
import { ImageDown, X } from 'lucide-react'
import { netPnL, type DayStats } from '@/lib/calendar'
import { cn, formatCurrency, formatPnL, pnlClass } from '@/lib/utils'

interface DayDrawerProps {
  date: Date
  stats: DayStats
  onClose: () => void
  /** Export this day as an image (the only way to do it on touch screens). */
  onExport: () => void
}

const price = (v: number) => Number(v).toLocaleString('en-US', { maximumFractionDigits: 5 })

export function DayDrawer({ date, stats, onClose, onExport }: DayDrawerProps) {
  useEffect(() => {
    // Esc with the export dialog open on top closes only the dialog.
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('.modal-backdrop') && onClose()
    window.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [onClose])

  const volume = stats.trades.reduce((s, t) => s + Number(t.lots), 0)
  const fees = stats.trades.reduce((s, t) => s + Number(t.commission || 0) + Number(t.swap || 0), 0)
  const winRate = stats.count ? (stats.wins / stats.count) * 100 : 0

  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={`Trades on ${format(date, 'MMMM d, yyyy')}`}>
        <div className="drawer-head">
          <div>
            <div className="drawer-eyebrow">{format(date, 'EEEE')}</div>
            <div className="drawer-title">{format(date, 'MMMM d, yyyy')}</div>
            <div className={cn('drawer-pnl', pnlClass(stats.pnl))}>{formatPnL(stats.pnl)}</div>
          </div>
          <div className="drawer-actions">
            <button className="btn btn-outline icon-btn" onClick={onExport} aria-label="Export as image" title="Export as image">
              <ImageDown />
            </button>
            <button className="btn btn-ghost icon-btn" onClick={onClose} aria-label="Close" autoFocus>
              <X />
            </button>
          </div>
        </div>

        <div className="drawer-stats">
          <div className="drawer-stat">
            <div className="drawer-stat-label">Trades</div>
            <div className="drawer-stat-value">{stats.count}</div>
          </div>
          <div className="drawer-stat">
            <div className="drawer-stat-label">Win rate</div>
            <div className="drawer-stat-value">
              {winRate.toFixed(0)}%{' '}
              <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--muted)' }}>
                {stats.wins}W / {stats.losses}L
              </span>
            </div>
          </div>
          <div className="drawer-stat">
            <div className="drawer-stat-label">Volume</div>
            <div className="drawer-stat-value">{volume.toFixed(2)}</div>
          </div>
          <div className="drawer-stat">
            <div className="drawer-stat-label">Fees</div>
            <div className={cn('drawer-stat-value', pnlClass(fees))}>{formatCurrency(fees)}</div>
          </div>
        </div>

        <div className="drawer-body">
          <table className="trade-table">
            <thead>
              <tr>
                <th>Time</th>
                <th>Symbol</th>
                <th>Side</th>
                <th className="right">Size</th>
                <th className="right">Entry / Exit</th>
                <th className="right">P&amp;L</th>
              </tr>
            </thead>
            <tbody>
              {stats.trades.map((t) => {
                const pnl = netPnL(t)
                return (
                  <tr key={t.id}>
                    <td>
                      {format(new Date(t.close_time), 'HH:mm')}
                      <span className="sub">opened {format(new Date(t.open_time), 'HH:mm')}</span>
                    </td>
                    <td>
                      <strong>{t.symbol}</strong>
                    </td>
                    <td>
                      <span className={cn('side', t.direction === 'buy' ? 'side-buy' : 'side-sell')}>
                        {t.direction === 'buy' ? 'Long' : 'Short'}
                      </span>
                    </td>
                    <td className="right">{Number(t.lots).toFixed(2)}</td>
                    <td className="right">
                      {price(t.open_price)}
                      <span className="sub">{price(t.close_price)}</span>
                    </td>
                    <td className={cn('right', pnlClass(pnl))}>
                      <strong>{formatPnL(pnl)}</strong>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </aside>
    </>
  )
}
