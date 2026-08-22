'use client'

import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  X,
  Settings,
  Plus,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  Key,
  Eye,
  EyeOff,
  Copy,
  RefreshCw,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { TradingAccount } from '@/types/supabase'
import { formatCurrency } from '@/lib/utils'
import { Select } from '@/components/ui/select'
import { useTranslation } from '@/lib/i18n/LanguageContext'

interface ManageAccountsProps {
  open: boolean
  onClose: () => void
  accounts: TradingAccount[]
  onAccountsChanged: () => void
}

function generateApiKey() {
  const bytes = new Uint8Array(16)
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  return 'sk_live_' + Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
}

export function ManageAccounts({ open, onClose, accounts, onAccountsChanged }: ManageAccountsProps) {
  const { t } = useTranslation()
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editBalance, setEditBalance] = useState(0)
  const [editPlatform, setEditPlatform] = useState<TradingAccount['platform']>('csv')
  const [editAccountId, setEditAccountId] = useState('')
  const [editApiKey, setEditApiKey] = useState('')

  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newBalance, setNewBalance] = useState(100000)
  const [newPlatform, setNewPlatform] = useState<TradingAccount['platform']>('mt5')
  const [newAccountId, setNewAccountId] = useState('')
  const [newApiKey, setNewApiKey] = useState('')

  const [visibleKeyId, setVisibleKeyId] = useState<string | null>(null)
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null)
  const [copiedUrl, setCopiedUrl] = useState(false)

  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  useEffect(() => {
    if (!open) return
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) setUserId(user.id)
    })
  }, [open])

  const startEdit = (acc: TradingAccount) => {
    setEditId(acc.id)
    setEditName(acc.name)
    setEditBalance(Number(acc.starting_balance))
    setEditPlatform(acc.platform)
    setEditAccountId(acc.account_id || '')
    setEditApiKey(acc.api_key_encrypted || generateApiKey())
  }

  const cancelEdit = () => {
    setEditId(null)
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) return
    setErrorMsg(null)
    setSuccessMsg(null)

    const accIdToSave = editAccountId.trim() || null

    // Kiểm tra trùng lặp Account Number MT5
    if (accIdToSave) {
      const { data: existing } = await supabase
        .from('trading_accounts')
        .select('id')
        .eq('account_id', accIdToSave)
        .neq('id', id)

      if (existing && existing.length > 0) {
        setErrorMsg(`Số tài khoản MT5 '${accIdToSave}' này đã được đăng ký trên hệ thống!`)
        return
      }
    }

    const keyToSave = editApiKey.trim() || generateApiKey()
    const { error } = await supabase
      .from('trading_accounts')
      .update({
        name: editName.trim(),
        starting_balance: editBalance,
        platform: editPlatform,
        account_id: accIdToSave,
        api_key_encrypted: keyToSave,
      })
      .eq('id', id)
    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(t('common.accounts.updateSuccess') || 'Account updated successfully')
      setEditId(null)
      onAccountsChanged()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.accounts.deleteConfirm'))) return
    setErrorMsg(null)
    setSuccessMsg(null)
    const { error } = await supabase
      .from('trading_accounts')
      .delete()
      .eq('id', id)
    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(t('common.accounts.deleteSuccess'))
      onAccountsChanged()
    }
  }

  const handleCreate = async () => {
    if (!newName.trim() || !userId) return
    setErrorMsg(null)
    setSuccessMsg(null)

    const accIdToSave = newAccountId.trim() || null

    // Kiểm tra trùng lặp Account Number MT5
    if (accIdToSave) {
      const { data: existing } = await supabase
        .from('trading_accounts')
        .select('id')
        .eq('account_id', accIdToSave)

      if (existing && existing.length > 0) {
        setErrorMsg(`Số tài khoản MT5 '${accIdToSave}' này đã được đăng ký trên hệ thống!`)
        return
      }
    }

    const keyToSave = newApiKey.trim() || generateApiKey()
    const { error } = await supabase
      .from('trading_accounts')
      .insert({
        user_id: userId,
        name: newName.trim(),
        starting_balance: newBalance,
        platform: newPlatform,
        status: 'active',
        account_id: accIdToSave,
        api_key_encrypted: keyToSave,
      })
    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(t('common.accounts.createSuccess', { name: newName.trim() }))
      setShowCreate(false)
      setNewName('')
      setNewBalance(100000)
      setNewAccountId('')
      setNewApiKey('')
      onAccountsChanged()
    }
  }

  const platforms: { value: TradingAccount['platform']; label: string }[] = [
    { value: 'csv', label: t('common.platforms.csv') },
    { value: 'mt5', label: t('common.platforms.mt5') },
    { value: 'topstep', label: t('common.platforms.topstep') },
    { value: 'the5er_mt5', label: t('common.platforms.the5er_mt5') },
    { value: 'other', label: t('common.platforms.other') },
  ]

  if (!mounted) return null

  return createPortal(
    <AnimatePresence>
      {open && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 100,
            padding: '1rem',
          }}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(4px)',
              zIndex: -1,
            }}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className="card"
            style={{
              width: '100%',
              maxWidth: '32rem',
              maxHeight: '80vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              border: '1px solid var(--border-hover)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '1rem 1.25rem',
                borderBottom: '1px solid var(--border)',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Settings style={{ width: '1.125rem', height: '1.125rem', color: 'var(--primary-light)' }} />
                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                  {t('common.accounts.manage')}
                </h3>
              </div>
              <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}>
                <X style={{ width: '1.25rem', height: '1.25rem' }} />
              </button>
            </div>

            <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {/* Webhook Endpoint Banner */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '0.25rem',
                padding: '0.625rem 0.75rem',
                background: 'rgba(124, 58, 237, 0.08)',
                border: '1px solid rgba(124, 58, 237, 0.25)',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.75rem',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontWeight: 600, color: 'var(--primary-light)' }}>
                    ⚡ MT5 Webhook Endpoint URL:
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const url = `${window.location.origin}/api/v1/deals/closed`
                      navigator.clipboard.writeText(url)
                      setCopiedUrl(true)
                      setTimeout(() => setCopiedUrl(false), 2000)
                    }}
                    style={{ background: 'none', border: 'none', color: copiedUrl ? '#10b981' : 'var(--primary-light)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 600 }}
                  >
                    {copiedUrl ? <Check style={{ width: '0.875rem', height: '0.875rem' }} /> : <Copy style={{ width: '0.875rem', height: '0.875rem' }} />}
                    {copiedUrl ? 'Copied' : 'Copy URL'}
                  </button>
                </div>
                <code style={{ fontFamily: 'monospace', color: 'var(--text-secondary)', fontSize: '0.7rem', wordBreak: 'break-all' }}>
                  {typeof window !== 'undefined' ? `${window.location.origin}/api/v1/deals/closed` : '/api/v1/deals/closed'}
                </code>
              </div>

              {errorMsg && (
                <div className="feedback-alert feedback-alert-danger">
                  <AlertCircle style={{ width: '1rem', height: '1rem', marginTop: '2px' }} />
                  <p>{errorMsg}</p>
                </div>
              )}
              {successMsg && (
                <div className="feedback-alert feedback-alert-success">
                  <Check style={{ width: '1rem', height: '1rem', marginTop: '2px' }} />
                  <p>{successMsg}</p>
                </div>
              )}

              {accounts.length === 0 && !showCreate && (
                <div style={{ textAlign: 'center', padding: '1.5rem', color: 'var(--text-muted)' }}>
                  <p className="text-sm">{t('common.accounts.noAccounts')}</p>
                  <p className="text-xs" style={{ marginTop: '0.25rem' }}>{t('common.accounts.createFirst')}</p>
                </div>
              )}

              {accounts.map((acc) => (
                <div
                  key={acc.id}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    padding: '1rem',
                    background: 'var(--surface-2)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {editId === acc.id ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          {t('common.accounts.name')}
                        </label>
                        <input
                          className="input-field"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder={t('common.accounts.name')}
                        />
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {t('common.accounts.balance')}
                          </label>
                          <input
                            className="input-field"
                            type="number"
                            value={editBalance}
                            onChange={(e) => setEditBalance(parseFloat(e.target.value) || 0)}
                            placeholder={t('common.accounts.balance')}
                          />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {t('common.accounts.platform')}
                          </label>
                          <Select
                            value={editPlatform}
                            onChange={(val) => setEditPlatform(val as TradingAccount['platform'])}
                            options={platforms}
                          />
                        </div>
                      </div>

                      {/* Account Number & API Key Fields */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          MT5 / Account Number
                        </label>
                        <input
                          className="input-field"
                          value={editAccountId}
                          onChange={(e) => setEditAccountId(e.target.value)}
                          placeholder="e.g. 25867240"
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                          API Key (Webhook Token)
                        </label>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <input
                            className="input-field"
                            value={editApiKey}
                            onChange={(e) => setEditApiKey(e.target.value)}
                            placeholder="sk_live_..."
                            style={{ flex: 1, fontFamily: 'monospace', fontSize: '0.75rem' }}
                          />
                          <button
                            type="button"
                            onClick={() => setEditApiKey(generateApiKey())}
                            className="btn-secondary"
                            style={{ height: '2.25rem', padding: '0 0.75rem', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}
                            title="Regenerate API Key"
                          >
                            <RefreshCw style={{ width: '0.875rem', height: '0.875rem' }} />
                            New Key
                          </button>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                        <button onClick={cancelEdit} className="btn-secondary" style={{ height: '2.25rem', fontSize: '0.8125rem', padding: '0 1rem' }}>
                          {t('common.actions.cancel')}
                        </button>
                        <button onClick={() => handleUpdate(acc.id)} className="btn-import-submit" style={{ height: '2.25rem', fontSize: '0.8125rem', padding: '0 1rem', background: 'linear-gradient(135deg, #7c3aed, #a855f7)' }}>
                          {t('common.actions.save')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
                      <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)', margin: 0 }}>{acc.name}</p>
                          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.125rem' }}>
                            {acc.platform.toUpperCase()} &middot; {formatCurrency(Number(acc.starting_balance))}
                            {acc.account_id && <span> &middot; MT5: <strong style={{ color: 'var(--primary-light)' }}>{acc.account_id}</strong></span>}
                          </p>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          <button
                            onClick={() => startEdit(acc)}
                            style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem' }}
                            title={t('common.actions.edit')}
                          >
                            <Pencil style={{ width: '1rem', height: '1rem' }} />
                          </button>
                          <button
                            onClick={() => handleDelete(acc.id)}
                            style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', padding: '0.25rem' }}
                            title={t('common.actions.delete')}
                          >
                            <Trash2 style={{ width: '1rem', height: '1rem' }} />
                          </button>
                        </div>
                      </div>

                      {/* API Key Box */}
                      {acc.api_key_encrypted && (
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: 'var(--surface-3)',
                          padding: '0.375rem 0.625rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.75rem',
                          border: '1px solid var(--border)',
                          marginTop: '0.25rem'
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                            <Key style={{ width: '0.875rem', height: '0.875rem', color: 'var(--primary-light)', flexShrink: 0 }} />
                            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>API Key:</span>
                            <code style={{ fontFamily: 'monospace', color: 'var(--text)', background: 'rgba(0,0,0,0.3)', padding: '0.125rem 0.375rem', borderRadius: '4px' }}>
                              {visibleKeyId === acc.id
                                ? acc.api_key_encrypted
                                : `${acc.api_key_encrypted.slice(0, 7)}••••••••${acc.api_key_encrypted.slice(-4)}`}
                            </code>
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                            <button
                              type="button"
                              onClick={() => setVisibleKeyId(visibleKeyId === acc.id ? null : acc.id)}
                              style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                              title={visibleKeyId === acc.id ? 'Hide API Key' : 'Show API Key'}
                            >
                              {visibleKeyId === acc.id ? <EyeOff style={{ width: '0.875rem', height: '0.875rem' }} /> : <Eye style={{ width: '0.875rem', height: '0.875rem' }} />}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard.writeText(acc.api_key_encrypted || '')
                                setCopiedKeyId(acc.id)
                                setTimeout(() => setCopiedKeyId(null), 2000)
                              }}
                              style={{ background: 'none', border: 'none', color: copiedKeyId === acc.id ? '#10b981' : 'var(--text-muted)', cursor: 'pointer', padding: '0.25rem' }}
                              title="Copy API Key"
                            >
                              {copiedKeyId === acc.id ? <Check style={{ width: '0.875rem', height: '0.875rem' }} /> : <Copy style={{ width: '0.875rem', height: '0.875rem' }} />}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}

              {showCreate && (
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.75rem',
                    padding: '1rem',
                    background: 'var(--surface-2)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-hover)',
                  }}
                >
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--primary-light)' }}>
                    {t('common.accounts.addNew')}
                  </span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      {t('common.accounts.name')}
                    </label>
                    <input
                      className="input-field"
                      placeholder="e.g. Personal Live, Topstep Eval"
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {t('common.accounts.balance')}
                      </label>
                      <input
                        className="input-field"
                        type="number"
                        placeholder={t('common.accounts.balance')}
                        value={newBalance}
                        onChange={(e) => setNewBalance(parseFloat(e.target.value) || 0)}
                      />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                        {t('common.accounts.platform')}
                      </label>
                      <Select
                        value={newPlatform}
                        onChange={(val) => setNewPlatform(val as TradingAccount['platform'])}
                        options={platforms}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      MT5 / Account Number (Optional)
                    </label>
                    <input
                      className="input-field"
                      placeholder="e.g. 25867240"
                      value={newAccountId}
                      onChange={(e) => setNewAccountId(e.target.value)}
                    />
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                    <button onClick={() => { setShowCreate(false); setNewName('') }} className="btn-secondary" style={{ height: '2.25rem', fontSize: '0.8125rem', padding: '0 1rem' }}>
                      {t('common.actions.cancel')}
                    </button>
                    <button
                      onClick={handleCreate}
                      disabled={!newName.trim()}
                      className="btn-import-submit"
                      style={{
                        height: '2.25rem',
                        fontSize: '0.8125rem',
                        padding: '0 1rem',
                        background: newName.trim() ? 'linear-gradient(135deg, #7c3aed, #a855f7)' : 'var(--surface-3)',
                      }}
                    >
                      <Plus style={{ width: '0.875rem', height: '0.875rem', marginRight: '0.25rem' }} />
                      {t('common.accounts.add')}
                    </button>
                  </div>
                </div>
              )}

              {!showCreate && (
                <button
                  onClick={() => setShowCreate(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    width: '100%',
                    padding: '0.875rem',
                    background: 'var(--surface-2)',
                    border: '1px dashed var(--border-hover)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--primary-light)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease-in-out',
                    outline: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'var(--primary)';
                    e.currentTarget.style.color = 'var(--text)';
                    e.currentTarget.style.background = 'var(--primary-glow)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'var(--border-hover)';
                    e.currentTarget.style.color = 'var(--primary-light)';
                    e.currentTarget.style.background = 'var(--surface-2)';
                  }}
                >
                  <Plus style={{ width: '1rem', height: '1rem' }} />
                  {t('common.accounts.addNew')}
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  )
}
