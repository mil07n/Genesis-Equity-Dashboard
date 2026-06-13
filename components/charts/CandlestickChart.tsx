'use client'

import { useEffect, useRef, useState } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  HistogramSeries,
  type IChartApi,
  type ISeriesApi,
  type SeriesOptionsMap,
} from 'lightweight-charts'

interface Candle {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

interface CandlestickChartProps {
  ticker: string
  candles: Candle[]
  loading?: boolean
}

export default function CandlestickChart({ ticker, candles, loading }: CandlestickChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const volumeSeriesRef = useRef<ISeriesApi<'Histogram'> | null>(null)
  const [crosshairPrice, setCrosshairPrice] = useState<number | null>(null)

  useEffect(() => {
    if (!containerRef.current) return

    const container = containerRef.current

    // ── v5 API: createChart ──
    const chart = createChart(container, {
      autoSize: true,
      layout: {
        background: { type: ColorType.Solid, color: 'transparent' },
        textColor: '#6b7280',
        fontFamily: '"JetBrains Mono", monospace',
        fontSize: 10,
      },
      grid: {
        vertLines: { color: '#111111' },
        horzLines: { color: '#111111' },
      },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: { color: '#333333', labelBackgroundColor: '#1f1f1f' },
        horzLine: { color: '#333333', labelBackgroundColor: '#1f1f1f' },
      },
      rightPriceScale: {
        borderColor: '#1f1f1f',
        textColor: '#6b7280',
      },
      timeScale: {
        borderColor: '#1f1f1f',
        timeVisible: true,
        secondsVisible: false,
      },
    })

    chartRef.current = chart

    // ── v5 API: addSeries(CandlestickSeries, options) ──
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00ff87',
      downColor: '#ff3a5c',
      borderUpColor: '#00ff87',
      borderDownColor: '#ff3a5c',
      wickUpColor: '#00cc6a',
      wickDownColor: '#cc2f4a',
    })
    candleSeriesRef.current = candleSeries

    // ── v5 API: addSeries(HistogramSeries, options) ──
    const volumeSeries = chart.addSeries(HistogramSeries, {
      color: '#1f1f1f',
      priceFormat: { type: 'volume' },
      priceScaleId: 'volume',
    })
    chart.priceScale('volume').applyOptions({
      scaleMargins: { top: 0.85, bottom: 0 },
    })
    volumeSeriesRef.current = volumeSeries

    // Crosshair price display
    chart.subscribeCrosshairMove((param) => {
      if (param.seriesData && candleSeriesRef.current) {
        const data = param.seriesData.get(candleSeriesRef.current) as any
        if (data?.close != null) setCrosshairPrice(data.close)
        else setCrosshairPrice(null)
      }
    })

    return () => {
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
      volumeSeriesRef.current = null
    }
  }, [])

  // Update data when candles change
  useEffect(() => {
    if (!candleSeriesRef.current || !volumeSeriesRef.current || !candles.length) return

    const sorted = [...candles]
      .filter((c) => c.open != null && c.close != null)
      .sort((a, b) => a.time - b.time)

    candleSeriesRef.current.setData(
      sorted.map((c) => ({
        time: c.time as any,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }))
    )

    volumeSeriesRef.current.setData(
      sorted.map((c) => ({
        time: c.time as any,
        value: c.volume || 0,
        color: c.close >= c.open ? 'rgba(0, 255, 135, 0.18)' : 'rgba(255, 58, 92, 0.18)',
      }))
    )

    chartRef.current?.timeScale().fitContent()
  }, [candles])

  return (
    <div className="relative w-full h-full">
      {/* Loading overlay */}
      {loading && (
        <div
          className="absolute inset-0 flex items-center justify-center z-10"
          style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}
        >
          <div className="flex flex-col items-center gap-2">
            <div
              className="w-5 h-5 rounded-full border-2 animate-spin"
              style={{ borderColor: 'var(--border-accent)', borderTopColor: 'var(--accent-green)' }}
            />
            <span style={{ fontSize: '10px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
              FETCHING {ticker}
            </span>
          </div>
        </div>
      )}

      {/* Crosshair price badge */}
      {crosshairPrice != null && (
        <div
          className="absolute top-2 left-3 z-10 px-2 py-0.5 rounded-sm pointer-events-none"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-mono)',
            fontSize: '11px',
            color: 'var(--text-primary)',
          }}
        >
          ₹{crosshairPrice.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
        </div>
      )}

      <div
        ref={containerRef}
        className="w-full h-full"
        id="candlestick-chart-container"
      />
    </div>
  )
}
