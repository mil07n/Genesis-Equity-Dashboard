export interface OHLCV {
  time: number
  open: number
  high: number
  low: number
  close: number
  volume: number
}

// ─── Moving Averages ───

export function sma(data: number[], period: number): number[] {
  const result: number[] = new Array(data.length).fill(NaN)
  let sum = 0
  for (let i = 0; i < data.length; i++) {
    sum += data[i]
    if (i >= period) sum -= data[i - period]
    if (i >= period - 1) result[i] = sum / period
  }
  return result
}

export function ema(data: number[], period: number): number[] {
  const result: number[] = new Array(data.length).fill(NaN)
  if (data.length < period) return result
  
  const multiplier = 2 / (period + 1)
  let prevEma = data.slice(0, period).reduce((a, b) => a + b, 0) / period
  result[period - 1] = prevEma

  for (let i = period; i < data.length; i++) {
    prevEma = (data[i] - prevEma) * multiplier + prevEma
    result[i] = prevEma
  }
  return result
}

export function vwap(candles: OHLCV[]): number[] {
  const result: number[] = new Array(candles.length).fill(NaN)
  let cumulativePriceVolume = 0
  let cumulativeVolume = 0

  for (let i = 0; i < candles.length; i++) {
    const typicalPrice = (candles[i].high + candles[i].low + candles[i].close) / 3
    cumulativePriceVolume += typicalPrice * candles[i].volume
    cumulativeVolume += candles[i].volume
    result[i] = cumulativeVolume === 0 ? typicalPrice : cumulativePriceVolume / cumulativeVolume
  }
  return result
}

// ─── Momentum ───

export function rsi(closes: number[], period: number): number[] {
  const result: number[] = new Array(closes.length).fill(NaN)
  if (closes.length < period + 1) return result

  let avgGain = 0
  let avgLoss = 0

  for (let i = 1; i <= period; i++) {
    const diff = closes[i] - closes[i - 1]
    if (diff > 0) avgGain += diff
    else avgLoss += Math.abs(diff)
  }
  avgGain /= period
  avgLoss /= period

  result[period] = 100 - 100 / (1 + avgGain / (avgLoss === 0 ? 1e-10 : avgLoss))

  for (let i = period + 1; i < closes.length; i++) {
    const diff = closes[i] - closes[i - 1]
    const gain = diff > 0 ? diff : 0
    const loss = diff < 0 ? Math.abs(diff) : 0
    avgGain = (avgGain * (period - 1) + gain) / period
    avgLoss = (avgLoss * (period - 1) + loss) / period
    result[i] = 100 - 100 / (1 + avgGain / (avgLoss === 0 ? 1e-10 : avgLoss))
  }
  return result
}

export function macd(closes: number[], fast: number, slow: number, signalPeriod: number) {
  const fastEma = ema(closes, fast)
  const slowEma = ema(closes, slow)
  const macdLine = new Array(closes.length).fill(NaN)

  for (let i = 0; i < closes.length; i++) {
    if (!isNaN(fastEma[i]) && !isNaN(slowEma[i])) {
      macdLine[i] = fastEma[i] - slowEma[i]
    }
  }

  // Calculate signal line which is an EMA of the MACD line
  // We need to filter out NaNs first
  const validMacdLine = macdLine.filter((v) => !isNaN(v))
  const signalEma = ema(validMacdLine, signalPeriod)
  const signalLine = new Array(closes.length).fill(NaN)
  const histogram = new Array(closes.length).fill(NaN)

  const offset = closes.length - validMacdLine.length
  for (let i = offset; i < closes.length; i++) {
    signalLine[i] = signalEma[i - offset]
    if (!isNaN(macdLine[i]) && !isNaN(signalLine[i])) {
      histogram[i] = macdLine[i] - signalLine[i]
    }
  }

  return { macd: macdLine, signal: signalLine, histogram }
}

// ─── Volatility ───

