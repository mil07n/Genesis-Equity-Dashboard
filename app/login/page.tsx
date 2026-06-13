'use client'

import { useState, useEffect } from 'react'
import { signInWithGoogle, signInWithEmail, signUpWithEmail } from '@/lib/firebase'
import { useRouter } from 'next/navigation'
import LogoIcon from '@/components/ui/LogoIcon'

const AnimatedBackground = () => {
  const [mounted, setMounted] = useState(false)
  
  useEffect(() => {
    setMounted(true)
  }, [])

  // Avoid hydration mismatch by only rendering random elements on client
  if (!mounted) return <div className="fixed inset-0 z-0 bg-[var(--bg-base)]" />

  return (
    <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none bg-[var(--bg-base)]">
      {/* Animated Signal Line */}
      <svg 
        className="absolute top-1/2 left-0 w-full h-[600px] -translate-y-1/2 opacity-40" 
        viewBox="0 0 1000 500" 
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="neonGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="var(--accent-green)" stopOpacity="0" />
            <stop offset="50%" stopColor="var(--accent-green)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--accent-green)" stopOpacity="0" />
          </linearGradient>
        </defs>
        
        {/* Main glowing signal path */}
        <path 
          d="M 0 350 L 50 320 L 100 380 L 180 200 L 220 250 L 300 120 L 350 180 L 420 50 L 480 280 L 550 200 L 620 380 L 700 180 L 780 250 L 880 100 L 950 150 L 1000 80" 
          stroke="url(#neonGradient)" 
          strokeWidth="3" 
          fill="none" 
          vectorEffect="non-scaling-stroke"
          style={{
            strokeDasharray: '2000',
            strokeDashoffset: '2000',
            animation: 'dash 10s linear infinite'
          }}
        />

        {/* Fake Candlesticks */}
        {Array.from({ length: 40 }).map((_, i) => {
          const x = i * 25 + 12
          const isUp = Math.random() > 0.45
          const wickHeight = Math.random() * 60 + 20
          const bodyHeight = Math.random() * 30 + 10
          const y = 250 + (Math.random() - 0.5) * 300
          const color = isUp ? 'var(--accent-green)' : 'var(--accent-red)'
          return (
            <g key={i} style={{ animation: `pulse ${2 + Math.random() * 3}s infinite alternate`, opacity: 0.15 }}>
              <line x1={x} y1={y - wickHeight/2} x2={x} y2={y + wickHeight/2} stroke={color} strokeWidth="1.5" />
              <rect x={x-3} y={y - bodyHeight/2} width="6" height={bodyHeight} fill={color} />
            </g>
          )
        })}
      </svg>
      
      {/* Grid Overlay */}
      <div
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage: 'linear-gradient(var(--text-primary) 1px, transparent 1px), linear-gradient(90deg, var(--text-primary) 1px, transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      />
      <style>{`
        @keyframes dash {
          to { stroke-dashoffset: 0; }
        }
        @keyframes pulse {
          0% { opacity: 0.05; }
          100% { opacity: 0.3; }
        }
        /* Chrome Autofill fix for dark theme */
        input:-webkit-autofill,
        input:-webkit-autofill:hover, 
        input:-webkit-autofill:focus, 
        input:-webkit-autofill:active {
          -webkit-box-shadow: 0 0 0 30px #0a0a0a inset !important;
          -webkit-text-fill-color: #f0f0f0 !important;
          caret-color: #f0f0f0 !important;
          border: 1px solid var(--border) !important;
        }
      `}</style>
    </div>
  )
}

