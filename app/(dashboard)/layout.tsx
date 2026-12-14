'use client'

import { useEffect, useState } from 'react'
import type { User } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/client'
import { Sidebar } from '@/components/layout/Sidebar'
import { AccountProvider } from '@/lib/context/AccountContext'
import { TourPrompt } from '@/components/tour/TourPrompt'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)

  useEffect(() => {
    const supabase = createClient()
    const toLogin = () => {
      window.location.href = `${BASE_PATH}/auth/`
    }

    supabase.auth.getUser().then(({ data }) => {
      if (data.user) setUser(data.user)
      else toLogin()
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT' || !session) toLogin()
      else if (session.user) setUser(session.user)
    })

    return () => subscription.unsubscribe()
  }, [])

  if (!user) {
    return (
      <div className="page-center">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <AccountProvider userId={user.id}>
      <div className="app-shell">
        <Sidebar user={user} />
        <main className="app-main">{children}</main>
      </div>
      <TourPrompt />
    </AccountProvider>
  )
}
