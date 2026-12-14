'use client'

import { cn } from '@/lib/utils'

interface AuthInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  id: string
  label: string
  error?: string
  /** Shown on the right of the label row (e.g. a "Forgot password?" link). */
  labelAside?: React.ReactNode
  /** Optional control on the right edge of the box (e.g. show-password toggle). */
  action?: React.ReactNode
}

/** Auth-page input: label above, tall rounded box, inline error below. */
export function AuthInput({ id, label, error, labelAside, action, className, ...props }: AuthInputProps) {
  return (
    <div className="field">
      <div className="field-row">
        <label className="auth-label" htmlFor={id}>
          {label}
        </label>
        {labelAside}
      </div>
      <div className={cn('auth-input', error && 'auth-input-error', action && 'auth-input-has-action', className)}>
        <input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
        {action && <div className="auth-input-action">{action}</div>}
      </div>
      {error && (
        <p id={`${id}-error`} className="field-error">
          {error}
        </p>
      )}
    </div>
  )
}
