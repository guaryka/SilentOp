'use client'

import { useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Check,
  AlertCircle,
  Copy,
  Hash,
  Layers
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { TradingAccount } from '@/types/supabase'
import { formatCurrency } from '@/lib/utils'
import { useTranslation } from '@/lib/i18n/LanguageContext'

interface SettingsViewProps {
  initialAccounts: TradingAccount[]
  userId: string
}

export function SettingsView({ initialAccounts, userId }: SettingsViewProps) {
  const { locale, t } = useTranslation()
  const supabase = createClient()
  const [accounts, setAccounts] = useState<TradingAccount[]>(initialAccounts)

  // Edit State
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editBalance, setEditBalance] = useState(0)

  // Create State
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newBalance, setNewBalance] = useState(100000)

  // Feedback states
  const [copiedAccountId, setCopiedAccountId] = useState<string | null>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [successMsg, setSuccessMsg] = useState<string | null>(null)

  const reloadAccounts = async () => {
    const { data } = await supabase
      .from('trading_accounts')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: true })
    if (data) setAccounts(data)
  }

  const startEdit = (acc: TradingAccount) => {
    setEditId(acc.id)
    setEditName(acc.name)
    setEditBalance(Number(acc.starting_balance))
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  const cancelEdit = () => {
    setEditId(null)
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) {
      setErrorMsg(t('common.accounts.nameRequired'))
      return
    }

    setErrorMsg(null)
    setSuccessMsg(null)

    const { error } = await supabase
      .from('trading_accounts')
      .update({
        name: editName.trim(),
        starting_balance: editBalance,
      })
      .eq('id', id)

    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(t('common.accounts.updateSuccess'))
      setEditId(null)
      await reloadAccounts()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.accounts.deleteConfirm'))) return
    setErrorMsg(null)
    setSuccessMsg(null)

    // Delete associated trades first to prevent foreign key errors
    await supabase.from('trades').delete().eq('account_id', id)

    const { error } = await supabase
      .from('trading_accounts')
      .delete()
      .eq('id', id)

    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(t('common.accounts.deleteSuccess'))
      await reloadAccounts()
    }
  }

  const handleCreate = async () => {
    if (!newName.trim() || !userId) {
      setErrorMsg(t('common.accounts.nameRequired'))
      return
    }

    setErrorMsg(null)
    setSuccessMsg(null)

    const generatedAccountId = typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID 
      ? window.crypto.randomUUID() 
      : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    
    const { error } = await supabase
      .from('trading_accounts')
      .insert({
        user_id: userId,
        name: newName.trim(),
        starting_balance: newBalance,
        platform: 'the5er_mt5',
        status: 'active',
        account_id: generatedAccountId,
      })

    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(t('common.accounts.createWalletSuccess', { name: newName.trim() }))
      setShowCreate(false)
      setNewName('')
      setNewBalance(100000)
      await reloadAccounts()
    }
  }

  return (
    <div className="scrollable-page" style={{ padding: '0 0.5rem 3rem 0' }}>
      <div className="animate-fade-in" style={{ maxWidth: '44rem', margin: '0 auto', width: '100%', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        
        {/* Section Header with compact Add button */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
          <h2 style={{ fontSize: '1.125rem', fontWeight: 700, color: 'var(--text)', display: 'flex', alignItems: 'center', gap: '0.5rem', margin: 0 }}>
            <Layers style={{ width: '1.25rem', height: '1.25rem', color: 'var(--primary)' }} />
            {t('common.accounts.manage')} ({accounts.length})
          </h2>

          <button
            onClick={() => {
              setShowCreate(true)
              setErrorMsg(null)
              setSuccessMsg(null)
            }}
            className="btn-primary"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              height: '2.125rem',
              padding: '0 0.875rem',
              fontSize: '0.8125rem',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)',
              width: 'auto'
            }}
          >
            <Plus style={{ width: '0.875rem', height: '0.875rem' }} />
            {locale === 'vi' ? 'Thêm mới' : 'Add New'}
          </button>
        </div>

        {/* Global Feedback Notifications */}
        {errorMsg && (
          <div className="feedback-alert feedback-alert-danger">
            <AlertCircle style={{ width: '1.125rem', height: '1.125rem', marginTop: '2px', flexShrink: 0 }} />
            <p>{errorMsg}</p>
          </div>
        )}

        {successMsg && (
          <div className="feedback-alert feedback-alert-success">
            <Check style={{ width: '1.125rem', height: '1.125rem', marginTop: '2px', flexShrink: 0 }} />
            <p>{successMsg}</p>
          </div>
        )}

        {/* Create New Account Form (Inline Card) */}
        {showCreate && (
          <div className="card" style={{ padding: '1.25rem', border: '2px solid var(--primary)', background: 'var(--surface)' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text)', marginBottom: '0.875rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Plus style={{ width: '1.125rem', height: '1.125rem', color: 'var(--primary)' }} />
              {t('common.accounts.addNew')}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))', gap: '0.875rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {t('common.accounts.name')} *
                </label>
                <input
                  className="input-field"
                  placeholder="Ví dụ: Prop Firm MFF 100K, IC Markets..."
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.8125rem' }}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                  {t('common.accounts.balance')} ($) *
                </label>
                <input
                  className="input-field"
                  type="number"
                  placeholder="100000"
                  value={newBalance}
                  onChange={(e) => setNewBalance(parseFloat(e.target.value) || 0)}
                  style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.8125rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="btn-secondary"
                style={{ height: '2.125rem', padding: '0 1rem', fontSize: '0.8125rem' }}
              >
                {t('common.actions.cancel')}
              </button>
              <button
                type="button"
                onClick={handleCreate}
                className="btn-primary"
                style={{ height: '2.125rem', padding: '0 1.25rem', fontSize: '0.8125rem', fontWeight: 600 }}
              >
                {t('common.accounts.createSubmit')}
              </button>
            </div>
          </div>
        )}

        {/* Trading Accounts List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          {accounts.length === 0 ? (
            <div className="card" style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-muted)' }}>
              <Layers style={{ width: '2.5rem', height: '2.5rem', margin: '0 auto 0.75rem auto', opacity: 0.4 }} />
              <p style={{ fontWeight: 600 }}>{locale === 'vi' ? 'Chưa có tài khoản nào' : 'No accounts created yet'}</p>
              <p style={{ fontSize: '0.8125rem', marginTop: '0.25rem' }}>
                {locale === 'vi' ? 'Bấm nút "Thêm mới" ở trên để bắt đầu.' : 'Click "Add New" button above to create one.'}
              </p>
            </div>
          ) : (
            accounts.map((acc) => {
              const isEditing = editId === acc.id

              return (
                <div
                  key={acc.id}
                  className="card"
                  style={{
                    padding: '1.125rem 1.25rem',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.875rem',
                    border: isEditing ? '2px solid var(--primary)' : '1px solid var(--border)'
                  }}
                >
                  {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                          {t('common.accounts.name')}
                        </label>
                        <input
                          className="input-field"
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.875rem' }}
                        />
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                        <label style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                          {t('common.accounts.balance')} ($)
                        </label>
                        <input
                          className="input-field"
                          type="number"
                          value={editBalance}
                          onChange={(e) => setEditBalance(parseFloat(e.target.value) || 0)}
                          style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: 'var(--text)', padding: '0.5rem 0.75rem', borderRadius: '0.375rem', fontSize: '0.875rem' }}
                        />
                      </div>

                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                        <button onClick={cancelEdit} className="btn-secondary" style={{ height: '2.125rem', fontSize: '0.8125rem', padding: '0 0.875rem' }}>
                          {t('common.actions.cancel')}
                        </button>
                        <button onClick={() => handleUpdate(acc.id)} className="btn-primary" style={{ height: '2.125rem', fontSize: '0.8125rem', padding: '0 1.125rem', fontWeight: 600 }}>
                          {t('common.actions.save')}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div>
                          <h3 style={{ fontSize: '1.0625rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>
                            {acc.name}
                          </h3>
                          <span style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', display: 'inline-block', marginTop: '0.15rem' }}>
                            {t('common.accounts.balance')}: <strong className="font-mono" style={{ color: 'var(--text)', fontWeight: 700 }}>{formatCurrency(Number(acc.starting_balance))}</strong>
                          </span>
                        </div>

                        <div style={{ display: 'flex', gap: '0.375rem' }}>
                          <button
                            onClick={() => startEdit(acc)}
                            className="btn-secondary"
                            style={{ width: '2rem', height: '2rem', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                            title={t('common.actions.edit')}
                          >
                            <Pencil style={{ width: '0.875rem', height: '0.875rem' }} />
                          </button>
                          <button
                            onClick={() => handleDelete(acc.id)}
                            className="btn-secondary"
                            style={{ width: '2rem', height: '2rem', padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--danger)' }}
                            title={t('common.actions.delete')}
                          >
                            <Trash2 style={{ width: '0.875rem', height: '0.875rem' }} />
                          </button>
                        </div>
                      </div>

                      {/* Account ID with 1-Click Copy */}
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'var(--surface-2)', padding: '0.4rem 0.65rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', overflow: 'hidden' }}>
                          <Hash style={{ width: '0.8125rem', height: '0.8125rem', color: 'var(--text-muted)', flexShrink: 0 }} />
                          <span style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', fontWeight: 600, flexShrink: 0 }}>ACCOUNT ID:</span>
                          <code className="font-mono" style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {acc.id}
                          </code>
                        </div>

                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(acc.id)
                            setCopiedAccountId(acc.id)
                            setTimeout(() => setCopiedAccountId(null), 2000)
                          }}
                          className="btn-secondary"
                          style={{ padding: '0.2rem 0.5rem', height: '1.625rem', fontSize: '0.6875rem', flexShrink: 0 }}
                          title="Copy Account ID"
                        >
                          {copiedAccountId === acc.id ? (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--success)' }}>
                              <Check style={{ width: '0.75rem', height: '0.75rem' }} /> Copied
                            </span>
                          ) : (
                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <Copy style={{ width: '0.75rem', height: '0.75rem' }} /> Copy
                            </span>
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )
            })
          )}
        </div>

      </div>
    </div>
  )
}
