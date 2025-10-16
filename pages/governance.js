import { useEffect } from 'react'
import { useRouter } from 'next/router'
import PageBanner from '../components/PageBanner'

export default function Governance() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to proposals page after a brief moment
    const timer = setTimeout(() => {
      router.push('/proposal')
    }, 2000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
      <div className="max-w-6xl mx-auto">
        {/* Mystical Banner */}
        <PageBanner
          variant="governance"
          title="Governance"
          subtitle="Redirecting to proposals page..."
        >
          <div className="flex gap-4 flex-wrap mt-6">
            <a 
              href="/" 
              className="px-6 py-3 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300 font-medium"
            >
              ← Back to Home
            </a>
            <a 
              href="/proposal" 
              className="px-6 py-3 bg-white/20 backdrop-blur-sm border border-white/30 text-white rounded-lg hover:bg-white/30 transition-all duration-300 font-medium"
            >
              Go to Proposals →
            </a>
          </div>
        </PageBanner>

        {/* Info Card */}
        <div className="bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-700 rounded-xl p-8 text-center">
          <div className="text-6xl mb-4">🗳️</div>
          <h2 className="text-2xl font-bold mb-4">Governance Hub</h2>
          <p className="text-gray-700 dark:text-gray-300 mb-6 max-w-2xl mx-auto">
            All governance features are available on the <strong>Proposals</strong> page. 
            You can create proposals, vote, and view all active and past governance decisions there.
          </p>
          
          {/* Quick Actions */}
          <div className="flex gap-4 flex-wrap justify-center">
            <a 
              href="/proposal" 
              className="px-8 py-4 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all duration-300 font-semibold shadow-lg"
            >
              📜 View All Proposals
            </a>
            <a 
              href="/auction" 
              className="px-8 py-4 bg-purple-600 text-white rounded-xl hover:bg-purple-700 transition-all duration-300 font-semibold shadow-lg"
            >
              🎨 NFT Auctions
            </a>
            <a 
              href="/admin" 
              className="px-8 py-4 bg-red-600 text-white rounded-xl hover:bg-red-700 transition-all duration-300 font-semibold shadow-lg"
            >
              🔐 Admin Panel
            </a>
          </div>

          {/* Auto Redirect Notice */}
          <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 bg-white/50 dark:bg-gray-800/50 rounded-lg border border-gray-300 dark:border-gray-600">
            <div className="animate-spin h-4 w-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Auto-redirecting to proposals in 2 seconds...
            </span>
          </div>
        </div>

        {/* Feature Cards */}
        <div className="grid md:grid-cols-3 gap-6 mt-8">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="text-3xl mb-3">✅</div>
            <h3 className="text-lg font-bold mb-2">Create Proposals</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Submit governance proposals for community voting - completely FREE on Optimism
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="text-3xl mb-3">🗳️</div>
            <h3 className="text-lg font-bold mb-2">Vote on Decisions</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Cast your vote during the 24-hour voting period for each proposal
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
            <div className="text-3xl mb-3">⚡</div>
            <h3 className="text-lg font-bold mb-2">Mimic Execution</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Approved proposals execute automatically via Mimic Protocol infrastructure
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}



