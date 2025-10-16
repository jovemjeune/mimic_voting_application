import { useEffect, useState } from 'react'
import { useAccount, useChainId, useSwitchChain } from 'wagmi'
import { ConnectButton } from '@rainbow-me/rainbowkit'

export default function NetworkChecker({ children, requiredChainId, chainName }) {
  const { isConnected } = useAccount()
  const chainId = useChainId()
  const { switchChain } = useSwitchChain()
  const [showWarning, setShowWarning] = useState(false)

  useEffect(() => {
    if (isConnected && requiredChainId && chainId !== requiredChainId) {
      setShowWarning(true)
    } else {
      setShowWarning(false)
    }
  }, [isConnected, chainId, requiredChainId])

  const handleSwitchNetwork = async () => {
    try {
      await switchChain({ chainId: requiredChainId })
    } catch (error) {
      console.error('Failed to switch network:', error)
      alert(`Failed to switch network. Please switch to ${chainName} manually in MetaMask.`)
    }
  }

  // Not connected
  if (!isConnected) {
    return (
      <div className="bg-yellow-50 dark:bg-yellow-900/20 border-2 border-yellow-400 dark:border-yellow-600 rounded-xl p-6">
        <div className="text-center">
          <div className="text-4xl mb-4">🔌</div>
          <h3 className="text-xl font-bold text-yellow-800 dark:text-yellow-200 mb-2">
            Wallet Not Connected
          </h3>
          <p className="text-yellow-700 dark:text-yellow-300 mb-4">
            Please connect your wallet using the button in the top-left corner
          </p>
        </div>
      </div>
    )
  }

  // Wrong network
  if (showWarning) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 border-2 border-red-500 dark:border-red-600 rounded-xl p-6 animate-pulse">
        <div className="text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h3 className="text-xl font-bold text-red-800 dark:text-red-200 mb-2">
            Wrong Network Detected
          </h3>
          <p className="text-red-700 dark:text-red-300 mb-2">
            You are connected to chain ID: <strong>{chainId}</strong>
          </p>
          <p className="text-red-700 dark:text-red-300 mb-4">
            Please switch to <strong>{chainName}</strong> (Chain ID: {requiredChainId})
          </p>
          <button
            onClick={handleSwitchNetwork}
            className="px-8 py-4 bg-red-600 text-white rounded-lg hover:bg-red-700 transition font-semibold shadow-lg"
          >
            Switch to {chainName}
          </button>
        </div>
      </div>
    )
  }

  // Correct network
  return <>{children}</>
}
