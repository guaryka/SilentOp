'use client'

import { useEffect, useRef, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

const SIZE_MIN = 70
const SIZE_MAX = 150
const SIZE_STEP = 5
const SIZE_DEFAULT = 100

const clampSize = (n: number) => Math.min(SIZE_MAX, Math.max(SIZE_MIN, Math.round(n / SIZE_STEP) * SIZE_STEP))

/** Size in %, remembered in localStorage under `key`. */
export function useSize(key: string) {
  const [size, setSize] = useState(() => {
    const n = Number(localStorage.getItem(key))
    return n ? clampSize(n) : SIZE_DEFAULT
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, String(size))
    } catch {}
  }, [key, size])

  return [size, setSize] as const
}

/** Hitbox: from the right edge this far in… */
const EDGE_ZONE = 80
/** …and this far above / below the slider. */
const EDGE_PAD_Y = 60
/** Wait this long after the pointer leaves before hiding. */
const HIDE_DELAY = 300

/**
 * Vertical, volume-style size slider that slides in when the pointer nears the right edge
 * of the screen. The edge is detected from pointer position (no invisible overlay), so
 * nothing underneath is blocked. Render it outside of what it zooms, so it keeps a fixed size.
 */
export function SizeControl({ label, value, onChange }: { label: string; value: number; onChange: (n: number) => void }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const dragging = useRef(false)
  const pct = ((value - SIZE_MIN) / (SIZE_MAX - SIZE_MIN)) * 100

  useEffect(() => {
    const show = () => {
      clearTimeout(hideTimer.current)
      setVisible(true)
    }
    const hideSoon = () => {
      clearTimeout(hideTimer.current)
      hideTimer.current = setTimeout(() => setVisible(false), HIDE_DELAY)
    }
    // Hitbox = the strip next to the right edge, only at the slider's height (plus padding).
    const inHitbox = (x: number, y: number) => {
      const el = ref.current
      if (!el) return false
      const r = el.getBoundingClientRect() // the hide transform only moves it sideways
      const right = document.documentElement.clientWidth // excludes the scrollbar
      return x >= right - EDGE_ZONE && y >= r.top - EDGE_PAD_Y && y <= r.bottom + EDGE_PAD_Y
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      // Stay open while dragging the thumb, even if the pointer drifts away.
      if (dragging.current || inHitbox(e.clientX, e.clientY)) show()
      else hideSoon()
    }
    const onUp = (e: PointerEvent) => {
      dragging.current = false
      if (!inHitbox(e.clientX, e.clientY)) hideSoon()
    }
    // Pointer left the browser window.
    const onOut = (e: MouseEvent) => {
      if (!e.relatedTarget && !dragging.current) hideSoon()
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onUp)
    document.addEventListener('mouseout', onOut)
    window.addEventListener('blur', hideSoon)
    return () => {
      clearTimeout(hideTimer.current)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseout', onOut)
      window.removeEventListener('blur', hideSoon)
    }
  }, [])

  return (
    <div
      ref={ref}
      className={cn('size-dock', visible && 'is-visible')}
      role="group"
      aria-label={label}
      data-tour="size"
      onPointerDown={() => (dragging.current = true)}
      // Keyboard users: show while a control inside has keyboard focus.
      onFocus={(e) => e.target.matches(':focus-visible') && setVisible(true)}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget as Node) && setVisible(false)}
    >
      <button
        type="button"
        className="size-step"
        onClick={() => onChange(clampSize(value + SIZE_STEP))}
        disabled={value >= SIZE_MAX}
        aria-label="Larger"
        title="Larger"
      >
        <Plus />
      </button>
      <input
        type="range"
        min={SIZE_MIN}
        max={SIZE_MAX}
        step={SIZE_STEP}
        value={value}
        onChange={(e) => onChange(clampSize(Number(e.target.value)))}
        aria-label={label}
        aria-orientation="vertical"
        aria-valuetext={`${value}%`}
        style={{ '--fill': `${pct}%` } as React.CSSProperties}
      />
      <button
        type="button"
        className="size-step"
        onClick={() => onChange(clampSize(value - SIZE_STEP))}
        disabled={value <= SIZE_MIN}
        aria-label="Smaller"
        title="Smaller"
      >
        <Minus />
      </button>
      <button
        type="button"
        className="size-value num"
        onClick={() => onChange(SIZE_DEFAULT)}
        disabled={value === SIZE_DEFAULT}
        title="Reset to 100%"
      >
        {value}%
      </button>
    </div>
  )
}
