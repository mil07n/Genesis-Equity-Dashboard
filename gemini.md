# Genesis 2.0 — Equity Analytics Dashboard
## Handoff Document for Gemini AI Agent

> **Purpose**: This document is a complete handoff for the Gemini AI agent to continue building the Genesis Equity Analytics Dashboard. Read the entire document before writing any code.

---

## 1. Project Overview

**What is Genesis?**
An institutional-grade equity analytics platform for Indian retail traders/quants. Think Bloomberg Terminal meets a quant hedge fund dashboard. Built on Next.js 16 (App Router) + React 19 + Tailwind CSS v4, deployed on Vercel free tier.

**Current State**: ~35% complete. Foundation, auth, market data API, news API, Gemini AI brief, basic dashboard, and portfolio CRUD are done. Three major modules (Macro, Micro, ML Lab) are entirely unbuilt.

**Live dev server**: `http://localhost:3000` (run `npm run dev` in `d:\genesis2.0`)

---

## 2. Tech Stack (Confirmed, Do Not Change)

| Layer | Technology |
|---|---|
| Framework | **Next.js 16.2.9** (App Router, Turbopack) — READ AGENTS.md before writing any code |
| Runtime | **React 19** — params in route handlers are Promises, must `await ctx.params` |
| Styling | **Tailwind CSS v4** + CSS custom properties in `app/globals.css` |
| Charting | **lightweight-charts v5.2.0** — BREAKING: uses `chart.addSeries(CandlestickSeries, opts)` NOT `addCandlestickSeries()` |
| State | **Zustand** with localStorage persist middleware |
| Auth (client) | **Firebase Auth** — `lib/firebase.ts` |
| Auth (server) | **Firebase Admin** — `lib/firebase-admin.ts` — `verifyIdToken(authHeader)` |
| Database | **PostgreSQL via Neon.tech** — `lib/db.ts` — uses `pg` driver |
| AI | **Gemini 1.5 Flash** via `@google/generative-ai` |
| ML | **scikit-learn** (Python serverless — not yet built) |
| Fonts | Space Grotesk (display) · JetBrains Mono (data/mono) · Inter (body) |

---

## 3. OLED Design System

All colors are CSS custom properties defined in `app/globals.css`. **Never use hardcoded hex values** — always reference variables.

```css
--bg-base: #000000          /* True OLED black — page background */
--bg-surface: #0a0a0a       /* Panel backgrounds */
--bg-elevated: #111111      /* Input fields, nested panels */
--bg-hover: #161616
--border: #1f1f1f           /* Panel borders */
--border-subtle: #141414    /* Row dividers */
--accent-green: #00ff87     /* UP / BUY / positive */
--accent-green-dim: #00cc6a
--accent-red: #ff3a5c       /* DOWN / SELL / negative */
--accent-red-dim: #cc2f4a
--accent-amber: #f59e0b     /* NEUTRAL / HOLD / warning */
--accent-blue: #3b82f6      /* AI / info / links */
--text-primary: #f0f0f0
--text-secondary: #a0a0a0
--text-muted: #6b7280
--font-display: "Space Grotesk"   /* Headings, labels, nav */
--font-mono: "JetBrains Mono"     /* ALL price data, tables, tickers */
--font-body: "Inter"              /* Descriptions, prose */
```

**Panel template** (use for every module section):
```tsx
<div style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border)', borderRadius: '4px' }}>
  <div style={{ borderBottom: '1px solid var(--border)', padding: '8px 16px' }}>
    {/* Panel header */}
    <span style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.14em', fontWeight: 700 }}>
      PANEL TITLE
    </span>
  </div>
  {/* Panel content */}
</div>
```

---

## 4. Project File Structure

