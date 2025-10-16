import { ConnectButton } from '@rainbow-me/rainbowkit'

export default function Header() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <a href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-2xl">✨</span>
            <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
              Mimic Voting
            </span>
          </a>
          <nav className="hidden md:flex gap-4">
            <a href="/proposal" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
              Proposals
            </a>
            <a href="/auction" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
              NFT Auction
            </a>
            <a href="/governance" className="text-sm font-medium text-gray-700 dark:text-gray-300 hover:text-blue-600 dark:hover:text-blue-400 transition">
              Governance
            </a>
            <a href="/admin" className="text-sm font-medium text-red-700 dark:text-red-400 hover:text-red-600 dark:hover:text-red-300 transition">
              Admin
            </a>
          </nav>
        </div>
        <div className="scale-90">
          <ConnectButton showBalance={false} chainStatus="icon" />
        </div>
      </div>
    </div>
  )
}










