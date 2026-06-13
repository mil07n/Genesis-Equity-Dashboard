'use client'

interface TogglePanelProps {
  toggles: Record<string, boolean>
  onToggle: (key: string, value: boolean) => void
}

const TOGGLE_CONFIG = [
  { key: 'ema20', label: 'EMA 20', color: '#3b82f6' },
  { key: 'ema50', label: 'EMA 50', color: '#f59e0b' },
  { key: 'ema200', label: 'EMA 200', color: '#a855f7' },
  { key: 'bos', label: 'Break of Structure (BOS)', color: '#00ff87' },
  { key: 'choch', label: 'Change of Character', color: '#f59e0b' },
]

export default function TogglePanel({ toggles, onToggle }: TogglePanelProps) {
  return (
    <div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '2px', height: '100%', display: 'flex', flexDirection: 'column' }}>
      <div style={{ borderBottom: '1px solid var(--border)', padding: '12px 16px' }}>
        <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.14em', fontWeight: 700 }}>
          OVERLAY CONTROLS
        </span>
      </div>
      <div className="p-4 flex flex-col gap-3">
        {TOGGLE_CONFIG.map(({ key, label, color }) => (
          <label key={key} className="flex items-center justify-between cursor-pointer group">
            <div className="flex items-center gap-2">
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: color }} />
              <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--text-primary)' }}>
                {label}
              </span>
            </div>
            <div
              className="relative w-8 h-4 rounded-full transition-colors"
              style={{ backgroundColor: toggles[key] ? 'var(--accent-green)' : 'var(--bg-elevated)', border: '1px solid var(--border)' }}
            >
              <div
                className="absolute top-0.5 left-0.5 bg-white rounded-full transition-transform"
                style={{
                  width: '10px',
                  height: '10px',
                  transform: toggles[key] ? 'translateX(16px)' : 'translateX(0)',
                }}
              />
            </div>
            <input
              type="checkbox"
              className="hidden"
              checked={!!toggles[key]}
              onChange={(e) => onToggle(key, e.target.checked)}
            />
          </label>
        ))}
      </div>
    </div>
  )
}
