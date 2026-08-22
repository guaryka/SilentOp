'use client'

import { useState, useEffect } from 'react'
import {
  Send,
  CheckCircle2,
  AlertCircle,
  Key,
  RefreshCw,
  FileCode,
  Layers,
  Sparkles,
  ArrowRight,
  Database,
  Globe
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { TradingAccount } from '@/types/supabase'
import { Select } from '@/components/ui/select'

export default function ApiTestPage() {
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [accounts, setAccounts] = useState<TradingAccount[]>([])
  const [selectedAccountId, setSelectedAccountId] = useState<string>('')
  
  const [apiKey, setApiKey] = useState('')
  const [accountNumber, setAccountNumber] = useState('')

  // Test Execution Engine: 'supabase_client' (Trực tiếp qua Supabase SDK - Hoạt động cả trên GitHub Pages) | 'next_api' (Webhook Route)
  const [testEngine, setTestEngine] = useState<'supabase_client' | 'next_api'>('supabase_client')

  // Form State
  const [isBatchMode, setIsBatchMode] = useState(false)
  
  // Single Deal Form
  const [ticket, setTicket] = useState('8849201')
  const [symbol, setSymbol] = useState('EURUSD')
  const [direction, setDirection] = useState<'buy' | 'sell'>('buy')
  const [lots, setLots] = useState(0.5)
  const [openPrice, setOpenPrice] = useState(1.0850)
  const [closePrice, setClosePrice] = useState(1.0890)
  const [profit, setProfit] = useState(200.00)
  const [commission, setCommission] = useState(-3.50)
  const [swap, setSwap] = useState(0.00)
  const [openTime, setOpenTime] = useState(new Date(Date.now() - 3600 * 1000 * 2).toISOString().slice(0, 16))
  const [closeTime, setCloseTime] = useState(new Date().toISOString().slice(0, 16))

  // Custom Raw JSON Batch
  const [rawBatchJson, setRawBatchJson] = useState('')

  // Request & Response state
  const [sending, setSending] = useState(false)
  const [responseStatus, setResponseStatus] = useState<number | null>(null)
  const [responseBody, setResponseBody] = useState<any>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  useEffect(() => {
    async function loadAccounts() {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        setUserId(user.id)
        const { data } = await supabase
          .from('trading_accounts')
          .select('*')
          .eq('user_id', user.id)

        if (data && data.length > 0) {
          setAccounts(data)
          setSelectedAccountId(data[0].id)
          setApiKey(data[0].api_key_encrypted || '')
          setAccountNumber(data[0].account_id || '1002345')
        }
      }
    }
    loadAccounts()
  }, [])

  const handleAccountChange = (accId: string) => {
    setSelectedAccountId(accId)
    const acc = accounts.find(a => a.id === accId)
    if (acc) {
      setApiKey(acc.api_key_encrypted || '')
      setAccountNumber(acc.account_id || '')
    }
  }

  // Load Presets
  const applyPresetWin = () => {
    setIsBatchMode(false)
    setTicket(String(Math.floor(1000000 + Math.random() * 9000000)))
    setSymbol('EURUSD')
    setDirection('buy')
    setLots(1.0)
    setOpenPrice(1.08500)
    setClosePrice(1.09000)
    setProfit(500.00)
    setCommission(-7.00)
    setSwap(0.00)
  }

  const applyPresetLoss = () => {
    setIsBatchMode(false)
    setTicket(String(Math.floor(1000000 + Math.random() * 9000000)))
    setSymbol('XAUUSD')
    setDirection('sell')
    setLots(0.2)
    setOpenPrice(2325.00)
    setClosePrice(2332.50)
    setProfit(-150.00)
    setCommission(-3.00)
    setSwap(-1.20)
  }

  const applyPresetBatch = () => {
    setIsBatchMode(true)
    const t1 = Math.floor(1000000 + Math.random() * 9000000)
    const t2 = Math.floor(1000000 + Math.random() * 9000000)
    const batchData = [
      {
        AccountNumber: accountNumber || '1002345',
        Ticket: String(t1),
        Symbol: 'GBPUSD',
        Direction: 'buy',
        Lots: 0.5,
        OpenPrice: 1.27000,
        ClosePrice: 1.27500,
        Profit: 250.00,
        Commission: -3.50,
        Swap: 0.00,
        OpenTime: new Date(Date.now() - 3600 * 1000 * 4).toISOString(),
        CloseTime: new Date(Date.now() - 3600 * 1000 * 2).toISOString(),
      },
      {
        AccountNumber: accountNumber || '1002345',
        Ticket: String(t2),
        Symbol: 'BTCUSD',
        Direction: 'buy',
        Lots: 0.1,
        OpenPrice: 65000.00,
        ClosePrice: 66200.00,
        Profit: 120.00,
        Commission: -2.00,
        Swap: -0.50,
        OpenTime: new Date(Date.now() - 3600 * 1000 * 6).toISOString(),
        CloseTime: new Date(Date.now() - 3600 * 1000 * 1).toISOString(),
      }
    ]
    setRawBatchJson(JSON.stringify(batchData, null, 2))
  }

  // Calculate pips
  const calculatePips = (sym: string, dir: 'buy' | 'sell', op: number, cp: number): number => {
    if (op === 0 || cp === 0) return 0
    const diff = cp - op
    const mult = dir === 'buy' ? 1 : -1
    if (sym.includes('JPY')) return Number((diff * 100 * mult).toFixed(1))
    if (sym.includes('XAU') || sym.includes('GOLD')) return Number((diff * 10 * mult).toFixed(1))
    return Number((diff * 10000 * mult).toFixed(1))
  }

  // Get current payload
  const getPayload = () => {
    if (isBatchMode) {
      try {
        return JSON.parse(rawBatchJson)
      } catch (e) {
        return { error: 'Invalid JSON in Batch Editor' }
      }
    } else {
      return {
        AccountNumber: accountNumber,
        Ticket: ticket,
        Symbol: symbol,
        Direction: direction,
        Lots: lots,
        OpenPrice: openPrice,
        ClosePrice: closePrice,
        Profit: profit,
        Commission: commission,
        Swap: swap,
        OpenTime: new Date(openTime).toISOString(),
        CloseTime: new Date(closeTime).toISOString(),
      }
    }
  }

  // Handle Execute Test
  const handleExecuteTest = async () => {
    setSending(true)
    setErrorMsg(null)
    setResponseBody(null)
    setResponseStatus(null)

    try {
      const payload = getPayload()
      if (payload.error) {
        setErrorMsg(payload.error)
        setSending(false)
        return
      }

      // Method 1: DIRECT SUPABASE SDK CLIENT (Works everywhere including GitHub Pages!)
      if (testEngine === 'supabase_client') {
        if (!userId) {
          setErrorMsg('Vui lòng đăng nhập để gửi lệnh trực tiếp vào Supabase Database.')
          setSending(false)
          return
        }

        const rawItems = Array.isArray(payload) ? payload : [payload]
        const tradesToUpsert = rawItems.map((item: any, i: number) => {
          const opTime = new Date(item.OpenTime ?? item.openTime ?? Date.now())
          const clTime = new Date(item.CloseTime ?? item.closeTime ?? Date.now())
          const durationMins = Math.max(0, Math.round((clTime.getTime() - opTime.getTime()) / (1000 * 60)))
          const p = Number(item.Profit ?? item.profit ?? 0)
          const c = Number(item.Commission ?? item.commission ?? 0)
          const s = Number(item.Swap ?? item.swap ?? 0)
          const opPrice = Number(item.OpenPrice ?? item.openPrice ?? 0)
          const clPrice = Number(item.ClosePrice ?? item.closePrice ?? 0)
          const dir = String(item.Direction ?? item.direction ?? 'buy').toLowerCase() as 'buy' | 'sell'
          const sym = String(item.Symbol ?? item.symbol ?? 'EURUSD').toUpperCase()

          return {
            user_id: userId,
            account_id: selectedAccountId || null,
            ticket: String(item.Ticket ?? item.ticket ?? `test-${i}-${Date.now()}`),
            symbol: sym,
            direction: dir,
            open_price: opPrice,
            close_price: clPrice,
            lots: Number(item.Lots ?? item.lots ?? 0.01),
            profit: p,
            commission: c,
            swap: s,
            open_time: opTime.toISOString(),
            close_time: clTime.toISOString(),
            pips: calculatePips(sym, dir, opPrice, clPrice),
            duration_minutes: durationMins,
          }
        })

        // Execute Upsert directly using Supabase Client SDK
        const { data, error } = await supabase
          .from('trades')
          .upsert(tradesToUpsert, { onConflict: 'ticket,user_id' })
          .select('id, ticket, symbol, direction, profit, close_time')

        if (error) {
          setResponseStatus(400)
          setErrorMsg(`Supabase Error: ${error.message}`)
          setResponseBody({ success: false, error: error.message })
        } else {
          setResponseStatus(200)
          setResponseBody({
            success: true,
            engine: 'Supabase Direct Client SDK (GitHub Pages Compatible)',
            message: `Lưu thành công ${tradesToUpsert.length} lệnh trực tiếp vào CSDL Supabase!`,
            processed: tradesToUpsert.length,
            insertedData: data,
          })
        }
      } 
      // Method 2: NEXT.JS ROUTE HANDLER (POST /api/v1/deals/closed)
      else {
        const res = await fetch('/api/v1/deals/closed', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-API-Key': apiKey.trim(),
          },
          body: JSON.stringify(payload),
        })

        setResponseStatus(res.status)
        const data = await res.json()
        setResponseBody(data)
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Lỗi gửi dữ liệu')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="scrollable-page" style={{ padding: '0 0.5rem 2rem 0' }}>
      <div className="dashboard-container animate-fade-in" style={{ paddingBottom: '3rem' }}>
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h2 className="dashboard-welcome-title" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <FileCode style={{ color: 'var(--primary-light)' }} />
              Kiểm Thử Thêm Lệnh Giao Dịch (API Test)
            </h2>
            <p className="dashboard-welcome-desc">
              Trang kiểm thử ghi trực tiếp dữ liệu Lệnh vào CSDL Supabase (tương tự như Import Excel/CSV) hoặc gửi qua Webhook Route Handler.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button onClick={applyPresetWin} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Sparkles style={{ width: '0.875rem', height: '0.875rem', color: '#10b981' }} />
              + Lệnh Thắng mẫu
            </button>
            <button onClick={applyPresetLoss} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Sparkles style={{ width: '0.875rem', height: '0.875rem', color: '#ef4444' }} />
              + Lệnh Thua mẫu
            </button>
            <button onClick={applyPresetBatch} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Layers style={{ width: '0.875rem', height: '0.875rem', color: 'var(--primary-light)' }} />
              + Mẫu Batch Sync
            </button>
          </div>
        </div>

        {/* Main Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginTop: '1.5rem' }}>
          {/* Left Form: Parameters */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              ⚙️ 1. Cấu Hình Lệnh Test
            </h3>

            {/* Test Engine Switcher (Supabase SDK vs Next.js API Route) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-light)' }}>
                Phương Thức Thực Thư (Test Engine)
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setTestEngine('supabase_client')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.375rem',
                    padding: '0.625rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: testEngine === 'supabase_client' ? 'rgba(16, 185, 129, 0.15)' : 'var(--surface-2)',
                    border: `1px solid ${testEngine === 'supabase_client' ? '#10b981' : 'var(--border)'}`,
                    color: testEngine === 'supabase_client' ? '#10b981' : 'var(--text-muted)'
                  }}
                >
                  <Database style={{ width: '0.875rem', height: '0.875rem' }} />
                  Supabase Client SDK (Mọi Hosting)
                </button>

                <button
                  type="button"
                  onClick={() => setTestEngine('next_api')}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.375rem',
                    padding: '0.625rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: testEngine === 'next_api' ? 'rgba(124, 58, 237, 0.15)' : 'var(--surface-2)',
                    border: `1px solid ${testEngine === 'next_api' ? '#7c3aed' : 'var(--border)'}`,
                    color: testEngine === 'next_api' ? 'var(--primary-light)' : 'var(--text-muted)'
                  }}
                >
                  <Globe style={{ width: '0.875rem', height: '0.875rem' }} />
                  Next.js Webhook Route Handler
                </button>
              </div>
              <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0, marginTop: '0.25rem' }}>
                {testEngine === 'supabase_client'
                  ? '⚡ Chế độ Supabase Client: Lưu lệnh trực tiếp vào DB giống hệt tính năng Import CSV/Excel (hoạt động 100% trên GitHub Pages & Web).'
                  : '🌐 Chế độ Webhook Route Handler: POST tới /api/v1/deals/closed (dùng cho MT5 Bot EA hoặc Vercel Deployment).'}
              </p>
            </div>

            {/* Account Selector */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
              <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                Tài khoản Giao dịch (Trading Account)
              </label>
              <Select
                value={selectedAccountId}
                onChange={handleAccountChange}
                options={accounts.map(acc => ({
                  value: acc.id,
                  label: `${acc.name} (${acc.platform.toUpperCase()}) - ${acc.account_id || 'Chưa gán số MT5'}`
                }))}
              />
            </div>

            {/* API Key & Account Number */}
            {testEngine === 'next_api' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    X-API-Key Header
                  </label>
                  <input
                    className="input-field"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="sk_live_..."
                    style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                  />
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    AccountNumber (MT5)
                  </label>
                  <input
                    className="input-field"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder="25867240"
                    style={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                  />
                </div>
              </div>
            )}

            {/* Mode Selector */}
            <div style={{ display: 'flex', gap: '1rem', background: 'var(--surface-2)', padding: '0.5rem', borderRadius: 'var(--radius-sm)' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="radio"
                  name="mode"
                  checked={!isBatchMode}
                  onChange={() => setIsBatchMode(false)}
                />
                Single Deal (1 Lệnh Realtime)
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.375rem', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="radio"
                  name="mode"
                  checked={isBatchMode}
                  onChange={() => {
                    setIsBatchMode(true)
                    if (!rawBatchJson) applyPresetBatch()
                  }}
                />
                Batch Array (Nhiều Lệnh)
              </label>
            </div>

            {/* Form Fields for Single Deal */}
            {!isBatchMode ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>PositionId / Ticket</label>
                    <input className="input-field" value={ticket} onChange={(e) => setTicket(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Symbol</label>
                    <input className="input-field" value={symbol} onChange={(e) => setSymbol(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Direction</label>
                    <select
                      className="input-field"
                      value={direction}
                      onChange={(e) => setDirection(e.target.value as any)}
                    >
                      <option value="buy">buy</option>
                      <option value="sell">sell</option>
                    </select>
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Lots (Volume)</label>
                    <input type="number" step="0.01" className="input-field" value={lots} onChange={(e) => setLots(parseFloat(e.target.value) || 0)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>OpenPrice</label>
                    <input type="number" step="0.00001" className="input-field" value={openPrice} onChange={(e) => setOpenPrice(parseFloat(e.target.value) || 0)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>ClosePrice</label>
                    <input type="number" step="0.00001" className="input-field" value={closePrice} onChange={(e) => setClosePrice(parseFloat(e.target.value) || 0)} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Profit ($)</label>
                    <input type="number" step="0.01" className="input-field" value={profit} onChange={(e) => setProfit(parseFloat(e.target.value) || 0)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Commission ($)</label>
                    <input type="number" step="0.01" className="input-field" value={commission} onChange={(e) => setCommission(parseFloat(e.target.value) || 0)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Swap ($)</label>
                    <input type="number" step="0.01" className="input-field" value={swap} onChange={(e) => setSwap(parseFloat(e.target.value) || 0)} />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>OpenTime</label>
                    <input type="datetime-local" className="input-field" value={openTime} onChange={(e) => setOpenTime(e.target.value)} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>CloseTime</label>
                    <input type="datetime-local" className="input-field" value={closeTime} onChange={(e) => setCloseTime(e.target.value)} />
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>RAW Batch JSON Array</label>
                <textarea
                  rows={10}
                  className="input-field"
                  style={{ fontFamily: 'monospace', fontSize: '0.75rem', lineHeight: 1.4 }}
                  value={rawBatchJson}
                  onChange={(e) => setRawBatchJson(e.target.value)}
                />
              </div>
            )}

            {/* Submit Button */}
            <button
              onClick={handleExecuteTest}
              disabled={sending}
              className="btn-import-submit"
              style={{
                marginTop: '0.5rem',
                height: '2.75rem',
                background: testEngine === 'supabase_client' ? 'linear-gradient(135deg, #10b981, #059669)' : 'linear-gradient(135deg, #7c3aed, #a855f7)',
                boxShadow: testEngine === 'supabase_client' ? '0 4px 16px rgba(16, 185, 129, 0.3)' : '0 4px 16px rgba(124, 58, 237, 0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.5rem',
                fontSize: '0.875rem'
              }}
            >
              {sending ? (
                <>
                  <RefreshCw style={{ width: '1rem', height: '1rem', animation: 'spin-slow 1s linear infinite' }} />
                  Đang xử lý dữ liệu...
                </>
              ) : (
                <>
                  <Send style={{ width: '1rem', height: '1rem' }} />
                  {testEngine === 'supabase_client' ? 'Thêm Lệnh Trực Tiếp Vào Supabase (Run Client Test)' : 'Gửi Webhook Test (POST /api/v1/deals/closed)'}
                </>
              )}
            </button>
          </div>

          {/* Right Preview: Payload & Response Output */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Live Payload Preview */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--primary-light)', margin: 0 }}>
                  📄 Live Payload Preview (Dữ liệu Lệnh)
                </h4>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  {testEngine === 'supabase_client' ? 'Supabase JS SDK (.upsert)' : 'POST /api/v1/deals/closed'}
                </span>
              </div>
              <pre style={{
                background: 'rgba(0,0,0,0.4)',
                padding: '0.75rem',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.75rem',
                color: '#a7f3d0',
                maxHeight: '180px',
                overflowY: 'auto',
                fontFamily: 'monospace'
              }}>
                {JSON.stringify(getPayload(), null, 2)}
              </pre>
            </div>

            {/* Server Response Box */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                  📡 Phản Hồi Từ Database / Server (Output)
                </h4>
                {responseStatus && (
                  <span style={{
                    padding: '0.125rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: responseStatus === 200 || responseStatus === 201 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: responseStatus === 200 || responseStatus === 201 ? '#10b981' : '#ef4444',
                    border: `1px solid ${responseStatus === 200 || responseStatus === 201 ? '#10b981' : '#ef4444'}`
                  }}>
                    STATUS {responseStatus}
                  </span>
                )}
              </div>

              {errorMsg && (
                <div className="feedback-alert feedback-alert-danger">
                  <AlertCircle style={{ width: '1rem', height: '1rem', flexShrink: 0 }} />
                  <p>{errorMsg}</p>
                </div>
              )}

              {responseBody ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {responseBody.success && (
                    <div className="feedback-alert feedback-alert-success">
                      <CheckCircle2 style={{ width: '1rem', height: '1rem', flexShrink: 0 }} />
                      <p>{responseBody.message || 'Lưu dữ liệu thành công!'}</p>
                    </div>
                  )}

                  <pre style={{
                    background: 'var(--surface-2)',
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.75rem',
                    color: responseBody.success ? '#93c5fd' : '#fca5a5',
                    border: '1px solid var(--border)',
                    maxHeight: '260px',
                    overflowY: 'auto',
                    fontFamily: 'monospace'
                  }}>
                    {JSON.stringify(responseBody, null, 2)}
                  </pre>
                </div>
              ) : (
                !errorMsg && (
                  <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    <ArrowRight style={{ width: '1.5rem', height: '1.5rem', margin: '0 auto 0.5rem auto', opacity: 0.5 }} />
                    Bấm <strong>"Thêm Lệnh Trực Tiếp Vào Supabase"</strong> để thêm lệnh test và xem phản hồi.
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
