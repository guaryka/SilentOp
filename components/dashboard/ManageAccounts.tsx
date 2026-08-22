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
  Hash,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Bot
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { TradingAccount } from '@/types/supabase'
import { formatCurrency } from '@/lib/utils'
import { useTranslation } from '@/lib/i18n/LanguageContext'

interface ManageAccountsProps {
  open: boolean
  onClose: () => void
  accounts: TradingAccount[]
  onAccountsChanged: () => void
}

const WEBREQUEST_URL = 'https://dhntzdxkzdiakymgbjqg.supabase.co/rest/v1/trades'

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
  
  // Edit State
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editBalance, setEditBalance] = useState(0)

  // Create State
  const [showCreate, setShowCreate] = useState(false)
  const [newName, setNewName] = useState('')
  const [newBalance, setNewBalance] = useState(100000)

  // UI Interactive States
  const [visibleKeyId, setVisibleKeyId] = useState<string | null>(null)
  const [copiedKeyId, setCopiedKeyId] = useState<string | null>(null)
  const [copiedAccountId, setCopiedAccountId] = useState<string | null>(null)
  const [copiedUrl, setCopiedUrl] = useState(false)
  const [showGuideAccountId, setShowGuideAccountId] = useState<string | null>(null)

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
  }

  const cancelEdit = () => {
    setEditId(null)
    setErrorMsg(null)
    setSuccessMsg(null)
  }

  const handleUpdate = async (id: string) => {
    if (!editName.trim()) {
      setErrorMsg('Vui lòng nhập Tên tài khoản!')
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
      setSuccessMsg(t('common.accounts.updateSuccess') || 'Đã cập nhật tài khoản thành công')
      setEditId(null)
      onAccountsChanged()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm(t('common.accounts.deleteConfirm'))) return
    setErrorMsg(null)
    setSuccessMsg(null)

    // Delete associated trades first to prevent foreign key / NOT NULL errors
    await supabase.from('trades').delete().eq('account_id', id)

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
    if (!newName.trim() || !userId) {
      setErrorMsg('Vui lòng nhập Tên tài khoản!')
      return
    }

    setErrorMsg(null)
    setSuccessMsg(null)

    // Generate random UUID for account_id and API Key
    const generatedAccountId = typeof window !== 'undefined' && window.crypto && window.crypto.randomUUID 
      ? window.crypto.randomUUID() 
      : `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`
    
    const keyToSave = generateApiKey()

    const { error } = await supabase
      .from('trading_accounts')
      .insert({
        user_id: userId,
        name: newName.trim(),
        starting_balance: newBalance,
        platform: 'the5er_mt5',
        status: 'active',
        account_id: generatedAccountId,
        api_key_encrypted: keyToSave,
      })

    if (error) {
      setErrorMsg(error.message)
    } else {
      setSuccessMsg(`Đã tạo thành công tài khoản "${newName.trim()}"!`)
      setShowCreate(false)
      setNewName('')
      setNewBalance(100000)
      onAccountsChanged()
    }
  }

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
              maxWidth: '36rem',
              maxHeight: '85vh',
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              padding: 0,
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              border: '1px solid var(--border-hover)',
            }}
          >
            {/* Header */}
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

            {/* Content List */}
            <div style={{ padding: '1rem 1.25rem', overflowY: 'auto', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {errorMsg && (
                <div className="feedback-alert feedback-alert-danger">
                  <AlertCircle style={{ width: '1rem', height: '1rem', marginTop: '2px', flexShrink: 0 }} />
                  <p>{errorMsg}</p>
                </div>
              )}
              {successMsg && (
                <div className="feedback-alert feedback-alert-success">
                  <Check style={{ width: '1rem', height: '1rem', marginTop: '2px', flexShrink: 0 }} />
                  <p>{successMsg}</p>
                </div>
              )}

              {/* Accounts List */}
              {accounts.map((acc) => {
                const isShowingGuide = showGuideAccountId === acc.id
                const currentAccountId = acc.account_id || acc.id

                return (
                  <div
                    key={acc.id}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '0.5rem',
                      padding: '0.875rem 1rem',
                      background: 'var(--surface-2)',
                      borderRadius: 'var(--radius-sm)',
                      border: editId === acc.id ? '1px solid var(--primary)' : '1px solid var(--border)',
                    }}
                  >
                    {editId === acc.id ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {t('common.accounts.name')}
                          </label>
                          <input
                            className="input-field"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                          />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                          <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                            {t('common.accounts.balance')}
                          </label>
                          <input
                            className="input-field"
                            type="number"
                            value={editBalance}
                            onChange={(e) => setEditBalance(parseFloat(e.target.value) || 0)}
                          />
                        </div>

                        <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end', marginTop: '0.25rem' }}>
                          <button onClick={cancelEdit} className="btn-secondary" style={{ height: '2.25rem', fontSize: '0.8125rem', padding: '0 1rem' }}>
                            {t('common.actions.cancel')}
                          </button>
                          <button onClick={() => handleUpdate(acc.id)} className="btn-import-submit" style={{ height: '2.25rem', fontSize: '0.8125rem', padding: '0 1rem', background: 'linear-gradient(135deg, #0284c7, #38bdf8)' }}>
                            {t('common.actions.save')}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', width: '100%' }}>
                        <div style={{ display: 'flex', alignItems: 'center', width: '100%', justifyContent: 'space-between' }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <p style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text)', margin: 0 }}>{acc.name}</p>
                            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.125rem' }}>
                              The5ers MT5 &middot; Số dư ban đầu: <strong>{formatCurrency(Number(acc.starting_balance))}</strong>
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

                        {/* Display Account UID Box (For Copying) */}
                        <div style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          background: 'var(--surface-3)',
                          padding: '0.375rem 0.625rem',
                          borderRadius: 'var(--radius-sm)',
                          fontSize: '0.75rem',
                          border: '1px solid var(--border)',
                        }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', overflow: 'hidden' }}>
                            <Hash style={{ width: '0.875rem', height: '0.875rem', color: '#10b981', flexShrink: 0 }} />
                            <span style={{ color: 'var(--text-secondary)', fontWeight: 600 }}>Account ID (UID):</span>
                            <code style={{ fontFamily: 'monospace', color: '#10b981', background: 'rgba(0,0,0,0.3)', padding: '0.125rem 0.375rem', borderRadius: '4px' }}>
                              {currentAccountId}
                            </code>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              navigator.clipboard.writeText(currentAccountId)
                              setCopiedAccountId(acc.id)
                              setTimeout(() => setCopiedAccountId(null), 2000)
                            }}
                            style={{ background: 'none', border: 'none', color: copiedAccountId === acc.id ? '#10b981' : 'var(--primary-light)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 600 }}
                            title="Copy Account ID để dán vào Bot MT5 hoặc Import CSV"
                          >
                            {copiedAccountId === acc.id ? <Check style={{ width: '0.875rem', height: '0.875rem' }} /> : <Copy style={{ width: '0.875rem', height: '0.875rem' }} />}
                            {copiedAccountId === acc.id ? 'Copied' : 'Copy ID'}
                          </button>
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

                        {/* Button Toggle Hướng Dẫn Tích Hợp MT5 EA */}
                        <button
                          type="button"
                          onClick={() => setShowGuideAccountId(isShowingGuide ? null : acc.id)}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            width: '100%',
                            padding: '0.4rem 0.625rem',
                            marginTop: '0.25rem',
                            background: isShowingGuide ? 'rgba(2, 132, 199, 0.12)' : 'transparent',
                            border: '1px dashed var(--primary-light)',
                            borderRadius: 'var(--radius-sm)',
                            color: 'var(--primary-light)',
                            fontSize: '0.75rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            transition: 'all 0.2s ease-in-out'
                          }}
                        >
                          <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                            <Bot style={{ width: '0.875rem', height: '0.875rem', color: 'var(--primary-light)' }} />
                            Hướng dẫn tích hợp Bot EA MT5 cho Ví này
                          </span>
                          {isShowingGuide ? <ChevronUp style={{ width: '0.875rem', height: '0.875rem' }} /> : <ChevronDown style={{ width: '0.875rem', height: '0.875rem' }} />}
                        </button>

                        {/* Expandable Step-by-Step MT5 Setup Guide */}
                        {isShowingGuide && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            style={{
                              background: 'var(--surface-3)',
                              padding: '0.875rem',
                              borderRadius: 'var(--radius-sm)',
                              border: '1px solid var(--border-hover)',
                              fontSize: '0.75rem',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: '0.625rem',
                              marginTop: '0.25rem'
                            }}
                          >
                            <span style={{ fontWeight: 700, color: 'var(--primary-light)', fontSize: '0.8125rem', display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
                              <HelpCircle style={{ width: '0.875rem', height: '0.875rem' }} />
                              Các bước kết nối Bot MT5 EA với Ví này:
                            </span>

                            {/* Step 1 */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', lineHeight: 1.4 }}>
                              <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                                1. Mở phần mềm MT5:
                              </span>
                              <span style={{ color: 'var(--text-secondary)', paddingLeft: '0.5rem' }}>
                                Chọn <strong>Tools</strong> &rarr; <strong>Options</strong> (hoặc bấm <code>Ctrl + O</code>) &rarr; Chuyển sang thẻ <strong>Expert Advisors</strong>.
                              </span>
                            </div>

                            {/* Step 2 */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', lineHeight: 1.4 }}>
                              <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                                2. Bật WebRequest cho URL Supabase:
                              </span>
                              <span style={{ color: 'var(--text-secondary)', paddingLeft: '0.5rem' }}>
                                Tích chọn vào ô <strong>"Allow WebRequest for listed URL:"</strong> và thêm URL bên dưới:
                              </span>
                              <div style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                background: 'rgba(0,0,0,0.3)',
                                padding: '0.375rem 0.5rem',
                                borderRadius: '4px',
                                marginTop: '0.25rem',
                                border: '1px solid var(--border)'
                              }}>
                                <code style={{ fontFamily: 'monospace', color: '#10b981', wordBreak: 'break-all', fontSize: '0.7rem' }}>
                                  {WEBREQUEST_URL}
                                </code>
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard.writeText(WEBREQUEST_URL)
                                    setCopiedUrl(true)
                                    setTimeout(() => setCopiedUrl(false), 2000)
                                  }}
                                  style={{ background: 'none', border: 'none', color: copiedUrl ? '#10b981' : 'var(--primary-light)', cursor: 'pointer', padding: '0.125rem 0.25rem', flexShrink: 0 }}
                                  title="Copy URL WebRequest"
                                >
                                  {copiedUrl ? <Check style={{ width: '0.875rem', height: '0.875rem' }} /> : <Copy style={{ width: '0.875rem', height: '0.875rem' }} />}
                                </button>
                              </div>
                            </div>

                            {/* Step 3 */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', lineHeight: 1.4 }}>
                              <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                                3. Bật Algo Trading:
                              </span>
                              <span style={{ color: 'var(--text-secondary)', paddingLeft: '0.5rem' }}>
                                Tích chọn <strong>"Allow Algo Trading"</strong> trong cửa sổ Options và đảm bảo nút <strong>Algo Trading</strong> trên thanh công cụ MT5 đang sáng màu xanh 🟢.
                              </span>
                            </div>

                            {/* Step 4 & 5 */}
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', lineHeight: 1.4 }}>
                              <span style={{ fontWeight: 600, color: 'var(--text)' }}>
                                4. Cài đặt EA & Điền tham số Inputs:
                              </span>
                              <span style={{ color: 'var(--text-secondary)', paddingLeft: '0.5rem' }}>
                                Cài đặt EA <strong>SilentOp.mq5</strong> vào MT5, kéo EA vào Biểu đồ. Trong tab <strong>Inputs</strong>:
                              </span>
                              <ul style={{ paddingLeft: '1.5rem', color: 'var(--text-secondary)', margin: '0.25rem 0 0 0' }}>
                                <li>
                                  Điền <strong>AccountId</strong> = <code>{currentAccountId}</code>
                                </li>
                                {acc.api_key_encrypted && (
                                  <li>
                                    Điền <strong>ApiKey</strong> = <code>{acc.api_key_encrypted}</code>
                                  </li>
                                )}
                              </ul>
                            </div>
                          </motion.div>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}

              {/* Create New Account Section */}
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
                      Tên Ví / Tài Khoản (* Bắt buộc)
                    </label>
                    <input
                      className="input-field"
                      placeholder="Ví dụ: The5ers 100k Challenge, Live Account..."
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                      Số dư ban đầu ($)
                    </label>
                    <input
                      className="input-field"
                      type="number"
                      placeholder="100000"
                      value={newBalance}
                      onChange={(e) => setNewBalance(parseFloat(e.target.value) || 0)}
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
                        background: newName.trim() ? 'linear-gradient(135deg, #0284c7, #38bdf8)' : 'var(--surface-3)',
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
                  }}
                >
                  <Plus style={{ width: '1rem', height: '1rem' }} />
                  Tạo Ví Giao Dịch Mới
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
