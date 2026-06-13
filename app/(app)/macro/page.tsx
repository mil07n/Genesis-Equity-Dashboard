'use client'

import { useState, useEffect, useCallback, useMemo } from 'react'
import dynamic from 'next/dynamic'
import { useAppStore } from '@/lib/store'
import TickerSelect from '@/components/ui/TickerSelect'
import TogglePanel from '@/components/macro/TogglePanel'
import EventLog from '@/components/macro/EventLog'
import { ema, detectBOS, detectChoCh, detectFVG, detectOrderBlocks, detectLiquidityPools } from '@/lib/indicators'

const MacroOverlayChart = dynamic(() => import('@/components/macro/MacroOverlayChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-surface" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
      Initializing Macro Engine...
    </div>
  ),
})

const INTERVALS = [
  { label: '1D', value: '1d', period: '2y' },
  { label: '1W', value: '1wk', period: '5y' },
  { label: '1M', value: '1mo', period: 'max' },
  { label: '15m', value: '15m', period: '60d' },
]

export default function MacroPage() {
  const { selectedTicker, setSelectedTicker } = useAppStore()
  const [interval, setInterval] = useState(INTERVALS[0])
  const [searchTicker, setSearchTicker] = useState(selectedTicker)
  
  const [candles, setCandles] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  
  const [toggles, setToggles] = useState<Record<string, boolean>>({
    ema20: false,
    ema50: false,
    ema200: false,
    bos: true,
    choch: true,
  })

  const handleToggle = (key: string, value: boolean) => {
    setToggles(prev => ({ ...prev, [key]: value }))
  }

  const fetchMarket = useCallback(async (ticker: string, iv: typeof INTERVALS[0]) => {
    setLoading(true)
    try {
      const res = await fetch(`/api/market?ticker=${encodeURIComponent(ticker)}&interval=${iv.value}&period=${iv.period}`)
      const data = await res.json()
      if (data.candles) setCandles(data.candles)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMarket(selectedTicker, interval)
  }, [selectedTicker, interval, fetchMarket])

  // Compute overlays
  const overlays = useMemo(() => {
    if (!candles.length) return {
      ema20: [], ema50: [], ema200: [], bos: [], choch: [], fvg: [], ob: [], liquidity: []
    }
    
    const closes = candles.map(c => c.close)
    return {
      ema20: ema(closes, 20),
      ema50: ema(closes, 50),
      ema200: ema(closes, 200),
      bos: detectBOS(candles),
      choch: detectChoCh(candles),
      fvg: detectFVG(candles),
      ob: detectOrderBlocks(candles),
      liquidity: detectLiquidityPools(candles, 10),
    }
  }, [candles])

  // Aggregate event log
  const eventLog = useMemo(() => {
    const events: Array<{ time: number, type: string, price: number, direction: 'bullish'|'bearish' }> = []
    overlays.bos.forEach(b => events.push({ time: b.time, type: 'BOS', price: b.level, direction: b.type }))
    overlays.choch.forEach(c => events.push({ time: c.time, type: 'ChoCh', price: c.level, direction: c.type }))
    overlays.fvg.forEach(f => events.push({ time: f.time, type: 'FVG', price: f.top, direction: f.type }))
    overlays.ob.forEach(o => events.push({ time: o.time, type: 'OB', price: o.top, direction: o.type }))
    
    return events.sort((a, b) => a.time - b.time)
  }, [overlays])

  const handleTickerSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const t = searchTicker.trim().toUpperCase()
    if (t) setSelectedTicker(t)
  }

  return (
    <div className="h-full flex flex-col fade-up p-3 gap-3">
      {/* Header */}
      <div className="flex items-center justify-between bg-surface rounded-sm shrink-0" style={{ padding: '6px 16px', border: '1px solid var(--border)' }}>
        <form onSubmit={handleTickerSearch} className="flex items-center gap-2">
          <TickerSelect
            value={searchTicker}
            onChange={(val) => setSearchTicker(val)}
            inputStyle={{ width: '120px' }}
          />
        </form>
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
                  fontSize: '12px', fontFamily: 'var(--font-mono)', fontWeight: 700, letterSpacing: '0.05em',
                  color: active ? 'var(--accent-green)' : 'var(--text-muted)',
                  backgroundColor: active ? 'rgba(0,255,135,0.08)' : 'transparent',
                  border: `1px solid ${active ? 'rgba(0,255,135,0.25)' : 'var(--border)'}`,
                  cursor: 'pointer'
                }}
              >
                {iv.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Main Layout */}
      <div className="flex gap-3 flex-1 min-h-0">
        {/* Chart */}
        <div className="flex flex-col border border-border rounded-sm overflow-hidden" style={{ flex: '0 0 70%' }}>
          <MacroOverlayChart
            ticker={selectedTicker}
            candles={candles}
            loading={loading}
            toggles={toggles}
            overlays={overlays}
          />
        </div>

        {/* Right Sidebar */}
        <div className="flex flex-col gap-3" style={{ flex: '0 0 30%' }}>
          <div style={{ flex: '0 0 40%' }}>
             <TogglePanel toggles={toggles} onToggle={handleToggle} />
          </div>
          <div style={{ flex: '1 1 auto', minHeight: 0 }}>
             <EventLog events={eventLog} />
          </div>
        </div>
      </div>
    </div>
  )
}
