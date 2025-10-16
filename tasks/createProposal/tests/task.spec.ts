import { runTask } from '@mimicprotocol/test-ts'
import { expect } from 'chai'

describe('createProposal', () => {
  const taskDir = './'

  const context = {
    user: '0x756f45e3fa69347a9a973a725e3c98bc4db0b5a0',
    settlers: [{ address: '0xdcf1d9d12a0488dfb70a8696f44d6d3bc303963d', chainId: 10 }],
    timestamp: Date.now(),
  }

  const inputs = {
    proposalId: '1',
    description: 'Test proposal',
    data: '0x',
    fee: '100000',
  }

  it('produces the expected intents', async () => {
    const intents = await runTask(taskDir, context, { inputs })
    // TODO: Add your test assertions here
    expect(intents).to.be.an('array')
  })
})

