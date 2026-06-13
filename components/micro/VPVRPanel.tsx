'use client'

import { useMemo } from 'react'
import { volumeProfile, type OHLCV } from '@/lib/indicators'

interface VPVRPanelProps {
  candles: OHLCV[]
}

export default function VPVRPanel({ candles }: VPVRPanelProps) {
  const profile = useMemo(() => volumeProfile(candles, 40), [candles])

  const { maxVolume, pocIndex, valueArea } = useMemo(() => {
    if (!profile.length) return { maxVolume: 0, pocIndex: -1, valueArea: new Set<number>() }
    
    let maxV = 0
    let poc = -1
    let totalVolume = 0
    
    profile.forEach((p, i) => {
      totalVolume += p.volume
      if (p.volume > maxV) {
        maxV = p.volume
        poc = i
      }
    })

    // Value Area: approx 70% of total volume centered around POC
    const targetVA = totalVolume * 0.7
    let currentVA = profile[poc].volume
    const va = new Set<number>([poc])
    
    let up = poc + 1
    let down = poc - 1
    
    while (currentVA < targetVA && (up < profile.length || down >= 0)) {
      const vUp = up < profile.length ? profile[up].volume : -1
      const vDown = down >= 0 ? profile[down].volume : -1
      
      if (vUp > vDown && vUp !== -1) {
        va.add(up)
        currentVA += vUp
        up++
      } else if (vDown !== -1) {
        va.add(down)
        currentVA += vDown
        down--
      } else {
        break
      }
    }

    return { maxVolume: maxV, pocIndex: poc, valueArea: va }
  }, [profile])

  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
          <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
          VOLUME PROFILE (VPVR)
        </div>
      </div>
      <div className="flex-1 p-4 flex flex-col justify-end min-h-0 overflow-hidden relative">
        {profile.length === 0 ? (
          <div className="flex items-center justify-center h-full" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
            No volume data
          </div>
        ) : (
          profile.map((p, i) => {
            const widthPct = maxVolume > 0 ? (p.volume / maxVolume) * 100 : 0
            const isPOC = i === pocIndex
            const inVA = valueArea.has(i)
            
            return (
              <div key={i} className="flex items-center relative" style={{ flex: '1 1 auto', minHeight: '2px', marginTop: '1px' }}>
                {/* Price Label (sparse) */}
                {i % 4 === 0 && (
                  <div className="absolute left-0 z-10" style={{ fontSize: '8px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    {p.price.toFixed(1)}
                  </div>
                )}
                {/* Bar */}
                <div 
                  className="absolute right-0 h-full transition-all"
                  style={{ 
                    width: `${widthPct}%`, 
                    backgroundColor: p.type === 'bull' ? 'var(--accent-green)' : 'var(--accent-red)',
                    opacity: isPOC ? 0.8 : inVA ? 0.4 : 0.15 
                  }}
                />
                {/* POC Highlight */}
                {isPOC && (
                  <div className="absolute left-0 right-0 h-px bg-white z-20" style={{ top: '50%', opacity: 0.5 }} />
                )}
              </div>
            )
          }).reverse() // Reverse so highest price is at the top
        )}
      </div>
    </div>
  )
}
