import {
  addDays,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { dayKey, netPnL, summarize, type DayStats, type PeriodStats } from '@/lib/calendar'
import { formatCurrency, formatPnL, formatPnLCompact } from '@/lib/utils'

/* Draws a shareable calendar card on a canvas: no DOM capture, so it looks the same on every screen. */

export interface ExportOptions {
  view: 'month' | 'year' | 'day'
  /** Any date inside the month / year to draw, or the day itself. */
  date: Date
  byDay: Map<string, DayStats>
  theme: 'dark' | 'light'
  accountName?: string
  /** false: hide every dollar amount (colours, counts and win rates stay). */
  showAmounts: boolean
  logo?: HTMLImageElement | null
}

const PALETTE = {
  dark: {
    bg: '#0a0b0d',
    surface: '#121418',
    surface2: '#181b21',
    border: '#22262d',
    text: '#e9ecf1',
    text2: '#a3abb8',
    muted: '#6b7380',
    accent: '#a78bfa',
    green: '#22c55e',
    greenText: '#34d399',
    greenBg: 'rgba(34, 197, 94, 0.12)',
    red: '#f04444',
    redText: '#f87171',
    redBg: 'rgba(240, 68, 68, 0.11)',
    empty: '#16191e',
  },
  light: {
    bg: '#f4f5f7',
    surface: '#ffffff',
    surface2: '#f0f2f5',
    border: '#e3e6eb',
    text: '#0f1419',
    text2: '#4a5361',
    muted: '#7a8391',
    accent: '#7c3aed',
    green: '#15a34a',
    greenText: '#0f8a3e',
    greenBg: 'rgba(21, 163, 74, 0.1)',
    red: '#dc2626',
    redText: '#c81e1e',
    redBg: 'rgba(220, 38, 38, 0.08)',
    empty: '#eceef2',
  },
}
type Palette = (typeof PALETTE)['dark']

const W = 1200
const PAD = 48
const SCALE = 2

function fonts() {
  const body = getComputedStyle(document.body)
  const sans = body.getPropertyValue('--font-sans').trim() || 'system-ui, sans-serif'
  const mono = body.getPropertyValue('--font-mono').trim() || 'ui-monospace, monospace'
  return { sans, mono }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.roundRect(x, y, w, h, r)
}

/** Shrink the font until the text fits maxWidth. */
function fitText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, size: number, weight: number, family: string, min = 10) {
  let s = size
  ctx.font = `${weight} ${s}px ${family}`
  while (s > min && ctx.measureText(text).width > maxWidth) {
    s -= 0.5
    ctx.font = `${weight} ${s}px ${family}`
  }
}

const pnlColor = (p: Palette, v: number) => (v > 0 ? p.greenText : v < 0 ? p.redText : p.text2)

export function exportFileName(o: Pick<ExportOptions, 'view' | 'date'>) {
  return `silentop-${format(o.date, o.view === 'day' ? 'yyyy-MM-dd' : o.view === 'month' ? 'yyyy-MM' : 'yyyy')}.png`
}

