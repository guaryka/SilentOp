'use client'

import { useState } from 'react'
import { AlertCircle, Eye, EyeOff } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { AuthShell } from './AuthShell'
import { AuthInput } from './AuthInput'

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

        <AuthInput
          id="email"
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={errors.email}
          placeholder="you@example.com"
          autoComplete="email"
          autoFocus
        />

        <AuthInput
          id="password"
          label="Password"
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
          placeholder="Enter your password"
          autoComplete="current-password"
          labelAside={
            <a href={`${BASE_PATH}/forgot-password/`} className="auth-link">
              Forgot password?
            </a>
          }
          action={
            <button
              type="button"
              className="input-action"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff /> : <Eye />}
            </button>
          }
        />

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="spinner spinner-sm" /> : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  )
}
