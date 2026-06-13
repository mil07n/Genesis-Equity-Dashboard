'use client'

import { useState, useEffect, useCallback } from 'react'
import { auth, onAuthStateChanged } from '@/lib/firebase'
import { useAppStore } from '@/lib/store'
import TickerSelect from '@/components/ui/TickerSelect'

interface DbEntry {
  id: string
  ticker: string
  display_name: string
  shares: string
  avg_buy_price: string
  purchase_date: string
  current_price?: number
}

interface AddFormState {
  ticker: string
  displayName: string
  shares: string
  avgBuyPrice: string
  purchaseDate: string
}

const INITIAL_FORM: AddFormState = {
  ticker: '',
  displayName: '',
  shares: '',
  avgBuyPrice: '',
  purchaseDate: new Date().toISOString().split('T')[0],
}

export default function PortfolioPage() {
  const { setSelectedTicker } = useAppStore()
  const [entries, setEntries] = useState<DbEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [addOpen, setAddOpen] = useState(false)
  const [form, setForm] = useState<AddFormState>(INITIAL_FORM)
  const [formLoading, setFormLoading] = useState(false)
  const [formError, setFormError] = useState('')
  const [currentPrices, setCurrentPrices] = useState<Record<string, number>>({})

  // Get auth token helper
  const getToken = (): Promise<string | null> => {
    return new Promise((resolve) => {
      const unsub = onAuthStateChanged(auth, async (user) => {
        unsub()
        if (!user) resolve(null)
        else resolve(await user.getIdToken())
      })
    })
  }

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    try {
      const token = await getToken()
      if (!token) { setLoading(false); return }
      const res = await fetch('/api/portfolio', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.entries) setEntries(data.entries)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch current prices for all held tickers
  const fetchPrices = useCallback(async (tickers: string[]) => {
    const unique = [...new Set(tickers)]
    const results: Record<string, number> = {}
    await Promise.all(
      unique.map(async (ticker) => {
        try {
          const res = await fetch(`/api/market?ticker=${encodeURIComponent(ticker)}&interval=1d&period=5d`)
          const data = await res.json()
          if (data.regularMarketPrice) results[ticker] = data.regularMarketPrice
        } catch {}
      })
    )
    setCurrentPrices(results)
  }, [])

  useEffect(() => {
    fetchEntries()
  }, [fetchEntries])

  useEffect(() => {
    if (entries.length > 0) {
      fetchPrices(entries.map((e) => e.ticker))
    }
  }, [entries, fetchPrices])

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormLoading(true)
    setFormError('')
    try {
      const token = await getToken()
      if (!token) throw new Error('Not authenticated')
      const res = await fetch('/api/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          ticker: form.ticker.toUpperCase(),
          displayName: form.displayName || form.ticker.toUpperCase(),
          shares: parseFloat(form.shares),
          avgBuyPrice: parseFloat(form.avgBuyPrice),
          purchaseDate: form.purchaseDate,
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Failed to add')
      setForm(INITIAL_FORM)
      setAddOpen(false)
      fetchEntries()
    } catch (err: any) {
      setFormError(err.message)
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    const token = await getToken()
    if (!token) return
    await fetch(`/api/portfolio?id=${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  // Derived KPIs
  const totalInvested = entries.reduce((s, e) => s + Number(e.avg_buy_price) * Number(e.shares), 0)
  const totalValue = entries.reduce((s, e) => {
    const price = currentPrices[e.ticker] ?? Number(e.avg_buy_price)
    return s + price * Number(e.shares)
  }, 0)
  const totalPnL = totalValue - totalInvested
  const totalPnLPct = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0

  const inputStyle = {
    width: '100%',
    padding: '6px 10px',
    backgroundColor: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: '2px',
    color: 'var(--text-primary)',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    outline: 'none',
  }

  return (
    <div className="h-full flex flex-col fade-up" style={{ padding: '12px', gap: '10px' }}>

      {/* ── KPI Grid ── */}
      <div className="grid grid-cols-4 gap-3" style={{ minHeight: '90px' }}>
        {[
          { label: 'TOTAL INVESTED', value: `₹${totalInvested.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'var(--text-primary)' },
          { label: 'MARKET VALUE', value: `₹${totalValue.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: 'var(--text-primary)' },
          { label: 'UNREALIZED P&L', value: `${totalPnL >= 0 ? '+' : ''}₹${Math.abs(totalPnL).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, color: totalPnL >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' },
          { label: 'RETURN %', value: `${totalPnLPct >= 0 ? '+' : ''}${totalPnLPct.toFixed(2)}%`, color: totalPnLPct >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-sm p-4 flex flex-col justify-between"
            style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: 'var(--text-primary)', fontFamily: 'var(--font-display)', letterSpacing: '0.1em', fontWeight: 700 }}>
              <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
              {kpi.label}
            </div>
            <div style={{ fontSize: '20px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: kpi.color, letterSpacing: '-0.02em' }}>
              {kpi.value}
            </div>
          </div>
        ))}
      </div>

      {/* ── Holdings Table ── */}
      <div
        className="flex-1 flex flex-col rounded-sm overflow-hidden"
        style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)' }}
      >
        {/* Table header */}
        <div
          className="flex items-center justify-between px-4 py-2 shrink-0"
          style={{ borderBottom: '1px solid var(--border)' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
            <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
            HOLDINGS — {entries.length} POSITIONS
          </div>
          <button
            onClick={() => setAddOpen(!addOpen)}
            id="add-position-btn"
            className="px-3 py-1 rounded-sm transition-colors"
            style={{
              fontSize: '9px',
              fontFamily: 'var(--font-mono)',
              fontWeight: 700,
              letterSpacing: '0.06em',
              color: '#000',
              backgroundColor: 'var(--accent-green)',
            }}
          >
            + ADD POSITION
          </button>
        </div>

        {/* Add form (inline slide-down) */}
        {addOpen && (
          <form
            onSubmit={handleAdd}
            className="grid grid-cols-6 gap-2 px-4 py-3 shrink-0"
            style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--bg-elevated)' }}
          >
            <TickerSelect
              value={form.ticker}
              onChange={(val) => setForm({ ...form, ticker: val })}
              placeholder="TICKER.NS"
              inputStyle={inputStyle}
            />
            <input style={inputStyle} placeholder="Display name" value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} id="form-name" />
            <input style={inputStyle} placeholder="Shares" type="number" step="0.001" value={form.shares} onChange={(e) => setForm({ ...form, shares: e.target.value })} required id="form-shares" />
            <input style={inputStyle} placeholder="Avg buy ₹" type="number" step="0.01" value={form.avgBuyPrice} onChange={(e) => setForm({ ...form, avgBuyPrice: e.target.value })} required id="form-price" />
            <input style={inputStyle} type="date" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} required id="form-date" />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={formLoading}
                style={{ flex: 1, fontSize: '10px', fontFamily: 'var(--font-mono)', fontWeight: 700, backgroundColor: 'var(--accent-green)', color: '#000', borderRadius: '2px', opacity: formLoading ? 0.6 : 1 }}
                id="form-submit"
              >
                {formLoading ? '...' : 'ADD'}
              </button>
              <button
                type="button"
                onClick={() => { setAddOpen(false); setFormError('') }}
                style={{ flex: 1, fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)', border: '1px solid var(--border)', borderRadius: '2px' }}
              >
                ✕
              </button>
            </div>
            {formError && (
              <div className="col-span-6" style={{ fontSize: '10px', color: 'var(--accent-red)', fontFamily: 'var(--font-mono)' }}>
                {formError}
              </div>
            )}
          </form>
        )}

        {/* Column headers */}
        <div
          className="grid px-4 py-2 shrink-0"
          style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1fr 60px', borderBottom: '1px solid var(--border)' }}
        >
          {['TICKER', 'SHARES', 'AVG COST', 'CMP', 'INVESTED', 'VALUE', 'P&L', ''].map((h) => (
            <div key={h} style={{ fontSize: '8px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', fontWeight: 600 }}>
              {h}
            </div>
          ))}
        </div>

        {/* Rows */}
        <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
          {loading ? (
            <div className="flex items-center justify-center h-full" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
              Loading positions...
            </div>
          ) : entries.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-2">
              <div style={{ fontSize: '24px', opacity: 0.3 }}>◎</div>
              <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>No positions yet. Click + ADD POSITION above.</p>
            </div>
          ) : (
            entries.map((entry) => {
              const cmp = currentPrices[entry.ticker] ?? Number(entry.avg_buy_price)
              const invested = Number(entry.avg_buy_price) * Number(entry.shares)
              const value = cmp * Number(entry.shares)
              const pnl = value - invested
              const pnlPct = (pnl / invested) * 100
              const isUp = pnl >= 0

              return (
                <div
                  key={entry.id}
                  className="grid px-4 py-2.5 transition-colors group cursor-pointer"
                  style={{ gridTemplateColumns: '2fr 1fr 1fr 1fr 1fr 1fr 1fr 60px', borderBottom: '1px solid var(--border-subtle)' }}
                  onClick={() => setSelectedTicker(entry.ticker)}
                >
                  <div>
                    <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 700 }}>{entry.display_name}</div>
                    <div style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>{entry.ticker}</div>
                  </div>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>{Number(entry.shares).toFixed(2)}</div>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-muted)' }}>₹{Number(entry.avg_buy_price).toFixed(2)}</div>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>₹{cmp.toFixed(2)}</div>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>₹{invested.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                  <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>₹{value.toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</div>
                  <div>
                    <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: isUp ? 'var(--accent-green)' : 'var(--accent-red)', fontWeight: 700 }}>
                      {isUp ? '+' : ''}₹{Math.abs(pnl).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                    </div>
                    <div style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: isUp ? 'var(--accent-green-dim)' : 'var(--accent-red-dim)' }}>
                      {isUp ? '+' : ''}{pnlPct.toFixed(2)}%
                    </div>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(entry.id) }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ fontSize: '10px', color: 'var(--accent-red)', fontFamily: 'var(--font-mono)' }}
                    id={`delete-${entry.id}`}
                  >
                    ✕
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
