'use client'

import { useState } from 'react'
import { Check, Copy, Pencil, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useAccount } from '@/lib/context/AccountContext'
import { Modal } from '@/components/ui/Modal'
import { cn, formatCurrency } from '@/lib/utils'
import type { TradingAccount } from '@/types/supabase'

type Platform = TradingAccount['platform']

const PLATFORMS: { value: Platform; label: string }[] = [
  { value: 'the5er_mt5', label: 'The5ers' },
  { value: 'ftmo', label: 'FTMO' },
]

const platformLabel = (p: Platform) => PLATFORMS.find((x) => x.value === p)?.label ?? 'Other'

function friendlyError(err: { code?: string; message: string }) {
  if (err.code === '23514') return 'FTMO isn’t enabled in the database yet. Run migration 005_platform_ftmo.sql.'
  return err.message
}

type Dialog = { kind: 'add' } | { kind: 'edit'; account: TradingAccount } | { kind: 'created'; account: TradingAccount } | null

/* -------------------------------------------------------------------------- */

export function AccountsPage() {
  const { accounts, loading, reloadAccounts } = useAccount()
  const [dialog, setDialog] = useState<Dialog>(null)
  const close = () => setDialog(null)

  return (
    <div className="page">
      <div className="page-head">
        <div>
          <h1 className="page-title">Accounts</h1>
          <p className="page-sub">Copy an account’s ID into your EA to send its trades here.</p>
        </div>
        {accounts.length > 0 && (
          <button className="btn btn-accent" onClick={() => setDialog({ kind: 'add' })}>
            <Plus /> Add account
          </button>
        )}
      </div>

      {loading ? (
        <div className="panel panel-empty">
          <div className="spinner" />
        </div>
      ) : accounts.length === 0 ? (
        <div className="panel panel-empty">
          <p className="empty-title">Add your first account</p>
          <p className="empty-sub">You’ll get an Account ID to paste into your EA.</p>
          <button className="btn btn-accent" onClick={() => setDialog({ kind: 'add' })}>
            <Plus /> Add account
          </button>
        </div>
      ) : (
        <div className="panel acct-table">
          <div className="acct-row acct-row-head">
            <span>Account</span>
            <span>Account ID</span>
            <span className="right">Starting balance</span>
            <span />
          </div>
          {accounts.map((a) => (
            <div key={a.id} className="acct-row">
              <div className="acct-name">
                <strong>{a.name}</strong>
                <span className="tag">{platformLabel(a.platform)}</span>
              </div>
              <CopyField value={a.account_id ?? ''} />
              <span className="right num acct-balance" data-label="Starting balance">
                {formatCurrency(Number(a.starting_balance))}
              </span>
              <button className="btn btn-ghost btn-sm acct-edit-btn" onClick={() => setDialog({ kind: 'edit', account: a })}>
                <Pencil /> Edit
              </button>
            </div>
          ))}
        </div>
      )}

      {dialog?.kind === 'add' && (
        <AccountForm
          onClose={close}
          onSaved={(account) => {
            reloadAccounts()
            setDialog({ kind: 'created', account })
          }}
        />
      )}
      {dialog?.kind === 'edit' && (
        <AccountForm
          account={dialog.account}
          onClose={close}
          onSaved={() => {
            reloadAccounts()
            close()
          }}
        />
      )}
      {dialog?.kind === 'created' && <CreatedDialog account={dialog.account} onClose={close} />}
    </div>
  )
}

/* -------------------------------------------------------------------------- */

