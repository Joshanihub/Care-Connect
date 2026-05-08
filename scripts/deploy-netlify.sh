#!/bin/bash

# Netlify Deployment Script
echo "🚀 Starting Netlify Deployment..."

# Check if Netlify CLI is installed
if ! command -v netlify &> /dev/null; then
    echo "❌ Netlify CLI not found. Installing..."
    npm install -g netlify-cli
fi

# Build the application
echo "🔨 Building application..."
npm run build

# Deploy to Netlify
echo "📦 Deploying to Netlify..."
netlify deploy --prod --dir=.next

echo "✅ Netlify deployment completed!"