export function renderCalendarImage(o: ExportOptions): HTMLCanvasElement {
  if (o.view === 'day') return renderDayImage(o)
  const p = PALETTE[o.theme]
  const f = fonts()
  const prefix = format(o.date, o.view === 'month' ? 'yyyy-MM' : 'yyyy')
  const stats = summarize([...o.byDay.entries()].filter(([k]) => k.startsWith(prefix)).map(([, d]) => d))

  // Body height depends on the view (number of weeks / fixed year grid)
  let bodyH: number
  const weeks: Date[][] = []
  if (o.view === 'month') {
    const start = startOfWeek(startOfMonth(o.date), { weekStartsOn: 1 })
    const end = endOfWeek(endOfMonth(o.date), { weekStartsOn: 1 })
    const days = eachDayOfInterval({ start, end })
    for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 5))
    bodyH = 40 + weeks.length * 112
  } else {
    bodyH = 3 * 236 + 2 * 16
  }
  const H = PAD + 64 + 28 + 96 + 24 + bodyH + 28 + 24 + PAD

  const canvas = document.createElement('canvas')
  canvas.width = W * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext('2d')!
  ctx.scale(SCALE, SCALE)
  ctx.textBaseline = 'alphabetic'

  // Background
  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, W, H)

  // Header: logo + brand on the left, period + account on the right
  let y = PAD
  if (o.logo) {
    ctx.save()
    roundRect(ctx, PAD, y + 8, 44, 44, 11)
    ctx.clip()
    ctx.drawImage(o.logo, PAD, y + 8, 44, 44)
    ctx.restore()
    roundRect(ctx, PAD, y + 8, 44, 44, 11)
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  ctx.fillStyle = p.text
  ctx.font = `700 22px ${f.sans}`
  ctx.textAlign = 'left'
  ctx.fillText('SilentOp', PAD + (o.logo ? 58 : 0), y + 38)

  ctx.textAlign = 'right'
  ctx.font = `700 30px ${f.sans}`
  ctx.fillText(format(o.date, o.view === 'month' ? 'MMMM yyyy' : 'yyyy'), W - PAD, y + 34)
  if (o.accountName) {
    ctx.fillStyle = p.muted
    ctx.font = `500 15px ${f.sans}`
    ctx.fillText(o.accountName, W - PAD, y + 58)
  }
  y += 64 + 28

  // Stats row
  drawStats(ctx, p, f, stats, o, y)
  y += 96 + 24

  // Body
  if (o.view === 'month') drawMonth(ctx, p, f, o, weeks, y)
  else drawYear(ctx, p, f, o, y)
  y += bodyH + 28

  // Footer
  ctx.fillStyle = p.muted
  ctx.font = `500 13px ${f.sans}`
  ctx.textAlign = 'left'
  ctx.fillText('Trading calendar · SilentOp', PAD, y + 14)
  ctx.textAlign = 'right'
  ctx.fillText(`Generated ${format(new Date(), 'MMM d, yyyy')}`, W - PAD, y + 14)

  return canvas
}

function drawStats(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  f: { sans: string; mono: string },
  s: PeriodStats,
  o: ExportOptions,
  y: number
) {
  const winRate = s.tradingDays ? Math.round((s.winDays / s.tradingDays) * 100) : 0
  const period = o.view === 'month' ? 'Monthly' : 'Yearly'

  type Stat = { label: string; value: { text: string; color: string }[]; sub: string }
  const items: Stat[] = []
  if (o.showAmounts) {
    items.push({ label: `${period} P&L`, value: [{ text: formatPnL(s.pnl), color: pnlColor(p, s.pnl) }], sub: `${s.trades} trades` })
  }
  items.push({ label: 'Trading days', value: [{ text: String(s.tradingDays), color: p.text }], sub: `${s.winDays} green · ${s.lossDays} red` })
  items.push({ label: 'Day win rate', value: [{ text: `${winRate}%`, color: p.text }], sub: o.showAmounts ? '' : `${s.trades} trades` })
  if (o.showAmounts) {
    items.push({
      label: 'Best / worst day',
      value: [
        { text: formatPnLCompact(s.bestDay), color: p.greenText },
        { text: ' / ', color: p.muted },
        { text: formatPnLCompact(s.worstDay), color: p.redText },
      ],
      sub: `this ${o.view}`,
    })
  }

  const gap = 16
  const w = (W - PAD * 2 - gap * (items.length - 1)) / items.length
  items.forEach((it, i) => {
    const x = PAD + i * (w + gap)
    roundRect(ctx, x, y, w, 96, 12)
    ctx.fillStyle = p.surface
    ctx.fill()
    ctx.strokeStyle = p.border
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.textAlign = 'left'
    ctx.fillStyle = p.muted
    ctx.font = `600 12px ${f.sans}`
    ctx.fillText(it.label.toUpperCase(), x + 18, y + 26)

    // Value (may be several coloured parts); shrink to fit the card
    const full = it.value.map((v) => v.text).join('')
    fitText(ctx, full, w - 36, 28, 700, f.mono, 14)
    let vx = x + 18
    for (const part of it.value) {
      ctx.fillStyle = part.color
      ctx.fillText(part.text, vx, y + 60)
      vx += ctx.measureText(part.text).width
    }

    // Win-rate bar instead of a sub line
    if (it.label === 'Day win rate' && s.tradingDays) {
      const bw = w - 36
      const g = (s.winDays / s.tradingDays) * bw
      const r = (s.lossDays / s.tradingDays) * bw
      roundRect(ctx, x + 18, y + 74, bw, 6, 3)
      ctx.fillStyle = p.surface2
      ctx.fill()
      ctx.fillStyle = p.green
      roundRect(ctx, x + 18, y + 74, Math.max(g, 0), 6, 3)
      ctx.fill()
      ctx.fillStyle = p.red
      roundRect(ctx, x + 18 + bw - r, y + 74, Math.max(r, 0), 6, 3)
      ctx.fill()
    } else if (it.sub) {
      ctx.fillStyle = p.muted
      ctx.font = `500 13px ${f.mono}`
      ctx.fillText(it.sub, x + 18, y + 82)
    }
  })
}

