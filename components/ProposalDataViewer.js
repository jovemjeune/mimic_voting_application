import { useState, useEffect } from 'react'
import { decodeProposalData, getActionExplanation, detectDangerousOperations, COMMON_GOVERNANCE_ABIS } from '../utils/proposalDecoder'

export default function ProposalDataViewer({ data, abi = null }) {
  const [decoded, setDecoded] = useState(null)
  const [selectedABI, setSelectedABI] = useState('transfer')

  useEffect(() => {
    if (!data || data === '0x') {
      setDecoded(null)
      return
    }

    // Use provided ABI or try common ones
    const abiToUse = abi || COMMON_GOVERNANCE_ABIS[selectedABI]
    const result = decodeProposalData(data, abiToUse)
    setDecoded(result)
  }, [data, abi, selectedABI])

  if (!data || data === '0x') {
    return (
      <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-4 bg-gray-50 dark:bg-gray-900">
        <p className="text-sm text-gray-600 dark:text-gray-400">No transaction data</p>
      </div>
    )
  }

  return (
    <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-4 space-y-3">
      <div className="flex justify-between items-start">
        <h3 className="font-semibold text-lg">Transaction Data</h3>
        
        {!abi && (
          <select 
            value={selectedABI}
            onChange={(e) => setSelectedABI(e.target.value)}
            className="text-sm border rounded px-2 py-1"
          >
            <option value="transfer">Token Transfer</option>
            <option value="upgrade">Contract Upgrade</option>
            <option value="setParameter">Set Parameter</option>
            <option value="grantRole">Access Control</option>
          </select>
        )}
      </div>

      {decoded?.error ? (
        <div className="space-y-2">
          <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded p-3">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              ⚠️ Unable to decode transaction data. Review raw bytes carefully.
            </p>
          </div>
          <div className="bg-gray-100 dark:bg-gray-800 rounded p-3 overflow-x-auto">
            <p className="text-xs font-mono break-all">{decoded.rawData}</p>
          </div>
        </div>
      ) : decoded ? (
        <div className="space-y-3">
          {/* Function Name */}
          <div className="flex items-center gap-2">
            <span className="text-2xl">{getActionExplanation(decoded.functionName).split(' ')[0]}</span>
            <div>
              <p className="font-semibold">{decoded.functionName}</p>
              <p className="text-xs text-gray-600 dark:text-gray-400">{decoded.signature}</p>
            </div>
          </div>

          {/* Security Warning */}
          {detectDangerousOperations(decoded.functionName) && (
            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded p-3">
              <p className="text-sm text-red-800 dark:text-red-200 font-semibold">
                🚨 Potentially Dangerous Operation - Review Carefully!
              </p>
            </div>
          )}

          {/* Arguments */}
          <div className="space-y-2">
            <p className="text-sm font-semibold text-gray-700 dark:text-gray-300">Arguments:</p>
            {decoded.args.map((arg, i) => (
              <div key={i} className="bg-gray-50 dark:bg-gray-800 rounded p-2">
                <div className="flex justify-between items-start">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {arg.name || `arg${i}`}
                  </span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">{arg.type}</span>
                </div>
                <p className="text-sm font-mono break-all mt-1">{arg.value}</p>
              </div>
            ))}
          </div>

          {/* Human Readable */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded p-3">
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-1">Human Readable:</p>
            <p className="text-sm font-mono">{decoded.humanReadable}</p>
          </div>

          {/* Raw Data (collapsible) */}
          <details className="text-xs">
            <summary className="cursor-pointer text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200">
              View raw bytes
            </summary>
            <div className="bg-gray-100 dark:bg-gray-800 rounded p-2 mt-2 overflow-x-auto">
              <p className="font-mono break-all">{data}</p>
            </div>
          </details>
        </div>
      ) : (
        <p className="text-sm text-gray-600 dark:text-gray-400">Decoding...</p>
      )}
    </div>
  )
}







