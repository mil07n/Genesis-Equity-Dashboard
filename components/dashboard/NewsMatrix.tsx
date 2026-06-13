'use client'

interface NewsItem {
  title: string
  link: string
  pubDate: string
  description: string
  source: string
}

interface NewsMatrixProps {
  items: NewsItem[]
  loading?: boolean
}

function timeAgo(dateStr: string): string {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  return `${Math.floor(hrs / 24)}d ago`
}

export default function NewsMatrix({ items, loading }: NewsMatrixProps) {
  if (loading) {
    return (
      <div className="h-full flex flex-col gap-2 pt-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="h-10 rounded-sm animate-pulse"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          />
        ))}
      </div>
    )
  }

  if (!items.length) {
    return (
      <div className="h-full flex items-center justify-center" style={{ color: 'var(--text-muted)', fontSize: '10px', fontFamily: 'var(--font-mono)' }}>
        No news available
      </div>
    )
  }

  return (
    <div className="h-full overflow-y-auto flex flex-col gap-0" style={{ scrollbarWidth: 'thin' }}>
      {items.map((item, i) => (
        <a
          key={i}
          href={item.link}
          target="_blank"
          rel="noopener noreferrer"
          className="block px-0 py-2 transition-colors group"
          style={{ borderBottom: '1px solid var(--border-subtle)' }}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <p
                className="group-hover:text-white transition-colors line-clamp-2 leading-snug"
                style={{
                  fontSize: '11px',
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-body)',
                  lineHeight: '1.4',
                }}
              >
                {item.title}
              </p>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <span
                style={{
                  fontSize: '8px',
                  color: 'var(--accent-blue)',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.04em',
                  whiteSpace: 'nowrap',
                }}
              >
                {item.source}
              </span>
              <span style={{ fontSize: '8px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                {timeAgo(item.pubDate)}
              </span>
            </div>
          </div>
        </a>
      ))}
    </div>
  )
}