export default function LoginPage() {
  const router = useRouter()
  const [mode, setMode] = useState<'login' | 'signup'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleGoogle = async () => {
    try {
      setLoading(true)
      setError('')
      await signInWithGoogle()
      router.push('/dashboard')
    } catch (e: any) {
      setError(e.message || 'Google sign-in failed')
    } finally {
      setLoading(false)
    }
  }

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setLoading(true)
      setError('')
      if (mode === 'login') {
        await signInWithEmail(email, password)
      } else {
        await signUpWithEmail(email, password)
      }
      router.push('/dashboard')
    } catch (e: any) {
      setError(e.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center relative">
      <AnimatedBackground />

      <div 
        className="relative z-10 fade-up"
        style={{ width: '100%', maxWidth: '500px', padding: '0 24px' }}
      >
        {/* Logo */}
        <div 
          className="text-center"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '48px' }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
            <LogoIcon size={48} className="text-[var(--accent-green)]" />
            <div
              className="font-bold tracking-widest"
              style={{ fontSize: '48px', fontFamily: 'var(--font-display)', color: 'var(--accent-green)', letterSpacing: '0.25em', lineHeight: 1 }}
            >
              GENESIS
            </div>
          </div>
          <div
            style={{ fontSize: '13px', color: 'var(--text-muted)', letterSpacing: '0.2em', fontFamily: 'var(--font-mono)' }}
          >
            INSTITUTIONAL EQUITY ANALYTICS
          </div>
        </div>

        {/* Card */}
        <div
          className="rounded-sm"
          style={{
            padding: '40px',
            backgroundColor: 'rgba(10, 10, 10, 0.85)',
            backdropFilter: 'blur(12px)',
            border: '1px solid var(--border)',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5), 0 0 40px rgba(0,255,135,0.05)',
          }}
        >
          {/* Mode toggle */}
          <div style={{ display: 'flex', marginBottom: '32px', borderBottom: '1px solid var(--border)' }}>
            {(['login', 'signup'] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className="font-semibold tracking-widest transition-colors"
                style={{
                  flex: 1,
                  paddingBottom: '12px',
                  fontSize: '14px',
                  fontFamily: 'var(--font-display)',
                  color: mode === m ? 'var(--accent-green)' : 'var(--text-muted)',
                  borderBottom: mode === m ? '2px solid var(--accent-green)' : '2px solid transparent',
                  marginBottom: '-1px',
                  background: 'none',
                  borderTop: 'none',
                  borderLeft: 'none',
                  borderRight: 'none'
                }}
              >
                {m === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
              </button>
            ))}
          </div>

          {/* Google button */}
          <button
            onClick={handleGoogle}
            disabled={loading}
            id="google-signin-btn"
            className="rounded-sm transition-all duration-200"
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '12px',
              padding: '14px 0',
              marginBottom: '32px',
              border: '1px solid var(--border)',
              backgroundColor: 'rgba(255, 255, 255, 0.03)',
              color: 'var(--text-primary)',
              fontSize: '13px',
              fontFamily: 'var(--font-display)',
              letterSpacing: '0.05em',
            }}
            onMouseOver={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.08)'}
            onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)'}
          >
            <svg width="18" height="18" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
            </svg>
            Continue with Google
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
            <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>OR CONTINUE WITH EMAIL</span>
            <div style={{ flex: 1, height: '1px', backgroundColor: 'var(--border)' }} />
          </div>

          {/* Email form */}
          <form onSubmit={handleEmailAuth} style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', paddingLeft: '4px' }}>EMAIL ADDRESS</label>
              <input
                type="email"
                placeholder="quant@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                id="email-input"
                className="rounded-sm outline-none transition-colors focus:border-[var(--accent-green)]"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '14px 16px',
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  fontFamily: 'var(--font-mono)',
                }}
              />
            </div>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <label style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', paddingLeft: '4px' }}>PASSWORD</label>
              <input
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                id="password-input"
                className="rounded-sm outline-none transition-colors focus:border-[var(--accent-green)]"
                style={{
                  width: '100%',
                  boxSizing: 'border-box',
                  padding: '14px 16px',
                  backgroundColor: 'rgba(255,255,255,0.02)',
                  border: '1px solid var(--border)',
                  color: 'var(--text-primary)',
                  fontSize: '14px',
                  fontFamily: 'var(--font-mono)',
                  letterSpacing: '0.2em'
                }}
              />
            </div>

            {error && (
              <p style={{ fontSize: '13px', color: 'var(--accent-red)', fontFamily: 'var(--font-mono)', textAlign: 'center', margin: 0 }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              id="auth-submit-btn"
              className="rounded-sm font-bold tracking-widest transition-all duration-200 hover:opacity-90 active:scale-[0.98]"
              style={{
                width: '100%',
                padding: '16px 20px',
                marginTop: '12px',
                backgroundColor: 'var(--accent-green)',
                color: '#000',
                fontSize: '13px',
                fontFamily: 'var(--font-display)',
                letterSpacing: '0.15em',
                border: 'none',
                cursor: 'pointer',
                opacity: loading ? 0.6 : 1,
                boxShadow: '0 0 20px rgba(0,255,135,0.2)',
              }}
            >
              {loading ? 'AUTHENTICATING...' : mode === 'login' ? 'SIGN IN' : 'CREATE ACCOUNT'}
            </button>
          </form>
        </div>

        <p
          className="text-center mt-6"
          style={{ fontSize: '12px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
        >
          Protected by Firebase Authentication
        </p>
      </div>
    </div>
  )
}
