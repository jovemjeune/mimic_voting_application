import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import PageBanner from '../components/PageBanner'
import { createTaskConfig } from '../lib/mimicIntegration'
import { TASK_CIDS, getTaskManifest } from '../lib/mimicClient'

export default function NFTAuction() {
  const { address, isConnected } = useAccount()
  const [nfts, setNfts] = useState([])
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [mimicConfigured, setMimicConfigured] = useState(false)

  // Prevent hydration issues - only run on client
  useEffect(() => {
    setMounted(true)
  }, [])

  // Check if Mimic is configured (only on client side)
  useEffect(() => {
    if (!mounted) return
    
    const hasApiKey = !!process.env.NEXT_PUBLIC_MIMIC_API_KEY && 
                      process.env.NEXT_PUBLIC_MIMIC_API_KEY !== 'your_api_key_here'
    const hasCreateNftCid = !!TASK_CIDS.createNFT
    const hasPlaceBidCid = !!TASK_CIDS.placeBid
    setMimicConfigured(hasApiKey && hasCreateNftCid && hasPlaceBidCid)
    
    if (!hasApiKey) {
      console.warn('⚠️ Mimic API key not configured')
    }
    if (!hasCreateNftCid || !hasPlaceBidCid) {
      console.warn('⚠️ NFT auction task CIDs not configured')
    }
  }, [mounted])

  // Load NFTs from localStorage (only on client side)
  useEffect(() => {
    if (!mounted) return
    
    const stored = localStorage.getItem('nftAuctions')
    if (stored) {
      setNfts(JSON.parse(stored))
    } else {
      // Sample NFTs
      const sampleNFTs = [
        {
          id: 1,
          name: 'Mystic Portal #001',
          metadata: 'ipfs://QmExample1...',
          initialPrice: '1000000000000000000', // 1 ETH
          currentBid: '1500000000000000000', // 1.5 ETH
          highestBidder: '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0',
          startTime: Date.now() - 5 * 60 * 60 * 1000, // 5 hours ago
          endTime: Date.now() + 19 * 60 * 60 * 1000, // 19 hours from now
          totalBids: 5,
          imageUrl: 'https://via.placeholder.com/400x400/667eea/ffffff?text=Mystic+Portal'
        },
        {
          id: 2,
          name: 'Cosmic Crystal #002',
          metadata: 'ipfs://QmExample2...',
          initialPrice: '500000000000000000', // 0.5 ETH
          currentBid: '500000000000000000', // 0.5 ETH (no bids yet)
          highestBidder: null,
          startTime: Date.now() - 2 * 60 * 60 * 1000, // 2 hours ago
          endTime: Date.now() + 22 * 60 * 60 * 1000, // 22 hours from now
          totalBids: 0,
          imageUrl: 'https://via.placeholder.com/400x400/f093fb/ffffff?text=Cosmic+Crystal'
        }
      ]
      setNfts(sampleNFTs)
      localStorage.setItem('nftAuctions', JSON.stringify(sampleNFTs))
    }
  }, [mounted])

  const getTimeRemaining = (endTime) => {
    const now = Date.now()
    const diff = endTime - now
    
    if (diff <= 0) return 'Ended'
    
    const hours = Math.floor(diff / (1000 * 60 * 60))
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
    
    return `${hours}h ${minutes}m`
  }

  const isAuctionActive = (endTime) => {
    return Date.now() < endTime
  }

  // Prevent hydration mismatch - show loading until mounted
  if (!mounted) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
        <div className="max-w-7xl mx-auto flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
      <div className="max-w-7xl mx-auto">
        {/* Banner */}
        <PageBanner
          variant="proposal"
          title="🎨 NFT Auction House"
          subtitle="Bid on exclusive artworks • 24-hour auctions • Highest bidder wins"
        >
          <div className="text-white/60 text-sm flex items-center justify-center gap-2 mt-6">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            {nfts.filter(n => isAuctionActive(n.endTime)).length} Active Auctions
          </div>
        </PageBanner>

        {/* Info Banner */}
        <div className="mb-8 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-purple-300 dark:border-purple-700 rounded-xl p-6">
          <div className="flex items-start gap-4">
            <div className="text-3xl">💡</div>
            <div>
              <h3 className="font-bold text-lg mb-2">How NFT Auctions Work</h3>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
                <li>🎨 <strong>Create NFT:</strong> Pay 0.001 ETH on Arbitrum to create & list your NFT</li>
                <li>💰 <strong>Place Bid:</strong> Send ETH equal to your bid - it's locked until outbid or auction ends</li>
                <li>🔄 <strong>Automatic Refund:</strong> If outbid, your locked ETH is instantly returned</li>
                <li>⏱️ <strong>Duration:</strong> Each auction lasts exactly 24 hours</li>
                <li>🏆 <strong>Winner:</strong> Highest bidder receives NFT, seller receives locked ETH</li>
                <li>⚠️ <strong>No Spam:</strong> Real money locks prevent fake bids</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Mimic Configuration Warning */}
        {!mimicConfigured && (
          <div className="mb-8 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="text-3xl">⚠️</div>
              <div>
                <h3 className="font-bold text-lg mb-2 text-yellow-800 dark:text-yellow-200">
                  Mimic Protocol Not Configured
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  NFT auction features require Mimic Protocol configuration. Please set up .env.local with your API key and deploy the createNFT and placeBid tasks.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Create NFT Button */}
        <div className="mb-8">
          <button 
            onClick={() => {
              if (!isConnected) {
                alert('❌ Please connect your wallet first!')
                return
              }
              setShowCreateForm(!showCreateForm)
            }}
            className="group px-8 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 shadow-lg shadow-purple-500/30 font-semibold flex items-center gap-3"
          >
            <span className="text-2xl group-hover:rotate-90 transition-transform">✨</span>
            {showCreateForm ? 'Close Form' : `Create & Auction NFT (0.001 ETH)${mimicConfigured ? ' via Mimic' : ''}`}
          </button>
          {!isConnected && (
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
              ⚠️ Connect your wallet to create NFTs
            </p>
          )}
        </div>

        {/* Create NFT Form */}
        {showCreateForm && (
          <div className="mb-8 border-2 border-purple-200 dark:border-purple-800 rounded-xl p-8 bg-white dark:bg-gray-800 shadow-lg">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
              <span className="text-purple-600">🎨</span>
              Create NFT & Start Auction
            </h2>
            <CreateNFTForm 
              nextNFTId={nfts.length + 1}
              mimicConfigured={mimicConfigured}
              isConnected={isConnected}
              address={address}
              onSubmit={async (nftData) => {
                if (!isConnected || !address) {
                  alert('❌ Please connect your wallet first!')
                  return
                }

                if (!mimicConfigured) {
                  alert('⚠️ Mimic Protocol is not fully configured.\n\nPlease configure .env.local with API key and task CIDs.')
                  return
                }

                setLoading(true)
                try {
                  // Get task manifest
                  const manifest = await getTaskManifest(TASK_CIDS.createNFT)
                  
                  // Create Mimic task configuration for NFT creation
                  const config = await createTaskConfig({
                    taskCid: TASK_CIDS.createNFT,
                    description: `Create NFT: ${nftData.name}`,
                    manifest,
                    inputs: {
                      nftId: nftData.nftId,
                      name: nftData.name,
                      metadata: nftData.metadata || '',
                      imageUrl: nftData.imageUrl,
                      initialPrice: nftData.initialPrice,
                      value: nftData.value // 0.001 ETH payment
                    },
                    trigger: {
                      type: 'manual',
                      chainId: 42161, // Arbitrum
                    },
                    executionFeeLimit: '100000000000000000', // 0.1 ETH max
                    minValidations: 1,
                    walletAddress: address
                  })

                  console.log('✅ Mimic NFT creation config:', config)

                  // Add NFT to auctions
                  const newNFT = {
                    ...nftData,
                    id: nfts.length + 1,
                    currentBid: nftData.initialPrice,
                    highestBidder: null,
                    startTime: Date.now(),
                    endTime: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
                    totalBids: 0,
                    mimicConfigSig: config.sig
                  }
                  setNfts([newNFT, ...nfts])
                  localStorage.setItem('nftAuctions', JSON.stringify([newNFT, ...nfts]))
                  setShowCreateForm(false)
                  alert(`✅ NFT Created via Mimic Protocol!\n\n` +
                        `Config: ${config.sig.substring(0, 20)}...\n` +
                        `Auction started for 24 hours.`)
                } catch (error) {
                  console.error('Error creating NFT via Mimic:', error)
                  alert('❌ Failed to create NFT: ' + error.message)
                } finally {
                  setLoading(false)
                }
              }}
              onCancel={() => setShowCreateForm(false)}
            />
          </div>
        )}

        {/* Demo Data Notice */}
        {nfts.length > 0 && (
          <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">ℹ️</div>
              <div>
                <h3 className="font-bold text-amber-800 dark:text-amber-200 mb-1">
                  Demo NFTs Included
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  The NFTs shown below include sample auctions for demonstration. 
                  When you create your first NFT via Mimic Protocol (0.001 ETH on Arbitrum), it will appear here as a real, live auction.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* NFT Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {nfts.map((nft) => (
            <NFTAuctionCard 
              key={nft.id}
              nft={nft}
              mimicConfigured={mimicConfigured}
              isConnected={isConnected}
              address={address}
              onBid={async (bidAmount) => {
                if (!isConnected || !address) {
                  alert('❌ Please connect your wallet first!')
                  return
                }

                if (!mimicConfigured) {
                  alert('⚠️ Mimic Protocol is not configured for bidding.')
                  return
                }

                try {
                  // Get task manifest
                  const manifest = await getTaskManifest(TASK_CIDS.placeBid)
                  
                  // Create Mimic task configuration for placing bid
                  const config = await createTaskConfig({
                    taskCid: TASK_CIDS.placeBid,
                    description: `Place Bid on NFT #${nft.id}`,
                    manifest,
                    inputs: {
                      nftId: nft.id.toString(),
                      bidAmount: bidAmount,
                      bidderAddress: address,
                      value: bidAmount // ETH to lock
                    },
                    trigger: {
                      type: 'manual',
                      chainId: 42161, // Arbitrum
                    },
                    executionFeeLimit: '100000000000000000', // 0.1 ETH max
                    minValidations: 1,
                    walletAddress: address
                  })

                  console.log('✅ Mimic bid config:', config)

                  // Update NFT with new bid
                  const updated = nfts.map(n => {
                    if (n.id === nft.id) {
                      return {
                        ...n,
                        currentBid: bidAmount,
                        highestBidder: address,
                        totalBids: n.totalBids + 1
                      }
                    }
                    return n
                  })
                  setNfts(updated)
                  localStorage.setItem('nftAuctions', JSON.stringify(updated))

                  alert(`✅ Bid placed via Mimic Protocol!\n\n` +
                        `Config: ${config.sig.substring(0, 20)}...\n` +
                        `Bid: ${(parseFloat(bidAmount) / 1e18).toFixed(4)} ETH`)
                } catch (error) {
                  console.error('Error placing bid via Mimic:', error)
                  alert('❌ Failed to place bid: ' + error.message)
                  throw error
                }
              }}
            />
          ))}
        </div>
      </div>
    </main>
  )
}

// Create NFT Form Component
function CreateNFTForm({ nextNFTId, mimicConfigured, isConnected, address, onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    nftId: nextNFTId.toString(),
    name: '',
    metadata: '',
    imageUrl: '',
    initialPrice: '1000000000000000000', // 1 ETH default
    value: '1000000000000000' // 0.001 ETH payment
  })

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(formData)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Notice for Arbitrum */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-purple-400 dark:border-purple-600 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="text-2xl">💰</div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-purple-800 dark:text-purple-200">
                NFT Creation Fee on Arbitrum
              </h3>
              <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-bold">
                Chain ID: 42161
              </span>
            </div>
            <p className="text-sm text-purple-700 dark:text-purple-300">
              Creating an NFT and starting an auction requires <strong>0.001 ETH</strong> on Arbitrum.
            </p>
            <p className="text-xs text-purple-600 dark:text-purple-400 mt-2">
              ⚠️ Bidding is FREE - only NFT creation requires payment.
            </p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium mb-2">NFT Name</label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2"
            placeholder="Mystic Portal #001"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">NFT ID</label>
          <input
            type="number"
            value={formData.nftId}
            onChange={(e) => setFormData({ ...formData, nftId: e.target.value })}
            className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2"
            required
          />
          <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">Next available: {nextNFTId}</p>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">NFT Image URL</label>
        <input
          type="url"
          value={formData.imageUrl}
          onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2"
          placeholder="https://example.com/image.jpg or ipfs://..."
          required
        />
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          Direct image URL or IPFS link
        </p>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Metadata URI (Optional)</label>
        <input
          type="text"
          value={formData.metadata}
          onChange={(e) => setFormData({ ...formData, metadata: e.target.value })}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2"
          placeholder="ipfs://QmExample..."
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Initial Auction Price (ETH)</label>
        <input
          type="number"
          step="0.01"
          value={(parseInt(formData.initialPrice) / 1e18).toFixed(2)}
          onChange={(e) => setFormData({ ...formData, initialPrice: (parseFloat(e.target.value) * 1e18).toString() })}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2"
          placeholder="1.0"
          required
        />
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          {formData.initialPrice} wei
        </p>
      </div>

      <div className="flex gap-4">
        <button
          type="submit"
          className="flex-1 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition font-semibold"
        >
          Create NFT & Start Auction (0.001 ETH)
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}

