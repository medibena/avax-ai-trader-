# AVAX AI Trader DApp

A beautiful, intelligent trading dashboard that uses Claude AI to make virtual trades on AVAX, with all decisions logged immutably on the Avalanche blockchain.

## Features

- **AI-Powered Trading**: Claude AI analyzes market conditions and makes buy/sell decisions
- **Virtual Portfolio**: $10,000 starting balance with real-time P&L tracking
- **On-Chain Trade Log**: Every trade is recorded on Avalanche with AI reasoning
- **Live Price Charts**: Real-time AVAX/USD candlestick charts
- **Dark/Light Theme**: Beautiful UI with theme toggle

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Frontend (Next.js)                        │
├─────────────────────────────────────────────────────────────────┤
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────┐ │
│  │ PriceChart  │  │  Portfolio  │  │  TradeLog   │  │AIStatus │ │
│  │ (Lightweight│  │ (Balance +  │  │(On-chain    │  │(Claude  │ │
│  │  Charts)    │  │    P&L)     │  │  history)   │  │analysis)│ │
│  └─────────────┘  └─────────────┘  └─────────────┘  └─────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│                     API Routes (Vercel)                          │
├─────────────────────────────────────────────────────────────────┤
│  /api/price      │  /api/trade         │  /api/portfolio        │
│  (CoinGecko)     │  (Claude + Contract)│  (Contract read)       │
└─────────────────────────────────────────────────────────────────┘
                              │
              ┌───────────────┼───────────────┐
              ▼               ▼               ▼
        ┌──────────┐   ┌──────────┐   ┌──────────────┐
        │ CoinGecko│   │  Claude  │   │  Avalanche   │
        │   API    │   │   API    │   │   C-Chain    │
        └──────────┘   └──────────┘   └──────────────┘
```

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js 14 (App Router) |
| Styling | TailwindCSS + shadcn/ui |
| Charts | Lightweight Charts (TradingView) |
| AI | Anthropic Claude API |
| Blockchain | Avalanche C-Chain Mainnet |
| Web3 | viem |
| Price Data | CoinGecko API |
| Deployment | Vercel |

## Smart Contract

### AITraderLog.sol

The contract stores all trade history on-chain with full transparency.

```solidity
struct Trade {
    uint256 timestamp;      // When the trade occurred
    bool isBuy;             // true = buy AVAX, false = sell AVAX
    uint256 avaxAmount;     // Amount of AVAX (18 decimals)
    uint256 usdValue;       // USD value at trade time (6 decimals)
    string reason;          // Claude's reasoning for the trade
}
```

**Functions:**
- `logTrade(bool isBuy, uint256 avaxAmount, uint256 usdValue, string reason)` - Log a new trade
- `getTrades()` - Get all trade history
- `getTradeCount()` - Get total number of trades
- `getPortfolio()` - Get current virtual balance

## Project Structure

```
avax-vercel/
├── contracts/
│   └── AITraderLog.sol          # Solidity smart contract
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── trade/route.ts   # AI trade execution endpoint
│   │   │   ├── price/route.ts   # Price data proxy
│   │   │   └── portfolio/route.ts
│   │   ├── page.tsx             # Main dashboard
│   │   ├── layout.tsx           # Root layout with providers
│   │   ├── providers.tsx        # Theme provider
│   │   └── globals.css          # Global styles
│   ├── components/
│   │   ├── ui/                  # shadcn/ui components
│   │   ├── PriceChart.tsx       # Candlestick chart
│   │   ├── Portfolio.tsx        # Balance display
│   │   ├── TradeLog.tsx         # Trade history table
│   │   ├── AIStatus.tsx         # AI analysis display
│   │   └── ThemeToggle.tsx      # Dark/light switch
│   └── lib/
│       ├── contract.ts          # Contract ABI & helpers
│       ├── claude.ts            # Claude API integration
│       └── price.ts             # CoinGecko helpers
├── hardhat.config.ts            # Hardhat configuration
├── package.json
├── next.config.js
├── tailwind.config.js
├── .env.example
└── PROJECT.md
```

## Environment Variables

```env
# Anthropic Claude API
ANTHROPIC_API_KEY=sk-ant-api03-...

# Server wallet for signing transactions
PRIVATE_KEY=0x...

# Deployed contract address
CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_CONTRACT_ADDRESS=0x...

# Optional: RPC URL (defaults to public Avalanche RPC)
AVALANCHE_RPC_URL=https://api.avax.network/ext/bc/C/rpc
```

## How It Works

### 1. Price Monitoring
The app fetches AVAX/USD price data from CoinGecko API every 30 seconds, displaying it as a candlestick chart.

### 2. AI Analysis
When triggered, Claude AI receives:
- Last 24 hours of price data
- Current portfolio state
- Recent trade history

Claude analyzes this data and decides whether to buy, sell, or hold.

### 3. Trade Execution
If Claude decides to trade:
1. Calculate trade amount based on reasoning
2. Update virtual portfolio balance
3. Sign transaction with server wallet
4. Log trade to smart contract with reasoning

### 4. On-Chain Transparency
Every trade is recorded on Avalanche with:
- Timestamp
- Buy/Sell direction
- Amount traded
- USD value
- AI's reasoning (stored on-chain)

## Getting Started

### Prerequisites
- Node.js 18+
- Anthropic API key
- Avalanche wallet with AVAX for gas

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd avax-vercel

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env.local

# Fill in your API keys and wallet
```

### Development

```bash
# Run development server
npm run dev

# Open http://localhost:3000
```

### Contract Deployment

```bash
# Compile contract
npx hardhat compile

# Deploy to Avalanche Mainnet
npx hardhat run scripts/deploy.ts --network avalanche

# Verify on Snowtrace
npx hardhat verify --network avalanche <CONTRACT_ADDRESS>
```

### Vercel Deployment

1. Push to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

## API Endpoints

### GET /api/price
Returns AVAX price data for charts.

```json
{
  "price": 35.42,
  "change24h": 2.5,
  "ohlc": [
    { "time": 1704067200, "open": 35.0, "high": 36.0, "low": 34.5, "close": 35.42 }
  ]
}
```

### POST /api/trade
Triggers AI analysis and executes trade if recommended.

```json
{
  "action": "buy" | "sell" | "hold",
  "amount": 10.5,
  "reason": "RSI indicates oversold conditions...",
  "txHash": "0x..."
}
```

### GET /api/portfolio
Returns current virtual portfolio state.

```json
{
  "usdBalance": 8500.00,
  "avaxBalance": 42.5,
  "totalValue": 10005.50,
  "pnl": 0.055,
  "pnlPercent": 0.55
}
```

## UI Components

### PriceChart
- TradingView Lightweight Charts
- Candlestick view with volume
- 1H, 4H, 1D, 1W timeframes
- Auto-refresh every 30s

### Portfolio
- Current USD balance
- AVAX holdings
- Total portfolio value
- P&L (dollar and percentage)
- Visual indicators (green/red)

### TradeLog
- Scrollable trade history
- Buy/Sell badges
- Amount and price
- Expandable AI reasoning
- Link to Snowtrace transaction

### AIStatus
- Current market analysis
- Recommended action
- Confidence level
- Last analysis timestamp

## License

MIT
