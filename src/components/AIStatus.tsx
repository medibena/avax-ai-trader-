'use client'

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Brain, Zap, Clock, RefreshCw } from 'lucide-react'
import { useState } from 'react'

interface AIStatusProps {
  lastAnalysis?: {
    action: 'buy' | 'sell' | 'hold'
    confidence: number
    reasoning: string
    timestamp: number
  }
  onTriggerAnalysis: () => Promise<void>
  isAnalyzing?: boolean
}

export function AIStatus({ lastAnalysis, onTriggerAnalysis, isAnalyzing }: AIStatusProps) {
  const [loading, setLoading] = useState(false)

  const handleAnalyze = async () => {
    setLoading(true)
    try {
      await onTriggerAnalysis()
    } finally {
      setLoading(false)
    }
  }

  const getActionColor = (action?: string) => {
    switch (action) {
      case 'buy': return 'success'
      case 'sell': return 'destructive'
      default: return 'secondary'
    }
  }

  const getActionIcon = (action?: string) => {
    switch (action) {
      case 'buy': return '📈'
      case 'sell': return '📉'
      default: return '⏸️'
    }
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg font-medium">AI Analysis</CardTitle>
          </div>
          <Button
            size="sm"
            onClick={handleAnalyze}
            disabled={loading || isAnalyzing}
            className="gap-2"
          >
            {loading || isAnalyzing ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Zap className="h-4 w-4" />
            )}
            Analyze
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {lastAnalysis ? (
          <>
            {/* Action & Confidence */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">{getActionIcon(lastAnalysis.action)}</span>
                <Badge variant={getActionColor(lastAnalysis.action)} className="text-sm uppercase">
                  {lastAnalysis.action}
                </Badge>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Confidence</p>
                <p className="text-lg font-semibold">{lastAnalysis.confidence}%</p>
              </div>
            </div>

            {/* Reasoning */}
            <div className="space-y-2">
              <p className="text-sm font-medium">Reasoning</p>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {lastAnalysis.reasoning}
              </p>
            </div>

            {/* Timestamp */}
            <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2 border-t">
              <Clock className="h-3 w-3" />
              <span>
                Last analysis: {new Date(lastAnalysis.timestamp * 1000).toLocaleString()}
              </span>
            </div>
          </>
        ) : (
          <div className="text-center py-8">
            <Brain className="h-12 w-12 mx-auto text-muted-foreground/50 mb-4" />
            <p className="text-muted-foreground">
              No analysis yet. Click &quot;Analyze&quot; to get AI trading insights.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
