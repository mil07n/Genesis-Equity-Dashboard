'use client'

import { useState } from 'react'
import dynamic from 'next/dynamic'
import ModelControls from '@/components/ml/ModelControls'
import BacktestResults from '@/components/ml/BacktestResults'

const ForecastChart = dynamic(() => import('@/components/ml/ForecastChart'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-surface" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
      Initializing Forecast Engine...
    </div>
  ),
})

export default function MLLabPage() {
  const [loading, setLoading] = useState(false)
  const [candles, setCandles] = useState<any[]>([])
  const [forecast, setForecast] = useState<any[]>([])
  const [metrics, setMetrics] = useState<any>(null)
  const [signal, setSignal] = useState('')
  const [confidence, setConfidence] = useState(0)
  const [ticker, setTicker] = useState('')

  const handleRunForecast = async (config: { ticker: string, model: string, lookback: number, features: string[] }) => {
    setLoading(true)
    setTicker(config.ticker)
    try {
      // 1. Fetch market data for chart rendering
      const marketRes = await fetch(`/api/market?ticker=${encodeURIComponent(config.ticker)}&interval=1d&period=1y`)
      const marketData = await marketRes.json()
      if (marketData.candles) setCandles(marketData.candles)

      // 2. Fetch ML prediction
      const mlRes = await fetch('/api/ml', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config)
      })
      const mlData = await mlRes.json()
      
      if (mlData.forecast) {
        setForecast(mlData.forecast)
        setMetrics(mlData.backtest)
        setSignal(mlData.signal)
        setConfidence(mlData.confidence)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="h-full flex flex-col fade-up p-3 gap-3">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2 bg-surface border border-border rounded-sm shrink-0">
        <span style={{ fontSize: '13px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--text-primary)', letterSpacing: '0.1em' }}>
          ML LAB
        </span>
      </div>

      <div className="flex gap-3 flex-1 min-h-0">
        {/* Left Sidebar: Controls */}
        <div style={{ flex: '0 0 25%', minWidth: '240px' }}>
          <ModelControls onRunForecast={handleRunForecast} loading={loading} />
        </div>

        {/* Right Section: Chart + Results */}
        <div className="flex flex-col gap-3 flex-1 min-w-0">
          
          <div className="flex-1 min-h-0 border border-border rounded-sm overflow-hidden bg-surface">
            <ForecastChart ticker={ticker} candles={candles} forecast={forecast} loading={loading} />
          </div>

          <div style={{ flex: '0 0 35%', minHeight: '180px' }}>
            <BacktestResults metrics={metrics} signal={signal} confidence={confidence} />
          </div>

        </div>
      </div>
    </div>
  )
}
