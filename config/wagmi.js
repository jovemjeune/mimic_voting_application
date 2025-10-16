import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { optimism, arbitrum } from 'wagmi/chains'

export const wagmiConfig = getDefaultConfig({
  appName: 'Mimic Voting Application',
  projectId: process.env.NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID || 'a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6', // Get real ID from https://cloud.walletconnect.com
  chains: [optimism, arbitrum],
  ssr: false,
})

export const OPTIMISM_CHAIN = optimism
export const ARBITRUM_CHAIN = arbitrum
export const OPTIMISM_CHAIN_ID = 10
export const ARBITRUM_CHAIN_ID = 42161

