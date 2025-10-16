import PageBanner from '../components/PageBanner'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 p-8 md:p-24">
      <div className="max-w-6xl mx-auto">
        {/* Mystical Banner */}
        <PageBanner
          variant="home"
          title="NFT Voting & Auction Marketplace"
          subtitle="Decentralized governance powered by community wisdom and mystical protocols"
        >
          <div className="flex gap-4 flex-wrap justify-center mt-8">
              <a 
                href="/proposal" 
                className="group px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span className="group-hover:translate-x-1 transition-transform">📜</span>
                View Proposals
              </a>
              <a 
                href="/governance" 
                className="group px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span className="group-hover:scale-110 transition-transform">⚖️</span>
                Governance
              </a>
              <a 
                href="/admin" 
                className="group px-8 py-4 bg-red-600/20 backdrop-blur-sm border border-red-400/30 text-red-100 rounded-xl hover:bg-red-600/30 transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span className="group-hover:rotate-12 transition-transform">🔐</span>
                Admin Panel
              </a>
              <a 
                href="/auction" 
                className="group px-8 py-4 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-xl hover:bg-white/20 transition-all duration-300 font-semibold flex items-center gap-2"
              >
                <span className="group-hover:scale-110 transition-transform">🎨</span>
                NFT Auction
              </a>
            </div>
        </PageBanner>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-gray-700">
            <div className="text-4xl mb-4">🎨</div>
            <h3 className="text-xl font-bold mb-2">NFT Auctions</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Acquire unique artworks through competitive bidding and transparent auctions
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-gray-700">
            <div className="text-4xl mb-4">🗳️</div>
            <h3 className="text-xl font-bold mb-2">Community Voting</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Shape the platform's future through democratic proposal voting
            </p>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg hover:shadow-xl transition-shadow border border-gray-200 dark:border-gray-700">
            <div className="text-4xl mb-4">✨</div>
            <h3 className="text-xl font-bold mb-2">Mimic Protocol</h3>
            <p className="text-gray-600 dark:text-gray-400">
              Automated execution powered by decentralized task infrastructure
            </p>
          </div>
        </div>
      </div>
    </main>
  )
}

