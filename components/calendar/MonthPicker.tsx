'use client'

import { useEffect, useRef, useState } from 'react'
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { format } from 'date-fns'
import { cn } from '@/lib/utils'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** Month title that opens a month/year grid. `value` is the first day of a month. */
export function MonthPicker({ value, onChange }: { value: Date; onChange: (d: Date) => void }) {
  const [open, setOpen] = useState(false)
  const [year, setYear] = useState(value.getFullYear())
  const ref = useRef<HTMLDivElement>(null)
  const now = new Date()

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

  const toggle = () => {
    if (!open) setYear(value.getFullYear())
    setOpen((v) => !v)
  }

  return (
    <div className="month-picker" ref={ref}>
      <button className={cn('cal-month', open && 'is-open')} onClick={toggle} aria-haspopup="dialog" aria-expanded={open}>
        {format(value, 'MMMM yyyy')}
        <ChevronDown />
      </button>

      {open && (
        <div className="month-pop" role="dialog" aria-label="Choose month">
          <div className="month-pop-head">
            <button className="btn btn-ghost icon-btn" onClick={() => setYear((y) => y - 1)} aria-label="Previous year">
              <ChevronLeft />
            </button>
            <span className="num">{year}</span>
            <button className="btn btn-ghost icon-btn" onClick={() => setYear((y) => y + 1)} aria-label="Next year">
              <ChevronRight />
            </button>
          </div>
          <div className="month-grid">
            {MONTHS.map((m, i) => {
              const selected = value.getFullYear() === year && value.getMonth() === i
              const current = now.getFullYear() === year && now.getMonth() === i
              return (
                <button
                  key={m}
                  className={cn('month-cell', selected && 'is-selected', current && 'is-current')}
                  onClick={() => {
                    onChange(new Date(year, i, 1))
                    setOpen(false)
                  }}
                >
                  {m}
                </button>
              )
            })}
          </div>
          <button
            className="month-pop-today"
            onClick={() => {
              onChange(new Date(now.getFullYear(), now.getMonth(), 1))
              setOpen(false)
            }}
          >
            Jump to today
          </button>
        </div>
      )}
    </div>
  )
}