function drawMonth(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  f: { sans: string; mono: string },
  o: ExportOptions,
  weeks: Date[][],
  top: number
) {
  const x0 = PAD
  const width = W - PAD * 2
  const unit = width / (5 + 0.85)
  const colX = (i: number) => x0 + i * unit
  const weekW = width - unit * 5
  const headH = 40
  const rowH = 112
  const h = headH + weeks.length * rowH

  // Card
  ctx.save()
  roundRect(ctx, x0, top, width, h, 14)
  ctx.fillStyle = p.surface
  ctx.fill()
  ctx.clip()

  // Header row
  ctx.fillStyle = p.surface2
  ctx.fillRect(x0, top, width, headH)
  ctx.font = `600 12px ${f.sans}`
  ctx.fillStyle = p.muted
  ctx.textAlign = 'left'
  ;['MON', 'TUE', 'WED', 'THU', 'FRI'].forEach((d, i) => ctx.fillText(d, colX(i) + 14, top + 25))
  ctx.fillText('WEEK', colX(5) + 14, top + 25)

  weeks.forEach((days, wi) => {
    const y = top + headH + wi * rowH
    let wPnl = 0
    let wDays = 0
    let wTrades = 0

    days.forEach((day, di) => {
      const x = colX(di)
      const inMonth = isSameMonth(day, o.date)
      const s = inMonth ? o.byDay.get(dayKey(day)) : undefined
      const has = !!s && s.count > 0
      if (has) {
        wPnl += s.pnl
        wDays += 1
        wTrades += s.count
        ctx.fillStyle = s.pnl > 0 ? p.greenBg : s.pnl < 0 ? p.redBg : p.surface2
        ctx.fillRect(x, y, unit, rowH)
      }

      // Date
      ctx.globalAlpha = inMonth ? 1 : 0.35
      ctx.textAlign = 'left'
      ctx.fillStyle = p.text2
      ctx.font = `600 13px ${f.sans}`
      ctx.fillText(format(day, 'd'), x + 12, y + 24)
      ctx.globalAlpha = 1

      if (has) {
        const winPct = Math.round((s.wins / s.count) * 100)
        ctx.textAlign = 'right'
        if (o.showAmounts) {
          fitText(ctx, formatPnL(s.pnl), unit - 24, 17, 700, f.mono, 11)
          ctx.fillStyle = pnlColor(p, s.pnl)
          ctx.fillText(formatPnL(s.pnl), x + unit - 12, y + rowH - 32)
        }
        ctx.fillStyle = p.text2
        ctx.font = `500 12px ${f.sans}`
        ctx.fillText(`${s.count} ${s.count === 1 ? 'trade' : 'trades'} · ${winPct}%`, x + unit - 12, y + rowH - 14)
      }
    })

    // Week column
    const wx = colX(5)
    ctx.fillStyle = p.surface2
    ctx.fillRect(wx, y, weekW, rowH)
    ctx.textAlign = 'left'
    ctx.fillStyle = p.muted
    ctx.font = `600 11px ${f.sans}`
    ctx.fillText(`WEEK ${wi + 1}`, wx + 14, y + 24)
    ctx.textAlign = 'right'
    if (wDays) {
      if (o.showAmounts) {
        fitText(ctx, formatPnL(wPnl), weekW - 28, 19, 700, f.mono, 11)
        ctx.fillStyle = pnlColor(p, wPnl)
        ctx.fillText(formatPnL(wPnl), wx + weekW - 14, y + rowH - 32)
      }
      ctx.fillStyle = p.text2
      ctx.font = `500 12px ${f.sans}`
      ctx.fillText(`${wDays} ${wDays === 1 ? 'day' : 'days'} · ${wTrades} trades`, wx + weekW - 14, y + rowH - 14)
    } else {
      ctx.fillStyle = p.muted
      ctx.font = `500 12px ${f.sans}`
      ctx.fillText('No trades', wx + weekW - 14, y + rowH - 14)
    }
  })

  // Grid lines
  ctx.strokeStyle = p.border
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let i = 1; i <= 5; i++) {
    const x = Math.round(colX(i)) + 0.5
    ctx.moveTo(x, top)
    ctx.lineTo(x, top + h)
  }
  for (let r = 0; r <= weeks.length - 1; r++) {
    const yy = Math.round(top + headH + r * rowH) + 0.5
    ctx.moveTo(x0, yy)
    ctx.lineTo(x0 + width, yy)
  }
  ctx.stroke()
  ctx.restore()

  roundRect(ctx, x0 + 0.5, top + 0.5, width - 1, h - 1, 14)
  ctx.strokeStyle = p.border
  ctx.stroke()
}

