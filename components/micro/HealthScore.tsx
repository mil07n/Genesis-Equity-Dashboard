'use client'

import { useMemo } from 'react'
import { ema, rsi, atr, volumeDelta, detectChoCh, type OHLCV } from '@/lib/indicators'

interface HealthScoreProps {
  candles: OHLCV[]
}

export default function HealthScore({ candles }: HealthScoreProps) {
  const { totalScore, components } = useMemo(() => {
    if (candles.length < 50) return { totalScore: 0, components: [] }
    
    const closes = candles.map(c => c.close)
    const ema20 = ema(closes, 20)
    const ema50 = ema(closes, 50)
    const rsi14 = rsi(closes, 14)
    const atr14 = atr(candles, 14)
    const deltas = volumeDelta(candles)
    const chochs = detectChoCh(candles)

    const last = closes.length - 1
    
    // 1. Trend Strength (0-25 pts)
    let trendScore = 0
    if (ema20[last] > ema50[last] && closes[last] > ema20[last]) trendScore = 25
    else if (ema20[last] > ema50[last]) trendScore = 15
    else if (closes[last] > ema20[last]) trendScore = 10

    // 2. Momentum (0-20 pts)
    let momScore = 0
    const currentRsi = rsi14[last]
    if (currentRsi > 40 && currentRsi < 70) momScore = 20
    else if (currentRsi >= 70) momScore = 10 // overbought but strong
    else if (currentRsi > 30) momScore = 5

    // 3. Volume Confirmation (0-20 pts)
    let volScore = 0
    const priceUp = closes[last] > closes[last - 1]
    const deltaUp = deltas[last] > 0
    if (priceUp === deltaUp) volScore = 20
    else if (Math.abs(deltas[last]) < Math.abs(deltas[last-1])) volScore = 10 // weak divergence

    // 4. Structural Integrity (0-20 pts)
    let structScore = 20
    const recentChochs = chochs.filter(c => c.time >= candles[candles.length - 10].time)
    if (recentChochs.length > 0) {
      if (recentChochs[recentChochs.length - 1].type === 'bearish') structScore = 0
      else structScore = 20 // bullish choch is good
    }

    // 5. Volatility (0-15 pts)
    let volaScore = 0
    const currentAtr = atr14[last]
    const atrPct = (currentAtr / closes[last]) * 100
    if (atrPct > 0.5 && atrPct < 2.5) volaScore = 15 // normal range
    else if (atrPct <= 0.5) volaScore = 5 // too quiet
    else volaScore = 0 // extremely volatile

    const total = trendScore + momScore + volScore + structScore + volaScore

    return {
      totalScore: total,
      components: [
        { label: 'Trend', value: trendScore, max: 25 },
        { label: 'Momentum', value: momScore, max: 20 },
        { label: 'Volume', value: volScore, max: 20 },
        { label: 'Structure', value: structScore, max: 20 },
        { label: 'Volatility', value: volaScore, max: 15 },
      ]
    }
  }, [candles])

  const getColor = (score: number) => {
    if (score >= 66) return 'var(--accent-green)'
    if (score >= 36) return 'var(--accent-amber)'
    return 'var(--accent-red)'
  }

  const scoreColor = getColor(totalScore)

  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', fontFamily: 'var(--font-display)', color: 'var(--text-primary)', letterSpacing: '0.1em', fontWeight: 700 }}>
          <div style={{ width: '4px', height: '12px', backgroundColor: 'var(--accent-green)', borderRadius: '2px' }} />
          HEALTH SCORE
        </div>
      </div>

      <div className="flex-1 p-4 flex flex-col items-center justify-center gap-6 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        
        {/* Composite Gauge */}
        <div className="relative w-32 h-32 flex flex-col items-center justify-center shrink-0">
          <svg className="absolute inset-0 w-full h-full transform -rotate-90">
            <circle
              cx="64" cy="64" r="56"
              fill="none"
              stroke="var(--bg-elevated)"
              strokeWidth="12"
            />
            <circle
              cx="64" cy="64" r="56"
              fill="none"
              stroke={scoreColor}
              strokeWidth="12"
              strokeDasharray={`${(totalScore / 100) * 351.8} 351.8`}
              className="transition-all duration-1000 ease-out"
              strokeLinecap="round"
            />
          </svg>
          <div className="flex flex-col items-center z-10 mt-2">
            <span style={{ fontSize: '36px', fontFamily: 'var(--font-mono)', fontWeight: 700, color: scoreColor, lineHeight: 1 }}>
              {totalScore}
            </span>
            <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-display)', letterSpacing: '0.1em' }}>
              OUT OF 100
            </span>
          </div>
        </div>

        {/* Component Bars */}
        <div className="w-full flex flex-col gap-3">
          {components.map(c => (
            <div key={c.label} className="flex flex-col gap-1">
              <div className="flex justify-between items-end">
                <span style={{ fontSize: '9px', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>{c.label}</span>
                <span style={{ fontSize: '9px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)' }}>{c.value}/{c.max}</span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <div 
                  className="h-full transition-all"
                  style={{ width: `${(c.value / c.max) * 100}%`, backgroundColor: getColor((c.value / c.max) * 100) }}
                />
              </div>
            </div>
          ))}
        </div>
        
      </div>
    </div>
  )
}
