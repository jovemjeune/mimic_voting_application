#!/bin/bash

# Deploy Single Mimic Task
# Usage: ./deploy-single-task.sh <taskName>
# Example: ./deploy-single-task.sh createProposal

set -e

if [ -z "$1" ]; then
  echo "❌ Error: Task name required"
  echo "Usage: ./deploy-single-task.sh <taskName>"
  echo ""
  echo "Available tasks:"
  echo "  - createProposal"
  echo "  - voteProposal"
  echo "  - giveFinalDecision"
  echo "  - executeProposal"
  echo "  - createNFT"
  echo "  - placeBid"
  exit 1
fi

TASK_NAME=$1

echo "🚀 Deploying Mimic Task: $TASK_NAME"
echo "====================================="
echo ""

# Check if deployment key is set
if [ -z "$MIMIC_DEPLOYMENT_KEY" ]; then
  echo "❌ Error: MIMIC_DEPLOYMENT_KEY not set"
  echo "Get your deployment key from: https://explorer.mimic.fi"
  exit 1
fi

# Check if task exists
if [ ! -d "tasks/$TASK_NAME" ]; then
  echo "❌ Error: Task '$TASK_NAME' not found"
  exit 1
fi

cd "tasks/$TASK_NAME"

# Compile
echo "📦 Compiling task..."
/home/vboxuser/.yarn/bin/mimic compile

# Deploy
echo ""
echo "☁️ Deploying to Mimic Registry (IPFS)..."
/home/vboxuser/.yarn/bin/mimic deploy --key "$MIMIC_DEPLOYMENT_KEY"

# Extract and display CID
if [ -f "build/CID.json" ]; then
  CID=$(cat build/CID.json | grep -o '"[^"]*"' | head -1 | tr -d '"')
  echo ""
  echo "✅ Deployment successful!"
  echo "====================================="
  echo ""
  echo "Task CID: $CID"
  echo ""
  echo "📝 Add to .env.local:"
  echo "NEXT_PUBLIC_${TASK_NAME^^}_CID=$CID"
  echo ""
  echo "🔗 Next steps:"
  echo "1. Copy the CID above to .env.local"
  echo "2. Go to https://explorer.mimic.fi"
  echo "3. Find your task and configure it"
  echo "4. Sign the configuration with your wallet"
  echo ""
else
  echo "⚠️ Warning: CID.json not found"
fi










