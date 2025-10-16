import { useState, useEffect } from 'react'
import { useAccount } from 'wagmi'
import ProposalDataViewer from '../components/ProposalDataViewer'
import CreateProposalForm from '../components/CreateProposalForm'
import VotingButtons from '../components/VotingButtons'
import PageBanner from '../components/PageBanner'
import { createTaskConfig, getConfigExecutions } from '../lib/mimicIntegration'
import { TASK_CIDS, getTaskManifest } from '../lib/mimicClient'

export default function Proposal() {
  const { address, isConnected } = useAccount()
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [mounted, setMounted] = useState(false)
  const [mimicConfigured, setMimicConfigured] = useState(false)
  const [proposals, setProposals] = useState([
    {
      id: 1,
      title: "Add Dark Mode Support",
      description: "Implement dark mode theme for better user experience",
      data: "0xa9059cbb000000000000000000000000bce3248ede29116e4bd18416dcc2dfca668eeb840000000000000000000000000000000000000000000000000000000000989680",
      votesFor: 45,
      votesAgainst: 80,
      status: "Rejected",
      executed: false,
      adminApprovals: [],
      createdAt: Math.floor(Date.now() / 1000) - 2 * 24 * 60 * 60, // 2 days ago
      votingDeadline: Math.floor(Date.now() / 1000) - 1 * 24 * 60 * 60 // Ended 1 day ago
    },
    {
      id: 2,
      title: "Lower Gas Fees",
      description: "Optimize smart contracts to reduce transaction costs",
      data: "0x",
      votesFor: 38,
      votesAgainst: 60,
      status: "Rejected",
      executed: false,
      adminApprovals: [],
      createdAt: Math.floor(Date.now() / 1000) - 3 * 24 * 60 * 60, // 3 days ago
      votingDeadline: Math.floor(Date.now() / 1000) - 2 * 24 * 60 * 60 // Ended 2 days ago
    },
    {
      id: 3,
      title: "NFT Staking Feature",
      description: "Allow users to stake their NFTs for rewards with 10% APY",
      data: "0x",
      votesFor: 523,
      votesAgainst: 47,
      status: "Pending",
      executed: false,
      adminApprovals: [],
      createdAt: Math.floor(Date.now() / 1000) - 20 * 60 * 60, // 20 hours ago
      votingDeadline: Math.floor(Date.now() / 1000) + 4 * 60 * 60 // Ends in 4 hours
    }
  ])

  // Prevent hydration issues - only run on client
  useEffect(() => {
    setMounted(true)
  }, [])

  // Check if Mimic is configured (only on client side)
  useEffect(() => {
    if (!mounted) return
    
    const hasApiKey = !!process.env.NEXT_PUBLIC_MIMIC_API_KEY && 
                      process.env.NEXT_PUBLIC_MIMIC_API_KEY !== 'your_api_key_here'
    const hasTaskCid = !!TASK_CIDS.createProposal
    setMimicConfigured(hasApiKey && hasTaskCid)
    
    if (!hasApiKey) {
      console.warn('⚠️ Mimic API key not configured. Set NEXT_PUBLIC_MIMIC_API_KEY in .env.local')
    }
    if (!hasTaskCid) {
      console.warn('⚠️ createProposal task CID not configured. Deploy the task first.')
    }
  }, [mounted])

  const handleCreateProposal = async (proposalData) => {
    if (!isConnected || !address) {
      alert('❌ Please connect your wallet first!')
      return
    }

    if (!mimicConfigured) {
      alert('⚠️ Mimic Protocol is not fully configured.\n\n' +
            'Please:\n' +
            '1. Set NEXT_PUBLIC_MIMIC_API_KEY in .env.local\n' +
            '2. Deploy the createProposal task\n' +
            '3. Add the task CID to .env.local\n\n' +
            'See .env.example for details.')
      return
    }

    setLoading(true)
    
    try {
      // Get task manifest
      const manifest = await getTaskManifest(TASK_CIDS.createProposal)
      
      // Create Mimic task configuration
      const config = await createTaskConfig({
        taskCid: TASK_CIDS.createProposal,
        description: `Create Proposal: ${proposalData.description.substring(0, 100)}`,
        manifest,
        inputs: {
          proposalId: proposalData.proposalId,
          description: proposalData.description,
          data: proposalData.data,
          value: '0' // No payment for creating proposals
        },
        trigger: {
          type: 'manual', // Manual trigger
          chainId: 10, // Optimism
        },
        executionFeeLimit: '100000000000000000', // 0.1 ETH max
        minValidations: 1,
        walletAddress: address
      })
      
      console.log('✅ Mimic task config created:', config)
      
      // Add new proposal to the list
      const newProposal = {
        id: proposals.length + 1,
        title: proposalData.description.substring(0, 50) + (proposalData.description.length > 50 ? '...' : ''),
        description: proposalData.description,
        data: proposalData.data,
        votesFor: 0,
        votesAgainst: 0,
        status: 'Active',
        executed: false,
        adminApprovals: [],
        createdAt: Math.floor(Date.now() / 1000),
        votingDeadline: Math.floor(Date.now() / 1000) + (24 * 60 * 60), // 24 hours from now
        mimicConfigSig: config.sig
      }
      
      setProposals([newProposal, ...proposals])
      setShowCreateForm(false)
      
      alert('✅ Proposal created successfully via Mimic Protocol!\n\n' +
            'Config Signature: ' + config.sig.substring(0, 20) + '...\n\n' +
            'The Mimic relayer network will execute this task.')
    } catch (error) {
      console.error('Error creating proposal via Mimic:', error)
      alert('❌ Failed to create proposal: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleVoteSuccess = (proposalId, voteType, amount) => {
    // Update proposal vote count
    setProposals(proposals.map(p => {
      if (p.id === proposalId) {
        return {
          ...p,
          votesFor: voteType === 'for' ? p.votesFor + parseInt(amount) : p.votesFor,
          votesAgainst: voteType === 'against' ? p.votesAgainst + parseInt(amount) : p.votesAgainst
        }
      }
      return p
    }))
  }

  // Prevent hydration mismatch - show loading until mounted
  if (!mounted) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
        <div className="max-w-6xl mx-auto flex items-center justify-center min-h-[50vh]">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">Loading...</p>
          </div>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
      <div className="max-w-6xl mx-auto">
        {/* Mystical Banner */}
        <PageBanner
          variant="proposal"
          title="Community Proposals"
          subtitle="Shape the future through collective wisdom and decentralized decision-making"
        >
          <div className="text-white/60 text-sm flex items-center justify-center gap-2 mt-6">
            <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
            {proposals.length} Total Proposals
          </div>
        </PageBanner>
        
        {/* Mimic Configuration Warning */}
        {!mimicConfigured && (
          <div className="mb-8 bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600 rounded-xl p-6">
            <div className="flex items-start gap-4">
              <div className="text-3xl">⚠️</div>
              <div>
                <h3 className="font-bold text-lg mb-2 text-yellow-800 dark:text-yellow-200">
                  Mimic Protocol Not Configured
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300 mb-3">
                  To enable Mimic Protocol integration, follow these steps:
                </p>
                <ol className="list-decimal list-inside space-y-2 text-sm text-yellow-700 dark:text-yellow-300">
                  <li>Copy <code className="bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">.env.example</code> to <code className="bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">.env.local</code></li>
                  <li>Get your API key from <a href="https://explorer.mimic.fi" target="_blank" rel="noopener noreferrer" className="underline font-semibold">explorer.mimic.fi</a></li>
                  <li>Add your API key to <code className="bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">NEXT_PUBLIC_MIMIC_API_KEY</code></li>
                  <li>Deploy your Mimic tasks (see <code className="bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">DEPLOYMENT_GUIDE.md</code>)</li>
                  <li>Add task CIDs to <code className="bg-yellow-200 dark:bg-yellow-800 px-2 py-1 rounded">.env.local</code></li>
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* Create Proposal Section */}
        {showCreateForm ? (
          <div className="mb-8 border-2 border-cyan-200 dark:border-cyan-800 rounded-xl p-8 bg-white dark:bg-gray-800 shadow-lg shadow-cyan-500/10">
            <h2 className="text-3xl font-bold mb-6 flex items-center gap-3">
              <span className="text-cyan-600">✨</span>
              Create New Proposal
            </h2>
            {loading ? (
              <div className="text-center py-8">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
                <p className="mt-4 text-gray-600 dark:text-gray-400">Creating proposal via Mimic Protocol...</p>
                <p className="mt-2 text-sm text-gray-500 dark:text-gray-500">Signing and creating task configuration...</p>
              </div>
            ) : (
              <CreateProposalForm 
                onSubmit={handleCreateProposal}
                onCancel={() => setShowCreateForm(false)}
                nextProposalId={proposals.length + 1}
              />
            )}
          </div>
        ) : (
          <div className="mb-8">
            <button 
              onClick={() => {
                if (!isConnected) {
                  alert('❌ Please connect your wallet first!')
                  return
                }
                setShowCreateForm(true)
              }}
              className="group px-8 py-4 bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-xl hover:from-cyan-700 hover:to-blue-700 transition-all duration-300 shadow-lg shadow-cyan-500/30 font-semibold flex items-center gap-3"
            >
              <span className="text-2xl group-hover:rotate-90 transition-transform">✨</span>
              Create New Proposal {mimicConfigured && '(via Mimic Protocol)'}
            </button>
            {!isConnected && (
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                ⚠️ Connect your wallet to create proposals
              </p>
            )}
          </div>
        )}

        {/* Demo Data Notice */}
        {proposals.length > 0 && (
          <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <div className="text-2xl">ℹ️</div>
              <div>
                <h3 className="font-bold text-amber-800 dark:text-amber-200 mb-1">
                  Demo Proposals Included
                </h3>
                <p className="text-sm text-amber-700 dark:text-amber-300">
                  The proposals shown below include sample data for demonstration. 
                  When you create your first proposal via Mimic Protocol, it will appear here as a real, live proposal.
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="space-y-4">
          {proposals.map((proposal) => (
            <div 
              key={proposal.id} 
              className="border border-gray-300 dark:border-gray-700 rounded-lg p-6 hover:shadow-lg transition"
            >
              {/* Proposal ID Badge */}
              <div className="mb-3">
                <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-sm font-semibold">
                  Proposal #{proposal.id}
                </span>
              </div>
              
              <div className="flex justify-between items-start mb-2">
                <h2 className="text-2xl font-semibold">{proposal.title}</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  proposal.status === 'Active' 
                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' 
                    : proposal.status === 'Pending'
                    ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    : proposal.status === 'Approved'
                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                }`}>
                  {proposal.status}
                </span>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {proposal.description}
              </p>
              
              {/* Decoded Transaction Data */}
              {proposal.data && proposal.data !== '0x' && (
                <div className="mb-4">
                  <ProposalDataViewer data={proposal.data} />
                </div>
              )}
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4">
                {/* Vote Results */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Voting Results</span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Proposal ID: {proposal.id}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 overflow-hidden">
                        <div 
                          className="bg-green-500 h-full flex items-center justify-end px-2"
                          style={{ width: `${(proposal.votesFor / (proposal.votesFor + proposal.votesAgainst) * 100) || 0}%` }}
                        >
                          {proposal.votesFor > 0 && (
                            <span className="text-xs text-white font-semibold">
                              {proposal.votesFor.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-medium w-16 text-right">
                        👍 {((proposal.votesFor / (proposal.votesFor + proposal.votesAgainst) * 100) || 0).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6 overflow-hidden">
                        <div 
                          className="bg-red-500 h-full flex items-center justify-end px-2"
                          style={{ width: `${(proposal.votesAgainst / (proposal.votesFor + proposal.votesAgainst) * 100) || 0}%` }}
                        >
                          {proposal.votesAgainst > 0 && (
                            <span className="text-xs text-white font-semibold">
                              {proposal.votesAgainst.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="text-sm font-medium w-16 text-right">
                        👎 {((proposal.votesAgainst / (proposal.votesFor + proposal.votesAgainst) * 100) || 0).toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  
                  {/* Voting Deadline Info */}
                  {proposal.votingDeadline && (
                    <div className="mt-3 text-xs">
                      {Math.floor(Date.now() / 1000) < proposal.votingDeadline ? (
                        <p className="text-green-600 dark:text-green-400">
                          ⏱️ Voting ends in {Math.floor((proposal.votingDeadline - Math.floor(Date.now() / 1000)) / 3600)}h {Math.floor(((proposal.votingDeadline - Math.floor(Date.now() / 1000)) % 3600) / 60)}m
                        </p>
                      ) : (
                        <p className="text-gray-600 dark:text-gray-400">
                          ⏱️ Voting ended {Math.floor((Math.floor(Date.now() / 1000) - proposal.votingDeadline) / 3600)}h ago
                        </p>
                      )}
                    </div>
                  )}
                  
                  {proposal.status === 'Pending' && (
                    <p className="text-sm text-yellow-600 dark:text-yellow-400 mt-2">
                      ⏳ Awaiting admin approval ({proposal.adminApprovals.length}/3 admins approved)
                    </p>
                  )}
                </div>
                
                {/* Voting Component */}
                <VotingButtons 
                  proposal={proposal}
                  onVoteSuccess={handleVoteSuccess}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  )
}



