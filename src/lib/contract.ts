import { createPublicClient, createWalletClient, http, parseEther, formatEther } from 'viem'
import { avalanche } from 'viem/chains'
import { privateKeyToAccount } from 'viem/accounts'

export const CONTRACT_ABI = [
  {
    inputs: [],
    stateMutability: 'nonpayable',
    type: 'constructor',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'id', type: 'uint256' },
      { indexed: false, name: 'isBuy', type: 'bool' },
      { indexed: false, name: 'avaxAmount', type: 'uint256' },
      { indexed: false, name: 'usdValue', type: 'uint256' },
      { indexed: false, name: 'reason', type: 'string' },
    ],
    name: 'TradeExecuted',
    type: 'event',
  },
  {
    inputs: [
      { name: 'isBuy', type: 'bool' },
      { name: 'avaxAmount', type: 'uint256' },
      { name: 'usdValue', type: 'uint256' },
      { name: 'reason', type: 'string' },
    ],
    name: 'logTrade',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getTrades',
    outputs: [
      {
        components: [
          { name: 'timestamp', type: 'uint256' },
          { name: 'isBuy', type: 'bool' },
          { name: 'avaxAmount', type: 'uint256' },
          { name: 'usdValue', type: 'uint256' },
          { name: 'reason', type: 'string' },
        ],
        name: '',
        type: 'tuple[]',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getTradeCount',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'getPortfolio',
    outputs: [
      { name: 'usdBalance', type: 'uint256' },
      { name: 'avaxBalance', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'owner',
    outputs: [{ name: '', type: 'address' }],
    stateMutability: 'view',
    type: 'function',
  },
] as const

const RPC_URL = process.env.AVALANCHE_RPC_URL || 'https://api.avax.network/ext/bc/C/rpc'
const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || process.env.NEXT_PUBLIC_CONTRACT_ADDRESS

export const publicClient = createPublicClient({
  chain: avalanche,
  transport: http(RPC_URL),
})

export function getWalletClient() {
  const privateKey = process.env.PRIVATE_KEY
  if (!privateKey) {
    throw new Error('PRIVATE_KEY environment variable not set')
  }

  const account = privateKeyToAccount(privateKey as `0x${string}`)

  return createWalletClient({
    account,
    chain: avalanche,
    transport: http(RPC_URL),
  })
}

export interface ContractTrade {
  timestamp: bigint
  isBuy: boolean
  avaxAmount: bigint
  usdValue: bigint
  reason: string
}

export async function getTrades(): Promise<ContractTrade[]> {
  if (!CONTRACT_ADDRESS) {
    console.warn('CONTRACT_ADDRESS not set')
    return []
  }

  try {
    const trades = await publicClient.readContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'getTrades',
    })

    return trades as ContractTrade[]
  } catch (error) {
    console.error('Error fetching trades:', error)
    return []
  }
}

export async function getPortfolio(): Promise<{ usdBalance: number; avaxBalance: number }> {
  if (!CONTRACT_ADDRESS) {
    return { usdBalance: 10000, avaxBalance: 0 }
  }

  try {
    const [usdBalance, avaxBalance] = await publicClient.readContract({
      address: CONTRACT_ADDRESS as `0x${string}`,
      abi: CONTRACT_ABI,
      functionName: 'getPortfolio',
    }) as [bigint, bigint]

    return {
      usdBalance: Number(usdBalance) / 1e6,
      avaxBalance: Number(formatEther(avaxBalance)),
    }
  } catch (error) {
    console.error('Error fetching portfolio:', error)
    return { usdBalance: 10000, avaxBalance: 0 }
  }
}

export async function logTrade(
  isBuy: boolean,
  avaxAmount: number,
  usdValue: number,
  reason: string
): Promise<string> {
  if (!CONTRACT_ADDRESS) {
    throw new Error('CONTRACT_ADDRESS not set')
  }

  const walletClient = getWalletClient()

  const avaxAmountWei = parseEther(avaxAmount.toString())
  const usdValueScaled = BigInt(Math.round(usdValue * 1e6))

  const hash = await walletClient.writeContract({
    address: CONTRACT_ADDRESS as `0x${string}`,
    abi: CONTRACT_ABI,
    functionName: 'logTrade',
    args: [isBuy, avaxAmountWei, usdValueScaled, reason],
  })

  return hash
}

export function formatTrade(trade: ContractTrade, index: number) {
  return {
    id: index,
    timestamp: Number(trade.timestamp),
    isBuy: trade.isBuy,
    avaxAmount: Number(formatEther(trade.avaxAmount)),
    usdValue: Number(trade.usdValue) / 1e6,
    reason: trade.reason,
  }
}
