'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/i18n/LanguageContext'

interface AuthFormProps {
  defaultTab?: 'login' | 'register'
}

export function AuthForm({ defaultTab = 'login' }: AuthFormProps) {
  const supabase = createClient()
  const { locale, t } = useTranslation()

  // Form states
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  // UI states
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Field error states
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
  }>({})

  const validate = () => {
    const tempErrors: typeof errors = {}
    if (!email) tempErrors.email = t('auth.validation.emailRequired')
    else if (!/\S+@\S+\.\S+/.test(email)) tempErrors.email = t('auth.validation.emailInvalid')

    if (!password) tempErrors.password = t('auth.validation.passwordRequired')
    else if (password.length < 6) tempErrors.password = t('auth.validation.passwordMinLength')

    setErrors(tempErrors)
    return Object.keys(tempErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    if (!validate()) return

    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) throw error

      const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/SilentOp'
      window.location.href = `${basePath}/dashboard/`
    } catch (err: any) {
      console.error('Auth error:', err.message)
      setAuthError(err.message || t('auth.error.failed'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      width: '100%',
      maxWidth: '24rem',
      margin: '0 auto',
      padding: '2rem 1rem',
      gap: '1.5rem',
      minHeight: '100vh'
    }}>
      {/* 1. TOP: Logo */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.75rem', textAlign: 'center' }}>
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH || ''}/logo.png`}
          alt="SilentOp Logo"
          style={{
            width: '4.5rem',
            height: '4.5rem',
            borderRadius: '1rem',
            boxShadow: '0 8px 24px rgba(0, 0, 0, 0.25)',
            border: '1px solid var(--border)',
            objectFit: 'cover',
            background: '#000000'
          }}
        />
        <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--text)', margin: 0, letterSpacing: '-0.025em' }}>
          SilentOp
        </h1>
      </div>

      {/* 2. MIDDLE: Form Card */}
      <div 
        className="card"
        style={{
          width: '100%',
          padding: '1.75rem',
          boxShadow: 'var(--shadow-md)',
          border: '1px solid var(--border)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.25rem',
          background: 'var(--surface)',
          borderRadius: 'var(--radius)'
        }}
      >
        <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)', margin: 0, textAlign: 'center' }}>
          {t('auth.login.title')}
        </h2>

        <form
          onSubmit={handleSubmit}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          {authError && (
            <div className="feedback-alert feedback-alert-danger">
              <AlertCircle style={{ width: '1rem', height: '1rem', marginTop: '2px', flexShrink: 0 }} />
              <p>{authError}</p>
            </div>
          )}

          {/* Email */}
          <div className="form-group">
            <label className="form-label">{t('auth.fields.email')}</label>
            <div className="input-container">
              <Mail className="input-icon-left" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn('form-input has-icon', errors.email && 'has-error')}
                autoComplete="email"
              />
            </div>
            {errors.email && <p className="form-error-msg">{errors.email}</p>}
          </div>

          {/* Password */}
          <div className="form-group">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
              <label className="form-label">{t('auth.fields.password')}</label>
              <a
                href={`${process.env.NEXT_PUBLIC_BASE_PATH || '/SilentOp'}/forgot-password/`}
                className="auth-toggle-btn"
                style={{ fontSize: '0.75rem', color: 'var(--primary-light)', fontWeight: 600, textDecoration: 'none' }}
              >
                {t('auth.fields.forgotPassword')}
              </a>
            </div>
            <div className="input-container">
              <Lock className="input-icon-left" />
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn('form-input has-icon', errors.password && 'has-error')}
                style={{ paddingRight: '2.5rem' }}
                autoComplete="current-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                className="input-icon-right"
              >
                {showPassword ? <EyeOff style={{ width: '1rem', height: '1rem' }} /> : <Eye style={{ width: '1rem', height: '1rem' }} />}
              </button>
            </div>
            {errors.password && <p className="form-error-msg">{errors.password}</p>}
          </div>

          {/* Submit button */}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary"
            style={{
              marginTop: '0.5rem',
              background: 'linear-gradient(135deg, #0284c7, #38bdf8)',
              color: '#ffffff',
              border: 'none',
              borderRadius: 'var(--radius-sm)',
              padding: '0.75rem',
              fontSize: '0.875rem',
              fontWeight: 700,
              cursor: 'pointer',
              boxShadow: '0 4px 16px rgba(2, 132, 199, 0.3)',
              transition: 'all 0.2s ease-in-out'
            }}
          >
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <svg viewBox="0 0 24 24" fill="none" style={{ width: '1.125rem', height: '1.125rem', animation: 'spin-slow 1s linear infinite' }}>
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }} />
                  <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.75 }} />
                </svg>
                <span>{t('auth.actions.signingIn')}</span>
              </div>
            ) : (
              t('auth.login.title')
            )}
          </button>
        </form>
      </div>

      {/* 3. BOTTOM: Footer Copyright */}
      <footer style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', opacity: 0.8 }}>
        {t('common.copyright', { year: new Date().getFullYear() })}
      </footer>
    </div>
  )
}
