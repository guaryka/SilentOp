'use client'

import { useEffect, useRef, useState } from 'react'
import { Check } from 'lucide-react'
import { cn } from '@/lib/utils'

export type MenuEntry =
  | { type: 'label'; label: string }
  | { type: 'divider' }
  | {
      type?: 'item'
      label: string
      icon?: React.ReactNode
      /** Keyboard shortcut shown on the right. */
      hint?: string
      checked?: boolean
      disabled?: boolean
      onSelect: () => void
    }

/** Small dropdown menu opened from an icon button (e.g. "⋯"). */
export function Menu({
  trigger,
  label,
  items,
  className,
  ...rest
}: {
  trigger: React.ReactNode
  label: string
  items: MenuEntry[]
  className?: string
  'data-tour'?: string
}) {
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
    <div className={cn('menu-wrap', className)} ref={ref} data-tour={rest['data-tour']}>
      <button
        type="button"
        className={cn('btn btn-outline icon-btn', open && 'is-open')}
        onClick={() => setOpen((v) => !v)}
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
      >
        {trigger}
      </button>

      {open && (
        <div className="menu" role="menu">
          {items.map((it, i) => {
            if (it.type === 'label') {
              return (
                <div key={i} className="menu-label">
                  {it.label}
                </div>
              )
            }
            if (it.type === 'divider') return <div key={i} className="menu-divider" role="separator" />
            return (
              <button
                key={i}
                type="button"
                role={it.checked === undefined ? 'menuitem' : 'menuitemradio'}
                aria-checked={it.checked}
                className={cn('menu-item', it.checked && 'is-checked')}
                disabled={it.disabled}
                onClick={() => {
                  setOpen(false)
                  it.onSelect()
                }}
              >
                <span className="menu-icon">{it.checked ? <Check /> : it.icon}</span>
                <span className="menu-text">{it.label}</span>
                {it.hint && <kbd className="menu-kbd">{it.hint}</kbd>}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
