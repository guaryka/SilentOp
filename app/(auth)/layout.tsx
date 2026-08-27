'use client'

import { useTheme } from 'next-themes'
import { useTranslation } from '@/lib/i18n/LanguageContext'
import { Sun, Moon } from 'lucide-react'
import { useState, useEffect } from 'react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  const { theme, setTheme } = useTheme()
  const { locale, setLocale, t } = useTranslation()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div
      style={{
        minHeight: '100dvh',
        width: '100%',
        backgroundColor: 'var(--background)',
        color: 'var(--text)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        padding: '1rem',
        overflowX: 'hidden'
      }}
    >
      {/* Top Right Quick Controls: Language & Theme */}
      <div
        style={{
          position: 'absolute',
          top: '1.25rem',
          right: '1.5rem',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          zIndex: 30
        }}
      >
        <button
          onClick={() => setLocale(locale === 'en' ? 'vi' : 'en')}
          className="bell-btn"
          style={{
            fontSize: '0.8125rem',
            fontWeight: 700,
            padding: '0 0.5rem',
            minWidth: '2.5rem',
            height: '2.25rem',
            borderRadius: 'var(--radius-sm)',
            border: '1px solid var(--border)',
            background: 'var(--surface)',
            color: 'var(--text)',
            cursor: 'pointer'
          }}
          title={locale === 'en' ? 'Chuyển sang Tiếng Việt' : 'Switch to English'}
        >
          {locale === 'en' ? 'EN' : 'VI'}
        </button>

        {mounted && (
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="bell-btn"
            style={{
              width: '2.25rem',
              height: '2.25rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border)',
              background: 'var(--surface)',
              cursor: 'pointer'
            }}
            title={theme === 'dark' ? t('common.themes.switchToLight') : t('common.themes.switchToDark')}
          >
            {theme === 'dark' ? (
              <Sun style={{ width: '1.125rem', height: '1.125rem', color: 'var(--warning)' }} />
            ) : (
              <Moon style={{ width: '1.125rem', height: '1.125rem', color: 'var(--primary-light)' }} />
            )}
          </button>
        )}
      </div>

      <div className="relative flex justify-center w-full" style={{ zIndex: 10 }}>
        {children}
      </div>
    </div>
  )
}
