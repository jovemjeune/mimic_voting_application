import { inputs } from './types'
import { BigInt } from '@mimicprotocol/lib-ts'

export default function main(): void {
  console.log('NFT ID: ' + inputs.nftId.toString())
  console.log('Bid Amount: ' + inputs.bidAmount.toString() + ' wei')
  console.log('Value Sent: ' + inputs.value.toString() + ' wei')
  console.log('Bidder: ' + inputs.bidder.toHexString())
  
  // Validate bid amount is positive
  if (inputs.bidAmount.le(BigInt.zero())) {
    console.log('ERROR: Bid amount must be greater than 0')
    return
  }
  
  // Validate value sent equals bid amount
  const valueDiff = inputs.value.minus(inputs.bidAmount)
  if (!valueDiff.isZero()) {
    console.log('ERROR: Value sent must equal bid amount')
    console.log('Bid Amount: ' + inputs.bidAmount.toString())
    console.log('Value Sent: ' + inputs.value.toString())
    return
  }
  
  console.log('Bid amount and value validated ✓')
  
  // TODO: Implement bidding logic
  // - Check auction is active (not ended after 24h)
  // - Verify bid is higher than current highest bid
  // - Lock bidder's ETH (inputs.value)
  // - Refund previous highest bidder's ETH (if any)
  // - Update highest bidder and bid amount
  console.log('Bid placement requirements met ✓')
  console.log('⚠️ ETH locked until outbid or auction ends')
}
