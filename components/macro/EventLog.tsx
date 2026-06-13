'use client'

interface EventLogProps {
  events: Array<{
    time: number
    type: string
    price: number
    direction: 'bullish' | 'bearish'
  }>
}

export default function EventLog({ events }: EventLogProps) {
  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px', flexShrink: 0 }}>
        <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.14em', fontWeight: 700 }}>
          EVENT LOG
        </span>
      </div>
      
      {/* Table Headers */}
      <div
        className="grid px-4 py-2 shrink-0"
        style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr', borderBottom: '1px solid var(--border)' }}
      >
        {['TIME', 'TYPE', 'PRICE', 'DIR'].map((h) => (
          <div key={h} style={{ fontSize: '8px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', fontWeight: 600 }}>
            {h}
          </div>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
        {events.length === 0 ? (
           <div className="flex items-center justify-center h-full p-4 text-center" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
             No structural events detected
           </div>
        ) : (
          events.slice().reverse().map((e, i) => (
            <div
              key={i}
              className="grid px-4 py-2 hover:bg-hover transition-colors"
              style={{ gridTemplateColumns: '1fr 1fr 1fr 1fr', borderBottom: '1px solid var(--border-subtle)' }}
            >
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                {new Date(e.time * 1000).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })}
              </div>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)', fontWeight: 700 }}>
                {e.type}
              </div>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {e.price.toFixed(2)}
              </div>
              <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: e.direction === 'bullish' ? 'var(--accent-green)' : 'var(--accent-red)' }}>
                {e.direction.toUpperCase()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
