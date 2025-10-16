import { ethers } from 'ethers'

/**
 * Decode proposal data bytes to human-readable format
 * @param {string} data - Hex string of encoded function call
 * @param {Array} abi - Contract ABI to decode against
 * @returns {Object} Decoded function call details
 */
export function decodeProposalData(data, abi) {
  try {
    const iface = new ethers.Interface(abi)
    const decoded = iface.parseTransaction({ data })
    
    return {
      functionName: decoded.name,
      signature: decoded.signature,
      args: decoded.args.map((arg, i) => ({
        name: decoded.fragment.inputs[i].name,
        type: decoded.fragment.inputs[i].type,
        value: arg.toString()
      })),
      humanReadable: formatHumanReadable(decoded)
    }
  } catch (error) {
    return {
      error: 'Unable to decode',
      rawData: data
    }
  }
}

/**
 * Format decoded data into human-readable string
 */
function formatHumanReadable(decoded) {
  const args = decoded.args.map((arg, i) => {
    const input = decoded.fragment.inputs[i]
    return `${input.name}: ${arg.toString()}`
  }).join(', ')
  
  return `${decoded.name}(${args})`
}

/**
 * Validate proposal data against expected function signatures
 * @param {string} data - Hex string of encoded function call
 * @param {Array} allowedSignatures - Array of allowed function signatures
 * @returns {boolean} Whether the data is valid
 */
export function validateProposalData(data, allowedSignatures = []) {
  if (!data || data === '0x') return false
  
  // Get function selector (first 4 bytes / 8 hex chars after 0x)
  const selector = data.slice(0, 10)
  
  // Check against allowed signatures
  if (allowedSignatures.length > 0) {
    const allowedSelectors = allowedSignatures.map(sig => 
      ethers.id(sig).slice(0, 10)
    )
    return allowedSelectors.includes(selector)
  }
  
  return true
}

/**
 * Example ABIs for common governance actions
 */
export const COMMON_GOVERNANCE_ABIS = {
  // Token transfer
  transfer: [
    'function transfer(address to, uint256 amount) returns (bool)'
  ],
  
  // Contract upgrade
  upgrade: [
    'function upgradeTo(address newImplementation)',
    'function upgradeToAndCall(address newImplementation, bytes data)'
  ],
  
  // Parameter changes
  setParameter: [
    'function setParameter(bytes32 key, uint256 value)',
    'function updateThreshold(uint256 newThreshold)'
  ],
  
  // Access control
  grantRole: [
    'function grantRole(bytes32 role, address account)',
    'function revokeRole(bytes32 role, address account)'
  ]
}

/**
 * Get human-readable explanation of common governance actions
 */
export function getActionExplanation(functionName) {
  const explanations = {
    'transfer': '💸 Transfer tokens to an address',
    'upgradeTo': '🔄 Upgrade contract implementation',
    'upgradeToAndCall': '🔄 Upgrade contract and execute initialization',
    'setParameter': '⚙️ Change system parameter',
    'updateThreshold': '⚙️ Update voting threshold',
    'grantRole': '🔐 Grant permission to account',
    'revokeRole': '🔐 Revoke permission from account',
    'mint': '🪙 Mint new tokens',
    'burn': '🔥 Burn tokens',
    'pause': '⏸️ Pause contract',
    'unpause': '▶️ Unpause contract'
  }
  
  return explanations[functionName] || '📋 Execute function'
}

/**
 * Check for potentially dangerous operations
 */
export function detectDangerousOperations(functionName) {
  const dangerous = [
    'selfdestruct',
    'delegatecall',
    'transfer', // Large amounts
    'upgradeTo',
    'upgradeToAndCall',
    'grantRole',
    'revokeRole'
  ]
  
  return dangerous.some(op => functionName.toLowerCase().includes(op.toLowerCase()))
}







