import { type ClassValue, clsx } from 'clsx'

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs)
}

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** $1,234.56 / -$1,234.56 */
export function formatCurrency(value: number): string {
  return currency.format(value)
}

/** Signed currency: +$1,234.56 / -$1,234.56 */
export function formatPnL(value: number): string {
  if (value > 0) return `+${currency.format(value)}`
  return currency.format(value)
}

/** Compact signed currency for tight spaces: +$1.2k / -$850 */
export function formatPnLCompact(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  const abs = Math.abs(value)
  if (abs >= 1_000_000) {
    const m = abs / 1_000_000
    return `${sign}$${m >= 100 ? m.toFixed(0) : m.toFixed(1)}M`
  }
  if (abs >= 1000) {
    const k = abs / 1000
    return `${sign}$${k >= 100 ? k.toFixed(0) : k.toFixed(1)}k`
  }
  return `${sign}$${abs.toFixed(0)}`
}

/** CSS class for a P&L value. */
export function pnlClass(value: number): string {
  if (value > 0) return 'pos'
  if (value < 0) return 'neg'
  return ''
}
