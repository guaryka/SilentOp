'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import { CalendarView } from '@/components/dashboard/CalendarView'
import { TradesView } from '@/components/dashboard/TradesView'
import { Trade, TradingAccount } from '@/types/supabase'
import { Calendar, List } from 'lucide-react'
import { useTranslation } from '@/lib/i18n/LanguageContext'

export default function CalendarPage() {
  const supabase = createClient()
  const { t } = useTranslation()
  const [trades, setTrades] = useState<Trade[]>([])
  const [accounts, setAccounts] = useState<TradingAccount[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'calendar' | 'list'>('calendar')

  useEffect(() => {
    async function loadData() {
      try {
        const { data: { user } } = await supabase.auth.getUser()
        if (user) {
          // Fetch all trading accounts for the user first
          const { data: accountsData } = await supabase
            .from('trading_accounts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: true })

          setAccounts(accountsData || [])

          if (accountsData && accountsData.length > 0) {
            const accountIds = accountsData.map(a => a.id)
            // Fetch all trades for the user's trading accounts
            const { data: tradesData } = await supabase
              .from('trades')
              .select('*')
              .in('account_id', accountIds)
              .order('close_time', { ascending: false })

            setTrades(tradesData || [])
          } else {
            setTrades([])
          }
        }
      } catch (error) {
        console.error('Error loading calendar data:', error)
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [supabase])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <svg viewBox="0 0 24 24" fill="none" style={{ width: '2.5rem', height: '2.5rem', color: 'var(--primary)', animation: 'spin-slow 1s linear infinite' }}>
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }} />
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.75 }} />
        </svg>
      </div>
    )
  }

  return (
    <div className="scrollable-page" style={{ padding: '0 0.5rem 2rem 0' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Top Header Bar & Modern Sliding View Mode Tabs Switcher */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--surface)',
          padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)'
        }}>
          <div>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--text)', margin: 0, letterSpacing: '-0.02em' }}>
              {t('calendar.title')}
            </h2>
          </div>

          {/* Modern Sliding Pill Tab Switcher */}
          <div style={{
            display: 'flex',
            background: 'var(--surface-2)',
            padding: '0.25rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            position: 'relative'
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 1rem',
                fontSize: '0.8125rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                background: 'transparent',
                color: activeTab === 'calendar' ? '#ffffff' : 'var(--text-secondary)',
                position: 'relative',
                zIndex: 2,
                transition: 'color 0.2s ease-in-out'
              }}
            >
              <Calendar style={{ width: '0.875rem', height: '0.875rem' }} />
              {t('calendar.viewModes.calendar')}
              {activeTab === 'calendar' && (
                <motion.div
                  layoutId="calendar-tab-pill"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                    borderRadius: 'calc(var(--radius-sm) - 2px)',
                    zIndex: -1,
                    boxShadow: '0 2px 8px rgba(2, 132, 199, 0.3)'
                  }}
                />
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('list')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                padding: '0.45rem 1rem',
                fontSize: '0.8125rem',
                fontWeight: 700,
                cursor: 'pointer',
                border: 'none',
                background: 'transparent',
                color: activeTab === 'list' ? '#ffffff' : 'var(--text-secondary)',
                position: 'relative',
                zIndex: 2,
                transition: 'color 0.2s ease-in-out'
              }}
            >
              <List style={{ width: '0.875rem', height: '0.875rem' }} />
              {t('calendar.viewModes.list')}
              {activeTab === 'list' && (
                <motion.div
                  layoutId="calendar-tab-pill"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
                    borderRadius: 'calc(var(--radius-sm) - 2px)',
                    zIndex: -1,
                    boxShadow: '0 2px 8px rgba(2, 132, 199, 0.3)'
                  }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Tab Content Render */}
        {activeTab === 'calendar' ? (
          <CalendarView trades={trades} accounts={accounts} />
        ) : (
          <TradesView initialTrades={trades} accounts={accounts} />
        )}
      </div>
    </div>
  )
}
