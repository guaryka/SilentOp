'use client'

import { useEffect, useMemo, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useAccount } from '@/lib/context/AccountContext'
import type { Trade } from '@/types/supabase'

// Supabase caps every response at 1000 rows (supabase/config.toml max_rows), so page through.
const PAGE = 1000

async function fetchAll(accountIds: string[], from: Date, to: Date) {
  const supabase = createClient()
  const all: Trade[] = []
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .in('account_id', accountIds)
      .gte('close_time', from.toISOString())
      .lt('close_time', to.toISOString())
      .order('close_time', { ascending: true })
      .order('id', { ascending: true })
      .range(offset, offset + PAGE - 1)
    if (error) return { trades: all, error: error.message }
    all.push(...(data || []))
    if (!data || data.length < PAGE) return { trades: all, error: null }
  }
}

/**
 * Trades of the selected account(s) closed in [from, to).
 * While a new range loads, the previous result stays visible.
 */
export function useTrades(from: Date, to: Date) {
  const { accounts, selectedAccountId, loading: accountsLoading } = useAccount()
  const [result, setResult] = useState<{ key: string; trades: Trade[]; error: string | null } | null>(null)

  // One account at a time keeps each query small.
  const accountIds = useMemo(
    () => (selectedAccountId && accounts.some((a) => a.id === selectedAccountId) ? [selectedAccountId] : []),
    [accounts, selectedAccountId]
  )

  const fromMs = from.getTime()
  const toMs = to.getTime()
  const key = `${accountIds.join(',')}|${fromMs}|${toMs}`

  useEffect(() => {
    if (accountsLoading || accountIds.length === 0) return
    let cancelled = false
    fetchAll(accountIds, new Date(fromMs), new Date(toMs)).then((r) => {
      if (!cancelled) setResult({ key, ...r })
    })
    return () => {
      cancelled = true
    }
  }, [accountIds, accountsLoading, fromMs, toMs, key])

  const noAccounts = !accountsLoading && accountIds.length === 0
  const loading = accountsLoading || (!noAccounts && result?.key !== key)
  const resultTrades = result?.trades
  const trades = useMemo(() => (noAccounts ? [] : resultTrades ?? []), [noAccounts, resultTrades])

  return {
    trades,
    loading,
    error: !loading && !noAccounts ? result?.error ?? null : null,
    noAccounts,
  }
}
