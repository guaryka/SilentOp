'use client'

import { useState } from 'react'
import { AlertCircle, ArrowLeft, CheckCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { AuthShell } from '@/components/auth/AuthShell'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!/\S+@\S+\.\S+/.test(email)) {
      setFieldError('Invalid email address')
      return
    }
    setFieldError(null)
    setSending(true)
    const { error } = await createClient().auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${BASE_PATH}/reset-password/`,
    })
    setSending(false)
    if (error) setError(error.message)
    else setSent(true)
  }

  return (
    <AuthShell title="Reset your password" subtitle="Enter your email and we’ll send you a reset link.">
      {sent ? (
        <div className="auth-success">
          <div className="auth-success-icon">
            <CheckCircle />
          </div>
          <h3>Check your inbox</h3>
          <p>If an account exists for {email}, a reset link is on its way.</p>
        </div>
      ) : (
        <form className="auth-form" onSubmit={onSubmit} noValidate>
          {error && (
            <div className="alert" role="alert">
              <AlertCircle />
              <p>{error}</p>
            </div>
          )}
          <div className="field">
            <label className="field-label" htmlFor="email">Email</label>
            <div className="input-wrap">
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn('input', fieldError && 'input-error')}
                placeholder="you@example.com"
                autoComplete="email"
                autoFocus
              />
            </div>
            {fieldError && <p className="field-error">{fieldError}</p>}
          </div>
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? <span className="spinner spinner-sm" /> : 'Send reset link'}
          </button>
        </form>
      )}

      <a href={`${BASE_PATH}/auth/`} className="auth-back">
        <ArrowLeft /> Back to sign in
      </a>
    </AuthShell>
  )
}
