'use client'

interface GeminiBrief {
  headline: string
  sentiment: 'bullish' | 'bearish' | 'neutral'
  sentimentScore: number
  keyThemes: string[]
  marketOutlook: string
  sectorMoves: Array<{ sector: string; direction: 'up' | 'down' | 'neutral'; reason: string }>
  riskFactors: string[]
  actionableInsight: string
}

interface GeminiBriefProps {
  brief: GeminiBrief | null
  loading?: boolean
  error?: string
}

const SENTIMENT_CONFIG = {
  bullish: { color: 'var(--accent-green)', bg: 'rgba(0,255,135,0.08)', label: '↑ BULLISH' },
  bearish: { color: 'var(--accent-red)', bg: 'rgba(255,58,92,0.08)', label: '↓ BEARISH' },
  neutral: { color: 'var(--accent-amber)', bg: 'rgba(245,158,11,0.08)', label: '→ NEUTRAL' },
}

const DIRECTION_ICONS = { up: '▲', down: '▼', neutral: '→' }
const DIRECTION_COLORS = { up: 'var(--accent-green)', down: 'var(--accent-red)', neutral: 'var(--accent-amber)' }

export default function GeminiBrief({ brief, loading, error }: GeminiBriefProps) {
  if (loading) {
    return (
      <div className="h-full flex flex-col gap-2">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-8 rounded-sm animate-pulse" style={{ backgroundColor: 'var(--bg-elevated)' }} />
        ))}
      </div>
    )
  }

  if (error) {
    return (
      <div className="h-full flex items-center justify-center" style={{ color: 'var(--accent-red)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
        {error}
      </div>
    )
  }

  if (!brief) {
    return (
      <div className="h-full flex items-center justify-center" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
        Awaiting news data...
      </div>
    )
  }

  const sentiment = SENTIMENT_CONFIG[brief.sentiment]

  return (
    <div className="h-full overflow-y-auto flex flex-col gap-3" style={{ scrollbarWidth: 'thin' }}>
      {/* Headline + Sentiment */}
      <div className="flex items-start justify-between gap-3">
        <p style={{ fontSize: '12px', color: 'var(--text-primary)', fontFamily: 'var(--font-body)', lineHeight: 1.4, fontWeight: 500 }}>
          {brief.headline}
        </p>
        <span
          className="shrink-0 px-2 py-0.5 rounded-sm text-xs font-bold"
          style={{
            fontSize: '9px',
            fontFamily: 'var(--font-mono)',
            letterSpacing: '0.06em',
            color: sentiment.color,
            backgroundColor: sentiment.bg,
            border: `1px solid ${sentiment.color}30`,
          }}
        >
          {sentiment.label}
        </span>
      </div>

      {/* Sentiment bar */}
      <div>
        <div className="h-1 rounded-full" style={{ backgroundColor: 'var(--bg-elevated)' }}>
          <div
            className="h-full rounded-full transition-all"
            style={{
              width: `${((brief.sentimentScore + 1) / 2) * 100}%`,
              backgroundColor: sentiment.color,
            }}
          />
        </div>
      </div>

      {/* Key themes */}
      <div className="flex flex-wrap gap-1">
        {brief.keyThemes.map((theme) => (
          <span
            key={theme}
            className="px-1.5 py-0.5 rounded-sm"
            style={{
              fontSize: '8px',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-muted)',
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              letterSpacing: '0.04em',
            }}
          >
            {theme.toUpperCase()}
          </span>
        ))}
      </div>

      {/* Market outlook */}
      <p style={{ fontSize: '10px', color: 'var(--text-secondary)', fontFamily: 'var(--font-body)', lineHeight: 1.5 }}>
        {brief.marketOutlook}
      </p>

      {/* Sector moves */}
      {brief.sectorMoves?.length > 0 && (
        <div className="space-y-1">
          {brief.sectorMoves.slice(0, 3).map((s) => (
            <div key={s.sector} className="flex items-center gap-2">
              <span style={{ fontSize: '9px', color: DIRECTION_COLORS[s.direction], fontFamily: 'var(--font-mono)' }}>
                {DIRECTION_ICONS[s.direction]}
              </span>
              <span style={{ fontSize: '9px', color: 'var(--text-primary)', fontFamily: 'var(--font-mono)', fontWeight: 600 }}>
                {s.sector}
              </span>
              <span style={{ fontSize: '9px', color: 'var(--text-muted)', fontFamily: 'var(--font-body)' }}>
                {s.reason}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* Actionable insight */}
      <div
        className="px-3 py-2 rounded-sm"
        style={{
          backgroundColor: 'rgba(59, 130, 246, 0.06)',
          border: '1px solid rgba(59, 130, 246, 0.15)',
        }}
      >
        <div style={{ fontSize: '8px', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em', marginBottom: '3px' }}>
          AI INSIGHT
        </div>
        <p style={{ fontSize: '10px', color: 'var(--text-primary)', fontFamily: 'var(--font-body)', lineHeight: 1.4 }}>
          {brief.actionableInsight}
        </p>
      </div>
    </div>
  )
}
