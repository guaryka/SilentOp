'use client'

import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { format } from 'date-fns'
import { Eye, ImageDown } from 'lucide-react'

/** Right-click menu for a day cell. Portalled to <body> so the calendar's zoom doesn't move it. */
export function DayMenu({
  date,
  x,
  y,
  onView,
  onExport,
  onClose,
}: {
  date: Date
  x: number
  y: number
  onView: () => void
  onExport: () => void
  onClose: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const [pos, setPos] = useState({ left: x, top: y })

  // Keep it on screen: flip left / up when it would overflow.
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const { width, height } = el.getBoundingClientRect()
    const vw = document.documentElement.clientWidth
    const vh = document.documentElement.clientHeight
    setPos({
      left: x + width > vw - 8 ? Math.max(8, x - width) : x,
      top: y + height > vh - 8 ? Math.max(8, y - height) : y,
    })
    el.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
  }, [x, y])

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose()
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    window.addEventListener('scroll', onClose, true)
    window.addEventListener('resize', onClose)
    window.addEventListener('blur', onClose)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
      window.removeEventListener('scroll', onClose, true)
      window.removeEventListener('resize', onClose)
      window.removeEventListener('blur', onClose)
    }
  }, [onClose])

  return createPortal(
    <div
      ref={ref}
      className="menu day-menu"
      role="menu"
      aria-label={format(date, 'MMMM d')}
      style={pos}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        const items = [...(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
        const i = items.indexOf(document.activeElement as HTMLElement)
        items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length]?.focus()
      }}
    >
      <div className="menu-label">{format(date, 'EEE, MMM d')}</div>
      <button
        type="button"
        role="menuitem"
        className="menu-item"
        onClick={() => {
          onClose()
          onView()
        }}
      >
        <span className="menu-icon">
          <Eye />
        </span>
        <span className="menu-text">View details</span>
      </button>
      <button
        type="button"
        role="menuitem"
        className="menu-item"
        onClick={() => {
          onClose()
          onExport()
        }}
      >
        <span className="menu-icon">
          <ImageDown />
        </span>
        <span className="menu-text">Export as image</span>
      </button>
    </div>,
    document.body
  )
}
