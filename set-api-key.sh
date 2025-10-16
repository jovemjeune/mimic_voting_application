#!/bin/bash

echo "🔑 Mimic API Key Configuration"
echo "================================"
echo ""

# Check if .env.local exists
if [ ! -f .env.local ]; then
    echo "❌ Error: .env.local not found!"
    exit 1
fi

# Show current key status
current_key=$(grep "NEXT_PUBLIC_MIMIC_API_KEY=" .env.local | cut -d'=' -f2)
if [ "$current_key" = "your_api_key_here" ]; then
    echo "❌ Current: Placeholder (needs update)"
else
    echo "✅ Current: API key is set"
    echo "   (showing first 10 chars): ${current_key:0:10}..."
fi

echo ""
echo "Options:"
echo "1. Use the same key as deployment key (MIMIC_DEPLOYMENT_KEY)"
echo "2. Enter a different API key"
echo "3. Cancel"
echo ""

read -p "Choose option (1/2/3): " option

case $option in
    1)
        deployment_key=$(grep "MIMIC_DEPLOYMENT_KEY=" .env.local | cut -d'=' -f2)
        if [ -z "$deployment_key" ]; then
            echo "❌ No deployment key found!"
            exit 1
        fi
        sed -i "s/^NEXT_PUBLIC_MIMIC_API_KEY=.*/NEXT_PUBLIC_MIMIC_API_KEY=$deployment_key/" .env.local
        echo ""
        echo "✅ API key updated to match deployment key!"
        ;;
    2)
        echo ""
        read -p "Enter your Mimic API key: " new_key
        if [ -z "$new_key" ]; then
            echo "❌ No key entered. Cancelled."
            exit 1
        fi
        sed -i "s/^NEXT_PUBLIC_MIMIC_API_KEY=.*/NEXT_PUBLIC_MIMIC_API_KEY=$new_key/" .env.local
        echo ""
        echo "✅ API key updated!"
        ;;
    3)
        echo "Cancelled."
        exit 0
        ;;
    *)
        echo "Invalid option."
        exit 1
        ;;
esac

echo ""
echo "📋 Configuration Status:"
echo "========================"
echo ""

# Check all required vars
check_var() {
    var_name=$1
    var_value=$(grep "^$var_name=" .env.local | cut -d'=' -f2)
    if [ -z "$var_value" ] || [ "$var_value" = "your_api_key_here" ]; then
        echo "❌ $var_name: Not configured"
        return 1
    else
        echo "✅ $var_name: Configured"
        return 0
    fi
}

check_var "NEXT_PUBLIC_MIMIC_API_KEY"
check_var "NEXT_PUBLIC_CREATE_PROPOSAL_CID"
check_var "NEXT_PUBLIC_VOTE_PROPOSAL_CID"
check_var "NEXT_PUBLIC_CREATE_NFT_CID"
check_var "NEXT_PUBLIC_PLACE_BID_CID"

echo ""
echo "🚀 Next Steps:"
echo "1. Restart your dev server: yarn dev"
echo "2. Visit http://localhost:3000"
echo "3. Check for configuration warnings (should be gone!)"
echo ""




