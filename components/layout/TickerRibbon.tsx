'use client'

import { useState, useEffect } from 'react'
import { useAppStore } from '@/lib/store'

interface TickerData {
  symbol: string
  name: string
  price: number
  change: number
  changePct: number
}

const WATCH_TICKERS = ['^NSEI', '^BSESN', 'RELIANCE.NS', 'TCS.NS', 'INFY.NS', 'HDFCBANK.NS']

const MOCK_TICKERS: TickerData[] = [
  { symbol: '^NSEI', name: 'Nifty 50', price: 24324.45, change: 112.30, changePct: 0.46 },
  { symbol: '^BSESN', name: 'Sensex', price: 80218.37, change: 345.72, changePct: 0.43 },
  { symbol: 'RELIANCE.NS', name: 'Reliance', price: 0, change: 0, changePct: 0 },
  { symbol: 'TCS.NS', name: 'TCS', price: 0, change: 0, changePct: 0 },
  { symbol: 'INFY.NS', name: 'Infosys', price: 0, change: 0, changePct: 0 },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank', price: 0, change: 0, changePct: 0 },
]

export default function TickerRibbon() {
  const { quickWatch } = useAppStore()
  const [tickers, setTickers] = useState<TickerData[]>([])

  useEffect(() => {
    let isMounted = true
    const fetchTickers = async () => {
      try {
        const symbolsToWatch = ['^NSEI', '^BSESN', ...quickWatch.map(w => w.ticker)]
        const results = await Promise.all(
          symbolsToWatch.map(async (ticker) => {
            const res = await fetch(`/api/market?ticker=${encodeURIComponent(ticker)}&interval=1d&period=1d`)
            if (!res.ok) throw new Error('Fetch failed')
            const data = await res.json()
            return {
              symbol: ticker,
              name: MOCK_TICKERS.find(m => m.symbol === ticker)?.name || ticker.replace('.NS', '').replace('^', ''),
              price: data.regularMarketPrice || 0,
              change: (data.regularMarketPrice || 0) - (data.previousClose || 0),
              changePct: data.previousClose ? (((data.regularMarketPrice || 0) - data.previousClose) / data.previousClose) * 100 : 0
            }
          })
        )
        if (isMounted) setTickers(results)
      } catch (err) {
        console.error('TickerRibbon fetch error:', err)
      }
    }
    fetchTickers()
    const intervalId = setInterval(fetchTickers, 60000) // Poll every 60s
    return () => {
      isMounted = false
      clearInterval(intervalId)
    }
  }, [quickWatch])

  // Duplicate for seamless loop
  const doubled = tickers.length > 0 ? [...tickers, ...tickers, ...tickers] : []

  return (
    <div
      className="w-full overflow-hidden border-b"
      style={{
        height: '32px',
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="ticker-track h-full flex items-center gap-8 px-4">
        {doubled.map((t, i) => {
          const isUp = t.change >= 0
          return (
            <span
              key={`${t.symbol}-${i}`}
              className="flex items-center gap-2 shrink-0"
            >
              <span
                className="font-display text-xs font-semibold tracking-wider"
                style={{ color: 'var(--text-muted)', fontSize: '10px', letterSpacing: '0.08em' }}
              >
                {t.name}
              </span>
              <span
                className="data-mono font-semibold"
                style={{ color: 'var(--text-primary)', fontSize: '11px' }}
              >
                {t.price.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span
                className="data-mono text-xs flex items-center gap-0.5"
                style={{ color: isUp ? 'var(--accent-green)' : 'var(--accent-red)', fontSize: '10px' }}
              >
                <span>{isUp ? '▲' : '▼'}</span>
                <span>{Math.abs(t.changePct).toFixed(2)}%</span>
              </span>
              <span style={{ color: 'var(--border-accent)', fontSize: '10px' }}>·</span>
            </span>
          )
        })}
      </div>
    </div>
  )
}
