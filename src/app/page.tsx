'use client'

import { useEffect, useState, useCallback } from 'react'
import { PriceChart } from '@/components/PriceChart'
import { Portfolio } from '@/components/Portfolio'
import { TradeLog, Trade } from '@/components/TradeLog'
import { AIStatus } from '@/components/AIStatus'
import { ThemeToggle } from '@/components/ThemeToggle'
import { CandlestickData, Time } from 'lightweight-charts'

interface PriceData {
  price: number
  change24h: number
  ohlc: CandlestickData<Time>[]
}

interface PortfolioData {
  usdBalance: number
  avaxBalance: number
  trades: Trade[]
}

interface AnalysisData {
  action: 'buy' | 'sell' | 'hold'
  confidence: number
  reasoning: string
  timestamp: number
}

export default function Home() {
  const [priceData, setPriceData] = useState<PriceData>({
    price: 0,
    change24h: 0,
    ohlc: [],
  })
  const [portfolio, setPortfolio] = useState<PortfolioData>({
    usdBalance: 10000,
    avaxBalance: 0,
    trades: [],
  })
  const [lastAnalysis, setLastAnalysis] = useState<AnalysisData | null>(null)
  const [isAnalyzing, setIsAnalyzing] = useState(false)

  const fetchPriceData = useCallback(async () => {
    try {
      const response = await fetch('/api/price')
      const data = await response.json()
      setPriceData({
        price: data.price,
        change24h: data.change24h,
        ohlc: data.ohlc,
      })
    } catch (error) {
      console.error('Error fetching price:', error)
    }
  }, [])

  const fetchPortfolio = useCallback(async () => {
    try {
      const response = await fetch('/api/portfolio')
      const data = await response.json()
      setPortfolio({
        usdBalance: data.usdBalance,
        avaxBalance: data.avaxBalance,
        trades: data.trades,
      })
    } catch (error) {
      console.error('Error fetching portfolio:', error)
    }
  }, [])

  const triggerAnalysis = async () => {
    setIsAnalyzing(true)
    try {
      const response = await fetch('/api/trade', { method: 'POST' })
      const data = await response.json()

      setLastAnalysis({
        action: data.action,
        confidence: data.confidence,
        reasoning: data.reasoning,
        timestamp: data.timestamp,
      })

      // Refresh portfolio after trade
      if (data.action !== 'hold' && data.txHash) {
        await fetchPortfolio()
      }
    } catch (error) {
      console.error('Error triggering analysis:', error)
    } finally {
      setIsAnalyzing(false)
    }
  }

  useEffect(() => {
    fetchPriceData()
    fetchPortfolio()

    // Auto-refresh price every 30 seconds
    const priceInterval = setInterval(fetchPriceData, 30000)

    return () => {
      clearInterval(priceInterval)
    }
  }, [fetchPriceData, fetchPortfolio])

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-avax-red to-red-600 flex items-center justify-center shadow-lg">
                <span className="text-white font-bold text-xl">A</span>
              </div>
              <div>
                <h1 className="text-xl font-bold">AVAX AI Trader</h1>
                <p className="text-sm text-muted-foreground">Powered by Claude</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-2 text-sm text-muted-foreground">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                Avalanche Mainnet
              </div>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Left Column - Chart (spans 2 columns on large screens) */}
          <div className="lg:col-span-2 space-y-6">
            <PriceChart
              data={priceData.ohlc}
              currentPrice={priceData.price}
              change24h={priceData.change24h}
              onRefresh={fetchPriceData}
            />
            <TradeLog trades={portfolio.trades} />
          </div>

          {/* Right Column - Portfolio & AI */}
          <div className="space-y-6">
            <Portfolio
              usdBalance={portfolio.usdBalance}
              avaxBalance={portfolio.avaxBalance}
              avaxPrice={priceData.price}
            />
            <AIStatus
              lastAnalysis={lastAnalysis || undefined}
              onTriggerAnalysis={triggerAnalysis}
              isAnalyzing={isAnalyzing}
            />
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t mt-auto">
        <div className="container mx-auto px-4 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-sm text-muted-foreground">
            <p>Virtual trading only - not real funds</p>
            <div className="flex items-center gap-4">
              <a
                href="https://snowtrace.io"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                Snowtrace
              </a>
              <a
                href="https://www.coingecko.com/en/coins/avalanche-2"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-foreground transition-colors"
              >
                CoinGecko
              </a>
            </div>
          </div>
        </div>
      </footer>
    </main>
  )
}
