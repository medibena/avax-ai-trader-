'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatUSD, formatAVAX, formatPercent } from '@/lib/utils'
import { TrendingUp, TrendingDown, Wallet, Coins } from 'lucide-react'

interface PortfolioProps {
  usdBalance: number
  avaxBalance: number
  avaxPrice: number
  initialBalance?: number
}

export function Portfolio({
  usdBalance,
  avaxBalance,
  avaxPrice,
  initialBalance = 10000
}: PortfolioProps) {
  const avaxValue = avaxBalance * avaxPrice
  const totalValue = usdBalance + avaxValue
  const pnl = totalValue - initialBalance
  const pnlPercent = (pnl / initialBalance) * 100
  const isProfit = pnl >= 0

  return (
    <Card className="relative overflow-hidden">
      <div className={`absolute inset-0 opacity-5 ${isProfit ? 'bg-green-500' : 'bg-red-500'}`} />
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium">Portfolio</CardTitle>
          <Badge variant={isProfit ? 'success' : 'destructive'} className="gap-1">
            {isProfit ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
            {formatPercent(pnlPercent)}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Total Value */}
        <div>
          <p className="text-sm text-muted-foreground">Total Value</p>
          <p className="text-3xl font-bold">{formatUSD(totalValue)}</p>
          <p className={`text-sm ${isProfit ? 'text-green-500' : 'text-red-500'}`}>
            {isProfit ? '+' : ''}{formatUSD(pnl)} from start
          </p>
        </div>

        {/* Balances */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Wallet className="h-4 w-4" />
              <span className="text-sm">USD</span>
            </div>
            <p className="text-xl font-semibold">{formatUSD(usdBalance)}</p>
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-muted-foreground">
              <Coins className="h-4 w-4" />
              <span className="text-sm">AVAX</span>
            </div>
            <p className="text-xl font-semibold">{formatAVAX(avaxBalance)}</p>
            <p className="text-xs text-muted-foreground">≈ {formatUSD(avaxValue)}</p>
          </div>
        </div>

        {/* Current Price */}
        <div className="pt-2 border-t">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">AVAX Price</span>
            <span className="font-medium">{formatUSD(avaxPrice)}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
