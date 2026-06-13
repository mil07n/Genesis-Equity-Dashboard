'use client'

import { useState, useRef, useEffect } from 'react'

const COMMON_TICKERS = [
  // Indices
  { symbol: '^NSEI', name: 'Nifty 50 Index' },
  { symbol: '^BSESN', name: 'Sensex Index' },
  { symbol: '^NSEBANK', name: 'Nifty Bank' },
  { symbol: '^CNXIT', name: 'Nifty IT' },
  { symbol: '^CNXAUTO', name: 'Nifty Auto' },
  { symbol: '^CNXFMCG', name: 'Nifty FMCG' },
  { symbol: '^CNXMETAL', name: 'Nifty Metal' },
  { symbol: '^CNXPHARMA', name: 'Nifty Pharma' },
  
  // Nifty 50 Components & Major Caps
  { symbol: 'RELIANCE.NS', name: 'Reliance Industries' },
  { symbol: 'TCS.NS', name: 'Tata Consultancy Services' },
  { symbol: 'HDFCBANK.NS', name: 'HDFC Bank' },
  { symbol: 'ICICIBANK.NS', name: 'ICICI Bank' },
  { symbol: 'INFY.NS', name: 'Infosys' },
  { symbol: 'SBIN.NS', name: 'State Bank of India' },
  { symbol: 'BHARTIARTL.NS', name: 'Bharti Airtel' },
  { symbol: 'ITC.NS', name: 'ITC Limited' },
  { symbol: 'LARSEN.NS', name: 'Larsen & Toubro' },
  { symbol: 'KOTAKBANK.NS', name: 'Kotak Mahindra Bank' },
  { symbol: 'AXISBANK.NS', name: 'Axis Bank' },
  { symbol: 'BAJFINANCE.NS', name: 'Bajaj Finance' },
  { symbol: 'MARUTI.NS', name: 'Maruti Suzuki India' },
  { symbol: 'HUL.NS', name: 'Hindustan Unilever' },
  { symbol: 'SUNPHARMA.NS', name: 'Sun Pharmaceutical' },
  { symbol: 'TATAMOTORS.NS', name: 'Tata Motors' },
  { symbol: 'TATASTEEL.NS', name: 'Tata Steel' },
  { symbol: 'M&M.NS', name: 'Mahindra & Mahindra' },
  { symbol: 'ASIANPAINT.NS', name: 'Asian Paints' },
  { symbol: 'HCLTECH.NS', name: 'HCL Technologies' },
  { symbol: 'TITAN.NS', name: 'Titan Company' },
  { symbol: 'NTPC.NS', name: 'NTPC Limited' },
  { symbol: 'ONGC.NS', name: 'Oil & Natural Gas Corp' },
  { symbol: 'POWERGRID.NS', name: 'Power Grid Corporation' },
  { symbol: 'WIPRO.NS', name: 'Wipro' },
  { symbol: 'ULTRACEMCO.NS', name: 'UltraTech Cement' },
  { symbol: 'NESTLEIND.NS', name: 'Nestle India' },
  { symbol: 'TECHM.NS', name: 'Tech Mahindra' },
  { symbol: 'ADANIENT.NS', name: 'Adani Enterprises' },
  { symbol: 'ADANIPORTS.NS', name: 'Adani Ports & SEZ' },
  { symbol: 'GRASIM.NS', name: 'Grasim Industries' },
  { symbol: 'HINDALCO.NS', name: 'Hindalco Industries' },
  { symbol: 'JSWSTEEL.NS', name: 'JSW Steel' },
  { symbol: 'COALINDIA.NS', name: 'Coal India' },
  { symbol: 'BAJAJFINSV.NS', name: 'Bajaj Finserv' },
  { symbol: 'TATACONSUM.NS', name: 'Tata Consumer Products' },
  { symbol: 'DIVISLAB.NS', name: 'Divi\'s Laboratories' },
  { symbol: 'INDUSINDBK.NS', name: 'IndusInd Bank' },
  { symbol: 'BRITANNIA.NS', name: 'Britannia Industries' },
  { symbol: 'DRREDDY.NS', name: 'Dr. Reddy\'s Laboratories' },
  { symbol: 'APOLLOHOSP.NS', name: 'Apollo Hospitals' },
  { symbol: 'BAJAJ-AUTO.NS', name: 'Bajaj Auto' },
  { symbol: 'CIPLA.NS', name: 'Cipla' },
  { symbol: 'EICHERMOT.NS', name: 'Eicher Motors' },
  { symbol: 'HEROMOTOCO.NS', name: 'Hero MotoCorp' },
  { symbol: 'HDFCLIFE.NS', name: 'HDFC Life Insurance' },
  { symbol: 'SBILIFE.NS', name: 'SBI Life Insurance' },
  { symbol: 'SHREECEM.NS', name: 'Shree Cement' },
  { symbol: 'UPL.NS', name: 'UPL Limited' },

  // Notable High Growth / New Age / Midcaps
  { symbol: 'ZOMATO.NS', name: 'Zomato' },
  { symbol: 'PAYTM.NS', name: 'One97 Communications (Paytm)' },
  { symbol: 'NYKAA.NS', name: 'FSN E-Commerce (Nykaa)' },
  { symbol: 'JIOFIN.NS', name: 'Jio Financial Services' },
  { symbol: 'TRENT.NS', name: 'Trent' },
  { symbol: 'HAL.NS', name: 'Hindustan Aeronautics' },
  { symbol: 'IRFC.NS', name: 'Indian Railway Finance Corp' },
  { symbol: 'RVNL.NS', name: 'Rail Vikas Nigam' },
  { symbol: 'BHEL.NS', name: 'Bharat Heavy Electricals' },
  { symbol: 'BEL.NS', name: 'Bharat Electronics' },
  { symbol: 'SUZLON.NS', name: 'Suzlon Energy' },
  { symbol: 'TVSMOTOR.NS', name: 'TVS Motor Company' },
  { symbol: 'DIXON.NS', name: 'Dixon Technologies' },
]

