# Netlify Deployment Script for PowerShell
Write-Host "🚀 Starting Netlify Deployment..." -ForegroundColor Green

# Check if Netlify CLI is installed
try {
    $netlifyVersion = netlify --version
    Write-Host "✅ Netlify CLI found: $netlifyVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Netlify CLI not found. Installing..." -ForegroundColor Yellow
    npm install -g netlify-cli
}

# Build the application
Write-Host "🔨 Building application..." -ForegroundColor Blue
npm run build

if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Build failed!" -ForegroundColor Red
    exit 1
}

# Deploy to Netlify
Write-Host "📦 Deploying to Netlify..." -ForegroundColor Blue
netlify deploy --prod --dir=.next

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Netlify deployment completed!" -ForegroundColor Green
} else {
    Write-Host "❌ Netlify deployment failed!" -ForegroundColor Red
    exit 1
}
