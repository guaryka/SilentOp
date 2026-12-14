'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import type { TradingAccount } from '@/types/supabase'
import { createClient } from '@/lib/supabase/client'

interface AccountContextType {
  /** trading_accounts.id of the account being viewed ('' when there are none) */
  selectedAccountId: string
  setSelectedAccountId: (id: string) => void
  accounts: TradingAccount[]
  loading: boolean
  /** Re-fetch the account list (after create / edit / delete). */
  reloadAccounts: () => void
}

const AccountContext = createContext<AccountContextType | undefined>(undefined)

const STORAGE_KEY = 'silentop_selected_account_id'

export function AccountProvider({ children, userId }: { children: React.ReactNode; userId: string }) {
  const [accounts, setAccounts] = useState<TradingAccount[]>([])
  const [selectedAccountId, setSelected] = useState('')
  const [loading, setLoading] = useState(true)
  const [version, setVersion] = useState(0)
  const reloadAccounts = () => setVersion((v) => v + 1)

  const setSelectedAccountId = (id: string) => {
    setSelected(id)
    try {
      localStorage.setItem(STORAGE_KEY, id)
    } catch {}
  }

  useEffect(() => {
    let cancelled = false
    createClient()
      .from('trading_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
      .then(({ data, error }) => {
        if (cancelled) return
        if (error) console.error('Error loading accounts:', error)
        const list = data || []
        setAccounts(list)

        // Always view exactly one account: the saved one if it still exists, else the first.
        const saved = localStorage.getItem(STORAGE_KEY)
        setSelected(saved && list.some((a) => a.id === saved) ? saved : list[0]?.id ?? '')

        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [userId, version])

  return (
    <AccountContext.Provider value={{ selectedAccountId, setSelectedAccountId, accounts, loading, reloadAccounts }}>
      {children}
    </AccountContext.Provider>
  )
}

export function useAccount() {
  const context = useContext(AccountContext)
  if (!context) throw new Error('useAccount must be used within an AccountProvider')
  return context
}