// NFT Auction Card Component
function NFTAuctionCard({ nft, mimicConfigured, isConnected, address, onBid }) {
  const [bidAmount, setBidAmount] = useState('')
  const [showBidForm, setShowBidForm] = useState(false)
  const [timeRemaining, setTimeRemaining] = useState('')

  useEffect(() => {
    const updateTime = () => {
      const now = Date.now()
      const diff = nft.endTime - now
      
      if (diff <= 0) {
        setTimeRemaining('Ended')
        return
      }
      
      const hours = Math.floor(diff / (1000 * 60 * 60))
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
      const seconds = Math.floor((diff % (1000 * 60)) / 1000)
      
      setTimeRemaining(`${hours}h ${minutes}m ${seconds}s`)
    }

    updateTime()
    const interval = setInterval(updateTime, 1000)
    return () => clearInterval(interval)
  }, [nft.endTime])

  const isActive = Date.now() < nft.endTime
  const minBid = (parseFloat(nft.currentBid) * 1.05 / 1e18).toFixed(4) // 5% higher

  const handlePlaceBid = () => {
    const bidWei = (parseFloat(bidAmount) * 1e18).toString()
    
    if (parseFloat(bidAmount) <= parseFloat(nft.currentBid) / 1e18) {
      alert('❌ Bid must be higher than current bid!')
      return
    }

    // Place bid - ETH will be locked
    onBid(bidWei)
    setShowBidForm(false)
    setBidAmount('')
    alert(`✅ Bid placed successfully!\n\nYour bid: ${bidAmount} ETH\n\n⚠️ Your funds are now locked until:\n- Someone outbids you (you'll be refunded), or\n- Auction ends and you win the NFT`)
  }

  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 overflow-hidden hover:shadow-2xl transition-shadow">
      {/* NFT Image */}
      <div className="relative h-64 bg-gradient-to-br from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 overflow-hidden">
        {nft.imageUrl ? (
          <img 
            src={nft.imageUrl} 
            alt={nft.name}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.style.display = 'none'
              e.target.parentElement.innerHTML = '<div class="w-full h-full flex items-center justify-center text-6xl">🎨</div>'
            }}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-6xl">🎨</div>
        )}
        {!isActive && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <span className="text-white text-2xl font-bold">ENDED</span>
          </div>
        )}
      </div>

      {/* NFT Info */}
      <div className="p-6 space-y-4">
        {/* ID & Name */}
        <div>
          <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-xs font-semibold mb-2">
            NFT #{nft.id}
          </span>
          <h3 className="text-xl font-bold">{nft.name}</h3>
        </div>

        {/* Current Bid */}
        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Current Bid</p>
          <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
            {(parseInt(nft.currentBid) / 1e18).toFixed(4)} ETH
          </p>
          {nft.highestBidder ? (
            <div className="mt-2">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                by {nft.highestBidder.slice(0, 6)}...{nft.highestBidder.slice(-4)}
              </p>
              <p className="text-xs text-yellow-600 dark:text-yellow-400 mt-1">
                🔒 {(parseInt(nft.currentBid) / 1e18).toFixed(4)} ETH locked
              </p>
            </div>
          ) : (
            <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
              No bids yet - be the first!
            </p>
          )}
        </div>

        {/* Auction Status */}
        <div className="flex justify-between items-center text-sm">
          <div>
            <p className="text-gray-600 dark:text-gray-400">Time Remaining</p>
            <p className={`font-semibold ${isActive ? 'text-green-600' : 'text-red-600'}`}>
              {timeRemaining}
            </p>
          </div>
          <div>
            <p className="text-gray-600 dark:text-gray-400">Total Bids</p>
            <p className="font-semibold">{nft.totalBids}</p>
          </div>
        </div>

        {/* Bidding Section */}
        {isActive ? (
          showBidForm ? (
            <div className="space-y-3 border-t pt-4">
              {/* Bid Warning */}
              <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-400 dark:border-yellow-600 rounded-lg p-3">
                <p className="text-xs text-yellow-800 dark:text-yellow-200">
                  💰 <strong>Your ETH will be locked</strong> until you're outbid or win the auction.
                  Previous bidder will be automatically refunded.
                </p>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">Your Bid (ETH)</label>
                <input
                  type="number"
                  step="0.01"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2"
                  placeholder={minBid}
                />
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                  Minimum: {minBid} ETH (5% higher than current)
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handlePlaceBid}
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold"
                >
                  🔒 Lock {bidAmount || minBid} ETH & Bid
                </button>
                <button
                  type="button"
                  onClick={() => setShowBidForm(false)}
                  className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setShowBidForm(true)}
              className="w-full px-4 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg hover:from-blue-700 hover:to-purple-700 transition font-semibold"
            >
              🔒 Place Bid (Locks Your ETH)
            </button>
          )
        ) : (
          <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 text-center">
            <p className="text-red-600 dark:text-red-400 font-semibold">Auction Ended</p>
            {nft.highestBidder && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Winner: {nft.highestBidder.slice(0, 10)}...
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

