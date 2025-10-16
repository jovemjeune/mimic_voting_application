import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import { createTaskConfig } from '../lib/mimicIntegration'
import { TASK_CIDS, getTaskManifest } from '../lib/mimicClient'

/**
 * VotingButtons Component
 * Handles voting on proposals with validation via Mimic Protocol
 * 
 * Props:
 * - proposal: Proposal object with id, status, executed, etc.
 * - userAddress: Current user's wallet address (optional, for now using mock)
 * - onVoteSuccess: Callback when vote is successful
 */
export default function VotingButtons({ proposal, userAddress, onVoteSuccess }) {
  const { address, isConnected } = useAccount()
  const [loading, setLoading] = useState(false)
  const [userVote, setUserVote] = useState(null) // null, 'for', or 'against'
  const [voteAmount, setVoteAmount] = useState('1000000') // Default 1 token
  const [mounted, setMounted] = useState(false)
  const [mimicConfigured, setMimicConfigured] = useState(false)

  // Use connected wallet address or fallback
  const currentUser = address || userAddress || '0x742d35Cc6634C0532925a3b844Bc9e7595f0bEb0'

  // Prevent hydration issues
  useEffect(() => {
    setMounted(true)
  }, [])

  // Check if Mimic voting task is configured (only on client side)
  useEffect(() => {
    if (!mounted) return
    
    const hasApiKey = !!process.env.NEXT_PUBLIC_MIMIC_API_KEY && 
                      process.env.NEXT_PUBLIC_MIMIC_API_KEY !== 'your_api_key_here'
    const hasTaskCid = !!TASK_CIDS.voteProposal
    setMimicConfigured(hasApiKey && hasTaskCid)
  }, [mounted])

  // Load user's vote from localStorage (simulating on-chain storage)
  useEffect(() => {
    if (!mounted) return
    
    const votes = JSON.parse(localStorage.getItem('userVotes') || '{}')
    const userVoteForProposal = votes[`${currentUser}_${proposal.id}`]
    if (userVoteForProposal) {
      setUserVote(userVoteForProposal)
    }
  }, [proposal.id, currentUser, mounted])

  // Check if proposal can be voted on
  const canVote = () => {
    // Check if already executed
    if (proposal.executed) {
      return { allowed: false, reason: 'Proposal has been executed' }
    }

    // Check if 24h voting period has ended
    const now = Math.floor(Date.now() / 1000)
    if (proposal.votingDeadline && now > proposal.votingDeadline) {
      return { allowed: false, reason: 'Voting period ended (24 hours expired)' }
    }

    // Check if proposal is closed or completed
    if (proposal.status === 'Rejected' || proposal.status === 'Approved' || proposal.status === 'Pending') {
      return { allowed: false, reason: 'Voting period has ended - ' + (proposal.status === 'Pending' ? 'Awaiting admin approval' : proposal.status) }
    }

    // Check if user already voted
    if (userVote) {
      return { allowed: false, reason: `You already voted ${userVote === 'for' ? 'FOR' : 'AGAINST'} this proposal` }
    }

    // Check if proposal is active
    if (proposal.status !== 'Active') {
      return { allowed: false, reason: 'Proposal is not active' }
    }

    return { allowed: true }
  }

  const handleVote = async (voteType) => {
    const voteCheck = canVote()
    
    if (!voteCheck.allowed) {
      alert(`❌ Cannot vote: ${voteCheck.reason}`)
      return
    }

    if (!isConnected || !address) {
      alert('❌ Please connect your wallet first!')
      return
    }

    if (!voteAmount || voteAmount <= 0) {
      alert('❌ Please enter a valid vote amount')
      return
    }

    if (!mimicConfigured) {
      alert('⚠️ Mimic Protocol voting is not configured.\n\nPlease configure .env.local with API key and task CIDs.')
      return
    }

    setLoading(true)

    try {
      // Get task manifest
      const manifest = await getTaskManifest(TASK_CIDS.voteProposal)
      
      // Create Mimic task configuration for voting
      const config = await createTaskConfig({
        taskCid: TASK_CIDS.voteProposal,
        description: `Vote ${voteType.toUpperCase()} on Proposal #${proposal.id}`,
        manifest,
        inputs: {
          proposalId: proposal.id.toString(),
          vote: voteType === 'for',
          amount: voteAmount.toString()
        },
        trigger: {
          type: 'manual',
          chainId: 10, // Optimism
        },
        executionFeeLimit: '100000000000000000', // 0.1 ETH max
        minValidations: 1,
        walletAddress: address
      })

      console.log('✅ Mimic vote task config created:', config)

      // Save vote to localStorage (simulating on-chain storage)
      const votes = JSON.parse(localStorage.getItem('userVotes') || '{}')
      votes[`${currentUser}_${proposal.id}`] = voteType
      localStorage.setItem('userVotes', JSON.stringify(votes))
      
      setUserVote(voteType)
      
      // Call success callback
      if (onVoteSuccess) {
        onVoteSuccess(proposal.id, voteType, voteAmount)
      }

      alert(`✅ Vote recorded successfully via Mimic Protocol!\n\n` +
            `Config Signature: ${config.sig.substring(0, 20)}...\n` +
            `Vote: ${voteType.toUpperCase()}\n` +
            `Amount: ${voteAmount} tokens`)
    } catch (error) {
      console.error('Error voting via Mimic:', error)
      alert('❌ Failed to vote: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const voteCheck = canVote()

  return (
    <div className="space-y-3">
      {/* Proposal Status Indicators */}
      <div className="flex flex-wrap gap-2 text-sm">
        {proposal.executed && (
          <span className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 rounded">
            ✓ Executed
          </span>
        )}
        {userVote && (
          <span className={`px-2 py-1 rounded ${
            userVote === 'for' 
              ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
              : 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
          }`}>
            You voted {userVote === 'for' ? 'FOR' : 'AGAINST'}
          </span>
        )}
      </div>

      {/* Vote Amount Input (only if can vote) */}
      {voteCheck.allowed && (
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">Vote Amount:</label>
          <input
            type="number"
            value={voteAmount}
            onChange={(e) => setVoteAmount(e.target.value)}
            className="w-32 border border-gray-300 dark:border-gray-600 rounded px-3 py-1 text-sm bg-white dark:bg-gray-800"
            placeholder="1000000"
            min="1"
          />
          <span className="text-xs text-gray-600 dark:text-gray-400">tokens</span>
        </div>
      )}

      {/* Voting Buttons */}
      <div className="flex gap-2">
        <button
          onClick={() => handleVote('for')}
          disabled={!voteCheck.allowed || loading}
          className={`flex-1 px-4 py-2 rounded transition font-medium ${
            voteCheck.allowed && !loading
              ? 'bg-blue-600 text-white hover:bg-blue-700'
              : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
          }`}
        >
          {loading ? 'Voting...' : '👍 Vote For'}
        </button>
        <button
          onClick={() => handleVote('against')}
          disabled={!voteCheck.allowed || loading}
          className={`flex-1 px-4 py-2 rounded transition font-medium ${
            voteCheck.allowed && !loading
              ? 'bg-red-600 text-white hover:bg-red-700'
              : 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
          }`}
        >
          {loading ? 'Voting...' : '👎 Vote Against'}
        </button>
      </div>

      {/* Disabled Reason */}
      {!voteCheck.allowed && (
        <p className="text-sm text-yellow-600 dark:text-yellow-400 text-center">
          ℹ️ {voteCheck.reason}
        </p>
      )}

      {/* Voter Info */}
      <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
        Voting as: {currentUser.slice(0, 6)}...{currentUser.slice(-4)}
      </div>
    </div>
  )
}

