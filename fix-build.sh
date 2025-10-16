#!/bin/bash

echo "🔧 Fixing build cache..."

# Remove Next.js build cache
echo "Removing .next cache..."
rm -rf .next

# Remove node_modules/.cache if it exists
echo "Removing node cache..."
rm -rf node_modules/.cache

echo "✅ Cache cleared!"
echo ""
echo "Now run: yarn dev"
