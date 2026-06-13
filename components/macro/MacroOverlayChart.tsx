'use client'

import { useEffect, useRef, useState } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
} from 'lightweight-charts'
import type { OHLCV } from '@/lib/indicators'

interface MacroOverlayChartProps {
  ticker: string
  candles: OHLCV[]
  loading?: boolean
  toggles: Record<string, boolean>
  overlays: {
    ema20: number[]
    ema50: number[]
    ema200: number[]
    bos: Array<{ time: number; type: 'bullish' | 'bearish'; level: number }>
    choch: Array<{ time: number; type: 'bullish' | 'bearish'; level: number }>
    fvg: Array<{ time: number; type: 'bullish' | 'bearish'; top: number; bottom: number }>
    ob: Array<{ time: number; type: 'bullish' | 'bearish'; top: number; bottom: number }>
    liquidity: Array<{ price: number; strength: number; type: 'buy-side' | 'sell-side' }>
  }
}

export default function MacroOverlayChart({ ticker, candles, loading, toggles, overlays }: MacroOverlayChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const lineSeriesRefs = useRef<Record<string, ISeriesApi<'Line'>[]>>({})

  useEffect(() => {
    if (!containerRef.current) return

    const chart = createChart(containerRef.current, {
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
      },
      rightPriceScale: {
        borderColor: '#1f1f1f',
      },
      timeScale: {
        borderColor: '#1f1f1f',
        timeVisible: true,
      },
    })
    chartRef.current = chart

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00ff87',
      downColor: '#ff3a5c',
      borderUpColor: '#00ff87',
      borderDownColor: '#ff3a5c',
      wickUpColor: '#00cc6a',
      wickDownColor: '#cc2f4a',
    })
    candleSeriesRef.current = candleSeries

    return () => {
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
      lineSeriesRefs.current = {}
    }
  }, [])

  // Sync data and overlays
  useEffect(() => {
    if (!candleSeriesRef.current || !chartRef.current || !candles.length) return

    const sorted = [...candles].sort((a, b) => a.time - b.time)
    
    candleSeriesRef.current.setData(
      sorted.map((c) => ({
        time: c.time as any,
        open: c.open,
        high: c.high,
        low: c.low,
        close: c.close,
      }))
    )

    // Helper to clear specific overlay series
    const clearSeries = (key: string) => {
      if (lineSeriesRefs.current[key]) {
        lineSeriesRefs.current[key].forEach(s => chartRef.current?.removeSeries(s))
        lineSeriesRefs.current[key] = []
      }
    }

    // Function to map indicator array to LineSeries data format
    const mapIndicator = (data: number[]) => {
      return sorted.map((c, i) => ({ time: c.time as any, value: data[i] })).filter(d => !isNaN(d.value))
    }

    // EMA 20
    clearSeries('ema20')
    if (toggles.ema20 && overlays.ema20.length) {
      const s = chartRef.current.addSeries(LineSeries, { color: '#3b82f6', lineWidth: 1, crosshairMarkerVisible: false })
      s.setData(mapIndicator(overlays.ema20))
      lineSeriesRefs.current['ema20'] = [s]
    }

    // EMA 50
    clearSeries('ema50')
    if (toggles.ema50 && overlays.ema50.length) {
      const s = chartRef.current.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 1, crosshairMarkerVisible: false })
      s.setData(mapIndicator(overlays.ema50))
      lineSeriesRefs.current['ema50'] = [s]
    }

    // EMA 200
    clearSeries('ema200')
    if (toggles.ema200 && overlays.ema200.length) {
      const s = chartRef.current.addSeries(LineSeries, { color: '#a855f7', lineWidth: 2, crosshairMarkerVisible: false })
      s.setData(mapIndicator(overlays.ema200))
      lineSeriesRefs.current['ema200'] = [s]
    }

    // BOS / ChoCh (rendered as short horizontal lines)
    clearSeries('bos')
    if (toggles.bos) {
      lineSeriesRefs.current['bos'] = overlays.bos.map(b => {
        const s = chartRef.current!.addSeries(LineSeries, { color: b.type === 'bullish' ? '#00ff87' : '#ff3a5c', lineWidth: 2, lineStyle: 1, crosshairMarkerVisible: false })
        const idx = sorted.findIndex(c => c.time === b.time)
        if (idx !== -1) {
          const data = []
          for (let i = idx; i < Math.min(idx + 10, sorted.length); i++) {
            data.push({ time: sorted[i].time as any, value: b.level })
          }
          s.setData(data)
        }
        return s
      })
    }

    clearSeries('choch')
    if (toggles.choch) {
      lineSeriesRefs.current['choch'] = overlays.choch.map(ch => {
        const s = chartRef.current!.addSeries(LineSeries, { color: '#f59e0b', lineWidth: 2, lineStyle: 1, crosshairMarkerVisible: false })
        const idx = sorted.findIndex(c => c.time === ch.time)
        if (idx !== -1) {
          const data = []
          for (let i = idx; i < Math.min(idx + 15, sorted.length); i++) {
            data.push({ time: sorted[i].time as any, value: ch.level })
          }
          s.setData(data)
        }
        return s
      })
    }

    chartRef.current?.timeScale().fitContent()
  }, [candles, toggles, overlays])

  return (
    <div className="relative w-full h-full bg-surface">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-10" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <div className="w-5 h-5 rounded-full border-2 animate-spin" style={{ borderColor: 'var(--border-accent)', borderTopColor: 'var(--accent-green)' }} />
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
