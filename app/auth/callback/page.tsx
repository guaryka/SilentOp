'use client'

import { useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

function CallbackHandler() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  useEffect(() => {
    async function handleCallback() {
      const code = searchParams.get('code')
      const next = searchParams.get('next') ?? '/calendar'

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code)
        if (!error) {
          router.push(next)
          return
        }
        console.error('Error exchanging code for session:', error)
      }
      
      router.push('/auth?error=auth_callback_failed')
    }

    handleCallback()
  }, [router, searchParams, supabase])

  return (
    <div className="page-center">
        <div className="spinner" />
      </div>
  )
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="page-center">
        <div className="spinner" />
      </div>
    }>
      <CallbackHandler />
    </Suspense>
  )
}
