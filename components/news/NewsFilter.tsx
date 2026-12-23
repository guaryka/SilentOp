'use client'

import { useEffect, useRef, useState } from 'react'
import { ListFilter } from 'lucide-react'
import { CURRENCIES, EVENT_TYPES, IMPACTS, type NewsFilters } from '@/lib/news'
import { cn } from '@/lib/utils'
import { Impact } from './Impact'

const GROUPS: { key: keyof NewsFilters; title: string; options: string[] }[] = [
  { key: 'impacts', title: 'Impact', options: IMPACTS },
  { key: 'types', title: 'Event types', options: EVENT_TYPES },
  { key: 'currencies', title: 'Currencies', options: CURRENCIES },
]

/** "Filter" button with a panel of tick boxes. Every tick applies right away. */
export function NewsFilter({ value, onChange }: { value: NewsFilters; onChange: (next: NewsFilters) => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div ref={ref}>
      <button
        type="button"
        className={cn('btn btn-outline', open && 'is-open')}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        data-tour="news-filter"
      >
        <ListFilter /> Filter
      </button>

      {open && (
        <div className="filter-panel">
          {GROUPS.map(({ key, title, options }) => {
            const on = value[key]
            const set = (next: string[]) => onChange({ ...value, [key]: next })
            return (
              <div key={key} className={`filter-${key}`} role="group" aria-label={title}>
                <div className="filter-head">
                  <strong>{title}</strong>
                  <button type="button" onClick={() => set(options)}>
                    all
                  </button>
                  <button type="button" onClick={() => set([])}>
                    none
                  </button>
                </div>
                <div className="filter-options">
                  {options.map((o) => (
                    <label key={o} className="check">
                      <input
                        type="checkbox"
                        checked={on.includes(o)}
                        // Rebuilt from `options` so the saved list keeps their order
                        onChange={(e) => set(options.filter((x) => (x === o ? e.target.checked : on.includes(x))))}
                      />
                      {key === 'impacts' ? <Impact level={o} /> : o}
                    </label>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
