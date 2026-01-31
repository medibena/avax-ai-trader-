import { NextResponse } from 'next/server'
import { getPortfolio, getTrades, formatTrade } from '@/lib/contract'
import { getAVAXPrice } from '@/lib/price'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const [portfolio, trades, priceData] = await Promise.all([
      getPortfolio(),
      getTrades(),
      getAVAXPrice(),
    ])

    const formattedTrades = trades.map((trade, index) => formatTrade(trade, index))

    const totalValue = portfolio.usdBalance + (portfolio.avaxBalance * priceData.price)
    const initialBalance = 10000
    const pnl = totalValue - initialBalance
    const pnlPercent = (pnl / initialBalance) * 100

    return NextResponse.json({
      usdBalance: portfolio.usdBalance,
      avaxBalance: portfolio.avaxBalance,
      avaxPrice: priceData.price,
      totalValue,
      pnl,
      pnlPercent,
      trades: formattedTrades,
    })
  } catch (error) {
    console.error('Error fetching portfolio:', error)
    return NextResponse.json(
      { error: 'Failed to fetch portfolio' },
      { status: 500 }
    )
  }
}