```
d:\genesis2.0\
├── AGENTS.md                          ← READ THIS FIRST — Next.js version rules
├── .env.local                         ← ALL secrets populated (do not touch)
├── context.md                         ← Update after every major step
├── app/
│   ├── globals.css                    ✅ OLED design system
│   ├── layout.tsx                     ✅ Root layout, fonts
│   ├── page.tsx                       ✅ Redirects → /dashboard
│   ├── login/page.tsx                 ✅ Google OAuth + Email auth
│   ├── (app)/
│   │   ├── layout.tsx                 ✅ App shell (TickerRibbon + TopNav)
│   │   ├── dashboard/page.tsx         ✅ Live chart + news + Gemini brief (HAS BUGS)
│   │   ├── portfolio/page.tsx         ✅ Holdings table (HAS BUGS — see Section 6)
│   │   ├── macro/                     ❌ NOT BUILT
│   │   ├── micro/                     ❌ NOT BUILT
│   │   └── ml-lab/                    ❌ NOT BUILT
│   └── api/
│       ├── market/route.ts            ✅ Yahoo Finance OHLCV proxy
│       ├── news/route.ts              ✅ RSS parser (CDATA bug recently fixed)
│       ├── gemini/route.ts            ✅ Gemini 1.5 Flash structured brief
│       ├── portfolio/route.ts         ✅ CRUD (Firebase auth + PostgreSQL)
│       ├── ml/                        ❌ NOT BUILT
│       └── indicators/               ❌ NOT BUILT
├── components/
│   ├── layout/
│   │   ├── TopNav.tsx                 ✅ (HAS BUGS — see Section 6)
│   │   └── TickerRibbon.tsx           ✅ Uses mock data (should be live)
│   ├── charts/
│   │   └── CandlestickChart.tsx       ✅ lightweight-charts v5 fixed
│   ├── dashboard/
│   │   ├── NewsMatrix.tsx             ✅
│   │   └── GeminiBrief.tsx            ✅
│   ├── macro/                         ❌ NOT BUILT
│   ├── micro/                         ❌ NOT BUILT
│   └── ml/                            ❌ NOT BUILT
├── lib/
│   ├── env.ts                         ✅ Type-safe env vars
│   ├── firebase.ts                    ✅ Client SDK helpers
│   ├── firebase-admin.ts              ✅ Server-side token verification
│   ├── db.ts                          ✅ PostgreSQL pool + schema + CRUD
│   ├── store.ts                       ✅ Zustand global state
│   └── indicators.ts                  ❌ NOT BUILT (RSI, EMA, BOS, FVG, etc.)
└── requirements.txt                   ❌ NOT BUILT (needed for Python ML)
```

---

## 5. Environment Variables (All Populated in .env.local)

```
GEMINI_API_KEY                         ← Gemini 1.5 Flash
DATABASE_URL                           ← Neon PostgreSQL connection string
FIREBASE_PROJECT_ID=marketgenesis-a1c45
FIREBASE_CLIENT_EMAIL                  ← Admin SDK service account
FIREBASE_PRIVATE_KEY                   ← Admin SDK private key
NEXT_PUBLIC_FIREBASE_API_KEY           ← Client SDK
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
NEXT_PUBLIC_FIREBASE_PROJECT_ID
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID
NEXT_PUBLIC_FIREBASE_APP_ID
```

---

## 6. KNOWN BUGS — Fix These First

### BUG 1: `<![CDATA[` Showing in News Feed (PARTIALLY FIXED)
- **File**: `app/api/news/route.ts`  
- **Symptom**: News titles appear as `<![CDATA[Market falls 2%...` in the NewsMatrix
- **Root Cause**: The regex alternation failed when CDATA had surrounding whitespace/newlines (e.g. `>\n<![CDATA[`)
- **Fix Applied**: Rewrote with two separate regexes (CDATA-specific, then plain). Verify by visiting `/api/news` in browser.
- **Status**: ⚠️ Fix written, needs browser verification

