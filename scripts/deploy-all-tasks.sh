#!/bin/bash

# Deploy All Mimic Tasks
# This script deploys all tasks to the Mimic Registry
# Make sure MIMIC_DEPLOYMENT_KEY is set in .env.local

set -e

echo "🚀 Deploying All Mimic Tasks to Mimic Registry"
echo "=============================================="
echo ""

# Check if deployment key is set
if [ -z "$MIMIC_DEPLOYMENT_KEY" ]; then
  echo "❌ Error: MIMIC_DEPLOYMENT_KEY not set"
  echo "Get your deployment key from: https://explorer.mimic.fi"
  echo ""
  echo "Add it to .env.local:"
  echo "MIMIC_DEPLOYMENT_KEY=your_key_here"
  exit 1
fi

# Change to tasks directory
cd tasks

# Deploy each task
TASKS=("createProposal" "voteProposal" "giveFinalDecision" "executeProposal" "createNFT" "placeBid")

for TASK in "${TASKS[@]}"; do
  echo ""
  echo "📦 Deploying task: $TASK"
  echo "-----------------------------------"
  
  cd "$TASK"
  
  # Compile if not already compiled
  if [ ! -d "build" ]; then
    echo "  Compiling..."
    /home/vboxuser/.yarn/bin/mimic compile
  fi
  
  # Deploy
  echo "  Deploying to Mimic Registry..."
  /home/vboxuser/.yarn/bin/mimic deploy --key "$MIMIC_DEPLOYMENT_KEY"
  
  # Extract CID
  if [ -f "build/CID.json" ]; then
    CID=$(cat build/CID.json | grep -o '"[^"]*"' | head -1 | tr -d '"')
    echo "  ✅ Deployed! CID: $CID"
    echo "  Save this CID to .env.local:"
    echo "  NEXT_PUBLIC_${TASK^^}_CID=$CID"
  fi
  
  cd ..
  echo ""
done

echo "=============================================="
echo "✅ All tasks deployed successfully!"
echo ""
echo "📝 Next Steps:"
echo "1. Copy the CIDs above to your .env.local file"
echo "2. Configure each task in Mimic Explorer: https://explorer.mimic.fi"
echo "3. Sign your configurations with your wallet"
echo "4. Restart your Next.js app: yarn dev"
echo ""