function drawYear(
  ctx: CanvasRenderingContext2D,
  p: Palette,
  f: { sans: string; mono: string },
  o: ExportOptions,
  top: number
) {
  const year = o.date.getFullYear()
  const gap = 16
  const cols = 4
  const cardW = (W - PAD * 2 - gap * (cols - 1)) / cols
  const cardH = 236
  const prefix = String(year)

  // Colour strength relative to the biggest day of the year (25%–100%)
  let maxAbs = 0
  for (const [k, d] of o.byDay) if (k.startsWith(prefix)) maxAbs = Math.max(maxAbs, Math.abs(d.pnl))

  for (let m = 0; m < 12; m++) {
    const month = new Date(year, m, 1)
    const x = PAD + (m % cols) * (cardW + gap)
    const y = top + Math.floor(m / cols) * (cardH + gap)
    const stats = summarize([...o.byDay.entries()].filter(([k]) => k.startsWith(format(month, 'yyyy-MM'))).map(([, d]) => d))

    roundRect(ctx, x, y, cardW, cardH, 12)
    ctx.fillStyle = p.surface
    ctx.fill()
    ctx.strokeStyle = p.border
    ctx.lineWidth = 1
    ctx.stroke()

    ctx.textAlign = 'left'
    ctx.fillStyle = p.text
    ctx.font = `700 15px ${f.sans}`
    ctx.fillText(format(month, 'MMMM'), x + 16, y + 28)
    ctx.fillStyle = p.muted
    ctx.font = `500 12px ${f.sans}`
    const green = stats.tradingDays ? Math.round((stats.winDays / stats.tradingDays) * 100) : 0
    ctx.fillText(stats.tradingDays ? `${stats.tradingDays} days · ${green}% green` : 'No trades', x + 16, y + 47)
    if (stats.tradingDays && o.showAmounts) {
      ctx.textAlign = 'right'
      ctx.fillStyle = pnlColor(p, stats.pnl)
      fitText(ctx, formatPnL(stats.pnl), cardW / 2 - 16, 14, 700, f.mono, 10)
      ctx.fillText(formatPnL(stats.pnl), x + cardW - 16, y + 28)
    }

    // Mini Mon–Fri grid
    const gx = x + 16
    const gw = cardW - 32
    const cellGap = 4
    const cw = (gw - cellGap * 4) / 5
    const ch = 22
    ctx.textAlign = 'center'
    ctx.fillStyle = p.muted
    ctx.font = `600 10px ${f.sans}`
    ;['M', 'T', 'W', 'T', 'F'].forEach((d, i) => ctx.fillText(d, gx + i * (cw + cellGap) + cw / 2, y + 70))

    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 1 })
    const end = endOfMonth(month)
    let row = 0
    for (let d = start; d <= end; d = addDays(d, 7)) {
      // Skip a first row whose Mon–Fri all fall in the previous month
      if (![0, 1, 2, 3, 4].some((i) => isSameMonth(addDays(d, i), month))) continue
      for (let i = 0; i < 5; i++) {
        const day = addDays(d, i)
        if (!isSameMonth(day, month)) continue
        const s = o.byDay.get(dayKey(day))
        const cx = gx + i * (cw + cellGap)
        const cy = y + 80 + row * (ch + cellGap)
        roundRect(ctx, cx, cy, cw, ch, 4)
        if (s && s.count > 0 && s.pnl !== 0) {
          const strength = maxAbs ? 0.25 + 0.75 * (Math.abs(s.pnl) / maxAbs) : 1
          ctx.globalAlpha = strength
          ctx.fillStyle = s.pnl > 0 ? p.green : p.red
          ctx.fill()
          ctx.globalAlpha = 1
        } else {
          ctx.fillStyle = s && s.count > 0 ? p.muted : p.empty
          ctx.fill()
        }
      }
      row++
    }
  }
}

