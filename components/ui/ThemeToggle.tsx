'use client'

import { useSyncExternalStore } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'

export function ThemeToggle({ variant = 'button' }: { variant?: 'button' | 'row' }) {
  const { resolvedTheme, setTheme } = useTheme()
  // false during server render / hydration, true afterwards (theme is only known on the client)
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  )

  // The theme is only known in the browser. Until hydration is done, render the same
  // neutral markup as the server so attributes (aria-label, title) match.
  const isDark = resolvedTheme === 'dark'
  const label = !mounted ? 'Theme' : isDark ? 'Light mode' : 'Dark mode'
  const icon = !mounted ? <span style={{ width: 16, height: 16 }} /> : isDark ? <Sun /> : <Moon />

  if (variant === 'row') {
    return (
      <button className="sb-row-btn" onClick={() => setTheme(isDark ? 'light' : 'dark')}>
        {icon}
        <span>{label}</span>
      </button>
    )
  }

  return (
    <button
      className="btn btn-outline theme-btn"
      onClick={() => setTheme(isDark ? 'light' : 'dark')}
      aria-label={mounted ? `Switch to ${label.toLowerCase()}` : 'Toggle theme'}
      title={label}
    >
      {icon}
    </button>
  )
}