function AccountForm({
  account,
  onClose,
  onSaved,
}: {
  account?: TradingAccount
  onClose: () => void
  onSaved: (account: TradingAccount) => void
}) {
  const isEdit = !!account
  const [name, setName] = useState(account?.name ?? '')
  const [platform, setPlatform] = useState<Platform>(account?.platform ?? 'the5er_mt5')
  const [balance, setBalance] = useState(String(account?.starting_balance ?? 100000))
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const table = () => createClient().from('trading_accounts')

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const startingBalance = Number(balance)
    if (!name.trim()) return setError('Give the account a name.')
    if (!Number.isFinite(startingBalance) || startingBalance < 0) return setError('Starting balance must be a positive number.')

    setBusy(true)
    setError(null)
    const fields = { name: name.trim(), platform, starting_balance: startingBalance }

    let result
    if (isEdit) {
      result = await table().update(fields).eq('id', account.id).select().single()
    } else {
      const { data: { user } } = await createClient().auth.getUser()
      if (!user) {
        setBusy(false)
        return setError('Your session expired. Sign in again.')
      }
      result = await table()
        .insert({ ...fields, user_id: user.id, status: 'active', account_id: crypto.randomUUID() })
        .select()
        .single()
    }

    setBusy(false)
    if (result.error) return setError(friendlyError(result.error))
    onSaved(result.data)
  }

  const remove = async () => {
    if (!account) return
    setBusy(true)
    const { error } = await table().delete().eq('id', account.id)
    setBusy(false)
    if (error) return setError(friendlyError(error))
    onSaved(account)
  }

  return (
    <Modal title={isEdit ? 'Edit account' : 'Add account'} onClose={onClose}>
      <form className="modal-form" onSubmit={save} noValidate>
        {error && <div className="alert">{error}</div>}

        <label className="field">
          <span className="field-label">Name</span>
          <input
            className="input input-plain"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. The5ers 100k"
            autoFocus
          />
        </label>

        <div className="field">
          <span className="field-label">Prop firm</span>
          <div className="choice" role="radiogroup" aria-label="Prop firm">
            {PLATFORMS.map((p) => (
              <button
                key={p.value}
                type="button"
                role="radio"
                aria-checked={platform === p.value}
                className={cn('choice-btn', platform === p.value && 'choice-active')}
                onClick={() => setPlatform(p.value)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <label className="field">
          <span className="field-label">Starting balance</span>
          <input
            className="input input-plain"
            type="number"
            min={0}
            step="any"
            value={balance}
            onChange={(e) => setBalance(e.target.value)}
          />
        </label>

        {isEdit && (
          <div className="field">
            <span className="field-label">Account ID</span>
            <CopyField value={account.account_id ?? ''} wide />
          </div>
        )}

        {isEdit && (
          <div className="danger-zone">
            {confirmDelete ? (
              <div className="confirm">
                <p>Delete this account and all of its trades? This can’t be undone.</p>
                <div className="confirm-actions">
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => setConfirmDelete(false)}>Cancel</button>
                  <button type="button" className="btn btn-danger btn-sm" onClick={remove} disabled={busy}>Delete</button>
                </div>
              </div>
            ) : (
              <button type="button" className="btn btn-ghost btn-sm danger" onClick={() => setConfirmDelete(true)}>
                Delete account
              </button>
            )}
          </div>
        )}

        <div className="modal-actions">
          <button type="button" className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-accent" disabled={busy}>
            {busy ? <span className="spinner spinner-sm" /> : isEdit ? 'Save changes' : 'Add account'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

/* -------------------------------------------------------------------------- */

function CreatedDialog({ account, onClose }: { account: TradingAccount; onClose: () => void }) {
  return (
    <Modal
      title="Account added"
      onClose={onClose}
      footer={
        <button className="btn btn-accent" onClick={onClose}>
          Done
        </button>
      }
    >
      <p className="modal-text">
        Paste this Account ID into your EA for <strong>{account.name}</strong>. Keep it private: anyone with it can send
        trades to this account.
      </p>
      <div className="big-copy">
        <CopyField value={account.account_id ?? ''} wide />
      </div>
    </Modal>
  )
}

/* -------------------------------------------------------------------------- */

function CopyField({ value, wide }: { value: string; wide?: boolean }) {
  const [copied, setCopied] = useState(false)
  if (!value) return <span className="copy-field muted">—</span>

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {}
  }

  return (
    <button
      type="button"
      className={cn('copy-field', wide && 'copy-field-wide', copied && 'is-copied')}
      onClick={copy}
      title="Copy Account ID"
      data-label="Account ID"
    >
      <code>{value}</code>
      <span className="copy-hint">
        {copied ? <><Check /> Copied</> : <><Copy /> Copy</>}
      </span>
    </button>
  )
}
