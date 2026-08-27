'use client'

import React, { createContext, useContext, useState, useEffect } from 'react'
import { TradingAccount } from '@/types/supabase'
import { createClient } from '@/lib/supabase/client'

interface AccountContextType {
  selectedAccountId: string
  setSelectedAccountId: (id: string) => void
  accounts: TradingAccount[]
  reloadAccounts: () => Promise<void>
  totalTradesCount: number
  loading: boolean
}

const AccountContext = createContext<AccountContextType | undefined>(undefined)

const LOCAL_STORAGE_KEY = 'silentop_selected_account_id'

export function AccountProvider({ children, userId }: { children: React.ReactNode; userId: string }) {
  const supabase = createClient()
  const [accounts, setAccounts] = useState<TradingAccount[]>([])
  const [selectedAccountId, setSelectedAccountIdState] = useState<string>('all')
  const [totalTradesCount, setTotalTradesCount] = useState<number>(0)
  const [loading, setLoading] = useState(true)

  const setSelectedAccountId = (id: string) => {
    setSelectedAccountIdState(id)
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, id)
      } catch (e) {
        console.error('Failed to save selected account to localStorage', e)
      }
    }
  }

  const loadData = async () => {
    try {
      // 1. Load accounts
      const { data: accountsData } = await supabase
        .from('trading_accounts')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })

      const loadedAccounts = accountsData || []
      setAccounts(loadedAccounts)

      // 2. Load total trades count
      if (loadedAccounts.length > 0) {
        const accountIds = loadedAccounts.map(a => a.id)
        const { count } = await supabase
          .from('trades')
          .select('*', { count: 'exact', head: true })
          .in('account_id', accountIds)
        setTotalTradesCount(count || 0)
      } else {
        setTotalTradesCount(0)
      }

      // 3. Restore from localStorage if valid
      if (typeof window !== 'undefined') {
        const savedId = localStorage.getItem(LOCAL_STORAGE_KEY)
        if (savedId) {
          if (savedId === 'all' || loadedAccounts.some(a => a.id === savedId)) {
            setSelectedAccountIdState(savedId)
          } else {
            setSelectedAccountIdState('all')
            localStorage.setItem(LOCAL_STORAGE_KEY, 'all')
          }
        }
      }
    } catch (err) {
      console.error('Error loading account context:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (userId) {
      loadData()
    }
  }, [userId])

  return (
    <AccountContext.Provider
      value={{
        selectedAccountId,
        setSelectedAccountId,
        accounts,
        reloadAccounts: loadData,
        totalTradesCount,
        loading
      }}
    >
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  const context = useContext(AccountContext)
  if (!context) {
    throw new Error('useAccount must be used within an AccountProvider')
  }
  return context
}
