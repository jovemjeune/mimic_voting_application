/**
 * Mimic Protocol Integration Layer
 * Connects frontend actions to deployed Mimic tasks
 * Based on: https://docs.mimic.fi/developers/sdk
 */

import { Client } from '@mimicprotocol/sdk'
import { ApiKeyAuth } from '@mimicprotocol/sdk/dist/client/core/auth'
import { WindowEthereumSigner } from '@mimicprotocol/sdk/dist/shared'
import { TASK_CIDS } from './mimicClient'

/**
 * Create Mimic client with user's wallet signer
 * @param {string} walletAddress - User's wallet address
 * @returns {Client} Mimic client with signer
 */
export async function createMimicClientWithSigner(walletAddress) {
  const apiKey = process.env.NEXT_PUBLIC_MIMIC_API_KEY
  const baseUrl = process.env.NEXT_PUBLIC_MIMIC_BASE_URL || 'https://api-protocol.mimic.fi'

  // Create signer from browser wallet
  const signer = new WindowEthereumSigner(walletAddress)

  return new Client({
    baseUrl,
    auth: apiKey ? new ApiKeyAuth(apiKey) : undefined,
    signer
  })
}

/**
 * Create and sign a task configuration
 * @param {Object} params - Configuration parameters
 * @returns {Promise<Object>} Created configuration
 */
export async function createTaskConfig(params) {
  const {
    taskCid,
    description,
    manifest,
    inputs,
    trigger,
    executionFeeLimit,
    minValidations = 1,
    walletAddress
  } = params

  const client = await createMimicClientWithSigner(walletAddress)

  try {
    const config = await client.configs.signAndCreate({
      description,
      taskCid,
      version: manifest.version || '1.0.0',
      manifest,
      trigger,
      input: inputs,
      executionFeeLimit,
      minValidations
    })

    console.log('✅ Config created and signed:', config.sig)
    return config
  } catch (error) {
    console.error('❌ Failed to create config:', error)
    throw error
  }
}

/**
 * Get execution status for a configuration
 * @param {string} configSignature - Config signature
 * @returns {Promise<Array>} Recent executions
 */
export async function getConfigExecutions(configSignature) {
  const client = new Client({
    baseUrl: process.env.NEXT_PUBLIC_MIMIC_BASE_URL,
    auth: process.env.NEXT_PUBLIC_MIMIC_API_KEY ? 
      new ApiKeyAuth(process.env.NEXT_PUBLIC_MIMIC_API_KEY) : undefined
  })

  try {
    const executions = await client.executions.get({
      configSig: configSignature,
      limit: 10
    })

    return executions
  } catch (error) {
    console.error('Failed to get executions:', error)
    return []
  }
}

/**
 * Check if a task is deployed
 * @param {string} taskName - Name of the task
 * @returns {boolean} Whether task CID is configured
 */
export function isTaskDeployed(taskName) {
  return TASK_CIDS[taskName] && TASK_CIDS[taskName] !== ''
}

/**
 * Get deployment status of all tasks
 * @returns {Object} Deployment status for each task
 */
export function getDeploymentStatus() {
  return {
    createProposal: isTaskDeployed('createProposal'),
    voteProposal: isTaskDeployed('voteProposal'),
    giveFinalDecision: isTaskDeployed('giveFinalDecision'),
    executeProposal: isTaskDeployed('executeProposal'),
    createNFT: isTaskDeployed('createNFT'),
    placeBid: isTaskDeployed('placeBid')
  }
}

/**
 * Example: Create proposal configuration
 * This would be called after deploying the createProposal task
 */
export async function setupCreateProposalConfig(walletAddress) {
  if (!isTaskDeployed('createProposal')) {
    throw new Error('createProposal task not deployed. Deploy it first with: cd tasks/createProposal && mimic deploy')
  }

  // Get the task manifest to extract input types
  const client = new Client({
    baseUrl: process.env.NEXT_PUBLIC_MIMIC_BASE_URL
  })
  
  const manifest = await client.tasks.getManifest(TASK_CIDS.createProposal)

  return await createTaskConfig({
    taskCid: TASK_CIDS.createProposal,
    description: 'Create governance proposals on Optimism',
    manifest,
    inputs: {
      // These are the default/template inputs
      // Actual inputs will be provided when triggering
      proposalId: '0',
      description: '',
      data: '0x',
      value: '1000000000000000' // 0.001 ETH
    },
    trigger: {
      type: 'event', // Manual trigger via API
      chainId: 10, // Optimism
      contract: '0x0000000000000000000000000000000000000000', // Placeholder
      topics: [],
      delta: '1h',
      endDate: 0
    },
    executionFeeLimit: '1000000000000000000', // 1 ETH max
    minValidations: 1,
    walletAddress
  })
}

export default {
  createMimicClientWithSigner,
  createTaskConfig,
  getConfigExecutions,
  isTaskDeployed,
  getDeploymentStatus,
  setupCreateProposalConfig
}







