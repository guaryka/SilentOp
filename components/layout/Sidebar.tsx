'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { CalendarDays, ChevronsLeft, ChevronsRight, Compass, LogOut, Newspaper, UserRound, Wallet } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/utils'
import { startTour, TOUR_PENDING_KEY } from '@/lib/tour'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

const COLLAPSED_KEY = 'silentop_sidebar_collapsed'

const NAV = [
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/news', label: 'News', icon: Newspaper },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
]

export function Sidebar({ user }: { user: User }) {
  const pathname = (usePathname() || '').replace(/\/$/, '')
  const router = useRouter()
  // The sidebar mounts only after the client-side auth check, so localStorage is available.
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(COLLAPSED_KEY) === '1')
  const toggleCollapsed = () => {
    setCollapsed((c) => {
      localStorage.setItem(COLLAPSED_KEY, c ? '0' : '1')
      return !c
    })
  }
  const tip = (label: string) => (collapsed ? label : undefined)

  const takeTour = () => {
    if (pathname.endsWith('/calendar')) return startTour((path) => router.push(path))
    sessionStorage.setItem(TOUR_PENDING_KEY, 'calendar')
    router.push('/calendar')
  }

  const signOut = async () => {
    try {
      await createClient().auth.signOut()
    } finally {
      window.location.href = `${BASE_PATH}/auth/`
    }
  }

  const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Trader'

  return (
    <aside className={cn('sidebar', collapsed && 'is-collapsed')}>
      <Link href="/calendar" className="brand" title={tip('SilentOp')}>
        <img src={`${BASE_PATH}/logo.png`} alt="" />
        <span>SilentOp</span>
      </Link>

      <button
        type="button"
        className="sb-collapse"
        onClick={toggleCollapsed}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        aria-expanded={!collapsed}
        title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
      </button>

      <nav className="sb-nav">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn('sb-link', pathname === href && 'sb-link-active')}
            aria-current={pathname === href ? 'page' : undefined}
            data-tour={href === '/accounts' ? 'accounts-link' : undefined}
            title={tip(label)}
          >
            <Icon />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="sb-bottom">
        <button className="sb-row-btn" onClick={takeTour} data-tour="tour-btn" title={tip('Take the tour')}>
          <Compass />
          <span>Take the tour</span>
        </button>
        <ThemeToggle variant="row" />

        <div className="sb-user">
          <span className="avatar" aria-hidden title={tip(name)}>
            <UserRound />
          </span>
          <div className="sb-user-text">
            <div className="sb-user-name">{name}</div>
          </div>
          <button className="btn btn-ghost icon-btn" onClick={signOut} aria-label="Sign out" title="Sign out">
            <LogOut />
          </button>
        </div>
      </div>
    </aside>
  )
}
