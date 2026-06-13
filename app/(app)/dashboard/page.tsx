'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { auth, onAuthStateChanged } from '@/lib/firebase'
import { useAppStore } from '@/lib/store'
import NewsMatrix from '@/components/dashboard/NewsMatrix'
import GeminiBrief from '@/components/dashboard/GeminiBrief'
import TickerSelect from '@/components/ui/TickerSelect'

// Dynamically import chart to avoid SSR issues (Canvas API)
const CandlestickChart = dynamic(() => import('@/components/charts/CandlestickChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
      Initializing chart engine...
    </div>
  ),
})

const INTERVALS = [
  { label: '1D', value: '1d', period: '1y' },
  { label: '1W', value: '1wk', period: '5y' },
  { label: '1M', value: '1mo', period: 'max' },
  { label: '5m', value: '5m', period: '5d' },
  { label: '15m', value: '15m', period: '60d' },
]

export default function DashboardPage() {
  const { selectedTicker, setSelectedTicker, quickWatch, addQuickWatch, removeQuickWatch } = useAppStore()
  const [dbPortfolio, setDbPortfolio] = useState<any[]>([])

  const [interval, setInterval] = useState(INTERVALS[0])
  const [candles, setCandles] = useState<any[]>([])
  const [marketMeta, setMarketMeta] = useState<{ regularMarketPrice?: number; previousClose?: number } | null>(null)
  const [chartLoading, setChartLoading] = useState(false)

  const [newsItems, setNewsItems] = useState<any[]>([])
  const [newsLoading, setNewsLoading] = useState(false)

  const [brief, setBrief] = useState<any | null>(null)
  const [briefLoading, setBriefLoading] = useState(false)
  const [briefError, setBriefError] = useState<string>('')
  const [qwTicker, setQwTicker] = useState('')

  const [searchTicker, setSearchTicker] = useState(selectedTicker)

  // Fetch OHLCV data
  const fetchMarket = useCallback(async (ticker: string, iv: typeof INTERVALS[0]) => {
    setChartLoading(true)
    try {
      const res = await fetch(`/api/market?ticker=${encodeURIComponent(ticker)}&interval=${iv.value}&period=${iv.period}`)
      const data = await res.json()
      if (data.candles) {
        setCandles(data.candles)
        setMarketMeta({ regularMarketPrice: data.regularMarketPrice, previousClose: data.previousClose })
      }
    } catch {
      // silent — chart stays empty
    } finally {
      setChartLoading(false)
    }
  }, [])

  // Fetch news
  const fetchNews = useCallback(async () => {
    setNewsLoading(true)
    try {
      const res = await fetch('/api/news')
      const data = await res.json()
      if (data.items) setNewsItems(data.items)
    } catch {}
    finally { setNewsLoading(false) }
  }, [])

  // Fetch Gemini brief (after news loaded)
  const fetchBrief = useCallback(async (items: any[]) => {
    if (!items.length) return
    setBriefLoading(true)
    setBriefError('')
    try {
      const res = await fetch('/api/gemini', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newsItems: items, portfolio: dbPortfolio }),
      })
      const data = await res.json()
      if (data.brief) setBrief(data.brief)
      else setBriefError(data.error || data.detail || 'Could not generate brief')
    } catch {
      setBriefError('AI service unavailable')
    } finally {
      setBriefLoading(false)
    }
  }, [dbPortfolio])

  // Get auth token helper
  const getToken = (): Promise<string | null> => {
    return new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, (user) => {
        unsub()
        if (!user) resolve(null)
        else resolve(user.getIdToken())
      })
    })
  }

  // Fetch portfolio
  const fetchPortfolio = useCallback(async () => {
    try {
      const token = await getToken()
      if (!token) return
      const res = await fetch('/api/portfolio', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.entries) setDbPortfolio(data.entries)
    } catch (e) {}
  }, [])

  // Initial load
  useEffect(() => {
    fetchMarket(selectedTicker, interval)
    fetchNews()
    fetchPortfolio()
  }, [])

  // Trigger Gemini brief once news is available
  useEffect(() => {
    if (newsItems.length > 0 && !brief) {
      fetchBrief(newsItems)
    }
  }, [newsItems])

  // Re-fetch on ticker/interval change
  useEffect(() => {
    fetchMarket(selectedTicker, interval)
  }, [selectedTicker, interval])

  // Price change calculation
  const priceChange = marketMeta?.regularMarketPrice && marketMeta?.previousClose
    ? marketMeta.regularMarketPrice - marketMeta.previousClose
    : null
  const pricePct = priceChange && marketMeta?.previousClose
    ? (priceChange / marketMeta.previousClose) * 100
    : null
  const isUp = (pricePct ?? 0) >= 0

  const handleTickerSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const t = searchTicker.trim().toUpperCase()
    if (t) {
      setSelectedTicker(t)
    }
  }

  return (
    <div className="h-full flex flex-col fade-up" style={{ padding: '12px', gap: '10px' }}>

      {/* ── Top row: Chart + Right panels ── */}
      <div className="flex gap-3" style={{ flex: 1, minHeight: 0 }}>

        {/* Chart panel */}
        <div
          className="flex flex-col rounded-sm overflow-hidden"
          style={{ flex: '0 0 65%', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          {/* Chart header */}
          <div
            className="flex items-center justify-between shrink-0"
            style={{ padding: '6px 16px', borderBottom: '1px solid var(--border)' }}
          >
            <div className="flex items-center gap-3">
              {/* Ticker search */}
              <form onSubmit={handleTickerSearch} className="flex items-center gap-2">
                <TickerSelect
                  value={searchTicker}
                  onChange={(val) => setSearchTicker(val)}
                  inputStyle={{ width: '120px' }}
                />
              </form>

              {marketMeta?.regularMarketPrice && (
                <div className="flex items-center gap-2">
                  <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--text-primary)' }}>
                    ₹{marketMeta.regularMarketPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                  {pricePct !== null && (
                    <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                      {isUp ? '▲' : '▼'} {Math.abs(pricePct).toFixed(2)}%
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Interval switcher */}
            <div className="flex gap-1">
              {INTERVALS.map((iv) => {
                const active = iv.value === interval.value
                return (
                  <button
                    key={iv.value}
                    onClick={() => setInterval(iv)}
                    className="rounded-sm transition-all"
                    style={{
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 700,
                      letterSpacing: '0.04em',
                      color: active ? 'var(--accent-green)' : 'var(--text-muted)',
                      backgroundColor: active ? 'rgba(0,255,135,0.08)' : 'transparent',
                      border: `1px solid ${active ? 'rgba(0,255,135,0.25)' : 'var(--border)'}`,
                      cursor: 'pointer'
                    }}
                    id={`interval-${iv.value}`}
                  >
                    {iv.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Chart canvas */}
          <div className="flex-1 min-h-0">
            <CandlestickChart ticker={selectedTicker} candles={candles} loading={chartLoading} />
          </div>
        </div>

        {/* Right panels */}
        <div className="flex flex-col gap-3" style={{ flex: '0 0 35%' }}>
          {/* Portfolio summary */}
          <div
            className="rounded-sm p-4"
            style={{ flex: 1, backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <div
              className="mb-4 tracking-widest flex items-center gap-2"
              style={{ fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}
            >
              <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
              PORTFOLIO PERFORMANCE
            </div>

            {dbPortfolio.length === 0 ? (
              <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                No positions yet — add assets in Portfolio
              </p>
            ) : (
              <div className="space-y-3">
                {[
                  {
                    label: 'TOTAL VALUE',
                    value: `₹${dbPortfolio.reduce((s, p) => s + (p.current_price ?? p.avg_buy_price) * p.shares, 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
                    delta: null,
                  },
                  {
                    label: 'UNREALIZED P&L',
                    value: (() => {
                      const pnl = dbPortfolio.reduce((s, p) => s + ((p.current_price ?? p.avg_buy_price) - p.avg_buy_price) * p.shares, 0)
                      return `${pnl >= 0 ? '+' : ''}₹${Math.abs(pnl).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`
                    })(),
                    delta: null,
                    up: dbPortfolio.reduce((s, p) => s + ((p.current_price ?? p.avg_buy_price) - p.avg_buy_price) * p.shares, 0) >= 0,
                  },
                ].map((row) => (
                  <div key={row.label} className="flex items-center justify-between">
                    <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em' }}>{row.label}</span>
                    <span
                      style={{
                        fontSize: '13px',
                        fontFamily: 'var(--font-mono)',
                        fontWeight: 700,
                        color: row.up !== undefined ? (row.up ? 'var(--accent-green)' : 'var(--accent-red)') : 'var(--text-primary)',
                      }}
                    >
                      {row.value}
                    </span>
                  </div>
                ))}

                {/* Mini holdings list */}
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '8px' }}>
                  {dbPortfolio.slice(0, 4).map((pos) => (
                    <div
                      key={pos.id}
                      className="flex items-center justify-between py-1 cursor-pointer"
                      onClick={() => setSelectedTicker(pos.ticker)}
                      style={{ borderBottom: '1px solid var(--border-subtle)' }}
                      title={`View ${pos.ticker} chart`}
                    >
                      <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 600 }}>
                        {pos.ticker.replace('.NS', '').replace('.BO', '')}
                      </span>
                      <span
                        style={{
                          fontSize: '10px',
                          fontFamily: 'var(--font-mono)',
                          color: (pos.current_price ?? pos.avg_buy_price) >= pos.avg_buy_price ? 'var(--accent-green)' : 'var(--accent-red)',
                        }}
                      >
                        ₹{Number(pos.current_price ?? pos.avg_buy_price).toFixed(2)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Watchlist quick-add */}
          <div
            className="rounded-sm p-4"
            style={{ flex: 1, backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <div
              className="mb-3 tracking-widest flex items-center gap-2"
              style={{ fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}
            >
              <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
              QUICK WATCH
            </div>
            <div className="space-y-1 flex flex-col h-full">
              {quickWatch.map((w) => (
                <div key={w.ticker} className="flex items-center gap-1 group">
                  <button
                    onClick={() => { setSelectedTicker(w.ticker); setSearchTicker(w.ticker) }}
                    className="flex-1 flex items-center justify-between px-2 py-1.5 rounded-sm transition-colors"
                    style={{
                      backgroundColor: selectedTicker === w.ticker ? 'rgba(0,255,135,0.06)' : 'transparent',
                      border: `1px solid ${selectedTicker === w.ticker ? 'rgba(0,255,135,0.2)' : 'var(--border)'}`,
                    }}
                    id={`watchlist-${w.ticker}`}
                  >
                    <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: selectedTicker === w.ticker ? 'var(--accent-green)' : 'var(--text-primary)', fontWeight: 600 }}>
                      {w.name}
                    </span>
                    <span style={{ fontSize: '8px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>
                      {w.ticker}
                    </span>
                  </button>
                  <button 
                    onClick={() => removeQuickWatch(w.ticker)}
                    className="px-2 py-1 rounded-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-elevated"
                    style={{ border: '1px solid var(--border)', fontSize: '14px', color: 'var(--accent-red)' }}
                  >
                    ✕
                  </button>
                </div>
              ))}
              <div className="mt-auto pt-2" style={{ borderTop: '1px solid var(--border)' }}>
                <form 
                  onSubmit={(e) => {
                    e.preventDefault()
                    const fd = new FormData(e.currentTarget)
                    const name = fd.get('name') as string
                    if (name && qwTicker) {
                      addQuickWatch(qwTicker, name)
                      e.currentTarget.reset()
                      setQwTicker('')
                    }
                  }}
                  className="flex items-center gap-2"
                >
                  <input name="name" placeholder="Name" required className="flex-1 bg-transparent px-2 py-1.5 outline-none rounded-sm" style={{ border: '1px solid var(--border)', fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }} />
                  <TickerSelect
                    name="ticker"
                    value={qwTicker}
                    onChange={(val) => setQwTicker(val)}
                    placeholder="TICKER.NS"
                    className="flex-1 rounded-sm"
                    inputStyle={{ border: '1px solid var(--border)', fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', padding: '4px 6px', fontWeight: 400 }}
                  />
                  <button type="submit" className="px-3 py-1.5 rounded-sm transition-colors hover:bg-hover text-accent-green" style={{ border: '1px solid var(--border)', fontSize: '12px', fontFamily: 'var(--font-mono)', backgroundColor: 'var(--bg-elevated)', fontWeight: 'bold' }}>+</button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Bottom row: News + Gemini Brief ── */}
      <div className="flex gap-3" style={{ height: '220px', minHeight: '220px' }}>

        {/* News */}
        <div
          className="rounded-sm p-4 flex flex-col overflow-hidden"
          style={{ flex: '0 0 55%', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <div className="flex items-center justify-between mb-3 shrink-0">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
              <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
              LIVE MARKET NEWS
            </div>
            <button
              onClick={fetchNews}
              style={{ fontSize: '10px', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)', padding: '4px 8px', backgroundColor: 'var(--bg-elevated)', borderRadius: '4px', border: '1px solid var(--border)' }}
              id="refresh-news-btn"
              className="hover:bg-hover transition-colors"
            >
              ↻ REFRESH
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <NewsMatrix items={newsItems} loading={newsLoading} />
          </div>
        </div>

        {/* Gemini AI Brief */}
        <div
          className="rounded-sm p-4 flex flex-col overflow-hidden"
          style={{ flex: '0 0 45%', backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
        >
          <div className="flex items-center gap-2 mb-3 shrink-0">
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
              <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
              GEMINI AI BRIEF
            </div>
            <span
              className="px-1.5 py-0.5 rounded-sm"
              style={{ backgroundColor: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)', fontSize: '8px', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)' }}
            >
              FLASH 1.5
            </span>
            <button
              onClick={() => fetchBrief(newsItems)}
              style={{ fontSize: '10px', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)', marginLeft: 'auto', padding: '4px 8px', backgroundColor: 'var(--bg-elevated)', borderRadius: '4px', border: '1px solid var(--border)' }}
              id="refresh-brief-btn"
              className="hover:bg-hover transition-colors"
            >
              ↻ REGENERATE
            </button>
          </div>
          <div className="flex-1 min-h-0 overflow-hidden">
            <GeminiBrief brief={brief} loading={briefLoading} error={briefError} />
          </div>
        </div>
      </div>
    </div>
  )
}
