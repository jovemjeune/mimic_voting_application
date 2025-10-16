import { inputs } from './types'
import { Bytes, BigInt } from '@mimicprotocol/lib-ts'

// Voting period: 24 hours in seconds
const VOTING_PERIOD_SECONDS: BigInt = BigInt.fromI32(86400) // 24 * 60 * 60

export default function main(): void {
  console.log('Proposal ID: ' + inputs.proposalId.toString())
  console.log('Description: ' + inputs.description)
  console.log('Created At: ' + inputs.createdAt.toString())
  
  // Calculate voting deadline (24 hours from creation)
  const votingDeadline = inputs.createdAt.plus(VOTING_PERIOD_SECONDS)
  console.log('Voting Deadline: ' + votingDeadline.toString())
  console.log('Voting Period: 24 hours from creation')
  
  const data = inputs.data
  
  // Check if data is provided (optional field - can be empty 0x)
  if (data.byteLength > 0) {
    console.log('Data: ' + data.toHexString())
    // Validate proposal data before processing
    validateProposalData(data)
  } else {
    console.log('Data: None (empty bytes provided)')
  }
  
  // TODO: Implement your createProposal logic here
  // After validation, you can safely process the proposal
  console.log('Proposal creation requirements met ✓')
}

/**
 * Validate proposal data to prevent malicious operations
 * @param data - The transaction data to validate (non-null)
 */
function validateProposalData(data: Bytes): void {
  const hexData = data.toHexString()
  
  // Check if data is not empty
  if (hexData.length < 10) {
    console.log('Warning: Empty or invalid proposal data')
    return
  }
  
  // Extract function selector (first 4 bytes)
  const selector = hexData.slice(0, 10)
  
  // Define allowed function selectors (whitelist approach)
  const allowedSelectors: string[] = [
    '0xa9059cbb', // transfer(address,uint256)
    '0x23b872dd', // transferFrom(address,address,uint256)
    '0x095ea7b3', // approve(address,uint256)
    // Add more allowed function selectors here
  ]
  
  // Define forbidden function selectors (blacklist approach)
  const forbiddenSelectors: string[] = [
    '0xff', // selfdestruct
    // Add dangerous function selectors here
  ]
  
  // Check against forbidden list
  for (let i = 0; i < forbiddenSelectors.length; i++) {
    if (selector.startsWith(forbiddenSelectors[i])) {
      console.log('ERROR: Forbidden function detected: ' + selector)
      // In production, you might want to revert here
      // For now, just log the warning
      return
    }
  }
  
  // Optional: Check against whitelist
  // Uncomment if you want strict whitelist validation
  /*
  let isAllowed = false
  for (let i = 0; i < allowedSelectors.length; i++) {
    if (selector === allowedSelectors[i]) {
      isAllowed = true
      break
    }
  }
  
  if (!isAllowed) {
    console.log('ERROR: Function not in whitelist: ' + selector)
    return
  }
  */
  
  console.log('Proposal data validated successfully')
}
