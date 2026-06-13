'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { auth, onAuthStateChanged } from '@/lib/firebase'
import TickerRibbon from '@/components/layout/TickerRibbon'
import TopNav from '@/components/layout/TopNav'

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) {
        router.replace('/login')
      } else {
        setChecking(false)
      }
    })
    return () => unsub()
  }, [router])

  if (checking) {
    return (
      <div className="flex h-screen items-center justify-center" style={{ backgroundColor: 'var(--bg-base)' }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--accent-green)', borderTopColor: 'transparent' }} />
          <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>AUTHENTICATING</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden" style={{ backgroundColor: 'var(--bg-base)' }}>
      {/* Ticker at top */}
      <TickerRibbon />
      {/* Nav below ticker */}
      <TopNav />
      {/* Main content fills remaining height */}
      <main className="flex-1 overflow-auto" style={{ backgroundColor: 'var(--bg-base)' }}>
        {children}
      </main>
    </div>
  )
}
