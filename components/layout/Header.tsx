'use client'

import { usePathname, useRouter } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Calendar, History, LogOut, ChevronDown, Sun, Moon, User as UserIcon, Settings } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useTheme } from 'next-themes'
import { createClient } from '@/lib/supabase/client'
import type { User as SupabaseUser } from '@supabase/supabase-js'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { cn } from '@/lib/utils'
import { useAccount } from '@/lib/context/AccountContext'
import { Select } from '@/components/ui/select'

export function Header({ user }: { user: SupabaseUser }) {
  const pathname = usePathname()
  const router = useRouter()
  const { locale, setLocale, t } = useTranslation()
  const { theme, setTheme } = useTheme()
  const { selectedAccountId, setSelectedAccountId, accounts, totalTradesCount } = useAccount()
  const [mounted, setMounted] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const supabase = createClient()

  useEffect(() => {
    setMounted(true)
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
    } catch (err) {
      console.error('Sign out error:', err)
    } finally {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/SilentOp'
      window.location.href = `${basePath}/auth/`
    }
  }

  const cleanPath = (pathname || '').replace(/\/$/, '')

  const isDashboardActive = cleanPath === '/dashboard' || cleanPath === '/SilentOp/dashboard' || cleanPath === '' || cleanPath === '/SilentOp'
  const isCalendarActive = cleanPath.includes('/dashboard/calendar')
  const isHistoryActive = cleanPath.includes('/dashboard/trades') || cleanPath.includes('/dashboard/history')
  const isSettingsActive = cleanPath.includes('/dashboard/settings')

  const navItems = [
    {
      href: '/dashboard',
      label: t('common.nav.dashboard'),
      icon: LayoutDashboard,
      isActive: isDashboardActive,
    },
    {
      href: '/dashboard/calendar',
      label: t('common.nav.calendar'),
      icon: Calendar,
      isActive: isCalendarActive,
    },
    {
      href: '/dashboard/trades',
      label: t('common.nav.history'),
      icon: History,
      isActive: isHistoryActive,
    },
    {
      href: '/dashboard/settings',
      label: t('common.nav.settings'),
      icon: Settings,
      isActive: isSettingsActive,
    },
  ]

  const displayName = user.user_metadata?.display_name || user.email?.split('@')[0] || 'Trader'

  return (
    <>
      <header className="header">
        {/* Left: Logo & App Name */}
        <div className="header-left">
          <Link
            href="/dashboard"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              textDecoration: 'none'
            }}
          >
            <div className="sidebar-logo-box">
              <img
                src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`}
                alt="SilentOp"
                className="sidebar-logo-img"
              />
            </div>
            <span style={{ fontSize: '1.25rem', fontWeight: 900, letterSpacing: '-0.03em', color: 'var(--text)' }}>
              SilentOp
            </span>
          </Link>
        </div>

        {/* Center: Navigation Menu Buttons (Desktop only) */}
        <nav className="desktop-nav">
          {navItems.map((item) => {
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn('top-nav-btn', item.isActive && 'top-nav-btn-active')}
              >
                <Icon style={{ width: '1rem', height: '1rem' }} />
                <span>{item.label}</span>
              </Link>
            )
          })}
        </nav>

        {/* Right: Actions */}
        <div className="header-actions">
          {/* Global Trading Account Selector */}
          <div className="header-account-select">
            <Select
              value={selectedAccountId}
              onChange={(val) => setSelectedAccountId(val)}
              options={[
                { value: 'all', label: t('dashboard.filters.allAccounts', { count: totalTradesCount }) },
                ...accounts.map((acc) => ({
                  value: acc.id,
                  label: acc.name
                }))
              ]}
              style={{ height: '2.25rem', fontSize: '0.8125rem' }}
            />
          </div>

          {/* Language Switcher */}
          <button
            onClick={() => setLocale(locale === 'en' ? 'vi' : 'en')}
            className="bell-btn"
            style={{ fontSize: '0.8125rem', fontWeight: 700, padding: '0 0.5rem', minWidth: '2.375rem', height: '2.25rem', border: '1px solid var(--border)' }}
            title={locale === 'en' ? 'Chuyển sang Tiếng Việt' : 'Switch to English'}
          >
            {locale === 'en' ? 'EN' : 'VI'}
          </button>

          {/* Theme Toggle Button */}
          {mounted && (
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="bell-btn"
              style={{ width: '2.25rem', height: '2.25rem', border: '1px solid var(--border)' }}
              title={theme === 'dark' ? t('common.themes.switchToLight') : t('common.themes.switchToDark')}
            >
              {theme === 'dark' ? (
                <Sun style={{ width: '1.125rem', height: '1.125rem', color: 'var(--warning)' }} />
              ) : (
                <Moon style={{ width: '1.125rem', height: '1.125rem', color: 'var(--primary-light)' }} />
              )}
            </button>
          )}

          {/* User dropdown with anonymous avatar icon */}
          <div className="user-menu-wrapper" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(v => !v)}
              className="user-menu-btn"
              style={{ height: '2.25rem' }}
            >
              <div className="user-avatar" style={{ background: 'var(--surface-3)', width: '1.75rem', height: '1.75rem' }}>
                <UserIcon style={{ width: '1rem', height: '1rem', color: 'var(--text-secondary)' }} />
              </div>
              <span className="user-name">{displayName}</span>
              <ChevronDown style={{ width: '0.875rem', height: '0.875rem', color: 'var(--text-muted)' }} />
            </button>

            {dropdownOpen && (
              <div className="user-dropdown">
                <button
                  onClick={handleLogout}
                  className="dropdown-item dropdown-item-danger"
                >
                  <LogOut style={{ width: '1rem', height: '1rem' }} />
                  {t('common.actions.signOut')}
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (Fixed at bottom for mobile screens) */}
      <nav className="mobile-bottom-nav">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn('mobile-nav-item', item.isActive && 'mobile-nav-item-active')}
            >
              <Icon style={{ width: '1.25rem', height: '1.25rem' }} />
              <span>{item.label}</span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
