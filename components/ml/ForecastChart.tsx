'use client'

import { useEffect, useRef } from 'react'
import {
  createChart,
  ColorType,
  CrosshairMode,
  CandlestickSeries,
  LineSeries,
  type IChartApi,
  type ISeriesApi,
} from 'lightweight-charts'

interface ForecastChartProps {
  ticker: string
  candles: any[]
  forecast: Array<{ time: number, value: number }>
  loading?: boolean
}

export default function ForecastChart({ ticker, candles, forecast, loading }: ForecastChartProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleSeriesRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const forecastSeriesRef = useRef<ISeriesApi<'Line'> | null>(null)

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
      crosshair: { mode: CrosshairMode.Normal },
      rightPriceScale: { borderColor: '#1f1f1f' },
      timeScale: { borderColor: '#1f1f1f', timeVisible: true },
    })
    chartRef.current = chart

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#00ff87', downColor: '#ff3a5c',
      borderUpColor: '#00ff87', borderDownColor: '#ff3a5c',
      wickUpColor: '#00cc6a', wickDownColor: '#cc2f4a',
    })
    candleSeriesRef.current = candleSeries

    const forecastSeries = chart.addSeries(LineSeries, {
      color: '#00ff87',
      lineWidth: 2,
      lineStyle: 1, // Dashed
      crosshairMarkerVisible: true,
    })
    forecastSeriesRef.current = forecastSeries

    return () => {
      chart.remove()
      chartRef.current = null
      candleSeriesRef.current = null
      forecastSeriesRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!candleSeriesRef.current || !forecastSeriesRef.current || !chartRef.current) return

    if (candles.length) {
      const sorted = [...candles].sort((a, b) => a.time - b.time)
      candleSeriesRef.current.setData(sorted as any)
      
      if (forecast.length) {
        // Tie the forecast line to the last close to make it continuous
        const lastCandle = sorted[sorted.length - 1]
        const forecastData = [
          { time: lastCandle.time as any, value: lastCandle.close },
          ...forecast.map(f => ({ time: f.time as any, value: f.value }))
        ]
        forecastSeriesRef.current.setData(forecastData)
      } else {
        forecastSeriesRef.current.setData([])
      }

      chartRef.current.timeScale().fitContent()
    }
  }, [candles, forecast])

  return (
    <div className="relative w-full h-full bg-surface">
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center z-10" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <div className="flex flex-col items-center gap-3">
             <div className="w-6 h-6 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: 'var(--accent-blue)', borderTopColor: 'transparent' }} />
             <span style={{ fontSize: '10px', color: 'var(--accent-blue)', fontFamily: 'var(--font-mono)' }}>COMPUTING GRADIENTS...</span>
          </div>
        </div>
      )}
      <div ref={containerRef} className="w-full h-full" />
    </div>
  )
}