export function atr(candles: OHLCV[], period: number): number[] {
  const tr: number[] = new Array(candles.length).fill(NaN)
  const result: number[] = new Array(candles.length).fill(NaN)

  if (candles.length === 0) return result
  tr[0] = candles[0].high - candles[0].low

  for (let i = 1; i < candles.length; i++) {
    const h = candles[i].high
    const l = candles[i].low
    const prevC = candles[i - 1].close
    tr[i] = Math.max(h - l, Math.abs(h - prevC), Math.abs(l - prevC))
  }

  if (candles.length < period) return result
  result[period - 1] = tr.slice(0, period).reduce((a, b) => a + b, 0) / period

  for (let i = period; i < candles.length; i++) {
    result[i] = (result[i - 1] * (period - 1) + tr[i]) / period
  }
  return result
}

export function bollingerBands(closes: number[], period: number, stdDev: number) {
  const upper = new Array(closes.length).fill(NaN)
  const middle = sma(closes, period)
  const lower = new Array(closes.length).fill(NaN)

  for (let i = period - 1; i < closes.length; i++) {
    const slice = closes.slice(i - period + 1, i + 1)
    const mean = middle[i]
    const variance = slice.reduce((sum, val) => sum + Math.pow(val - mean, 2), 0) / period
    const std = Math.sqrt(variance)
    upper[i] = mean + stdDev * std
    lower[i] = mean - stdDev * std
  }

  return { upper, middle, lower }
}

// ─── Market Structure ───

export function detectSwings(candles: OHLCV[], lookback: number) {
  const swings: Array<{ time: number; type: 'HH' | 'HL' | 'LH' | 'LL'; price: number }> = []
  let lastHigh = -Infinity
  let lastLow = Infinity

  for (let i = lookback; i < candles.length - lookback; i++) {
    let isHigh = true
    let isLow = true
    const currentHigh = candles[i].high
    const currentLow = candles[i].low

    for (let j = i - lookback; j <= i + lookback; j++) {
      if (i === j) continue
      if (candles[j].high > currentHigh) isHigh = false
      if (candles[j].low < currentLow) isLow = false
    }

    if (isHigh) {
      swings.push({
        time: candles[i].time,
        type: currentHigh > lastHigh ? 'HH' : 'LH',
        price: currentHigh,
      })
      lastHigh = currentHigh
    }
    if (isLow) {
      swings.push({
        time: candles[i].time,
        type: currentLow > lastLow ? 'HL' : 'LL',
        price: currentLow,
      })
      lastLow = currentLow
    }
  }
  return swings
}

export function detectBOS(candles: OHLCV[]) {
  const swings = detectSwings(candles, 5)
  const bos: Array<{ time: number; type: 'bullish' | 'bearish'; level: number }> = []
  
  let recentHigh = -Infinity
  let recentLow = Infinity

  swings.forEach(s => {
    if (s.type === 'HH' || s.type === 'LH') recentHigh = s.price
    if (s.type === 'LL' || s.type === 'HL') recentLow = s.price
  })

  // Simplify BOS for this implementation: Price breaks previous HH or LL
  let lastHH = -Infinity
  let lastLL = Infinity

  for (let i = 1; i < swings.length; i++) {
    const prev = swings[i - 1]
    const curr = swings[i]

    if (curr.type === 'HH' && prev.type === 'HL' && curr.price > lastHH) {
      if (lastHH !== -Infinity) {
        bos.push({ time: curr.time, type: 'bullish', level: lastHH })
      }
      lastHH = curr.price
    }
    if (curr.type === 'LL' && prev.type === 'LH' && curr.price < lastLL) {
      if (lastLL !== Infinity) {
        bos.push({ time: curr.time, type: 'bearish', level: lastLL })
      }
      lastLL = curr.price
    }

    if (curr.type === 'HH') lastHH = curr.price
    if (curr.type === 'LL') lastLL = curr.price
  }

  return bos
}

export function detectChoCh(candles: OHLCV[]) {
  // Simplistic Change of Character detection
  const choch: Array<{ time: number; type: 'bullish' | 'bearish'; level: number }> = []
  const swings = detectSwings(candles, 5)
  
  for (let i = 2; i < swings.length; i++) {
    const s1 = swings[i-2]
    const s2 = swings[i-1]
    const s3 = swings[i]

    // Bearish trend changes to bullish (ChoCh)
    if (s1.type === 'LL' && s2.type === 'LH' && s3.type === 'HH') {
       choch.push({ time: s3.time, type: 'bullish', level: s2.price })
    }
    // Bullish trend changes to bearish
    if (s1.type === 'HH' && s2.type === 'HL' && s3.type === 'LL') {
       choch.push({ time: s3.time, type: 'bearish', level: s2.price })
    }
  }
  return choch
}

