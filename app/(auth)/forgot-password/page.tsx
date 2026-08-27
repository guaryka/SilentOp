'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Mail, ArrowLeft, CheckCircle, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useTranslation } from '@/lib/i18n/LanguageContext'

export default function ForgotPasswordPage() {
  const { t } = useTranslation()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const supabase = createClient()

  const schema = z.object({
    email: z.string().email(t('auth.validation.emailInvalid')),
  })

  type FormData = z.infer<typeof schema>

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError(null)
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '/SilentOp'
    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${window.location.origin}${basePath}/reset-password/`,
    })
    if (error) { setError(error.message); return }
    setSent(true)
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
      {/* 1. TOP: Logo & Branding */}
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

      {/* 2. MIDDLE: Reset Password Card */}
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
        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
            {t('auth.forgotPassword.title')}
          </h2>
          <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginTop: '0.375rem', margin: 0 }}>
            {t('auth.forgotPassword.subtitle')}
          </p>
        </div>

        {sent ? (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: '1rem', padding: '0.5rem 0' }}>
            <div style={{ width: '3.25rem', height: '3.25rem', borderRadius: '50%', background: 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--success)' }}>
              <CheckCircle style={{ width: '1.75rem', height: '1.75rem' }} />
            </div>
            <div>
              <h3 style={{ color: 'var(--text)', fontWeight: 700, fontSize: '1rem', margin: 0, marginBottom: '0.25rem' }}>
                {t('auth.forgotPassword.emailSentTitle')}
              </h3>
              <p style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', margin: 0 }}>
                {t('auth.forgotPassword.emailSentDesc')}
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {error && (
              <div className="feedback-alert feedback-alert-danger">
                <AlertCircle className="shrink-0" style={{ width: '1rem', height: '1rem', marginTop: '2px' }} />
                <p>{error}</p>
              </div>
            )}
            <div className="form-group">
              <label className="form-label">{t('auth.fields.email')}</label>
              <div className="input-container">
                <Mail className="input-icon-left" />
                <input
                  {...register('email')}
                  type="email"
                  className={cn('form-input has-icon', errors.email && 'has-error')}
                  autoComplete="email"
                />
              </div>
              {errors.email && <p className="form-error-msg">{errors.email.message}</p>}
            </div>
            <button
              type="submit"
              disabled={isSubmitting}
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
              {isSubmitting ? (
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <svg viewBox="0 0 24 24" fill="none" style={{ width: '1.125rem', height: '1.125rem', animation: 'spin-slow 1s linear infinite' }}>
                    <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" style={{ opacity: 0.25 }} />
                    <path fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" style={{ opacity: 0.75 }} />
                  </svg>
                  <span>{t('auth.forgotPassword.btnSending')}</span>
                </div>
              ) : (
                t('auth.forgotPassword.btnSend')
              )}
            </button>
          </form>
        )}

        <div style={{ display: 'flex', justifyContent: 'center', marginTop: '0.5rem' }}>
          <a
            href={`${process.env.NEXT_PUBLIC_BASE_PATH || '/SilentOp'}/auth/`}
            className="auth-toggle-btn"
            style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.8125rem', color: 'var(--text-secondary)', textDecoration: 'none', fontWeight: 600 }}
          >
            <ArrowLeft style={{ width: '0.875rem', height: '0.875rem' }} /> {t('auth.forgotPassword.backToSignIn')}
          </a>
        </div>
      </div>

      {/* 3. BOTTOM: Footer Copyright */}
      <footer style={{ textAlign: 'center', fontSize: '0.75rem', color: 'var(--text-muted)', opacity: 0.8 }}>
        {t('common.copyright', { year: new Date().getFullYear() })}
      </footer>
    </div>
  )
}
