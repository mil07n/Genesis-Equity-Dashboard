'use client'

interface BacktestResultsProps {
  metrics: {
    winRate: number
    totalTrades: number
    profitFactor: number
    maxDrawdownPct: number
    sharpeRatio: number
    avgWinLoss: number
  } | null
  signal: string
  confidence: number
}

export default function BacktestResults({ metrics, signal, confidence }: BacktestResultsProps) {
  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div className="flex items-center justify-between shrink-0" style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px' }}>
        <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.14em', fontWeight: 700 }}>
          BACKTEST RESULTS (HOLD-OUT)
        </span>
        {signal && (
          <div className="flex items-center gap-2">
            <span style={{ fontSize: '9px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>SIGNAL:</span>
            <span style={{ 
              fontSize: '11px', fontFamily: 'var(--font-display)', fontWeight: 700, letterSpacing: '0.1em',
              color: signal === 'BUY' ? 'var(--accent-green)' : signal === 'SELL' ? 'var(--accent-red)' : 'var(--accent-amber)' 
            }}>
              {signal}
            </span>
          </div>
        )}
      </div>

      <div className="flex-1 p-4 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {!metrics ? (
          <div className="flex items-center justify-center h-full" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
            Run forecast to view backtest metrics
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4">
            
            {/* Win Rate */}
            <div className="flex flex-col gap-1 p-3 rounded-sm" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>WIN RATE</span>
              <span style={{ fontSize: '18px', fontFamily: 'var(--font-mono)', color: metrics.winRate > 50 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {metrics.winRate.toFixed(1)}%
              </span>
            </div>

            {/* Profit Factor */}
            <div className="flex flex-col gap-1 p-3 rounded-sm" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>PROFIT FACTOR</span>
              <span style={{ fontSize: '18px', fontFamily: 'var(--font-mono)', color: metrics.profitFactor >= 1.5 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                {metrics.profitFactor.toFixed(2)}
              </span>
            </div>

            {/* Max Drawdown */}
            <div className="flex flex-col gap-1 p-3 rounded-sm" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>MAX DRAWDOWN</span>
              <span style={{ fontSize: '18px', fontFamily: 'var(--font-mono)', color: metrics.maxDrawdownPct < 15 ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                -{metrics.maxDrawdownPct.toFixed(1)}%
              </span>
            </div>

            {/* Sharpe */}
            <div className="flex flex-col gap-1 p-3 rounded-sm" style={{ border: '1px solid var(--border-subtle)', backgroundColor: 'var(--bg-elevated)' }}>
              <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>SHARPE RATIO</span>
              <span style={{ fontSize: '18px', fontFamily: 'var(--font-mono)', color: metrics.sharpeRatio >= 1 ? 'var(--accent-green)' : 'var(--text-primary)' }}>
                {metrics.sharpeRatio.toFixed(2)}
              </span>
            </div>

            {/* Confidence */}
            <div className="col-span-2 mt-2">
              <div className="flex justify-between items-end mb-1">
                <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.1em' }}>MODEL CONFIDENCE</span>
                <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--accent-blue)' }}>{(confidence * 100).toFixed(0)}%</span>
              </div>
              <div className="w-full h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: 'var(--border)' }}>
                <div 
                  className="h-full transition-all duration-1000"
                  style={{ width: `${confidence * 100}%`, backgroundColor: 'var(--accent-blue)' }}
                />
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  )
}
