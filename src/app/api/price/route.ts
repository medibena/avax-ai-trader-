import { NextResponse } from 'next/server'
import { getAVAXPrice, getAVAXOHLC } from '@/lib/price'

export const dynamic = 'force-dynamic'
export const revalidate = 30

export async function GET() {
  try {
    const [priceData, ohlcData] = await Promise.all([
      getAVAXPrice(),
      getAVAXOHLC(1),
    ])

    return NextResponse.json({
      price: priceData.price,
      change24h: priceData.change24h,
      ohlc: ohlcData,
      timestamp: Date.now(),
    })
  } catch (error) {
    console.error('Error fetching price:', error)
    return NextResponse.json(
      { error: 'Failed to fetch price data' },
      { status: 500 }
    )
  }
}
