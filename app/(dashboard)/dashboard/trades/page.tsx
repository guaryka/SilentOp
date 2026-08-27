'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { TradesView } from '@/components/dashboard/TradesView'
import { Trade, TradingAccount } from '@/types/supabase'

export default function TradesPage() {
  const supabase = createClient()
  const [trades, setTrades] = useState<Trade[]>([])
  const [accounts, setAccounts] = useState<TradingAccount[]>([])
  const [loading, setLoading] = useState(true)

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
        console.error('Error loading trades history data:', error)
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
      <TradesView initialTrades={trades} accounts={accounts} />
    </div>
  )
}
