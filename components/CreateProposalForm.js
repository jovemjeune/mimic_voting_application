import { useState } from 'react'
import ProposalDataViewer from './ProposalDataViewer'
import NetworkChecker from './NetworkChecker'

const CHAIN_ID = 10 // Optimism
const CHAIN_NAME = 'Optimism'
const VOTING_PERIOD_HOURS = 24

export default function CreateProposalForm({ onSubmit, onCancel, nextProposalId = 1 }) {
  const [formData, setFormData] = useState({
    proposalId: nextProposalId.toString(),
    description: '',
    data: '0x',
    createdAt: Math.floor(Date.now() / 1000) // Current timestamp in seconds
  })
  const [useTransactionData, setUseTransactionData] = useState(false)
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: null }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.proposalId || formData.proposalId <= 0) {
      newErrors.proposalId = 'Proposal ID must be a positive number'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required'
    }

    if (useTransactionData && (!formData.data || formData.data === '0x')) {
      newErrors.data = 'Transaction data is required when enabled'
    }

    if (formData.data && formData.data !== '0x') {
      if (!formData.data.match(/^0x[0-9a-fA-F]*$/)) {
        newErrors.data = 'Invalid hex format (must start with 0x)'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    const proposalData = {
      proposalId: formData.proposalId,
      description: formData.description,
      data: useTransactionData ? formData.data : '0x',
      createdAt: Math.floor(Date.now() / 1000) // Timestamp in seconds
    }

    onSubmit(proposalData)
  }

  return (
    <NetworkChecker requiredChainId={CHAIN_ID} chainName={CHAIN_NAME}>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Voting Period Notice */}
      <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 border-2 border-blue-400 dark:border-blue-600 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="text-2xl">⏱️</div>
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-bold text-blue-800 dark:text-blue-200">
                Voting Period: {VOTING_PERIOD_HOURS} Hours
              </h3>
              <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-xs font-bold">
                {CHAIN_NAME} (Chain {CHAIN_ID})
              </span>
            </div>
            <p className="text-sm text-blue-700 dark:text-blue-300">
              Community voting on this proposal will last <strong>{VOTING_PERIOD_HOURS} hours</strong> from creation.
              After that, only admins can approve/reject.
            </p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
              ✅ <strong>FREE</strong> - No payment required to create proposals
            </p>
          </div>
        </div>
      </div>

      {/* Proposal ID */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Proposal ID
        </label>
        <input
          type="number"
          name="proposalId"
          value={formData.proposalId}
          onChange={handleChange}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-800"
          placeholder="1"
          required
        />
        {errors.proposalId && (
          <p className="text-red-600 text-sm mt-1">{errors.proposalId}</p>
        )}
        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
          Next available ID: {nextProposalId}
        </p>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-medium mb-2">
          Description
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-800"
          rows="4"
          placeholder="Describe your proposal..."
          required
        />
        {errors.description && (
          <p className="text-red-600 text-sm mt-1">{errors.description}</p>
        )}
      </div>

      {/* Transaction Data Toggle */}
      <div className="border border-gray-300 dark:border-gray-700 rounded-lg p-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={useTransactionData}
            onChange={(e) => {
              setUseTransactionData(e.target.checked)
              if (!e.target.checked) {
                setFormData(prev => ({ ...prev, data: '0x' }))
              }
            }}
            className="w-5 h-5"
          />
          <div>
            <span className="font-medium">Include Transaction Data</span>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Enable if this proposal should execute a smart contract function
            </p>
          </div>
        </label>

        {useTransactionData && (
          <div className="mt-4 space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">
                Transaction Data (Hex)
              </label>
              <textarea
                name="data"
                value={formData.data}
                onChange={handleChange}
                className="w-full border border-gray-300 dark:border-gray-600 rounded-lg px-4 py-2 bg-white dark:bg-gray-800 font-mono text-sm"
                rows="3"
                placeholder="0xa9059cbb000000000000000000000000..."
              />
              {errors.data && (
                <p className="text-red-600 text-sm mt-1">{errors.data}</p>
              )}
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                ABI-encoded function call data
              </p>
            </div>

            {/* Preview decoded data */}
            {formData.data && formData.data !== '0x' && formData.data.length > 10 && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Preview
                </label>
                <ProposalDataViewer data={formData.data} />
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex gap-4">
        <button
          type="submit"
          className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition font-medium flex items-center justify-center gap-2"
        >
          <span>📝</span>
          Create Proposal (FREE)
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
    </NetworkChecker>
  )
}