/* ---------------------------------------------------------------- One day ---- */

const DW = 1080
/** Rows shown in the trade list; the rest is summed up as "+N more". */
const MAX_ROWS = 12
const price = (v: number) => Number(v).toLocaleString('en-US', { maximumFractionDigits: 5 })

/** One day as a share card: big P&L, day stats and its trades. */
function renderDayImage(o: ExportOptions): HTMLCanvasElement {
  const p = PALETTE[o.theme]
  const f = fonts()
  const d = o.byDay.get(dayKey(o.date)) ?? { trades: [], pnl: 0, count: 0, wins: 0, losses: 0 }
  const rows = d.trades.slice(0, MAX_ROWS)
  const more = d.trades.length - rows.length
  const winRate = d.count ? Math.round((d.wins / d.count) * 100) : 0
  const volume = d.trades.reduce((s, t) => s + Number(t.lots), 0)
  const fees = d.trades.reduce((s, t) => s + Number(t.commission || 0) + Number(t.swap || 0), 0)

  const heroH = 150
  const statH = 92
  const headH = 40
  const rowH = 46
  const listH = headH + rows.length * rowH + (more ? 40 : 0)
  const H = PAD + 64 + 28 + heroH + 20 + statH + 24 + listH + 28 + 24 + PAD

  const canvas = document.createElement('canvas')
  canvas.width = DW * SCALE
  canvas.height = H * SCALE
  const ctx = canvas.getContext('2d')!
  ctx.scale(SCALE, SCALE)
  ctx.textBaseline = 'alphabetic'

  ctx.fillStyle = p.bg
  ctx.fillRect(0, 0, DW, H)

  // Header: logo + brand, then weekday / date / account on the right
  let y = PAD
  if (o.logo) {
    ctx.save()
    roundRect(ctx, PAD, y + 8, 44, 44, 11)
    ctx.clip()
    ctx.drawImage(o.logo, PAD, y + 8, 44, 44)
    ctx.restore()
    roundRect(ctx, PAD, y + 8, 44, 44, 11)
    ctx.strokeStyle = p.accent
    ctx.lineWidth = 1.5
    ctx.stroke()
  }
  ctx.fillStyle = p.text
  ctx.font = `700 22px ${f.sans}`
  ctx.textAlign = 'left'
  ctx.fillText('SilentOp', PAD + (o.logo ? 58 : 0), y + 38)

  ctx.textAlign = 'right'
  ctx.font = `700 28px ${f.sans}`
  ctx.fillText(format(o.date, 'EEEE, MMMM d, yyyy'), DW - PAD, y + 34)
  if (o.accountName) {
    ctx.fillStyle = p.muted
    ctx.font = `500 15px ${f.sans}`
    ctx.fillText(o.accountName, DW - PAD, y + 58)
  }
  y += 64 + 28

  // Hero: the day's result on a tinted card
  const win = d.pnl > 0
  const loss = d.pnl < 0
  const tone = win ? p.green : loss ? p.red : p.muted
  roundRect(ctx, PAD, y, DW - PAD * 2, heroH, 16)
  ctx.fillStyle = p.surface
  ctx.fill()
  roundRect(ctx, PAD, y, DW - PAD * 2, heroH, 16)
  ctx.fillStyle = win ? p.greenBg : loss ? p.redBg : p.surface2
  ctx.fill()
  ctx.strokeStyle = p.border
  ctx.lineWidth = 1
  ctx.stroke()

  ctx.textAlign = 'left'
  ctx.fillStyle = p.muted
  ctx.font = `600 13px ${f.sans}`
  ctx.fillText('DAY P&L', PAD + 28, y + 40)
  if (o.showAmounts) {
    fitText(ctx, formatPnL(d.pnl), DW - PAD * 2 - 320, 60, 700, f.mono, 28)
    ctx.fillStyle = pnlColor(p, d.pnl)
    ctx.fillText(formatPnL(d.pnl), PAD + 28, y + 108)
  } else {
    ctx.fillStyle = pnlColor(p, d.pnl)
    ctx.font = `700 52px ${f.sans}`
    ctx.fillText(win ? 'Green day' : loss ? 'Red day' : 'Flat day', PAD + 28, y + 106)
  }

  // Badge + trade summary on the right
  const badge = win ? 'WIN DAY' : loss ? 'LOSS DAY' : 'FLAT'
  ctx.font = `700 13px ${f.sans}`
  const bw = ctx.measureText(badge).width + 28
  const bx = DW - PAD - 28 - bw
  roundRect(ctx, bx, y + 26, bw, 30, 15)
  ctx.globalAlpha = 0.16
  ctx.fillStyle = tone
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.fillStyle = win ? p.greenText : loss ? p.redText : p.text2
  ctx.textAlign = 'center'
  ctx.fillText(badge, bx + bw / 2, y + 46)
  ctx.textAlign = 'right'
  ctx.fillStyle = p.text2
  ctx.font = `500 15px ${f.sans}`
  ctx.fillText(`${d.count} ${d.count === 1 ? 'trade' : 'trades'} · ${winRate}% win rate`, DW - PAD - 28, y + 108)
  y += heroH + 20

  // Stats row
  const stats: { label: string; value: string; color: string; sub?: string }[] = [
    { label: 'Trades', value: String(d.count), color: p.text },
    { label: 'Win rate', value: `${winRate}%`, color: p.text, sub: `${d.wins}W / ${d.losses}L` },
    { label: 'Volume', value: volume.toFixed(2), color: p.text, sub: 'lots' },
  ]
  if (o.showAmounts) stats.push({ label: 'Fees', value: formatCurrency(fees), color: pnlColor(p, fees) })
  const gap = 16
  const sw = (DW - PAD * 2 - gap * (stats.length - 1)) / stats.length
  stats.forEach((st, i) => {
    const x = PAD + i * (sw + gap)
    roundRect(ctx, x, y, sw, statH, 12)
    ctx.fillStyle = p.surface
    ctx.fill()
    ctx.strokeStyle = p.border
    ctx.stroke()
    ctx.textAlign = 'left'
    ctx.fillStyle = p.muted
    ctx.font = `600 12px ${f.sans}`
    ctx.fillText(st.label.toUpperCase(), x + 18, y + 28)
    fitText(ctx, st.value, sw - 36, 26, 700, f.mono, 14)
    ctx.fillStyle = st.color
    ctx.fillText(st.value, x + 18, y + 64)
    if (st.sub) {
      const vw = ctx.measureText(st.value).width
      ctx.fillStyle = p.muted
      ctx.font = `500 13px ${f.sans}`
      ctx.fillText(st.sub, x + 18 + vw + 8, y + 64)
    }
  })
  y += statH + 24

  // Trade list
  const x0 = PAD
  const tw = DW - PAD * 2
  ctx.save()
  roundRect(ctx, x0, y, tw, listH, 14)
  ctx.fillStyle = p.surface
  ctx.fill()
  ctx.clip()
  ctx.fillStyle = p.surface2
  ctx.fillRect(x0, y, tw, headH)

  // Column x positions (left edge for left-aligned, right edge for right-aligned)
  const col = {
    time: x0 + 20,
    symbol: x0 + 120,
    side: x0 + 290,
    size: x0 + tw * 0.52,
    prices: x0 + tw * 0.8,
    pnl: x0 + tw - 20,
  }
  ctx.fillStyle = p.muted
  ctx.font = `600 12px ${f.sans}`
  ctx.textAlign = 'left'
  ctx.fillText('TIME', col.time, y + 25)
  ctx.fillText('SYMBOL', col.symbol, y + 25)
  ctx.fillText('SIDE', col.side, y + 25)
  ctx.textAlign = 'right'
  ctx.fillText('SIZE', col.size, y + 25)
  ctx.fillText('ENTRY → EXIT', col.prices, y + 25)
  if (o.showAmounts) ctx.fillText('P&L', col.pnl, y + 25)

  rows.forEach((t, i) => {
    const ry = y + headH + i * rowH
    const base = ry + 29
    const pnl = netPnL(t)
    ctx.textAlign = 'left'
    ctx.fillStyle = p.text2
    ctx.font = `500 14px ${f.mono}`
    ctx.fillText(format(new Date(t.close_time), 'HH:mm'), col.time, base)
    ctx.fillStyle = p.text
    ctx.font = `700 15px ${f.sans}`
    ctx.fillText(t.symbol, col.symbol, base)

    const long = t.direction === 'buy'
    const label = long ? 'Long' : 'Short'
    ctx.font = `600 12px ${f.sans}`
    const pw = ctx.measureText(label).width + 18
    roundRect(ctx, col.side, ry + 12, pw, 22, 11)
    ctx.globalAlpha = 0.14
    ctx.fillStyle = long ? p.green : p.red
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.fillStyle = long ? p.greenText : p.redText
    ctx.fillText(label, col.side + 9, ry + 27)

    ctx.textAlign = 'right'
    ctx.fillStyle = p.text2
    ctx.font = `500 14px ${f.mono}`
    ctx.fillText(Number(t.lots).toFixed(2), col.size, base)
    ctx.fillText(`${price(t.open_price)} → ${price(t.close_price)}`, col.prices, base)
    if (o.showAmounts) {
      ctx.fillStyle = pnlColor(p, pnl)
      ctx.font = `700 15px ${f.mono}`
      ctx.fillText(formatPnL(pnl), col.pnl, base)
    }
  })

  if (more) {
    ctx.textAlign = 'center'
    ctx.fillStyle = p.muted
    ctx.font = `500 13px ${f.sans}`
    ctx.fillText(`+${more} more ${more === 1 ? 'trade' : 'trades'}`, x0 + tw / 2, y + headH + rows.length * rowH + 25)
  }

  // Row dividers
  ctx.strokeStyle = p.border
  ctx.lineWidth = 1
  ctx.beginPath()
  for (let r = 0; r <= rows.length - (more ? 0 : 1); r++) {
    const yy = Math.round(y + headH + r * rowH) + 0.5
    ctx.moveTo(x0, yy)
    ctx.lineTo(x0 + tw, yy)
  }
  ctx.stroke()
  ctx.restore()
  roundRect(ctx, x0 + 0.5, y + 0.5, tw - 1, listH - 1, 14)
  ctx.strokeStyle = p.border
  ctx.stroke()
  y += listH + 28

  // Footer
  ctx.fillStyle = p.muted
  ctx.font = `500 13px ${f.sans}`
  ctx.textAlign = 'left'
  ctx.fillText('Trading day · SilentOp', PAD, y + 14)
  ctx.textAlign = 'right'
  ctx.fillText(`Generated ${format(new Date(), 'MMM d, yyyy')}`, DW - PAD, y + 14)

  return canvas
}

export async function loadLogo(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => resolve(null)
    img.src = src
  })
}

export const canvasToBlob = (c: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => c.toBlob((b) => (b ? resolve(b) : reject(new Error('Could not create the image.'))), 'image/png'))
