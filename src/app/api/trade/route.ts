import { NextResponse } from 'next/server'
import { analyzeMarket, calculateTradeAmount, type MarketContext } from '@/lib/claude'
import { getPortfolio, getTrades, formatTrade, logTrade } from '@/lib/contract'
import { getAVAXPrice, getPriceHistory } from '@/lib/price'

export const dynamic = 'force-dynamic'

export async function POST() {
  try {
    // Gather market context
    const [portfolio, trades, priceData, priceHistory] = await Promise.all([
      getPortfolio(),
      getTrades(),
      getAVAXPrice(),
      getPriceHistory(24),
    ])

    const formattedTrades = trades.map((trade, index) => formatTrade(trade, index))

    const context: MarketContext = {
      currentPrice: priceData.price,
      priceHistory,
      portfolio,
      recentTrades: formattedTrades.slice(-5).map(t => ({
        isBuy: t.isBuy,
        avaxAmount: t.avaxAmount,
        usdValue: t.usdValue,
        timestamp: t.timestamp,
      })),
    }

    // Get AI decision
    const decision = await analyzeMarket(context)

    // If holding, just return the analysis
    if (decision.action === 'hold') {
      return NextResponse.json({
        action: 'hold',
        confidence: decision.confidence,
        reasoning: decision.reasoning,
        timestamp: Math.floor(Date.now() / 1000),
      })
    }

    // Calculate trade amounts
    const { avaxAmount, usdValue } = calculateTradeAmount(
      decision,
      portfolio,
      priceData.price
    )

    // Check if we have enough balance
    if (decision.action === 'buy' && usdValue > portfolio.usdBalance) {
      return NextResponse.json({
        action: 'hold',
        confidence: decision.confidence,
        reasoning: `Wanted to buy but insufficient USD balance. ${decision.reasoning}`,
        timestamp: Math.floor(Date.now() / 1000),
      })
    }

    if (decision.action === 'sell' && avaxAmount > portfolio.avaxBalance) {
      return NextResponse.json({
        action: 'hold',
        confidence: decision.confidence,
        reasoning: `Wanted to sell but insufficient AVAX balance. ${decision.reasoning}`,
        timestamp: Math.floor(Date.now() / 1000),
      })
    }

    // Execute the trade by logging to contract
    let txHash: string | undefined

    try {
      txHash = await logTrade(
        decision.action === 'buy',
        avaxAmount,
        usdValue,
        decision.reasoning
      )
    } catch (error) {
      console.error('Error logging trade to contract:', error)
      // Continue without blockchain logging in development
    }

    return NextResponse.json({
      action: decision.action,
      confidence: decision.confidence,
      amount: avaxAmount,
      usdValue,
      reasoning: decision.reasoning,
      txHash,
      timestamp: Math.floor(Date.now() / 1000),
    })
  } catch (error) {
    console.error('Error executing trade:', error)
    return NextResponse.json(
      { error: 'Failed to execute trade analysis' },
      { status: 500 }
    )
  }
}
