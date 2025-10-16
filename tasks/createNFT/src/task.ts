import { inputs } from './types'
import { BigInt } from '@mimicprotocol/lib-ts'

// Required payment: 0.001 ETH in wei (for NFT creation on Arbitrum)
const REQUIRED_PAYMENT: BigInt = BigInt.fromString('1000000000000000')

export default function main(): void {
  console.log('NFT ID: ' + inputs.nftId.toString())
  console.log('Initial Price: ' + inputs.initialPrice.toString() + ' wei')
  console.log('Metadata URI: ' + inputs.metadata)
  console.log('Payment Value: ' + inputs.value.toString())
  
  // Validate payment amount (0.001 ETH required for NFT creation)
  if (inputs.value.lt(REQUIRED_PAYMENT)) {
    console.log('ERROR: Insufficient payment. Required: 0.001 ETH (1000000000000000 wei)')
    console.log('Provided: ' + inputs.value.toString() + ' wei')
    return
  }
  
  console.log('Payment validated: 0.001 ETH received ✓')
  
  // Validate initial price is positive
  if (inputs.initialPrice.le(BigInt.zero())) {
    console.log('ERROR: Initial price must be greater than 0')
    return
  }
  
  console.log('Initial price validated ✓')
  
  // TODO: Implement NFT creation and auction listing logic
  // - Mint NFT with given metadata
  // - List for auction with initial price
  // - Set auction end time to 24 hours from now
  console.log('NFT creation requirements met ✓')
}
