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
  Globe,
  Copy,
  Check
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { TradingAccount } from '@/types/supabase'
import { Select } from '@/components/ui/select'

export default function ApiTestPage() {
  const supabase = createClient()
  const [userId, setUserId] = useState<string | null>(null)
  const [accessToken, setAccessToken] = useState<string>('')
  const [accounts, setAccounts] = useState<TradingAccount[]>([])
  const [selectedAccountId, setSelectedAccountId] = useState<string>('')

  // Supabase Config
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://dhntzdxkzdiakymgbjqg.supabase.co'
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

  // REST API Explorer Controls
  const [method, setMethod] = useState<'GET' | 'POST' | 'PATCH' | 'DELETE'>('POST')
  const [tableEndpoint, setTableEndpoint] = useState<string>('trades?on_conflict=ticket,user_id')
  
  // Single Deal Form State (dùng để sinh JSON payload)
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

  const [useRawJson, setUseRawJson] = useState(false)
  const [rawJsonBody, setRawJsonBody] = useState('')

  // Execution & Response State
  const [sending, setSending] = useState(false)
  const [responseStatus, setResponseStatus] = useState<number | null>(null)
  const [responseHeaders, setResponseHeaders] = useState<Record<string, string>>({})
  const [responseBody, setResponseBody] = useState<any>(null)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [copiedUrl, setCopiedUrl] = useState(false)

  useEffect(() => {
    async function loadSession() {
      const { data: { session } } = await supabase.auth.getSession()
      if (session) {
        setUserId(session.user.id)
        setAccessToken(session.access_token)

        const { data } = await supabase
          .from('trading_accounts')
          .select('*')
          .eq('user_id', session.user.id)

        if (data && data.length > 0) {
          setAccounts(data)
          setSelectedAccountId(data[0].id)
        }
      }
    }
    loadSession()
  }, [])

  // Presets
  const presetGetAccounts = () => {
    setMethod('GET')
    setTableEndpoint('trading_accounts?select=*')
    setUseRawJson(false)
  }

  const presetGetTrades = () => {
    setMethod('GET')
    setTableEndpoint('trades?select=*&order=close_time.desc&limit=10')
    setUseRawJson(false)
  }

  const presetPostTradeWin = () => {
    setMethod('POST')
    setTableEndpoint('trades?on_conflict=ticket,user_id')
    setUseRawJson(false)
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

  const presetPostTradeLoss = () => {
    setMethod('POST')
    setTableEndpoint('trades?on_conflict=ticket,user_id')
    setUseRawJson(false)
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

  const calculatePips = (sym: string, dir: 'buy' | 'sell', op: number, cp: number): number => {
    if (op === 0 || cp === 0) return 0
    const diff = cp - op
    const mult = dir === 'buy' ? 1 : -1
    if (sym.includes('JPY')) return Number((diff * 100 * mult).toFixed(1))
    if (sym.includes('XAU') || sym.includes('GOLD')) return Number((diff * 10 * mult).toFixed(1))
    return Number((diff * 10000 * mult).toFixed(1))
  }

  // Built Payload Object for Supabase REST API
  const getSingleTradePayload = () => {
    const opTime = new Date(openTime)
    const clTime = new Date(closeTime)
    const durationMins = Math.max(0, Math.round((clTime.getTime() - opTime.getTime()) / (1000 * 60)))
    const pipsVal = calculatePips(symbol, direction, openPrice, closePrice)

    return {
      user_id: userId,
      account_id: selectedAccountId || null,
      ticket: ticket,
      symbol: symbol.toUpperCase(),
      direction: direction,
      open_price: openPrice,
      close_price: closePrice,
      lots: lots,
      profit: profit,
      commission: commission,
      swap: swap,
      open_time: opTime.toISOString(),
      close_time: clTime.toISOString(),
      pips: pipsVal,
      duration_minutes: durationMins,
    }
  }

  const getRequestBody = () => {
    if (method === 'GET') return undefined
    if (useRawJson) {
      try {
        return JSON.parse(rawJsonBody)
      } catch (e) {
        return { error: 'Lỗi định dạng JSON' }
      }
    } else {
      return [getSingleTradePayload()]
    }
  }

  const getFullTargetUrl = () => {
    const cleanEndpoint = tableEndpoint.startsWith('/') ? tableEndpoint.substring(1) : tableEndpoint
    return `${supabaseUrl}/rest/v1/${cleanEndpoint}`
  }

  // Execute direct HTTP fetch to Supabase REST API
  const handleExecuteRestFetch = async () => {
    setSending(true)
    setErrorMsg(null)
    setResponseBody(null)
    setResponseStatus(null)

    try {
      const targetUrl = getFullTargetUrl()
      const bodyObj = getRequestBody()

      if (bodyObj && (bodyObj as any).error) {
        setErrorMsg((bodyObj as any).error)
        setSending(false)
        return
      }

      const headers: Record<string, string> = {
        'apikey': anonKey,
        'Authorization': `Bearer ${accessToken || anonKey}`,
        'Content-Type': 'application/json',
      }

      if (method === 'POST' || method === 'PATCH') {
        headers['Prefer'] = 'return=representation'
      }

      const options: RequestInit = {
        method,
        headers,
      }

      if (method !== 'GET' && bodyObj !== undefined) {
        options.body = JSON.stringify(bodyObj)
      }

      const res = await fetch(targetUrl, options)
      setResponseStatus(res.status)

      const headerMap: Record<string, string> = {}
      res.headers.forEach((v, k) => { headerMap[k] = v })
      setResponseHeaders(headerMap)

      const text = await res.text()
      try {
        const json = JSON.parse(text)
        setResponseBody(json)
      } catch (e) {
        setResponseBody(text)
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Lỗi gửi HTTP fetch đến Supabase REST API')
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
              <Database style={{ color: '#10b981' }} />
              Kiểm Thử Supabase REST API Explorer
            </h2>
            <p className="dashboard-welcome-desc">
              Gửi HTTP request trực tiếp tới Supabase REST API Endpoint (<code>{supabaseUrl}/rest/v1/...</code>).
            </p>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button onClick={presetGetAccounts} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Database style={{ width: '0.875rem', height: '0.875rem', color: '#60a5fa' }} />
              GET /trading_accounts
            </button>
            <button onClick={presetGetTrades} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Database style={{ width: '0.875rem', height: '0.875rem', color: '#a78bfa' }} />
              GET /trades
            </button>
            <button onClick={presetPostTradeWin} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Sparkles style={{ width: '0.875rem', height: '0.875rem', color: '#10b981' }} />
              + POST Lệnh Thắng
            </button>
            <button onClick={presetPostTradeLoss} className="btn-secondary" style={{ fontSize: '0.75rem', padding: '0.375rem 0.75rem' }}>
              <Sparkles style={{ width: '0.875rem', height: '0.875rem', color: '#ef4444' }} />
              + POST Lệnh Thua
            </button>
          </div>
        </div>

        {/* URL Target Bar */}
        <div className="card" style={{ marginTop: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.5rem', background: 'var(--surface-2)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-light)' }}>
              🌐 Supabase Target Request URL:
            </span>
            <button
              onClick={() => {
                navigator.clipboard.writeText(getFullTargetUrl())
                setCopiedUrl(true)
                setTimeout(() => setCopiedUrl(false), 2000)
              }}
              style={{ background: 'none', border: 'none', color: copiedUrl ? '#10b981' : 'var(--primary-light)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', fontWeight: 600 }}
            >
              {copiedUrl ? <Check style={{ width: '0.875rem', height: '0.875rem' }} /> : <Copy style={{ width: '0.875rem', height: '0.875rem' }} />}
              {copiedUrl ? 'Copied' : 'Copy Full URL'}
            </button>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value as any)}
              className="input-field"
              style={{ width: '110px', fontWeight: 700, color: method === 'GET' ? '#60a5fa' : (method === 'POST' ? '#10b981' : '#f59e0b') }}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
              <option value="PATCH">PATCH</option>
              <option value="DELETE">DELETE</option>
            </select>

            <div style={{ flex: 1, display: 'flex', alignItems: 'center', background: 'var(--surface-3)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '0 0.75rem', height: '2.5rem' }}>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'monospace' }}>
                {supabaseUrl}/rest/v1/
              </span>
              <input
                value={tableEndpoint}
                onChange={(e) => setTableEndpoint(e.target.value)}
                placeholder="trading_accounts?select=*"
                style={{ flex: 1, background: 'none', border: 'none', color: 'var(--text)', fontFamily: 'monospace', fontSize: '0.8125rem', outline: 'none', paddingLeft: '0.25rem' }}
              />
            </div>
          </div>
        </div>

        {/* Main Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.25rem', marginTop: '1.25rem' }}>
          {/* Left Panel: Request Parameters / Body */}
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h3 style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--text)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
              🛠️ Request Configuration
            </h3>

            {/* Trading Account Selector */}
            {method !== 'GET' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem' }}>
                <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  Gắn với Tài khoản Giao dịch (Trading Account)
                </label>
                <Select
                  value={selectedAccountId}
                  onChange={(val: string) => setSelectedAccountId(val)}
                  options={accounts.map(acc => ({
                    value: acc.id,
                    label: `${acc.name} (${acc.platform.toUpperCase()}) - ${acc.account_id || 'Không có số MT5'}`
                  }))}
                />
              </div>
            )}

            {/* Headers Display */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.375rem', background: 'var(--surface-2)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--primary-light)' }}>
                🔑 Headers Tự Động Đính Kèm:
              </span>
              <div style={{ fontSize: '0.7rem', fontFamily: 'monospace', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                <div><strong>apikey:</strong> {anonKey ? `${anonKey.slice(0, 10)}...` : 'N/A'}</div>
                <div><strong>Authorization:</strong> Bearer {accessToken ? `${accessToken.slice(0, 15)}...` : 'Anon Token'}</div>
                <div><strong>Content-Type:</strong> application/json</div>
                {(method === 'POST' || method === 'PATCH') && <div><strong>Prefer:</strong> return=representation</div>}
              </div>
            </div>

            {/* Request Body (For POST / PATCH) */}
            {method !== 'GET' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-secondary)' }}>
                    Payload Data (Mẫu nhập hoặc RAW JSON)
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      if (!useRawJson) {
                        setRawJsonBody(JSON.stringify([getSingleTradePayload()], null, 2))
                      }
                      setUseRawJson(!useRawJson)
                    }}
                    style={{ background: 'none', border: 'none', color: 'var(--primary-light)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: 600 }}
                  >
                    {useRawJson ? 'Switch to Form Fields' : 'Switch to RAW JSON Editor'}
                  </button>
                </div>

                {!useRawJson ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                      <div>
                        <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Ticket</label>
                        <input className="input-field" value={ticket} onChange={(e) => setTicket(e.target.value)} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Symbol</label>
                        <input className="input-field" value={symbol} onChange={(e) => setSymbol(e.target.value)} />
                      </div>
                      <div>
                        <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Direction</label>
                        <select className="input-field" value={direction} onChange={(e) => setDirection(e.target.value as any)}>
                          <option value="buy">buy</option>
                          <option value="sell">sell</option>
                        </select>
                      </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '0.5rem' }}>
                      <div>
                        <label style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>Lots</label>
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
                  <textarea
                    rows={10}
                    className="input-field"
                    style={{ fontFamily: 'monospace', fontSize: '0.75rem', lineHeight: 1.4 }}
                    value={rawJsonBody}
                    onChange={(e) => setRawJsonBody(e.target.value)}
                  />
                )}
              </div>
            )}

            {/* Execute Button */}
            <button
              onClick={handleExecuteRestFetch}
              disabled={sending}
              className="btn-import-submit"
              style={{
                marginTop: '0.5rem',
                height: '2.75rem',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                boxShadow: '0 4px 16px rgba(16, 185, 129, 0.3)',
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
                  Đang thực thi HTTP Fetch...
                </>
              ) : (
                <>
                  <Send style={{ width: '1rem', height: '1rem' }} />
                  Gửi Request HTTP Fetch ({method} Supabase REST API)
                </>
              )}
            </button>
          </div>

          {/* Right Panel: Output & Live JSON */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {/* Payload Preview */}
            {method !== 'GET' && (
              <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <h4 style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--primary-light)', margin: 0 }}>
                    📄 Request Body Preview
                  </h4>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>JSON Payload</span>
                </div>
                <pre style={{
                  background: 'rgba(0,0,0,0.4)',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '0.75rem',
                  color: '#a7f3d0',
                  maxHeight: '160px',
                  overflowY: 'auto',
                  fontFamily: 'monospace'
                }}>
                  {JSON.stringify(getRequestBody(), null, 2)}
                </pre>
              </div>
            )}

            {/* Server Response Panel */}
            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                <h4 style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--text)', margin: 0 }}>
                  📡 Phản Hồi Từ Supabase REST API
                </h4>
                {responseStatus && (
                  <span style={{
                    padding: '0.125rem 0.5rem',
                    borderRadius: '4px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    background: responseStatus >= 200 && responseStatus < 300 ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)',
                    color: responseStatus >= 200 && responseStatus < 300 ? '#10b981' : '#ef4444',
                    border: `1px solid ${responseStatus >= 200 && responseStatus < 300 ? '#10b981' : '#ef4444'}`
                  }}>
                    HTTP {responseStatus}
                  </span>
                )}
              </div>

              {errorMsg && (
                <div className="feedback-alert feedback-alert-danger">
                  <AlertCircle style={{ width: '1rem', height: '1rem', flexShrink: 0 }} />
                  <p>{errorMsg}</p>
                </div>
              )}

              {responseBody !== null ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  <pre style={{
                    background: 'var(--surface-2)',
                    padding: '1rem',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.75rem',
                    color: responseStatus && responseStatus >= 200 && responseStatus < 300 ? '#93c5fd' : '#fca5a5',
                    border: '1px solid var(--border)',
                    maxHeight: '300px',
                    overflowY: 'auto',
                    fontFamily: 'monospace'
                  }}>
                    {typeof responseBody === 'string' ? responseBody : JSON.stringify(responseBody, null, 2)}
                  </pre>
                </div>
              ) : (
                !errorMsg && (
                  <div style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    <ArrowRight style={{ width: '1.5rem', height: '1.5rem', margin: '0 auto 0.5rem auto', opacity: 0.5 }} />
                    Bấm <strong>"Gửi Request HTTP Fetch"</strong> để kiểm thử trực tiếp REST API Supabase Cloud.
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
