import type { NextRequest } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * GET /api/market?ticker=RELIANCE.NS&interval=1d&period=1y
 * Proxies to a Python yfinance worker (api/market/fetch.py)
 * Falls back to Yahoo Finance v8 JSON API for zero-Python cold start.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const ticker = searchParams.get('ticker') || 'RELIANCE.NS'
  const interval = searchParams.get('interval') || '1d'
  const period = searchParams.get('period') || '1y'

  try {
    // Yahoo Finance v8 chart API (public, no key needed)
    const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?interval=${interval}&range=${period}&includePrePost=false`

    const res = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; GenesisAnalytics/1.0)',
        Accept: 'application/json',
      },
      next: { revalidate: 60 }, // cache 60s
    })

    if (!res.ok) {
      return Response.json({ error: `Yahoo Finance returned ${res.status}` }, { status: res.status })
    }

    const data = await res.json()
    const result = data?.chart?.result?.[0]

    if (!result) {
      return Response.json({ error: 'No data returned for ticker' }, { status: 404 })
    }

    const { timestamp, indicators, meta } = result
    const quotes = indicators?.quote?.[0]

    if (!timestamp || !quotes) {
      return Response.json({ error: 'Malformed response from Yahoo Finance' }, { status: 502 })
    }

    // Shape into lightweight-charts compatible OHLCV array
    const candles = timestamp
      .map((t: number, i: number) => ({
        time: t,
        open: quotes.open?.[i],
        high: quotes.high?.[i],
        low: quotes.low?.[i],
        close: quotes.close?.[i],
        volume: quotes.volume?.[i],
      }))
      .filter((c: any) => c.open != null && c.close != null)

    return Response.json({
      ticker: meta.symbol,
      currency: meta.currency,
      exchangeName: meta.exchangeName,
      regularMarketPrice: meta.regularMarketPrice,
      previousClose: meta.chartPreviousClose,
      candles,
    })
  } catch (err: any) {
    console.error('[/api/market] Error:', err)
    return Response.json({ error: 'Failed to fetch market data' }, { status: 500 })
  }
}
