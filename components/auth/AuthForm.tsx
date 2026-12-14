'use client'

import { useState } from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { AuthShell } from './AuthShell'

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function AuthForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})

  const validate = () => {
    const next: typeof errors = {}
    if (!email) next.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(email)) next.email = 'Invalid email address'
    if (!password) next.password = 'Password is required'
    else if (password.length < 6) next.password = 'Password must be at least 6 characters'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    if (!validate()) return

    setLoading(true)
    const { error } = await createClient().auth.signInWithPassword({ email, password })
    if (error) {
      setAuthError(error.message || 'Sign in failed. Please try again.')
      setLoading(false)
      return
    }
    window.location.href = `${BASE_PATH}/calendar/`
  }

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {authError && (
          <div className="alert" role="alert">
            <AlertCircle />
            <p>{authError}</p>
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
              className={cn('input', errors.email && 'input-error')}
              placeholder="you@example.com"
              autoComplete="email"
              autoFocus
            />
          </div>
          {errors.email && <p className="field-error">{errors.email}</p>}
        </div>

        <div className="field">
          <div className="field-row">
            <label className="field-label" htmlFor="password">Password</label>
            <a href={`${BASE_PATH}/forgot-password/`} className="auth-link">
              Forgot password?
            </a>
          </div>
          <div className="input-wrap">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={cn('input', errors.password && 'input-error')}
              style={{ paddingRight: 40 }}
              autoComplete="current-password"
            />
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          </div>
          {errors.password && <p className="field-error">{errors.password}</p>}
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner spinner-sm" /> : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}
