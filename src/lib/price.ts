import { Time } from 'lightweight-charts'

export interface OHLCData {
  time: Time
  open: number
  high: number
  low: number
  close: number
}

export interface PriceData {
  price: number
  change24h: number
  ohlc: OHLCData[]
}

const COINGECKO_API = 'https://api.coingecko.com/api/v3'

export async function getAVAXPrice(): Promise<{ price: number; change24h: number }> {
  try {
    const response = await fetch(
      `${COINGECKO_API}/simple/price?ids=avalanche-2&vs_currencies=usd&include_24hr_change=true`,
      { next: { revalidate: 30 } }
    )

    if (!response.ok) throw new Error('Failed to fetch price')

    const data = await response.json()

    return {
      price: data['avalanche-2'].usd,
      change24h: data['avalanche-2'].usd_24h_change || 0,
    }
  } catch (error) {
    console.error('Error fetching AVAX price:', error)
    return { price: 0, change24h: 0 }
  }
}

export async function getAVAXOHLC(days: number = 1): Promise<OHLCData[]> {
  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/avalanche-2/ohlc?vs_currency=usd&days=${days}`,
      { next: { revalidate: 60 } }
    )

    if (!response.ok) throw new Error('Failed to fetch OHLC data')

    const data = await response.json()

    return data.map((candle: number[]) => ({
      time: Math.floor(candle[0] / 1000) as Time,
      open: candle[1],
      high: candle[2],
      low: candle[3],
      close: candle[4],
    }))
  } catch (error) {
    console.error('Error fetching OHLC data:', error)
    return []
  }
}

export async function getPriceHistory(hours: number = 24): Promise<{ timestamp: number; price: number }[]> {
  try {
    const response = await fetch(
      `${COINGECKO_API}/coins/avalanche-2/market_chart?vs_currency=usd&days=${hours / 24}`,
      { next: { revalidate: 300 } }
    )

    if (!response.ok) throw new Error('Failed to fetch price history')

    const data = await response.json()

    return data.prices.map((point: [number, number]) => ({
      timestamp: Math.floor(point[0] / 1000),
      price: point[1],
    }))
  } catch (error) {
    console.error('Error fetching price history:', error)
    return []
  }
}

export function calculateIndicators(prices: number[]): {
  sma20: number
  rsi: number
  trend: 'bullish' | 'bearish' | 'neutral'
} {
  if (prices.length < 20) {
    return { sma20: prices[prices.length - 1] || 0, rsi: 50, trend: 'neutral' }
  }

  // SMA 20
  const sma20 = prices.slice(-20).reduce((a, b) => a + b, 0) / 20

  // RSI 14
  const changes = prices.slice(-15).map((price, i, arr) =>
    i === 0 ? 0 : price - arr[i - 1]
  ).slice(1)

  const gains = changes.filter(c => c > 0)
  const losses = changes.filter(c => c < 0).map(c => Math.abs(c))

  const avgGain = gains.length > 0 ? gains.reduce((a, b) => a + b, 0) / 14 : 0
  const avgLoss = losses.length > 0 ? losses.reduce((a, b) => a + b, 0) / 14 : 0

  const rs = avgLoss === 0 ? 100 : avgGain / avgLoss
  const rsi = 100 - (100 / (1 + rs))

  // Trend
  const currentPrice = prices[prices.length - 1]
  const trend = currentPrice > sma20 * 1.02 ? 'bullish'
    : currentPrice < sma20 * 0.98 ? 'bearish'
    : 'neutral'

  return { sma20, rsi, trend }
}
