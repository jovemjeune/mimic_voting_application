#!/bin/bash

echo "🔧 Restarting Next.js Development Server..."
echo ""

# Step 1: Kill any existing Next.js processes
echo "1. Stopping any running dev servers..."
pkill -f "next dev" 2>/dev/null || true
pkill -f "node.*next" 2>/dev/null || true
sleep 1

# Step 2: Clear all caches
echo "2. Clearing caches..."
rm -rf .next
rm -rf node_modules/.cache
rm -rf .turbo

# Step 3: Clear any port locks
echo "3. Clearing port 3000..."
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

echo ""
echo "✅ Cleanup complete!"
echo ""
echo "Now starting dev server..."
echo "Run: yarn dev"
echo ""