### BUG 2: Portfolio Page — Auth State Race Condition
- **File**: `app/(app)/portfolio/page.tsx`
- **Symptom**: Portfolio loads but shows "Loading positions..." forever even when logged in. `auth.currentUser` is `null` on first render because Firebase Auth hasn't initialized yet.
- **Root Cause**: `getToken()` calls `auth.currentUser` synchronously — Firebase Auth initializes asynchronously, so it's null on mount.
- **Fix Required**: Replace `auth.currentUser` with an `onAuthStateChanged` listener wrapped in a Promise, or use a `useEffect` auth state listener to wait for the user object before fetching.

```typescript
// WRONG (current):
const getToken = async () => {
  const user = auth.currentUser   // ← null on first render
  if (!user) return null
  return user.getIdToken()
}

// CORRECT (fix):
const getToken = (): Promise<string | null> => {
  return new Promise((resolve) => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      unsubscribe()
      if (!user) resolve(null)
      else resolve(await user.getIdToken())
    })
  })
}
```

- **Also**: Portfolio page needs a login redirect. If not authenticated after 3 seconds, redirect to `/login`.

### BUG 3: TopNav — Visual Design Issues
- **File**: `components/layout/TopNav.tsx`
- **Symptoms**:
  - Nav links are too small and hard to click (11px with 6px letter spacing looks cramped)
  - Active indicator (bottom border) barely visible
  - "USER" text doesn't show real user name/email from Firebase
  - No hover effect on nav links
  - Logo and nav are not vertically balanced
- **Fix Required**: 
  - Increase nav link font to 12px, padding to `px-4 py-1.5`
  - Add `hover:color` transition using inline style + CSS class
  - Wire `auth.currentUser?.displayName` or `email` into the user button
  - Add a green left-border active indicator on the bottom (2px solid)
  - Make the active link background more visible: `rgba(0,255,135,0.1)`

### BUG 4: Ticker Ribbon — All Mock Data
- **File**: `components/layout/TickerRibbon.tsx`
- **Symptom**: Shows hardcoded NIFTY, SENSEX values that never change
- **Fix Required**: On mount, fetch real data from `/api/market` for the key tickers and update state. Use a 60-second polling interval.
- **Implementation**:
```typescript
const WATCH_TICKERS = ['%5ENSEI', '%5EBSESN', 'RELIANCE.NS', 'TCS.NS', 'INFY.NS', 'HDFCBANK.NS']
// Fetch in parallel on mount, update every 60s
```

### BUG 5: No Auth Guard on App Pages
- **File**: `app/(app)/layout.tsx`
- **Symptom**: `/dashboard`, `/portfolio` etc. are accessible without being logged in. In production this exposes the app to unauthenticated users.
- **Fix Required**: Add Firebase auth state check in the `(app)/layout.tsx`. If no user after 1.5s initialization timeout, redirect to `/login`.

### BUG 6: Dashboard — Portfolio Section Shows "No positions" Even After Adding
- **File**: `app/(app)/dashboard/page.tsx`
- **Symptom**: The portfolio mini-section on the dashboard reads from Zustand `portfolio` state (localStorage), but the Portfolio page saves to PostgreSQL. These are two separate stores and out of sync.
- **Fix Required**: The dashboard portfolio section should also fetch from `/api/portfolio` (the DB), not just Zustand. Or: Zustand store should be the source of truth, and the API should sync with it on load/change.

