'use client'

import { useState, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { useAppStore } from '@/lib/store'
import TickerSelect from '@/components/ui/TickerSelect'
import VPVRPanel from '@/components/micro/VPVRPanel'
import DeltaLedger from '@/components/micro/DeltaLedger'
import HealthScore from '@/components/micro/HealthScore'

const CandlestickChart = dynamic(() => import('@/components/charts/CandlestickChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-surface" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
      Initializing Microstructure Engine...
    </div>
  ),
})

const INTERVALS = [
  { label: '5m', value: '5m', period: '5d' },
  { label: '15m', value: '15m', period: '60d' },
  { label: '1H', value: '1h', period: '1y' },
  { label: '1D', value: '1d', period: '2y' },
]

export default function MicroPage() {
  const { selectedTicker, setSelectedTicker } = useAppStore()
  const [interval, setInterval] = useState(INTERVALS[1]) // Default 15m for microstructure
  const [searchTicker, setSearchTicker] = useState(selectedTicker)
  
  const [candles, setCandles] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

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

      {/* Top Row: Microstructure Panels */}
      <div className="flex gap-3" style={{ height: '35%', minHeight: '200px' }}>
        <div style={{ flex: '0 0 40%' }}>
          <VPVRPanel candles={candles} />
        </div>
        <div style={{ flex: '0 0 30%' }}>
          <DeltaLedger candles={candles} />
        </div>
        <div style={{ flex: '0 0 30%' }}>
          <HealthScore candles={candles} />
        </div>
      </div>

      {/* Bottom Row: Full Width Chart */}
      <div className="flex-1 min-h-0 border border-border rounded-sm overflow-hidden bg-surface">
        <CandlestickChart ticker={selectedTicker} candles={candles} loading={loading} />
      </div>
    </div>
  )
}