export default function TickerSelect({ 
  value, 
  onChange, 
  placeholder = "Search Ticker...",
  className = "",
  style = {},
  inputStyle = {},
  name
}: { 
  value: string, 
  onChange: (val: string) => void,
  placeholder?: string,
  className?: string,
  style?: React.CSSProperties,
  inputStyle?: React.CSSProperties,
  name?: string
}) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const filtered = COMMON_TICKERS.filter(t => 
    t.symbol.toLowerCase().includes(query.toLowerCase()) || 
    t.name.toLowerCase().includes(query.toLowerCase())
  )

  // Allow custom tickers that aren't in the list
  if (query && !filtered.some(t => t.symbol.toLowerCase() === query.toLowerCase())) {
    filtered.push({ symbol: query.toUpperCase(), name: 'Custom Ticker' })
  }

  return (
    <div className={`relative ${className}`} ref={ref} style={{ ...style, minWidth: '150px' }}>
      <input
        type="text"
        name={name}
        value={open ? query : value}
        onChange={(e) => {
          setQuery(e.target.value)
          setOpen(true)
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && open) {
            e.preventDefault()
            if (filtered.length > 0) {
              onChange(filtered[0].symbol)
              setQuery('')
              setOpen(false)
            }
          }
        }}
        onFocus={() => {
          setQuery(value)
          setOpen(true)
        }}
        className="w-full bg-transparent outline-none uppercase transition-colors"
        style={{
          padding: '6px 0',
          fontSize: '13px', 
          fontFamily: 'var(--font-display)', 
          fontWeight: 700, 
          color: 'var(--text-primary)',
          borderBottom: '1px solid var(--border)',
          width: '100%',
          ...inputStyle
        }}
        placeholder={placeholder}
      />
      {open && (
        <div 
          className="absolute z-50 w-full mt-1 overflow-auto rounded-sm border border-border shadow-lg"
          style={{ 
            backgroundColor: 'var(--bg-elevated)', 
            maxHeight: '200px',
            scrollbarWidth: 'thin'
          }}
        >
          {filtered.length === 0 ? (
            <div className="p-2 text-xs text-muted font-mono" style={{ color: 'var(--text-muted)' }}>No results...</div>
          ) : (
            filtered.map((t, i) => (
              <div 
                key={i}
                className="p-2 cursor-pointer transition-colors flex justify-between items-center"
                style={{ 
                  borderBottom: i < filtered.length - 1 ? '1px solid var(--border-subtle)' : 'none',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
                onMouseDown={() => {
                  onChange(t.symbol)
                  setQuery('')
                  setOpen(false)
                }}
              >
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '11px', color: 'var(--text-primary)' }}>{t.symbol}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: '10px', color: 'var(--text-muted)' }}>{t.name}</span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  )
}
