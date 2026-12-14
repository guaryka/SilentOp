'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { CalendarDays, LogOut, Wallet } from 'lucide-react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { useAccount } from '@/lib/context/AccountContext'
import { Select } from '@/components/ui/select'
import { ThemeToggle } from '@/components/ui/ThemeToggle'
import { cn } from '@/lib/utils'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

const NAV = [
  { href: '/calendar', label: 'Calendar', icon: CalendarDays },
  { href: '/accounts', label: 'Accounts', icon: Wallet },
]

export function Sidebar({ user }: { user: User }) {
  const pathname = (usePathname() || '').replace(/\/$/, '')
  const { accounts, selectedAccountId, setSelectedAccountId } = useAccount()

  const signOut = async () => {
    try {
      await createClient().auth.signOut()
    } finally {
      window.location.href = `${BASE_PATH}/auth/`
    }
  }

  const name = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Trader'

  return (
    <aside className="sidebar">
      <Link href="/calendar" className="brand">
        <img src={`${BASE_PATH}/logo.png`} alt="" />
        <span>SilentOp</span>
      </Link>

      <nav className="sb-nav">
        {NAV.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn('sb-link', pathname === href && 'sb-link-active')}
            aria-current={pathname === href ? 'page' : undefined}
          >
            <Icon />
            <span>{label}</span>
          </Link>
        ))}
      </nav>

      <div className="sb-bottom">
        {accounts.length > 0 && (
          <div className="sb-section">
            <div className="sb-label">Showing</div>
            <Select
              aria-label="Trading account"
              placement="top"
              value={selectedAccountId}
              onChange={setSelectedAccountId}
              options={[
                { value: 'all', label: 'All accounts' },
                ...accounts.map((a) => ({ value: a.id, label: a.name })),
              ]}
            />
          </div>
        )}

        <ThemeToggle variant="row" />

        <div className="sb-user">
          <span className="avatar">{name.slice(0, 2).toUpperCase()}</span>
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
