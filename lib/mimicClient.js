/**
 * Mimic Protocol SDK Client Configuration
 * Based on: https://docs.mimic.fi/developers/sdk
 */

import { Client } from '@mimicprotocol/sdk'
import { ApiKeyAuth } from '@mimicprotocol/sdk/dist/client/core/auth'

let mimicClient = null

/**
 * Get or create Mimic SDK client instance
 * @returns {Client} Mimic SDK client
 */
export function getMimicClient() {
  if (mimicClient) {
    return mimicClient
  }

  const apiKey = process.env.NEXT_PUBLIC_MIMIC_API_KEY
  const baseUrl = process.env.NEXT_PUBLIC_MIMIC_BASE_URL || 'https://api-protocol.mimic.fi'

  if (!apiKey) {
    console.warn('⚠️ NEXT_PUBLIC_MIMIC_API_KEY not set. Using client without authentication.')
    console.warn('Get your API key from: https://explorer.mimic.fi')
  }

  // Initialize client with optional authentication
  mimicClient = new Client({
    baseUrl,
    auth: apiKey ? new ApiKeyAuth(apiKey) : undefined
  })

  return mimicClient
}

/**
 * Execute a Mimic task configuration
 * @param {string} configSignature - The configuration signature
 * @returns {Promise<Object>} Execution result
 */
export async function executeTaskConfig(configSignature) {
  const client = getMimicClient()
  
  try {
    // Get configuration details
    const config = await client.configs.getBySignature(configSignature)
    console.log('Executing config:', config)
    
    // In production, the relayer network handles execution automatically
    // This is just for monitoring execution status
    const executions = await client.executions.get({
      configSig: configSignature,
      limit: 1
    })
    
    return {
      success: true,
      config,
      latestExecution: executions[0] || null
    }
  } catch (error) {
    console.error('Failed to execute task config:', error)
    throw error
  }
}

/**
 * Get task by CID
 * @param {string} cid - Task CID from IPFS
 * @returns {Promise<Object>} Task details
 */
export async function getTask(cid) {
  const client = getMimicClient()
  
  try {
    const task = await client.tasks.getByCid(cid)
    return task
  } catch (error) {
    console.error('Failed to get task:', error)
    throw error
  }
}

/**
 * Get task manifest
 * @param {string} cid - Task CID
 * @returns {Promise<Object>} Task manifest
 */
export async function getTaskManifest(cid) {
  const client = getMimicClient()
  
  try {
    const manifest = await client.tasks.getManifest(cid)
    return manifest
  } catch (error) {
    console.error('Failed to get manifest:', error)
    throw error
  }
}

/**
 * List all task configurations
 * @param {Object} filters - Optional filters
 * @returns {Promise<Array>} List of configurations
 */
export async function listConfigs(filters = {}) {
  const client = getMimicClient()
  
  try {
    const configs = await client.configs.get(filters)
    return configs
  } catch (error) {
    console.error('Failed to list configs:', error)
    throw error
  }
}

/**
 * Get execution history for a config
 * @param {string} configSignature - Config signature
 * @param {number} limit - Max results
 * @returns {Promise<Array>} Execution history
 */
export async function getExecutionHistory(configSignature, limit = 10) {
  const client = getMimicClient()
  
  try {
    const executions = await client.executions.get({
      configSig: configSignature,
      limit
    })
    return executions
  } catch (error) {
    console.error('Failed to get execution history:', error)
    throw error
  }
}

/**
 * Get specific execution by hash
 * @param {string} hash - Execution hash
 * @returns {Promise<Object>} Execution details
 */
export async function getExecution(hash) {
  const client = getMimicClient()
  
  try {
    const execution = await client.executions.getByHash(hash)
    return execution
  } catch (error) {
    console.error('Failed to get execution:', error)
    throw error
  }
}

// Export task CIDs from environment
export const TASK_CIDS = {
  createProposal: process.env.NEXT_PUBLIC_CREATE_PROPOSAL_CID,
  voteProposal: process.env.NEXT_PUBLIC_VOTE_PROPOSAL_CID,
  giveFinalDecision: process.env.NEXT_PUBLIC_GIVE_FINAL_DECISION_CID,
  executeProposal: process.env.NEXT_PUBLIC_EXECUTE_PROPOSAL_CID,
  createNFT: process.env.NEXT_PUBLIC_CREATE_NFT_CID,
  placeBid: process.env.NEXT_PUBLIC_PLACE_BID_CID,
  finalizeAuction: process.env.NEXT_PUBLIC_FINALIZE_AUCTION_CID,
}

// Check if all CIDs are configured
export function areTasksDeployed() {
  return Object.values(TASK_CIDS).every(cid => cid && cid !== '')
}

export default getMimicClient





