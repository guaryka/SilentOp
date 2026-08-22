'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { CalendarView } from '@/components/dashboard/CalendarView'
import { TradesView } from '@/components/dashboard/TradesView'
import { Trade, TradingAccount } from '@/types/supabase'
import { Calendar, List } from 'lucide-react'

export default function CalendarPage() {
  const supabase = createClient()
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
        <svg viewBox="0 0 24 24" fill="none" style={{ width: '2.5rem', height: '2.5rem', color: 'var(--primary-light)', animation: 'spin-slow 1s linear infinite' }}>
          <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }} />
          <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.75 }} />
        </svg>
      </div>
    )
  }

  return (
    <div className="scrollable-page" style={{ padding: '0 0.5rem 2rem 0' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {/* Top Header Bar & View Mode Tabs Switcher */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: 'var(--surface-1)',
          padding: '0.75rem 1.25rem',
          borderRadius: 'var(--radius)',
          border: '1px solid var(--border)'
        }}>
          <div>
            <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
              {activeTab === 'calendar' ? 'Lịch Giao Dịch (Calendar View)' : 'Lịch Sử Lệnh (List View)'}
            </h2>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.125rem' }}>
              Chuyển đổi linh hoạt giữa giao diện Lịch theo ngày và Danh sách bảng kê chi tiết.
            </p>
          </div>

          {/* View Mode Tabs */}
          <div style={{
            display: 'flex',
            background: 'var(--surface-2)',
            padding: '0.25rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            gap: '0.25rem'
          }}>
            <button
              type="button"
              onClick={() => setActiveTab('calendar')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.375rem 0.875rem',
                borderRadius: 'calc(var(--radius-sm) - 2px)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                background: activeTab === 'calendar' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'calendar' ? '#ffffff' : 'var(--text-muted)',
                transition: 'all 0.2s ease-in-out'
              }}
            >
              <Calendar style={{ width: '0.875rem', height: '0.875rem' }} />
              Dạng Lịch
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('list')}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.375rem',
                padding: '0.375rem 0.875rem',
                borderRadius: 'calc(var(--radius-sm) - 2px)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                cursor: 'pointer',
                border: 'none',
                background: activeTab === 'list' ? 'var(--primary)' : 'transparent',
                color: activeTab === 'list' ? '#ffffff' : 'var(--text-muted)',
                transition: 'all 0.2s ease-in-out'
              }}
            >
              <List style={{ width: '0.875rem', height: '0.875rem' }} />
              Dạng Danh Sách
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
