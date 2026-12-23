import { startOfDay } from 'date-fns'
import { dayKey } from '@/lib/calendar'
import type { EconomicEvent } from '@/types/supabase'

// Same groups and order as the filter on Forex Factory
export const IMPACTS: string[] = ['High', 'Medium', 'Low', 'Holiday']
export const EVENT_TYPES = [
  'Growth',
  'Inflation',
  'Employment',
  'Central Bank',
  'Bonds',
  'Housing',
  'Consumer Surveys',
  'Business Surveys',
  'Speeches',
  'Misc',
]
export const CURRENCIES = ['AUD', 'CAD', 'CHF', 'CNY', 'EUR', 'GBP', 'JPY', 'NZD', 'USD']

export interface NewsFilters {
  impacts: string[]
  types: string[]
  currencies: string[]
}

export const DEFAULT_FILTERS: NewsFilters = {
  impacts: ['High', 'Medium', 'Holiday'],
  types: EVENT_TYPES,
  currencies: ['USD'],
}

/** The export doesn't say what type an event is, so it is worked out from the name. First match wins. */
const TYPE_RULES: [type: string, name: RegExp][] = [
  ['Speeches', /Speaks$|Testifies$|Hearings$|Symposium/],
  ['Bonds', /Bond Auction|Securities Purchases|^TIC /],
  [
    'Business Surveys',
    /PMI|^ISM|Tankan|^BSI|Business (Confidence|Climate|Outlook)|BusinessNZ|NFIB|Empire State|Philly Fed|Richmond|ZEW|Sentix|KOF|^UBS|^CBI|Credit Conditions|Loan Officer/,
  ],
  ['Consumer Surveys', /Consumer (Confidence|Sentiment|Climate)|Economy Watchers|Economic Optimism/],
  ['Housing', /\b(Home|House|Housing|Mortgage|Building|Construction)\b|HPI/],
  ['Employment', /[Ee]mployment|Payrolls|\bJob\b|Claimant|Earnings|Wage|Labor|Productivity/],
  ['Inflation', /[CFMPRW]PI\b|Price Index|Prices|Inflation/],
  [
    'Central Bank',
    /\b(FOMC|Fed|BOC|BOE|BOJ|ECB|RBA|RBNZ|SNB|FPC|MPC|Buba)\b|(Funds|Cash|Bank|Refinancing|Overnight|Prime) Rate|Monetary|Money S|Beige Book|Stress Test|Currency Reserves/,
  ],
  [
    'Growth',
    /GDP|Sales|Production|Orders|Trade|Current Account|(Business|Wholesale) Inventories|Spending|Income|Credit|Loans|Lending|Profits|Investment|Expenditure|Capacity|Industry Activity|Index of Services|Leading|Visitor/,
  ],
]

export function eventType(title: string): string {
  return TYPE_RULES.find(([, name]) => name.test(title))?.[0] ?? 'Misc'
}

/** Currency "All" (OPEC, G7, …) moves every market, so it passes any currency choice. */
export function matches(e: EconomicEvent, f: NewsFilters): boolean {
  return (
    f.impacts.includes(e.impact) &&
    f.types.includes(eventType(e.title)) &&
    (e.currency === 'All' || f.currencies.includes(e.currency))
  )
}

/** Events released at the same moment. No time = all day (bank holidays). */
export interface NewsSlot {
  time: Date | null
  events: EconomicEvent[]
}

export interface NewsDay {
  key: string
  date: Date
  slots: NewsSlot[]
}

/** Local days → release times → events, from events sorted by time. */
export function groupNews(events: EconomicEvent[]): NewsDay[] {
  const days = new Map<string, NewsDay>()
  for (const e of events) {
    const at = new Date(e.event_time)
    const key = dayKey(at)
    let day = days.get(key)
    if (!day) {
      day = { key, date: startOfDay(at), slots: [] }
      days.set(key, day)
    }
    const time = e.impact === 'Holiday' ? null : at
    const slot = day.slots.find((s) => s.time?.getTime() === time?.getTime())
    if (slot) slot.events.push(e)
    else if (time) day.slots.push({ time, events: [e] })
    else day.slots.unshift({ time, events: [e] })
  }
  return [...days.values()]
}

/** 43m, 2h 14m, 3d 4h */
export function countdown(ms: number): string {
  const min = Math.ceil(ms / 60_000)
  if (min < 60) return `${min}m`
  const h = Math.floor(min / 60)
  return h < 24 ? `${h}h ${min % 60}m` : `${Math.floor(h / 24)}d ${h % 24}h`
}
