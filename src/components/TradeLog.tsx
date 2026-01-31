'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { formatUSD, formatAVAX, formatTimestamp, shortenTxHash } from '@/lib/utils'
import { ExternalLink, ArrowUpRight, ArrowDownRight, ScrollText } from 'lucide-react'
import { useState } from 'react'

export interface Trade {
  id: number
  timestamp: number
  isBuy: boolean
  avaxAmount: number
  usdValue: number
  reason: string
  txHash?: string
}

interface TradeLogProps {
  trades: Trade[]
}

export function TradeLog({ trades }: TradeLogProps) {
  const [expandedId, setExpandedId] = useState<number | null>(null)

  const sortedTrades = [...trades].sort((a, b) => b.timestamp - a.timestamp)

  return (
    <Card className="h-full">
      <CardHeader className="pb-2">
        <div className="flex items-center gap-2">
          <ScrollText className="h-5 w-5 text-primary" />
          <CardTitle className="text-lg font-medium">Trade History</CardTitle>
          <Badge variant="outline" className="ml-auto">
            {trades.length} trades
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        {trades.length === 0 ? (
          <div className="text-center py-12">
            <ScrollText className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              No trades yet. The AI will log trades here.
            </p>
          </div>
        ) : (
          <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2">
            {sortedTrades.map((trade) => (
              <div
                key={trade.id}
                className="border rounded-lg p-3 hover:bg-muted/50 transition-colors cursor-pointer"
                onClick={() => setExpandedId(expandedId === trade.id ? null : trade.id)}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {trade.isBuy ? (
                      <div className="p-1.5 rounded-full bg-green-500/20">
                        <ArrowUpRight className="h-4 w-4 text-green-500" />
                      </div>
                    ) : (
                      <div className="p-1.5 rounded-full bg-red-500/20">
                        <ArrowDownRight className="h-4 w-4 text-red-500" />
                      </div>
                    )}
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant={trade.isBuy ? 'success' : 'destructive'}>
                          {trade.isBuy ? 'BUY' : 'SELL'}
                        </Badge>
                        <span className="font-medium">{formatAVAX(trade.avaxAmount)}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {formatTimestamp(trade.timestamp)}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium">{formatUSD(trade.usdValue)}</p>
                    <p className="text-xs text-muted-foreground">
                      @ {formatUSD(trade.usdValue / trade.avaxAmount)}/AVAX
                    </p>
                  </div>
                </div>

                {expandedId === trade.id && (
                  <div className="mt-3 pt-3 border-t space-y-2">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">AI Reasoning</p>
                      <p className="text-sm">{trade.reason}</p>
                    </div>
                    {trade.txHash && (
                      <a
                        href={`https://snowtrace.io/tx/${trade.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <ExternalLink className="h-3 w-3" />
                        View on Snowtrace ({shortenTxHash(trade.txHash)})
                      </a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
