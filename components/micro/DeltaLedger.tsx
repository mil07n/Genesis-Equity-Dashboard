'use client'

import { useMemo } from 'react'
import { volumeDelta, cumulativeDelta, type OHLCV } from '@/lib/indicators'

interface DeltaLedgerProps {
  candles: OHLCV[]
}

export default function DeltaLedger({ candles }: DeltaLedgerProps) {
  const data = useMemo(() => {
    if (!candles.length) return []
    const deltas = volumeDelta(candles)
    const cumDeltas = cumulativeDelta(candles)
    
    return candles.map((c, i) => {
      const vol = c.volume || 1 // prevent div by 0
      const d = deltas[i]
      const buyVol = (vol + d) / 2
      const sellVol = vol - buyVol
      const imbalance = Math.abs(d) / vol * 100
      
      return {
        time: c.time,
        delta: d,
        cumDelta: cumDeltas[i],
        imbalance,
      }
    }).slice(-20).reverse() // Last 20 candles
  }, [candles])

  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
          <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
          DELTA LEDGER
        </div>
      </div>
      
      <div className="grid px-4 py-2 shrink-0" style={{ gridTemplateColumns: '1.2fr 1fr 1fr 1fr', borderBottom: '1px solid var(--border)' }}>
        {['TIME', 'DELTA', 'CUM. DELTA', 'IMB %'].map((h) => (
          <div key={h} style={{ fontSize: '8px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', fontWeight: 600, textAlign: h === 'TIME' ? 'left' : 'right' }}>
            {h}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {data.length === 0 ? (
           <div className="flex items-center justify-center h-full p-4 text-center" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
             No volume data
           </div>
        ) : (
          data.map((d, i) => {
            const isHighImbalance = d.imbalance > 70
            return (
              <div
                key={i}
                className="grid px-4 py-2 border-b border-border-subtle"
                style={{ 
                  gridTemplateColumns: '1.2fr 1fr 1fr 1fr',
                  backgroundColor: isHighImbalance ? 'rgba(245, 158, 11, 0.05)' : 'transparent' 
                }}
              >
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                  {new Date(d.time * 1000).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit' })}
                </div>
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', fontWeight: 700, textAlign: 'right', color: d.delta >= 0 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                  {d.delta > 0 ? '+' : ''}{(d.delta / 1000).toFixed(1)}k
                </div>
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', textAlign: 'right', color: 'var(--text-primary)' }}>
                  {(d.cumDelta / 1000).toFixed(1)}k
                </div>
                <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', textAlign: 'right', color: isHighImbalance ? 'var(--accent-amber)' : 'var(--text-muted)' }}>
                  {d.imbalance.toFixed(0)}%
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}