### BUG 7: Missing Pages — 404 on /macro, /micro, /ml-lab
- **File**: None (pages don't exist)
- **Symptom**: Clicking Macro/Micro/ML Lab in nav gives 404
- **Fix Required**: Create stub pages for all three routes immediately so navigation works.

---

## 7. WHAT TO BUILD — Detailed Specs

### 7A. `lib/indicators.ts` — Technical Analysis Engine
This is a prerequisite for Modules 7B and 7C. Build as pure TypeScript functions, no dependencies.

```typescript
interface OHLCV { time: number; open: number; high: number; low: number; close: number; volume: number }

// Moving Averages
export function ema(data: number[], period: number): number[]
export function sma(data: number[], period: number): number[]
export function vwap(candles: OHLCV[]): number[]

// Momentum
export function rsi(closes: number[], period: number): number[]  // 0–100
export function macd(closes: number[], fast: number, slow: number, signal: number): { macd: number[]; signal: number[]; histogram: number[] }

// Volatility
export function atr(candles: OHLCV[], period: number): number[]  // Average True Range
export function bollingerBands(closes: number[], period: number, stdDev: number): { upper: number[]; middle: number[]; lower: number[] }

// Market Structure (Smart Money Concepts)
export function detectSwings(candles: OHLCV[], lookback: number): Array<{ time: number; type: 'HH' | 'HL' | 'LH' | 'LL'; price: number }>
export function detectBOS(candles: OHLCV[]): Array<{ time: number; type: 'bullish' | 'bearish'; level: number }>  // Break of Structure
export function detectChoCh(candles: OHLCV[]): Array<{ time: number; type: 'bullish' | 'bearish'; level: number }> // Change of Character
export function detectFVG(candles: OHLCV[]): Array<{ time: number; type: 'bullish' | 'bearish'; top: number; bottom: number }> // Fair Value Gap
export function detectOrderBlocks(candles: OHLCV[]): Array<{ time: number; type: 'bullish' | 'bearish'; top: number; bottom: number }>
export function detectLiquidityPools(candles: OHLCV[], sensitivity: number): Array<{ price: number; strength: number; type: 'buy-side' | 'sell-side' }>

// Volume Analysis
export function volumeProfile(candles: OHLCV[], bins: number): Array<{ price: number; volume: number; type: 'bull' | 'bear' }>
export function volumeDelta(candles: OHLCV[]): number[]  // close > open = positive delta
export function cumulativeDelta(candles: OHLCV[]): number[]
```

---

### 7B. Macrostructure Module — `/macro`

**Route**: `app/(app)/macro/page.tsx`

**Layout** (full height, two columns):
```
┌──────────────────────────────────────┬──────────────────────┐
│  MACRO OVERLAY CHART (70%)           │  TOGGLE PANEL (30%)  │
│                                      │                      │
│  Candlestick chart with overlays:    │  Toggles for each    │
│  - BOS markers                       │  layer + color key   │
│  - ChoCh markers                     │                      │
│  - FVG shaded boxes                  ├──────────────────────┤
│  - Order Block boxes                 │  EVENT LOG           │
│  - Liquidity pool lines              │                      │
│  - EMA 20, EMA 50, EMA 200           │  Chronological list  │
│  - ATR bands                         │  of structural events│
└──────────────────────────────────────┴──────────────────────┘
```

**Components to build**:

#### `components/macro/MacroOverlayChart.tsx`
- Reuse `CandlestickChart` as base (or import directly from `lightweight-charts`)
- Add overlays using lightweight-charts v5 primitive series:
  - **BOS/ChoCh**: Use `LineSeries` with markers. BOS = green line, ChoCh = amber line
  - **FVG**: Use `createPrimitive` or draw boxes via multiple `LineSeries`
  - **Order Blocks**: Shaded rectangles (use multiple horizontal lines close together)
  - **EMA 20/50/200**: Use `LineSeries` for each
- Accept `overlays: OverlayConfig[]` prop with toggle states

#### `components/macro/TogglePanel.tsx`
- List of toggle switches (custom CSS toggle, not a library)
- Each toggle: label, color dot, on/off state
- Overlays: BOS · ChoCh · FVG · Order Blocks · Liquidity Pools · EMA 20 · EMA 50 · EMA 200 · ATR
- Emits `onToggle(overlayKey: string, enabled: boolean)` callback

#### `components/macro/EventLog.tsx`
- Sortable table of detected structural events
- Columns: TIME · TYPE · PRICE · DIRECTION · STRENGTH
- Color code by type: BOS=green, ChoCh=amber, FVG=blue, OB=purple
- Click row → scrolls chart to that timestamp

**Macro Page state flow**:
```
fetch candles → run indicators.ts → detect all events → render overlays on chart
```

---

### 7C. Microstructure Module — `/micro`

**Route**: `app/(app)/micro/page.tsx`

**Layout**:
```
┌────────────────────────┬───────────────┬──────────────────────┐
│  VPVR PANEL (40%)      │  DELTA (30%)  │  HEALTH SCORE (30%)  │
│                        │               │                      │
│  Volume Profile chart  │  Delta ledger │  Composite gauge     │
│  Horizontal bars       │  +/- delta    │  Score 0-100         │
│  POC line              │  Cumulative   │  Component scores    │
│  Value Area High/Low   │  Imbalance %  │                      │
└────────────────────────┴───────────────┴──────────────────────┘
│  MICROSTRUCTURE CHART (full width below)                      │
│  Price chart + VWAP + Bollinger Bands + Volume histogram      │
└───────────────────────────────────────────────────────────────┘
```

#### `components/micro/VPVRPanel.tsx`
- Takes `candles: OHLCV[]` as input
- Calls `volumeProfile(candles, 50)` to get 50-bucket volume distribution
- Renders horizontal bar chart (custom CSS, no chart library)
- POC (Point of Control) = highest volume price → mark with green line
- Value Area = top 70% of volume → shade in subtle green
- VAH (Value Area High) and VAL (Value Area Low) labels

#### `components/micro/DeltaLedger.tsx`
- Calls `volumeDelta(candles)` and `cumulativeDelta(candles)`
- Shows last 20 candles in a table
- Columns: TIME · DELTA · CUM. DELTA · IMBALANCE %
- Color delta values: positive=green, negative=red
- Large imbalance (>70%) highlight row with amber background

#### `components/micro/HealthScore.tsx`
- Composite score 0–100 calculated from:
  - Trend strength (EMA alignment): 0–25 pts
  - Momentum (RSI range): 0–20 pts
  - Volume confirmation (delta sign matches price direction): 0–20 pts
  - Structural integrity (no recent ChoCh): 0–20 pts
  - Volatility (ATR% within normal range): 0–15 pts
- Display as:
  - Large circular gauge (CSS SVG arc, not a library)
  - Score number centered
  - Color: 0–35=red, 36–65=amber, 66–100=green
  - Below gauge: each component as a labeled progress bar

---

### 7D. ML Lab Module — `/ml-lab`

**Route**: `app/(app)/ml-lab/page.tsx`

**Layout**:
```
┌──────────────────────────────────┬──────────────────────────┐
│  MODEL CONTROLS (left sidebar)   │  FORECAST CHART          │
│                                  │  Price + 5-day overlay   │
│  Asset selector                  │                          │
│  Model: RF | LSTM | Linear       ├──────────────────────────┤
│  Lookback: slider (30-200 days)  │  BACKTEST RESULTS        │
│  Features: checkboxes            │  Win rate, drawdown, PF  │
│  [RUN FORECAST] button           │  Equity curve chart      │
└──────────────────────────────────┴──────────────────────────┘
```

#### `app/api/ml/route.ts`
Since Vercel Python runtime may not be available in dev, implement in TypeScript using a simplified linear regression ML approach:

```typescript
// POST /api/ml
// Body: { ticker: string; lookback: number; features: string[] }
// Returns: { forecast: number[]; signal: 'BUY'|'HOLD'|'SELL'; confidence: number; backtest: BacktestResult }

// Feature engineering:
// - RSI 14
// - EMA 20 / EMA 50 crossover
// - ATR 14 (normalized)
// - Volume delta sign
// - Price momentum (5-day return)
// - Distance from VWAP

// Use simple linear regression or logistic regression in pure TS
// Forecast 5 trading days ahead
// Backtest on last 20% of data
```

#### `components/ml/ModelControls.tsx`
- Dropdown: ticker selector (free text + common tickers list)
- Radio: Model type (Random Forest / Linear / MACD Signal)
- Slider: Lookback period (30–365 days)
- Checkbox list: Feature toggles (RSI, EMA cross, Volume delta, ATR, VWAP)
- Large `[RUN FORECAST]` button — green accent, full width

#### `components/ml/ForecastChart.tsx`
- Extends CandlestickChart
- After forecast runs: adds a `LineSeries` overlay with the 5-day predicted prices
- Dashed green line extending from last candle
- Confidence interval band (lighter shade)

#### `components/ml/BacktestResults.tsx`
- Grid of metric cards:
  - Win Rate %
  - Total Trades
  - Profit Factor
  - Max Drawdown %
  - Sharpe Ratio
  - Avg Win / Avg Loss
- Below metrics: equity curve as a sparkline chart

---

### 7E. Auth Guard — `app/(app)/layout.tsx`
Replace current layout with auth-protected version:

```typescript
'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { onAuthStateChanged } from '@/lib/firebase'

export default function AppLayout({ children }) {
  const router = useRouter()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) router.replace('/login')
      setChecking(false)
    })
    return unsub
  }, [])

  if (checking) return <LoadingScreen />
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <TickerRibbon />
      <TopNav />
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  )
}
```

---

### 7F. PostgreSQL Schema Extensions

The current schema (`lib/db.ts`) only has `portfolio_entries`. Add:

```sql
-- ML Forecast cache
CREATE TABLE IF NOT EXISTS ml_forecasts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_uid TEXT NOT NULL,
  ticker TEXT NOT NULL,
  model_type TEXT NOT NULL,
  forecast_data JSONB NOT NULL,
  signal TEXT,
  confidence NUMERIC(5,4),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Structural event cache (avoid recomputing on every page load)
CREATE TABLE IF NOT EXISTS structural_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ticker TEXT NOT NULL,
  interval TEXT NOT NULL,
  events JSONB NOT NULL,
  computed_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(ticker, interval)
);
```

---

### 7G. Stub Pages (Create Immediately to Fix 404s)

Create these immediately so nav links work:

**`app/(app)/macro/page.tsx`** — placeholder:
```tsx
export default function MacroPage() {
  return (
    <div className="h-full flex items-center justify-center flex-col gap-3">
      <div style={{ fontSize: '32px', opacity: 0.2 }}>◇</div>
      <p style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
        MACROSTRUCTURE ENGINE — COMING SOON
      </p>
    </div>
  )
}
```

Same pattern for `/micro` and `/ml-lab`.

---

## 8. Build Order (Recommended Sequence)

**Do in this exact order to minimize rework:**

1. **Fix Bug #2** (Portfolio auth race condition) — users can't use the app until this works
2. **Fix Bug #3** (TopNav design) — first impression matters
3. **Fix Bug #5** (Auth guard) — security
4. **Fix Bug #4** (Live ticker ribbon) — small but visible quality signal
5. **Create stub pages** for /macro, /micro, /ml-lab (fix 404s — Bug #7)
6. **Build `lib/indicators.ts`** — prerequisite for all analytical modules
7. **Build Macro module** (`/macro` page + components)
8. **Build Micro module** (`/micro` page + components)
9. **Build ML Lab** (`/ml-lab` page + API + components)
10. **Wire live ticker ribbon** with real `/api/market` calls
11. **Fix Bug #6** (Dashboard-Portfolio state sync)
12. **Polish**: loading skeletons, error boundaries, empty states
13. **Update context.md** after each step

---

## 9. Component Patterns — Follow Exactly

### Loading Skeleton Pattern
```tsx
if (loading) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="h-8 rounded-sm animate-pulse"
          style={{ backgroundColor: 'var(--bg-elevated)' }} />
      ))}
    </div>
  )
}
```

### Empty State Pattern
```tsx
<div className="flex flex-col items-center justify-center h-full gap-2">
  <div style={{ fontSize: '28px', opacity: 0.2 }}>◉</div>
  <p style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
    NO DATA AVAILABLE
  </p>
</div>
```

### Section Label Pattern (ALL caps, 9px, tracking-widest)
```tsx
<div style={{ fontSize: '9px', fontFamily: 'var(--font-display)', color: 'var(--text-muted)', letterSpacing: '0.14em', fontWeight: 700 }}>
  SECTION LABEL
</div>
```

### Price Display Pattern (always JetBrains Mono)
```tsx
<span style={{ fontFamily: 'var(--font-mono)', fontSize: '13px', fontWeight: 700, color: isUp ? 'var(--accent-green)' : 'var(--accent-red)' }}>
  ₹{price.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
</span>
```

---

## 10. API Patterns — Follow Exactly

### Auth-Protected Route Pattern
```typescript
import { verifyIdToken } from '@/lib/firebase-admin'

export async function GET(request: NextRequest) {
  const user = await verifyIdToken(request.headers.get('Authorization'))
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 })
  // ... rest of handler
}
```

### Client-Side Authenticated Fetch Pattern
```typescript
import { auth } from '@/lib/firebase'

const getToken = (): Promise<string | null> =>
  new Promise((resolve) => {
    const unsub = auth.onAuthStateChanged(async (user) => {
      unsub()
      resolve(user ? await user.getIdToken() : null)
    })
  })

// Usage:
const token = await getToken()
const res = await fetch('/api/portfolio', {
  headers: { Authorization: `Bearer ${token}` }
})
```

---

## 11. Critical Next.js 16 Gotchas

1. **Route handler params are Promises**: `const { id } = await ctx.params` — NOT `ctx.params.id` directly
2. **`use cache` not `fetch cache`**: For route handler caching, use `'use cache'` directive in helper functions
3. **Server Components by default**: Only add `'use client'` when you need useState/useEffect/event handlers
4. **No nested `route.ts` alongside `page.ts`**: `/api/...` must be under separate path from pages
5. **`lightweight-charts v5`**: `chart.addSeries(CandlestickSeries, opts)` — the old `addCandlestickSeries()` is gone
6. **Tailwind v4**: Config is in `postcss.config.mjs` — no `tailwind.config.js`. Custom tokens go in `globals.css` with `@theme`
7. **Firebase imports**: `firebase/app`, `firebase/auth` — not `firebase/compat/app`. Auth state is async.

---

## 12. Testing Each Feature

After building each feature, verify:

| Feature | Test URL / Method |
|---|---|
| News without CDATA | `GET http://localhost:3000/api/news` — titles should be clean strings |
| Market data | `GET http://localhost:3000/api/market?ticker=RELIANCE.NS&interval=1d&period=1y` |
| Gemini brief | `POST http://localhost:3000/api/gemini` with `{ newsItems: [...] }` |
| Portfolio CRUD | Login first, then `GET http://localhost:3000/api/portfolio` with Bearer token |
| Candlestick chart | `/dashboard` — chart should render with green/red candles and volume bars |
| Macro overlays | `/macro` — toggles should add/remove overlay layers on chart |
| Micro VPVR | `/micro` — horizontal bars visible, POC highlighted |
| ML forecast | `/ml-lab` — run forecast → dashed line appears on chart, metrics populated |

---

## 13. Context Update Reminder

After completing each module, update `d:\genesis2.0\context.md`:
- Mark completed items with ✅
- Note any new bugs discovered
- Add any new files created
- Note any decisions made about implementation

---

*This document was generated at the end of Phase 2 (June 2026). The project is approximately 35% complete. The foundation is solid — the remaining work is primarily building out the three analytical modules (Macro, Micro, ML Lab) and fixing the known bugs listed in Section 6.*
