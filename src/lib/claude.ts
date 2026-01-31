import Anthropic from '@anthropic-ai/sdk'
import { calculateIndicators } from './price'

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
})

export interface TradeDecision {
  action: 'buy' | 'sell' | 'hold'
  confidence: number
  amount?: number
  reasoning: string
}

export interface MarketContext {
  currentPrice: number
  priceHistory: { timestamp: number; price: number }[]
  portfolio: {
    usdBalance: number
    avaxBalance: number
  }
  recentTrades: {
    isBuy: boolean
    avaxAmount: number
    usdValue: number
    timestamp: number
  }[]
}

export async function analyzeMarket(context: MarketContext): Promise<TradeDecision> {
  const prices = context.priceHistory.map(p => p.price)
  const indicators = calculateIndicators(prices)

  const prompt = `You are an AI trading assistant analyzing AVAX (Avalanche) cryptocurrency. Based on the market data provided, decide whether to BUY, SELL, or HOLD.

## Current Market Data
- Current Price: $${context.currentPrice.toFixed(2)}
- 24h Price Range: $${Math.min(...prices).toFixed(2)} - $${Math.max(...prices).toFixed(2)}
- SMA(20): $${indicators.sma20.toFixed(2)}
- RSI(14): ${indicators.rsi.toFixed(1)}
- Trend: ${indicators.trend}

## Portfolio Status
- USD Balance: $${context.portfolio.usdBalance.toFixed(2)}
- AVAX Holdings: ${context.portfolio.avaxBalance.toFixed(4)} AVAX
- Total Value: $${(context.portfolio.usdBalance + context.portfolio.avaxBalance * context.currentPrice).toFixed(2)}

## Recent Trades
${context.recentTrades.slice(-5).map(t =>
  `- ${t.isBuy ? 'BOUGHT' : 'SOLD'} ${t.avaxAmount.toFixed(4)} AVAX at $${(t.usdValue / t.avaxAmount).toFixed(2)}`
).join('\n') || 'No recent trades'}

## Trading Rules
1. Never invest more than 30% of USD balance in a single trade
2. RSI below 30 suggests oversold (potential buy)
3. RSI above 70 suggests overbought (potential sell)
4. Always maintain some cash reserve
5. Consider the trend direction before trading

Respond with a JSON object containing:
- "action": "buy" | "sell" | "hold"
- "confidence": 0-100 (how confident you are)
- "amount": number (only for buy/sell, the USD amount to trade)
- "reasoning": string (2-3 sentences explaining your decision)

Important: Only output the JSON object, nothing else.`

  try {
    const message = await anthropic.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 500,
      messages: [
        { role: 'user', content: prompt }
      ],
    })

    const content = message.content[0]
    if (content.type !== 'text') {
      throw new Error('Unexpected response type')
    }

    const decision = JSON.parse(content.text) as TradeDecision

    // Validate the response
    if (!['buy', 'sell', 'hold'].includes(decision.action)) {
      throw new Error('Invalid action')
    }

    decision.confidence = Math.min(100, Math.max(0, decision.confidence))

    return decision
  } catch (error) {
    console.error('Error analyzing market:', error)
    return {
      action: 'hold',
      confidence: 50,
      reasoning: 'Unable to analyze market conditions. Holding current position as a precaution.',
    }
  }
}

export function calculateTradeAmount(
  decision: TradeDecision,
  portfolio: { usdBalance: number; avaxBalance: number },
  currentPrice: number
): { avaxAmount: number; usdValue: number } {
  if (decision.action === 'hold') {
    return { avaxAmount: 0, usdValue: 0 }
  }

  const maxTradePercent = 0.3 // Max 30% of balance per trade
  const confidenceMultiplier = decision.confidence / 100

  if (decision.action === 'buy') {
    const maxUSD = portfolio.usdBalance * maxTradePercent * confidenceMultiplier
    const usdValue = decision.amount
      ? Math.min(decision.amount, maxUSD)
      : maxUSD
    const avaxAmount = usdValue / currentPrice
    return { avaxAmount, usdValue }
  } else {
    const maxAVAX = portfolio.avaxBalance * maxTradePercent * confidenceMultiplier
    const avaxAmount = decision.amount
      ? Math.min(decision.amount / currentPrice, maxAVAX)
      : maxAVAX
    const usdValue = avaxAmount * currentPrice
    return { avaxAmount, usdValue }
  }
}
