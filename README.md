# 🎨 Mimic Voting Application

A decentralized governance and NFT auction platform powered by [Mimic Protocol](https://mimic.fi).

## Features

- **Governance (Optimism)** - Create proposals, vote, admin approval system
- **NFT Auctions (Arbitrum)** - Create & auction NFTs with bid locking
- **Mimic Protocol** - Automated task execution via decentralized infrastructure

## Quick Start

### 1. Install Dependencies

```bash
yarn install
```

### 2. Configure Environment

```bash
# Copy example env file
cp .env.example .env.local

# Edit and add your Mimic API key
nano .env.local
```

**Get your API key from:** https://explorer.mimic.fi

### 3. Deploy Mimic Tasks (Optional)

```bash
cd tasks/createProposal
mimic compile
mimic deploy
# Add the returned CID to .env.local
```

Repeat for other tasks or use the deployment script:
```bash
cd tasks
./deploy-all-tasks.sh
```

### 4. Start Development Server

```bash
yarn dev
```

Visit: http://localhost:3000

## Environment Variables

Required in `.env.local`:

```env
# Your Mimic API key from https://explorer.mimic.fi
NEXT_PUBLIC_MIMIC_API_KEY=your_api_key_here

# Task CIDs (after deploying)
NEXT_PUBLIC_CREATE_PROPOSAL_CID=
NEXT_PUBLIC_VOTE_PROPOSAL_CID=
NEXT_PUBLIC_CREATE_NFT_CID=
NEXT_PUBLIC_PLACE_BID_CID=
# ... etc
```

See `.env.example` for all variables.

## Project Structure

```
mimic_voting_application/
├── pages/              # Next.js pages
├── components/         # React components
├── lib/                # Mimic SDK integration
├── tasks/              # Mimic Protocol tasks
├── utils/              # Helper functions
└── config/             # Configuration files
```

## Mimic Tasks

The app uses 7 Mimic tasks:

**Governance (Optimism):**
- createProposal
- voteProposal
- giveFinalDecision
- executeProposal

**NFT Auctions (Arbitrum):**
- createNFT (0.001 ETH fee)
- placeBid
- finalizeAuction

## Usage

### Creating a Proposal
1. Connect wallet (Optimism network)
2. Go to Proposals page
3. Click "Create New Proposal"
4. Fill in details (FREE - no payment)
5. Submit via Mimic Protocol

### Creating an NFT
1. Connect wallet (Arbitrum network)
2. Go to NFT Auction page
3. Click "Create & Auction NFT"
4. Pay 0.001 ETH
5. Auction runs for 24 hours

### Voting
1. Connect wallet (Optimism)
2. View active proposals
3. Cast your vote (For/Against)
4. Vote recorded on-chain via Mimic

## Networks

- **Optimism (Chain ID: 10)** - Governance proposals
- **Arbitrum (Chain ID: 42161)** - NFT auctions

## Utility Scripts

```bash
# Fix build errors
./fix-build.sh
yarn dev

# Restart dev server cleanly
./restart-dev.sh
yarn dev

# Set/update API key
./set-api-key.sh
```

## Troubleshooting

### "missing required error components"
```bash
./restart-dev.sh
yarn dev
```

### "Mimic Protocol Not Configured" warning
1. Check `.env.local` exists
2. Verify API key is set (not placeholder)
3. Restart dev server

### Changes not showing
```bash
rm -rf .next
yarn dev
```

## Tech Stack

- Next.js 14 / React 18
- Mimic Protocol SDK
- Wagmi / RainbowKit
- Tailwind CSS
- Optimism & Arbitrum

## Production Deployment

1. Update admin addresses in `/pages/admin.js`
2. Deploy Mimic tasks to mainnet
3. Update `.env.local` with mainnet CIDs
4. Build and deploy: `yarn build && yarn start`

## Links

- [Mimic Protocol](https://mimic.fi)
- [Mimic Docs](https://docs.mimic.fi)
- [Mimic Explorer](https://explorer.mimic.fi)

## License

MIT
