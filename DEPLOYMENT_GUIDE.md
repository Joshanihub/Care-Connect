# CareConnect Deployment Guide

This guide covers deployment to both Vercel and Netlify platforms.

## 🚀 Quick Start

### Vercel Deployment
1. **Install Vercel CLI**: `npm install -g vercel`
2. **Run deployment script**: `.\scripts\deploy-vercel.ps1` (Windows) or `./scripts/deploy-vercel.sh` (Mac/Linux)
3. **Or use Vercel Dashboard**: Import your repository and deploy

### Netlify Deployment
1. **Install Netlify CLI**: `npm install -g netlify-cli`
2. **Run deployment script**: `.\scripts\deploy-netlify.ps1` (Windows) or `./scripts/deploy-netlify.sh` (Mac/Linux)
3. **Or use Netlify Dashboard**: Import your repository and deploy

## 📋 Required Environment Variables

### Core Variables (Required for both platforms)

```bash
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# Application Configuration
NEXT_PUBLIC_APP_URL=https://your-domain.com
NEXT_PUBLIC_APP_NAME=CareConnect
NODE_ENV=production

# Security Configuration
NEXTAUTH_SECRET=your_nextauth_secret_minimum_32_characters
JWT_SECRET=your_jwt_secret_minimum_32_characters
ENCRYPTION_KEY=your_32_character_encryption_key
```

### Optional Variables

```bash
# Anthropic Claude AI
ANTHROPIC_API_KEY=your_anthropic_api_key

# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret

# Twilio (SMS/WhatsApp)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# Resend (Email)
RESEND_API_KEY=your_resend_api_key
RESEND_FROM_EMAIL=noreply@yourdomain.com

# Mapbox
NEXT_PUBLIC_MAPBOX_TOKEN=pk.your_mapbox_public_token
```

## 🔧 Platform-Specific Setup

### Vercel Setup

1. **Environment Variables**:
   - Go to Project Settings → Environment Variables
   - Add all required variables from above
   - Make sure to select the correct environments (Production, Preview, Development)

2. **Domain Configuration**:
   - Add custom domain in Project Settings → Domains
   - Update `NEXT_PUBLIC_APP_URL` to match your domain

3. **Build Settings**:
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Node Version: `18.x`

### Netlify Setup

1. **Environment Variables**:
   - Go to Site settings → Build & deploy → Environment
   - Add all required variables
   - Set `NEXT_PUBLIC_APP_URL` to your Netlify domain

2. **Build Settings**:
   - Build command: `npm run build`
   - Publish directory: `.next`
   - Node version: `18`

3. **Functions**:
   - Functions directory: `netlify/functions`
   - Node bundler: `esbuild`

## 🛠️ Local Development Setup

1. **Copy environment variables**:
   ```bash
   cp .env.example .env.local
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run development server**:
   ```bash
   npm run dev
   ```

## 📁 Configuration Files

- `vercel.json` - Vercel configuration
- `netlify.toml` - Netlify configuration
- `next.config.mjs` - Next.js configuration
- `.env.example` - Environment variable template

## 🔄 CI/CD Integration

### GitHub Actions (Optional)

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-vercel:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm ci
      - name: Build
        run: npm run build
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
```

## 🐛 Troubleshooting

### Common Issues

1. **Environment Variables Not Working**:
   - Ensure variables are set in the correct environment (Production/Preview)
   - Check for typos in variable names
   - Restart the deployment after adding variables

2. **Build Failures**:
   - Check Node.js version (should be 18.x)
   - Ensure all dependencies are installed
   - Check for TypeScript errors

3. **API Routes Not Working**:
   - Verify function timeouts in configuration
   - Check CORS settings
   - Ensure environment variables are accessible

### Platform-Specific Issues

#### Vercel
- **Error**: "Environment Variable references Secret which does not exist"
  - **Fix**: Remove `@` prefix from environment variable references in `vercel.json`

#### Netlify
- **Error**: Functions not found
  - **Fix**: Ensure `netlify/functions` directory exists and functions are properly exported

## 📊 Performance Optimization

Both platforms include:
- Automatic CDN caching
- Image optimization
- Code splitting
- Gzip compression

For additional optimization:
- Enable Edge Functions for API routes
- Configure custom headers for caching
- Use platform-specific analytics

## 🔒 Security Considerations

- All sensitive keys should be stored as environment variables
- Never commit `.env.local` to version control
- Use HTTPS in production
- Enable security headers (already configured)
- Regularly rotate API keys and secrets

## 📞 Support

For platform-specific issues:
- Vercel: https://vercel.com/support
- Netlify: https://www.netlify.com/support/

For application issues:
- Check the GitHub repository
- Review error logs in platform dashboard
- Verify environment variable configuration
