#!/bin/bash

# ==================================================
# Mimic Voting Application - Complete Template Deployment
# ==================================================

set -e

echo "🚀 Mimic Voting Application - Template Deployment"
echo "=================================================="
echo ""

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check if .env.local exists
if [ ! -f .env.local ]; then
  echo -e "${YELLOW}⚠️  .env.local not found${NC}"
  echo "Creating from template..."
  cp .env.template .env.local 2>/dev/null || cat > .env.local << 'EOF'
# Mimic Protocol Configuration
MIMIC_DEPLOYMENT_KEY=your_deployment_key_here
NEXT_PUBLIC_MIMIC_API_KEY=your_api_key_here
NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
NEXT_PUBLIC_MIMIC_BASE_URL=https://api-protocol.mimic.fi
NEXT_PUBLIC_CREATE_PROPOSAL_CID=
NEXT_PUBLIC_VOTE_PROPOSAL_CID=
NEXT_PUBLIC_GIVE_FINAL_DECISION_CID=
NEXT_PUBLIC_EXECUTE_PROPOSAL_CID=
NEXT_PUBLIC_CREATE_NFT_CID=
NEXT_PUBLIC_PLACE_BID_CID=
EOF
  echo -e "${GREEN}✅ Created .env.local${NC}"
  echo ""
  echo "📝 Please edit .env.local with your keys:"
  echo "   1. Get MIMIC_DEPLOYMENT_KEY from https://explorer.mimic.fi"
  echo "   2. Get NEXT_PUBLIC_WALLET_CONNECT_PROJECT_ID from https://cloud.walletconnect.com"
  echo ""
  echo "Then run this script again."
  exit 0
fi

# Load environment
echo "📋 Loading environment variables..."
export $(cat .env.local | grep -v '^#' | xargs)

# Check deployment key
if [ "$MIMIC_DEPLOYMENT_KEY" = "your_deployment_key_here" ] || [ -z "$MIMIC_DEPLOYMENT_KEY" ]; then
  echo -e "${RED}❌ MIMIC_DEPLOYMENT_KEY not configured${NC}"
  echo "Get your deployment key from: https://explorer.mimic.fi"
  echo "Add it to .env.local"
  exit 1
fi

echo -e "${GREEN}✅ Environment loaded${NC}"
echo ""

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
  echo "📦 Installing frontend dependencies..."
  yarn install
  echo ""
fi

# Deploy all tasks
echo "🚀 Deploying All Mimic Tasks"
echo "----------------------------"
echo ""

cd tasks

TASKS=("createProposal" "voteProposal" "giveFinalDecision" "executeProposal" "createNFT" "placeBid")
DEPLOYED_CIDS=""

for TASK in "${TASKS[@]}"; do
  echo "📦 Task: $TASK"
  
  cd "$TASK"
  
  # Install task dependencies if needed
  if [ ! -d "node_modules" ]; then
    echo "  📦 Installing dependencies..."
    yarn install > /dev/null 2>&1
  fi
  
  # Compile
  echo "  🔨 Compiling..."
  /home/vboxuser/.yarn/bin/mimic compile > /dev/null 2>&1 || {
    echo -e "  ${RED}❌ Compilation failed${NC}"
    cd ..
    continue
  }
  
  # Deploy
  echo "  ☁️  Deploying to Mimic Registry..."
  /home/vboxuser/.yarn/bin/mimic deploy --key "$MIMIC_DEPLOYMENT_KEY" > /dev/null 2>&1 || {
    echo -e "  ${RED}❌ Deployment failed${NC}"
    cd ..
    continue
  }
  
  # Extract CID
  if [ -f "build/CID.json" ]; then
    CID=$(cat build/CID.json | tr -d '"{} \n')
    echo -e "  ${GREEN}✅ Deployed! CID: $CID${NC}"
    DEPLOYED_CIDS="${DEPLOYED_CIDS}NEXT_PUBLIC_${TASK^^}_CID=$CID\n"
  fi
  
  cd ..
  echo ""
done

cd ..

# Display results
echo "=================================================="
echo -e "${GREEN}✅ Template Deployment Complete!${NC}"
echo "=================================================="
echo ""
echo "📝 Copy these to your .env.local:"
echo ""
echo -e "$DEPLOYED_CIDS"
echo ""
echo "🔗 Next Steps:"
echo "1. Copy the CIDs above to .env.local"
echo "2. Visit https://explorer.mimic.fi"
echo "3. Configure each task with your parameters"
echo "4. Sign all configurations with your wallet"
echo "5. Restart: yarn dev"
echo ""
echo "📚 Read TEMPLATE_DEPLOYMENT.md for detailed instructions"
echo ""








