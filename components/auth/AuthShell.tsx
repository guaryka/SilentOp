import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/utils'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title?: string
  subtitle?: string
  children: React.ReactNode
}) {
  return (
    <div className="auth-split">
      <section className="auth-main">
        <header className="auth-top">
          <ThemeToggle />
        </header>

        <div className="auth-center">
          <div className="auth-form-wrap">
            <div className="auth-logo">
              <img src={`${BASE_PATH}/logo.png`} alt="" />
              <span>SilentOp</span>
            </div>
            {title && (
              <div className="auth-heading">
                <h1>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
              </div>
            )}
            {children}
          </div>
        </div>

        <footer className="auth-footer">© {new Date().getFullYear()} SilentOp</footer>
      </section>

      <aside className="auth-aside" aria-hidden>
        <CalendarPreview />
      </aside>
    </div>
  )
}

/* Decorative preview of the calendar (sample numbers, not real data). */
const SAMPLE: (number | null)[] = [
  420, -180, 650, null, 310,
  890, 120, -240, 505, null,
  -95, 760, 215, 380, -410,
  540, null, 130, 275, 610,
]

const fmt = (v: number) => `${v > 0 ? '+' : '-'}$${Math.abs(v).toLocaleString('en-US')}`

function CalendarPreview() {
  const weeks = [0, 1, 2, 3].map((w) => SAMPLE.slice(w * 5, w * 5 + 5))
  return (
    <div className="preview">
      <div className="preview-copy">
        <h2>Every trading day, at a glance.</h2>
        <p>Green and red days, weekly totals and every trade behind them, synced straight from your EA.</p>
      </div>

      <div className="preview-card">
        <div className="preview-stats">
          <div>
            <span>Monthly P&amp;L</span>
            <strong className="pos">+$4,880</strong>
          </div>
          <div>
            <span>Trading days</span>
            <strong>17</strong>
          </div>
          <div>
            <span>Green days</span>
            <strong>76%</strong>
          </div>
        </div>

        <div className="preview-grid">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d) => (
            <div key={d} className="preview-head">{d}</div>
          ))}
          {weeks.flatMap((week, wi) =>
            week.map((v, di) => (
              <div
                key={`${wi}-${di}`}
                className={cn('preview-cell', v === null ? '' : v > 0 ? 'is-win' : 'is-loss')}
              >
                <span className="preview-date">{wi * 7 + di + 2}</span>
                {v !== null && <span className={cn('preview-pnl', v > 0 ? 'pos' : 'neg')}>{fmt(v)}</span>}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
