# Mimic Voting Application Tasks

This directory contains 7 separate Mimic Protocol tasks for the NFT voting and auction marketplace.

## Task Structure

Each task follows the official [Mimic Protocol documentation](https://docs.mimic.fi/use-cases-and-examples/build-a-simple-task):

```
taskName/
├── manifest.yaml          # Task configuration (name, description, inputs)
├── src/
│   ├── task.ts           # Main task logic (AssemblyScript)
│   └── types/index.ts    # Auto-generated types from manifest
├── tests/
│   ├── task.spec.ts      # Test file
│   └── tsconfig.json
├── build/                 # Generated after compile
│   ├── task.wasm         # Compiled WebAssembly binary
│   └── manifest.json     # Processed manifest
├── package.json
├── tsconfig.json
└── eslint.config.mjs
```

## Available Tasks

1. **createProposal** - Create a proposal to enrich user experience
2. **voteProposal** - Vote on a proposal  
3. **giveFinalDecision** - Admin governance accounts give final approval/rejection (multi-sig)
4. **executeProposal** - Execute an approved proposal

## Workflow

### 1. Install Dependencies (First Time Only)

For each task you want to work on:

```bash
cd tasks/createProposal
yarn install
```

### 2. Edit Manifest (if needed)

Update `manifest.yaml` with your inputs:

```yaml
version: 1.0.0
name: createProposal
description: User can create a proposal
inputs:
  - proposalId: uint256
  - description: string
  - data: bytes
  - fee: uint256
```

### 3. Generate Types

After modifying the manifest:

```bash
mimic codegen
```

This generates `src/types/index.ts` for type-safe access to inputs.

### 4. Implement Task Logic

Edit `src/task.ts`:

```typescript
import { inputs } from './types'
// Import Mimic libraries as needed
import { Transfer, ERC20Token } from '@mimicprotocol/lib-ts'

export default function main(): void {
  // Access inputs: inputs.proposalId, inputs.description, etc.
  // Implement your task logic
}
```

### 5. Compile

```bash
mimic compile
```

This creates:
- `build/task.wasm` - Compiled WebAssembly binary
- `build/manifest.json` - Validated manifest

### 6. Test

```bash
mimic test
```

### 7. Deploy (when ready)

```bash
mimic deploy --key [DEPLOYMENT_KEY]
```

Get your deployment key from the [Mimic Explorer](https://explorer.mimic.fi).

## Quick Commands

From any task directory:

```bash
# Full build pipeline
yarn build

# Just generate types
yarn codegen

# Compile only
yarn compile

# Run tests
yarn test

# Lint code
yarn lint
```

## Task Intents

Mimic tasks can create three types of intents:

1. **Transfers** - Token transfers
2. **Generic calls** - Smart contract calls
3. **Cross-chain swaps** - Cross-chain operations

## Available Libraries

- `@mimicprotocol/lib-ts` - Core library for creating intents
- `@mimicprotocol/test-ts` - Testing utilities
- AssemblyScript standard library

## Example Task Implementation

See [Mimic Documentation](https://docs.mimic.fi/use-cases-and-examples/build-a-simple-task) for complete examples.

## Notes

- Each task is independent with its own `node_modules`
- Types are auto-generated - don't edit `src/types/index.ts` manually
- Use `uint8` instead of `enum` in manifest (Solidity types only)
- All task logic must be in AssemblyScript, not TypeScript

## Next Steps

1. Customize each task's logic in `src/task.ts`
2. Update test assertions in `tests/task.spec.ts`
3. Add any required ABIs to the manifest
4. Test locally before deploying

