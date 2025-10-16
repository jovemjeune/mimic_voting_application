/**
 * Arbitrum Smart Contract Interactions
 * Real blockchain integration for NFT auctions
 */

import { ethers } from 'ethers'
import { useAccount, usePublicClient, useWalletClient } from 'wagmi'

// NFT Auction Contract ABI (minimal for demo - expand with your actual contract)
export const NFT_AUCTION_ABI = [
  'function createNFT(uint256 nftId, string metadata, uint256 initialPrice) payable returns (bool)',
  'function placeBid(uint256 nftId) payable returns (bool)',
  'function getCurrentBid(uint256 nftId) view returns (uint256 bidAmount, address bidder)',
  'function getAuctionEnd(uint256 nftId) view returns (uint256 endTime)',
  'function finalizeAuction(uint256 nftId) returns (bool)',
  'event NFTCreated(uint256 indexed nftId, address creator, uint256 initialPrice, uint256 endTime)',
  'event BidPlaced(uint256 indexed nftId, address bidder, uint256 amount, address previousBidder, uint256 previousAmount)',
  'event AuctionFinalized(uint256 indexed nftId, address winner, uint256 finalPrice)'
]

// Contract address on Arbitrum (deploy your contract and update this)
export const NFT_AUCTION_CONTRACT_ADDRESS = process.env.NEXT_PUBLIC_NFT_AUCTION_CONTRACT || '0x0000000000000000000000000000000000000000'

/**
 * Create NFT and start auction on Arbitrum
 * @param {Object} nftData - NFT data
 * @param {Object} walletClient - Wagmi wallet client
 * @returns {Promise<string>} Transaction hash
 */
export async function createNFTOnChain(nftData, walletClient) {
  if (!walletClient) {
    throw new Error('Wallet client not available')
  }

  const { nftId, metadata, initialPrice, value } = nftData

  // Prepare contract call
  const contract = new ethers.Contract(
    NFT_AUCTION_CONTRACT_ADDRESS,
    NFT_AUCTION_ABI,
    new ethers.BrowserProvider(walletClient)
  )

  try {
    // Call createNFT with payment (0.001 ETH)
    const tx = await contract.createNFT(
      nftId,
      metadata || `ipfs://metadata/${nftId}`,
      initialPrice,
      {
        value: value || '1000000000000000' // 0.001 ETH
      }
    )

    console.log('✅ Transaction sent:', tx.hash)
    console.log('⏳ Waiting for confirmation...')

    const receipt = await tx.wait()
    console.log('✅ NFT created on Arbitrum! Block:', receipt.blockNumber)

    return receipt.hash
  } catch (error) {
    console.error('❌ Failed to create NFT on-chain:', error)
    throw error
  }
}

/**
 * Place bid on NFT auction on Arbitrum
 * @param {number} nftId - NFT ID
 * @param {string} bidAmount - Bid amount in wei
 * @param {Object} walletClient - Wagmi wallet client
 * @returns {Promise<string>} Transaction hash
 */
export async function placeBidOnChain(nftId, bidAmount, walletClient) {
  if (!walletClient) {
    throw new Error('Wallet client not available')
  }

  const contract = new ethers.Contract(
    NFT_AUCTION_CONTRACT_ADDRESS,
    NFT_AUCTION_ABI,
    new ethers.BrowserProvider(walletClient)
  )

  try {
    // Call placeBid with ETH value equal to bid
    const tx = await contract.placeBid(nftId, {
      value: bidAmount
    })

    console.log('✅ Bid transaction sent:', tx.hash)
    console.log('⏳ Waiting for confirmation...')

    const receipt = await tx.wait()
    console.log('✅ Bid placed on Arbitrum! Block:', receipt.blockNumber)

    // Parse events to get refund info
    const bidEvent = receipt.logs.find(log => 
      log.topics[0] === ethers.id('BidPlaced(uint256,address,uint256,address,uint256)')
    )

    if (bidEvent) {
      console.log('📊 Bid event emitted - previous bidder refunded')
    }

    return receipt.hash
  } catch (error) {
    console.error('❌ Failed to place bid on-chain:', error)
    throw error
  }
}

/**
 * Get current bid for NFT from Arbitrum blockchain
 * @param {number} nftId - NFT ID
 * @param {Object} publicClient - Wagmi public client
 * @returns {Promise<Object>} Current bid info
 */
export async function getCurrentBidFromChain(nftId, publicClient) {
  if (!publicClient) {
    throw new Error('Public client not available')
  }

  try {
    const data = await publicClient.readContract({
      address: NFT_AUCTION_CONTRACT_ADDRESS,
      abi: NFT_AUCTION_ABI,
      functionName: 'getCurrentBid',
      args: [nftId]
    })

    return {
      bidAmount: data[0].toString(),
      bidder: data[1]
    }
  } catch (error) {
    console.error('Failed to get current bid:', error)
    return { bidAmount: '0', bidder: ethers.ZeroAddress }
  }
}

/**
 * Get auction end time from blockchain
 * @param {number} nftId - NFT ID  
 * @param {Object} publicClient - Wagmi public client
 * @returns {Promise<number>} End timestamp
 */
export async function getAuctionEndTime(nftId, publicClient) {
  if (!publicClient) {
    return Date.now() + 24 * 60 * 60 * 1000 // Default 24h
  }

  try {
    const endTime = await publicClient.readContract({
      address: NFT_AUCTION_CONTRACT_ADDRESS,
      abi: NFT_AUCTION_ABI,
      functionName: 'getAuctionEnd',
      args: [nftId]
    })

    return Number(endTime) * 1000 // Convert to milliseconds
  } catch (error) {
    console.error('Failed to get auction end time:', error)
    return Date.now() + 24 * 60 * 60 * 1000
  }
}

/**
 * Hook to use NFT auction contract
 */
export function useNFTAuctionContract() {
  const { address } = useAccount()
  const publicClient = usePublicClient()
  const { data: walletClient } = useWalletClient()

  return {
    createNFT: (nftData) => createNFTOnChain(nftData, walletClient),
    placeBid: (nftId, bidAmount) => placeBidOnChain(nftId, bidAmount, walletClient),
    getCurrentBid: (nftId) => getCurrentBidFromChain(nftId, publicClient),
    getAuctionEnd: (nftId) => getAuctionEndTime(nftId, publicClient),
    isConnected: !!address && !!walletClient,
    userAddress: address
  }
}








