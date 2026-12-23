'use client'

import { useRef, useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import { useDropdown } from '@/components/ui/useDropdown'
import { findZones, listZones, zoneCity } from '@/lib/timezone'
import { cn } from '@/lib/utils'

interface Props {
  /** null = the device's own time zone */
  value: string | null
  onChange: (zone: string | null) => void
}

/** "GMT+7 ⌄", opens a list of time zones with a search box. */
export function TimeZonePicker({ value, offset, onChange }: Props & { offset: string }) {
  const { open, setOpen, ref } = useDropdown()

  return (
    <div ref={ref} className="tz">
      <button
        type="button"
        className={cn('tz-btn', open && 'is-open')}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Change time zone"
        data-tour="news-zone"
      >
        {value ? `${zoneCity(value)} (${offset})` : offset} <ChevronDown />
      </button>

      {open && (
        <ZoneList
          value={value}
          onChange={(zone) => {
            onChange(zone)
            setOpen(false)
          }}
        />
      )}
    </div>
  )
}

function ZoneList({ value, onChange }: Props) {
  const [zones] = useState(() => listZones(value))
  const [query, setQuery] = useState('')
  /** Row the arrow keys are on. -1 = none, so that nothing looks picked before you type. */
  const [active, setActive] = useState(-1)
  const list = useRef<HTMLDivElement>(null)

  const searching = query.trim() !== ''
  const rows = searching ? findZones(zones, query) : zones

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && rows[active]) return onChange(rows[active].id)
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const next = Math.min(Math.max(active + (e.key === 'ArrowDown' ? 1 : -1), 0), rows.length - 1)
    setActive(next)
    list.current?.children[next]?.scrollIntoView({ block: 'nearest' })
  }

  return (
    <div className="tz-panel">
      <label className="tz-search">
        <Search />
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setActive(e.target.value.trim() ? 0 : -1)
            list.current?.scrollTo(0, 0)
          }}
          onKeyDown={onKeyDown}
          // On phones the keyboard would cover the list before you have seen it
          autoFocus={window.matchMedia('(hover: hover)').matches}
          placeholder="Search city, country or GMT+7"
          autoComplete="off"
          spellCheck={false}
          role="combobox"
          aria-label="Search time zones"
          aria-expanded
          aria-controls="tz-list"
          aria-activedescendant={rows[active] && `tz-${active}`}
        />
      </label>

      <div ref={list} id="tz-list" className="tz-list" role="listbox" aria-label="Time zones">
        {rows.map((z, i) => (
          <button
            key={z.id}
            id={`tz-${i}`}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={z.id === value}
            className={cn(
              'select-option',
              z.id === value && 'select-option-active',
              i === active && 'is-active',
              !searching && !z.main && rows[i - 1].main && 'tz-rest'
            )}
            onClick={() => onChange(z.id)}
          >
            <span className="select-option-label">
              {z.city} <small>{z.country}</small>
            </span>
            <span className="tz-offset">{z.offset}</span>
          </button>
        ))}
        {rows.length === 0 && <p className="tz-none">Not found. Try the country or a bigger city nearby.</p>}
      </div>
    </div>
  )
}