export function detectFVG(candles: OHLCV[]) {
  const fvgs: Array<{ time: number; type: 'bullish' | 'bearish'; top: number; bottom: number }> = []
  for (let i = 2; i < candles.length; i++) {
    const c1 = candles[i - 2]
    const c3 = candles[i]
    
    // Bullish FVG: c1.high < c3.low
    if (c1.high < c3.low) {
      fvgs.push({ time: candles[i-1].time, type: 'bullish', top: c3.low, bottom: c1.high })
    }
    // Bearish FVG: c1.low > c3.high
    else if (c1.low > c3.high) {
      fvgs.push({ time: candles[i-1].time, type: 'bearish', top: c1.low, bottom: c3.high })
    }
  }
  return fvgs
}

export function detectOrderBlocks(candles: OHLCV[]) {
  const obs: Array<{ time: number; type: 'bullish' | 'bearish'; top: number; bottom: number }> = []
  // Simplistic OB: last down candle before up move, last up candle before down move
  for (let i = 2; i < candles.length; i++) {
    const c1 = candles[i - 2]
    const c2 = candles[i - 1]
    const c3 = candles[i]

    // Bullish OB: Bearish c1 followed by strong bullish c2 and c3
    if (c1.close < c1.open && c2.close > c2.open && c3.close > c3.open && c3.close > c1.high) {
      obs.push({ time: c1.time, type: 'bullish', top: Math.max(c1.open, c1.close), bottom: c1.low })
    }
    // Bearish OB: Bullish c1 followed by strong bearish c2 and c3
    if (c1.close > c1.open && c2.close < c2.open && c3.close < c3.open && c3.close < c1.low) {
      obs.push({ time: c1.time, type: 'bearish', top: c1.high, bottom: Math.min(c1.open, c1.close) })
    }
  }
  return obs
}

export function detectLiquidityPools(candles: OHLCV[], sensitivity: number) {
  const pools: Array<{ price: number; strength: number; type: 'buy-side' | 'sell-side' }> = []
  const swings = detectSwings(candles, sensitivity)
  
  // Aggregate swings at similar prices
  const clusterDistance = (candles[candles.length - 1].close || 100) * 0.002 // 0.2%
  
  swings.forEach(s => {
    const type = (s.type === 'HH' || s.type === 'LH') ? 'buy-side' : 'sell-side'
    const existing = pools.find(p => Math.abs(p.price - s.price) < clusterDistance && p.type === type)
    if (existing) {
      existing.strength += 1
      existing.price = (existing.price + s.price) / 2 // refine center
    } else {
      pools.push({ price: s.price, strength: 1, type })
    }
  })
  
  return pools.filter(p => p.strength > 1)
}

// ─── Volume Analysis ───

export function volumeProfile(candles: OHLCV[], bins: number) {
  if (!candles.length) return []
  const maxPrice = Math.max(...candles.map(c => c.high))
  const minPrice = Math.min(...candles.map(c => c.low))
  const binSize = (maxPrice - minPrice) / bins
  
  const profile = new Array(bins).fill(0).map((_, i) => ({
    price: minPrice + (i + 0.5) * binSize,
    volume: 0,
    type: 'bull' as 'bull' | 'bear'
  }))
  
  candles.forEach(c => {
    const binIdx = Math.min(bins - 1, Math.floor((c.close - minPrice) / binSize))
    if (binIdx >= 0) {
      profile[binIdx].volume += c.volume
      profile[binIdx].type = c.close > c.open ? 'bull' : 'bear'
    }
  })
  
  return profile
}

export function volumeDelta(candles: OHLCV[]) {
  return candles.map(c => c.close > c.open ? c.volume : -c.volume)
}

export function cumulativeDelta(candles: OHLCV[]) {
  const delta = volumeDelta(candles)
  const cum = new Array(delta.length).fill(0)
  if (delta.length > 0) cum[0] = delta[0]
  for (let i = 1; i < delta.length; i++) {
    cum[i] = cum[i-1] + delta[i]
  }
  return cum
}
