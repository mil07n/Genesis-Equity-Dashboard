'use client'

import { useState, useEffect } from 'react'
import TickerSelect from '@/components/ui/TickerSelect'

interface ModelControlsProps {
  onRunForecast: (config: { ticker: string, model: string, lookback: number, features: string[] }) => void
  loading: boolean
}

const FEATURES = [
  { id: 'rsi', label: 'RSI Momentum' },
  { id: 'ema', label: 'EMA Crossover' },
  { id: 'vol', label: 'Volume Delta' },
  { id: 'atr', label: 'ATR Volatility' },
  { id: 'vwap', label: 'VWAP Distance' },
]

export default function ModelControls({ onRunForecast, loading }: ModelControlsProps) {
  const [ticker, setTicker] = useState('RELIANCE.NS')
  const [model, setModel] = useState('linear')
  const [lookback, setLookback] = useState(100)
  const [features, setFeatures] = useState<string[]>(['rsi', 'ema'])

  // Auto-run forecast on mount and when parameters change
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      onRunForecast({ ticker: ticker.toUpperCase(), model, lookback, features })
    }, 400) // Debounce slightly, especially for slider
    return () => clearTimeout(timeoutId)
  }, [ticker, model, lookback, features])

  const handleToggle = (id: string) => {
    setFeatures(prev => prev.includes(id) ? prev.filter(f => f !== id) : [...prev, id])
  }

  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
          <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
          MODEL CONFIGURATION
        </div>
      </div>

      <div className="flex-1 p-4 flex flex-col gap-5 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        
        {/* Asset */}
        <div className="flex flex-col gap-2">
          <label style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>TARGET ASSET</label>
          <TickerSelect
            value={ticker}
            onChange={(val) => setTicker(val)}
            placeholder="TICKER.NS"
          />
        </div>

        {/* Model */}
        <div className="flex flex-col gap-2">
          <label style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>ALGORITHM</label>
          <div className="flex flex-col gap-1.5">
            {[
              { id: 'linear', label: 'Linear Regression' },
              { id: 'rf', label: 'Random Forest (Edge)' },
              { id: 'lstm', label: 'LSTM Neural Net' }
            ].map(m => (
              <label key={m.id} className="flex items-center gap-2 cursor-pointer group">
                <div className="relative w-3 h-3 rounded-full border border-border flex items-center justify-center transition-colors">
                  {model === m.id && <div className="w-1.5 h-1.5 rounded-full bg-accent-green" style={{ backgroundColor: 'var(--accent-green)' }} />}
                </div>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: model === m.id ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {m.label}
                </span>
                <input type="radio" name="model" value={m.id} checked={model === m.id} onChange={(e) => setModel(e.target.value)} className="hidden" />
              </label>
            ))}
          </div>
        </div>

        {/* Lookback */}
        <div className="flex flex-col gap-2">
          <div className="flex justify-between items-end">
            <label style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>TRAINING LOOKBACK</label>
            <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--accent-blue)' }}>{lookback} DAYS</span>
          </div>
          <input
            type="range"
            min="30" max="365" step="5"
            value={lookback}
            onChange={(e) => setLookback(Number(e.target.value))}
            className="w-full h-1 bg-elevated rounded-full appearance-none outline-none"
            style={{ accentColor: 'var(--accent-blue)' }}
          />
        </div>

        {/* Features */}
        <div className="flex flex-col gap-2">
          <label style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>FEATURE ENGINEERING</label>
          <div className="flex flex-col gap-1.5">
            {FEATURES.map(f => (
              <label key={f.id} className="flex items-center gap-2 cursor-pointer group">
                <div 
                  className="w-3 h-3 rounded-sm flex items-center justify-center transition-colors"
                  style={{ border: '1px solid var(--border)', backgroundColor: features.includes(f.id) ? 'var(--accent-blue)' : 'transparent' }}
                >
                  {features.includes(f.id) && <span style={{ fontSize: '8px', color: '#000' }}>✓</span>}
                </div>
                <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: features.includes(f.id) ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                  {f.label}
                </span>
                <input type="checkbox" className="hidden" checked={features.includes(f.id)} onChange={() => handleToggle(f.id)} />
              </label>
            ))}
          </div>
        </div>

        {/* Submit */}
        <div className="mt-auto pt-4">
          <button
            onClick={() => onRunForecast({ ticker: ticker.toUpperCase(), model, lookback, features })}
            disabled={loading}
            className="w-full py-2.5 rounded-sm transition-all"
            style={{
              backgroundColor: 'var(--accent-green)',
              color: '#000',
              fontFamily: 'var(--font-display)',
              fontSize: '11px',
              fontWeight: 700,
              letterSpacing: '0.1em',
              opacity: loading ? 0.6 : 1
            }}
          >
            {loading ? 'RUNNING INFERENCE...' : 'RUN FORECAST'}
          </button>
        </div>
      </div>
    </div>
  )
}
