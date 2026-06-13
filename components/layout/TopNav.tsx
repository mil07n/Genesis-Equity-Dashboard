'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { auth, onAuthStateChanged } from '@/lib/firebase'
import LogoIcon from '@/components/ui/LogoIcon'

const NAV_ITEMS = [
  { label: 'Dashboard', href: '/dashboard', icon: '◈' },
  { label: 'Portfolio', href: '/portfolio', icon: '◎' },
  { label: 'ML Lab', href: '/ml-lab', icon: '⬡' },
  { label: 'Macro', href: '/macro', icon: '◇' },
  { label: 'Micro', href: '/micro', icon: '◉' },
]

export default function TopNav() {
  const pathname = usePathname()
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [displayName, setDisplayName] = useState('USER')
  const [initial, setInitial] = useState('U')
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, opacity: 0 })
  const navRefs = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (user) {
        const name = user.displayName || user.email?.split('@')[0] || 'USER'
        setDisplayName(name.toUpperCase())
        setInitial(name.charAt(0).toUpperCase())
      } else {
        setDisplayName('USER')
        setInitial('U')
      }
    })
    return () => unsub()
  }, [])

  // Sliding indicator effect
  useEffect(() => {
    const activeIndex = NAV_ITEMS.findIndex(item => item.href === pathname)
    if (activeIndex >= 0 && navRefs.current[activeIndex]) {
      const el = navRefs.current[activeIndex]
      setIndicatorStyle({
        left: el?.offsetLeft || 0,
        width: el?.offsetWidth || 0,
        opacity: 1
      })
    } else {
      setIndicatorStyle(prev => ({ ...prev, opacity: 0 }))
    }
  }, [pathname])

  return (
    <nav
      className="flex justify-center"
      style={{
        height: '64px',
        backgroundColor: 'var(--bg-surface)',
        borderBottom: '1px solid var(--border)',
      }}
    >
      <div className="w-full max-w-[1400px] flex items-center justify-between px-6 h-full">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <LogoIcon size={24} className="text-[var(--accent-green)]" />
            <div
              className="font-display font-bold tracking-widest"
              style={{
                fontSize: '16px',
                color: 'var(--accent-green)',
                letterSpacing: '0.15em',
                fontFamily: 'var(--font-display)',
              }}
            >
              GENESIS
            </div>
          </div>
          <div
            style={{
              width: '1px',
              height: '20px',
              backgroundColor: 'var(--border)',
            }}
          />
          <div
            style={{
              fontSize: '11px',
              color: 'var(--text-muted)',
              letterSpacing: '0.08em',
              fontFamily: 'var(--font-mono)',
            }}
          >
            EQUITY ANALYTICS
          </div>
        </div>

        {/* Nav Links */}
        <div 
          className="relative flex items-center"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            padding: '4px',
            gap: '8px'
          }}
        >
          {/* Sliding Indicator */}
          <div 
            className="absolute h-[calc(100%-8px)] transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]"
            style={{
              left: indicatorStyle.left,
              width: indicatorStyle.width,
              opacity: indicatorStyle.opacity,
              backgroundColor: 'rgba(0, 255, 135, 0.15)',
              border: '1px solid var(--accent-green)',
              boxShadow: '0 0 12px rgba(0, 255, 135, 0.15)',
              zIndex: 0
            }}
          />

          {NAV_ITEMS.map((item, i) => {
            const isActive = pathname === item.href
            return (
              <Link
                key={item.href}
                href={item.href}
                ref={(el) => { navRefs.current[i] = el }}
                className="relative z-10 flex items-center transition-colors duration-150 hover:text-white"
                style={{
                  padding: '8px 24px',
                  fontSize: '13px',
                  fontFamily: 'var(--font-display)',
                  letterSpacing: '0.08em',
                  fontWeight: isActive ? 700 : 600,
                  color: isActive ? 'var(--accent-green)' : 'var(--text-muted)',
                  textShadow: isActive ? '0 0 10px rgba(0,255,135,0.5)' : 'none',
                }}
              >
                {item.label.toUpperCase()}
              </Link>
            )
          })}
        </div>

      {/* User Menu */}
      <div className="relative">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex items-center gap-3 px-4 py-2 rounded-sm transition-colors"
          style={{
            border: '1px solid var(--border)',
            backgroundColor: userMenuOpen ? 'var(--bg-elevated)' : 'transparent',
          }}
          aria-label="User menu"
          id="user-menu-btn"
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center"
            style={{ backgroundColor: 'var(--accent-blue)', fontSize: '12px', fontWeight: 700, color: '#fff' }}
          >
            {initial}
          </div>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
            {displayName}
          </span>
          <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>▾</span>
        </button>

        {userMenuOpen && (
          <div
            className="absolute right-0 top-full mt-1 w-40 py-1 rounded-sm z-50"
            style={{
              backgroundColor: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              boxShadow: '0 4px 24px rgba(0,0,0,0.8)',
            }}
          >
            <div
              className="px-3 py-1.5"
              style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', borderBottom: '1px solid var(--border)' }}
            >
              ACCOUNT
            </div>
            <Link
              href="/profile"
              className="block px-3 py-2 transition-colors"
              style={{ fontSize: '11px', color: 'var(--text-secondary)' }}
              onClick={() => setUserMenuOpen(false)}
            >
              Profile Settings
            </Link>
            <button
              className="w-full text-left px-3 py-2 transition-colors"
              style={{ fontSize: '11px', color: 'var(--accent-red)' }}
              onClick={() => {
                setUserMenuOpen(false)
                auth.signOut()
              }}
              id="logout-btn"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>
      </div>
    </nav>
  )
}
