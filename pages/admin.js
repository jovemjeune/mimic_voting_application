import { useState, useEffect } from 'react'
import ProposalDataViewer from '../components/ProposalDataViewer'
import PageBanner from '../components/PageBanner'
import { giveFinalDecisionTask } from '../utils/mimicTaskRunner'

// Admin addresses (Account Abstraction wallets)
// NOTE: These are example addresses. Replace with your actual admin addresses.
const ADMIN_ADDRESSES = [
  '0x1234567890123456789012345678901234567890', // Admin 1 (Example)
  '0x2345678901234567890123456789012345678901', // Admin 2 (Example)
  '0x3456789012345678901234567890123456789012'  // Admin 3 (Example)
]

export default function AdminGovernance() {
  const [proposals, setProposals] = useState([])
  const [loading, setLoading] = useState(false)
  const [currentAdmin, setCurrentAdmin] = useState(ADMIN_ADDRESSES[0]) // Mock: In production, get from wallet

  // Load proposals from localStorage (sync with main proposal page)
  useEffect(() => {
    const loadProposals = () => {
      const stored = localStorage.getItem('proposals')
      if (stored) {
        setProposals(JSON.parse(stored))
      } else {
        // Default proposals
        const defaultProposals = [
          {
            id: 1,
            title: "Add Dark Mode Support",
            description: "Implement dark mode theme for better user experience",
            data: "0xa9059cbb000000000000000000000000bce3248ede29116e4bd18416dcc2dfca668eeb840000000000000000000000000000000000000000000000000000000000989680",
            votesFor: 45,
            votesAgainst: 80,
            status: "Rejected",
            executed: false,
            adminApprovals: []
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
            adminApprovals: []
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
            adminApprovals: []
          }
        ]
        setProposals(defaultProposals)
        localStorage.setItem('proposals', JSON.stringify(defaultProposals))
      }
    }

    loadProposals()
    // Poll for updates
    const interval = setInterval(loadProposals, 2000)
    return () => clearInterval(interval)
  }, [])

  const hasAdminVoted = (proposal, adminAddress) => {
    return proposal.adminApprovals?.includes(adminAddress)
  }

  const handleAdminVote = async (proposal, decision) => {
    if (hasAdminVoted(proposal, currentAdmin)) {
      alert('❌ You have already voted on this proposal')
      return
    }

    if (proposal.status !== 'Pending') {
      alert('❌ This proposal is not pending approval')
      return
    }

    setLoading(true)

    try {
      // Call Mimic giveFinalDecision task
      const result = await giveFinalDecisionTask(proposal.id, decision)

      if (result.success) {
        const updatedProposals = proposals.map(p => {
          if (p.id === proposal.id) {
            const newApprovals = decision 
              ? [...(p.adminApprovals || []), currentAdmin]
              : p.adminApprovals || []
            
            // Check if all 3 admins approved
            const allApproved = newApprovals.length === 3
            
            return {
              ...p,
              adminApprovals: newApprovals,
              status: decision && allApproved ? 'Approved' : !decision ? 'Rejected' : p.status,
              executed: decision && allApproved ? true : false
            }
          }
          return p
        })

        setProposals(updatedProposals)
        localStorage.setItem('proposals', JSON.stringify(updatedProposals))

        if (decision) {
          const approvalCount = updatedProposals.find(p => p.id === proposal.id).adminApprovals.length
          if (approvalCount === 3) {
            alert(`✅ Proposal #${proposal.id} APPROVED and EXECUTED!\nAll 3 admins voted in favor.\nTx: ${result.txHash}`)
          } else {
            alert(`✅ Your approval recorded (${approvalCount}/3 admins)\nTx: ${result.txHash}`)
          }
        } else {
          alert(`✅ Proposal #${proposal.id} REJECTED by admin\nTx: ${result.txHash}`)
        }
      }
    } catch (error) {
      console.error('Error voting:', error)
      alert('❌ Failed to record admin vote: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const pendingProposals = proposals.filter(p => p.status === 'Pending')
  const completedProposals = proposals.filter(p => p.status !== 'Pending' && p.status !== 'Active')

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
      <div className="max-w-6xl mx-auto">
        {/* Mystical Banner */}
        <PageBanner
          variant="admin"
          title="🔐 Admin Governance"
          subtitle="Multi-signature sanctum • Where the three guardians converge to seal fate"
        >
          <div className="flex gap-4 flex-wrap mt-6">
            <a 
              href="/" 
              className="px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300 font-medium"
            >
              ← Back to Home
            </a>
            <div className="flex-1"></div>
            <div className="text-white/60 text-sm flex items-center gap-2">
              <div className="w-2 h-2 bg-rose-400 rounded-full animate-pulse"></div>
              {pendingProposals.length} Awaiting Judgment
            </div>
          </div>
        </PageBanner>

        {/* Admin Info */}
        <div className="mb-8 bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-800 rounded-lg p-6">
          <h2 className="text-lg font-semibold mb-4">👤 Current Admin</h2>
          <div className="flex items-center justify-between">
            <div>
              <p className="font-mono text-sm">{currentAdmin}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                Admin {ADMIN_ADDRESSES.indexOf(currentAdmin) + 1} of 3
              </p>
            </div>
            <select
              value={currentAdmin}
              onChange={(e) => setCurrentAdmin(e.target.value)}
              className="border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-700"
            >
              {ADMIN_ADDRESSES.map((addr, i) => (
                <option key={addr} value={addr}>
                  Admin {i + 1}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Demo Data Notice */}
        <div className="mb-6 bg-amber-50 dark:bg-amber-900/20 border-2 border-amber-300 dark:border-amber-700 rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="text-2xl">ℹ️</div>
            <div>
              <h3 className="font-bold text-amber-800 dark:text-amber-200 mb-1">
                Demo Admin Panel
              </h3>
              <p className="text-sm text-amber-700 dark:text-amber-300">
                The admin addresses shown are examples. In production, replace <code className="bg-amber-200 dark:bg-amber-800 px-1 rounded">ADMIN_ADDRESSES</code> in the code with your actual multi-signature wallet addresses. Proposals sync with the main governance page.
              </p>
            </div>
          </div>
        </div>

        {/* Pending Approvals */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold mb-4">
            ⏳ Pending Approvals ({pendingProposals.length})
          </h2>
          
          {pendingProposals.length === 0 ? (
            <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center">
              <p className="text-gray-600 dark:text-gray-400">
                No proposals pending admin approval
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingProposals.map((proposal) => (
                <div 
                  key={proposal.id}
                  className="bg-white dark:bg-gray-800 border-2 border-yellow-400 dark:border-yellow-600 rounded-lg p-6"
                >
                  {/* Proposal Header */}
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-sm font-semibold mb-2">
                        Proposal #{proposal.id}
                      </span>
                      <h3 className="text-2xl font-bold">{proposal.title}</h3>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 rounded-full text-sm font-semibold">
                      Pending Approval
                    </span>
                  </div>

                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    {proposal.description}
                  </p>

                  {/* Vote Results */}
                  <div className="mb-4 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <h4 className="font-semibold mb-2">Community Vote Results</h4>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <p className="text-3xl font-bold text-green-600">{proposal.votesFor.toLocaleString()}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Votes For</p>
                      </div>
                      <div className="text-center">
                        <p className="text-3xl font-bold text-red-600">{proposal.votesAgainst.toLocaleString()}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">Votes Against</p>
                      </div>
                    </div>
                    <div className="mt-2 text-center text-sm text-gray-600 dark:text-gray-400">
                      Approval Rate: {((proposal.votesFor / (proposal.votesFor + proposal.votesAgainst) * 100)).toFixed(1)}%
                    </div>
                  </div>

                  {/* Transaction Data */}
                  {proposal.data && proposal.data !== '0x' && (
                    <div className="mb-4">
                      <ProposalDataViewer data={proposal.data} />
                    </div>
                  )}

                  {/* Admin Approvals Status */}
                  <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h4 className="font-semibold mb-2">Admin Approvals ({proposal.adminApprovals?.length || 0}/3)</h4>
                    <div className="space-y-2">
                      {ADMIN_ADDRESSES.map((addr, i) => (
                        <div key={addr} className="flex items-center justify-between">
                          <span className="text-sm font-mono">
                            Admin {i + 1}: {addr.slice(0, 10)}...{addr.slice(-8)}
                          </span>
                          {proposal.adminApprovals?.includes(addr) ? (
                            <span className="text-green-600 font-semibold">✓ Approved</span>
                          ) : (
                            <span className="text-gray-400">⏳ Pending</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Admin Action Buttons */}
                  {hasAdminVoted(proposal, currentAdmin) ? (
                    <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 text-center">
                      <p className="text-green-700 dark:text-green-300 font-semibold">
                        ✓ You have approved this proposal
                      </p>
                    </div>
                  ) : (
                    <div className="flex gap-4">
                      <button
                        onClick={() => handleAdminVote(proposal, true)}
                        disabled={loading}
                        className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-semibold disabled:opacity-50"
                      >
                        {loading ? 'Processing...' : '✓ Approve & Execute'}
                      </button>
                      <button
                        onClick={() => handleAdminVote(proposal, false)}
                        disabled={loading}
                        className="flex-1 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold disabled:opacity-50"
                      >
                        {loading ? 'Processing...' : '✗ Reject'}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Completed Proposals */}
        <div>
          <h2 className="text-2xl font-semibold mb-4">
            📋 Completed Proposals ({completedProposals.length})
          </h2>
          <div className="space-y-4">
            {completedProposals.map((proposal) => (
              <div 
                key={proposal.id}
                className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-6 opacity-75"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <span className="inline-block px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-sm font-semibold mb-2">
                      Proposal #{proposal.id}
                    </span>
                    <h3 className="text-xl font-bold">{proposal.title}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    proposal.status === 'Approved'
                      ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                      : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                  }`}>
                    {proposal.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-2">
                  {proposal.status === 'Approved' ? '✓ Executed by admin governance' : '✗ Rejected by community or admins'}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}

