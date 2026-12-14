'use client'

import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'
import { cn } from '@/lib/utils'

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  placeholder?: string
  className?: string
  /** Open the menu above the trigger (for controls near the bottom of the screen). */
  placement?: 'bottom' | 'top'
  'aria-label'?: string
}

export function Select({ value, onChange, options, placeholder = 'Select…', className, placement = 'bottom', ...rest }: SelectProps) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const selected = options.find((o) => o.value === value)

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
    <div ref={ref} className={cn('select', open && 'select-open', className)}>
      <button
        type="button"
        className="select-trigger"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={rest['aria-label']}
      >
        <span className="select-value">{selected?.label ?? placeholder}</span>
        <ChevronDown className="select-chevron" />
      </button>

      {open && (
        <div className={cn('select-menu', placement === 'top' && 'select-menu-up')} role="listbox">
          {options.map((o) => (
            <button
              key={o.value}
              type="button"
              role="option"
              aria-selected={o.value === value}
              className={cn('select-option', o.value === value && 'select-option-active')}
              onClick={() => {
                onChange(o.value)
                setOpen(false)
              }}
            >
              <span className="select-option-label" title={o.label}>
                {o.label}
              </span>
              {o.value === value && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
