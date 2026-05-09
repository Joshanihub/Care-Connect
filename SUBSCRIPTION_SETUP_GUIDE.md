# CareConnect Subscription System Setup Guide

This guide will help you set up the complete subscription system for CareConnect with Stripe integration.

## 🚀 Quick Start

### 1. Environment Variables

Add these to your `.env.local` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
```

### 2. Stripe Products Setup

Run the setup script to create products and prices in Stripe:

```bash
npm run setup:stripe-products
```

Or run directly:

```bash
npx ts-node scripts/setup-stripe-products.ts
```

### 3. Webhook Configuration

1. Go to your Stripe Dashboard → Webhooks
2. Add a new webhook endpoint: `https://your-domain.com/api/stripe/webhooks`
3. Add these events:
   - `checkout.session.completed`
   - `invoice.payment_succeeded`
   - `invoice.payment_failed`
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
   - `customer.subscription.paused`
   - `customer.subscription.resumed`

4. Copy the webhook signing secret and add it to your environment variables.

### 4. Test the System

Run the comprehensive test suite:

```bash
npm run test:subscription
```

Or run directly:

```bash
npx ts-node scripts/test-subscription-flow.ts
```

## 📋 Subscription Plans

### Free Plan
- **Price**: $0/month
- **Limits**: 1 doctor, 50 patients, 100 appointments/month
- **Features**: Basic scheduling, email notifications

### Starter Plan - $29/month
- **Price**: $29/month ($278.40/year - 20% discount)
- **Limits**: 5 doctors, 500 patients, 1,000 appointments/month
- **Features**: Telemedicine, AI symptom checker, SMS notifications, basic analytics

### Professional Plan - $99/month
- **Price**: $99/month ($950.40/year - 20% discount)
- **Limits**: 20 doctors, 5,000 patients, unlimited appointments
- **Features**: AI clinical support, lab & pharmacy integration, custom branding, priority support, API access

### Enterprise Plan - $299/month
- **Price**: $299/month ($2,870.40/year - 20% discount)
- **Limits**: Unlimited doctors, patients, and appointments
- **Features**: Dedicated infrastructure, custom integrations, SLA guarantee, HIPAA BAA, advanced analytics

## 🛠️ Components Overview

### API Endpoints

#### Subscription Management
- `POST /api/stripe/subscriptions` - Create new subscription
- `GET /api/stripe/subscriptions` - Get current subscription
- `POST /api/stripe/subscriptions/update` - Update subscription
- `POST /api/stripe/subscriptions/cancel` - Cancel subscription

#### Customer Portal
- `POST /api/stripe/customer-portal` - Access customer billing portal

#### Checkout
- `POST /api/stripe/create-checkout-session` - Create checkout session

#### Webhooks
- `POST /api/stripe/webhooks` - Handle Stripe webhook events

### Frontend Components

#### Pricing Table
```tsx
import { PricingTable } from '@/components/subscriptions/pricing-table'

<PricingTable 
  currentPlan="starter"
  onPlanChange={(planId) => console.log('Plan changed:', planId)}
  showYearlyToggle={true}
/>
```

#### Subscription Manager
```tsx
import { SubscriptionManager } from '@/components/subscriptions/subscription-manager'

<SubscriptionManager />
```

#### Usage Indicator
```tsx
import { UsageIndicator } from '@/components/subscriptions/usage-indicator'

<UsageIndicator showUpgradeButton={true} />
```

### Hooks

#### useSubscription Hook
```tsx
import { useSubscription } from '@/hooks/use-subscription'

function MyComponent() {
  const {
    subscription,
    usage,
    canAddDoctor,
    canAddPatient,
    hasFeature,
    checkLimit,
    getUsagePercentage
  } = useSubscription()

  return (
    <div>
      <p>Current Plan: {subscription?.subscription_plan}</p>
      <p>Can add doctor: {canAddDoctor() ? 'Yes' : 'No'}</p>
      <p>Has telemedicine: {hasFeature('telemedicine') ? 'Yes' : 'No'}</p>
    </div>
  )
}
```

## 🔐 Access Control

### Middleware Protection

Use the subscription middleware to protect features:

```tsx
import { requireSubscription } from '@/lib/middleware/subscription-check'

// Protect API routes
export async function POST(request: Request) {
  const authResult = await requireSubscription('professional')(request, {})
  if (authResult) return authResult
  
  // Your API logic here
}
```

### Feature Access

Check feature access in your components:

```tsx
const { hasFeature } = useSubscription()

// Only show if user has telemedicine feature
{hasFeature('telemedicine') && (
  <TelemedicineComponent />
)}
```

## 📊 Usage Tracking

The system automatically tracks:
- Number of doctors per organization
- Number of patients per organization  
- Number of appointments per month

Users can view their usage in the billing dashboard and receive alerts when approaching limits.

## 🔄 Subscription Lifecycle

### 1. Sign Up
- User creates organization
- Starts with Free plan
- Can upgrade anytime

### 2. Upgrade
- User selects new plan
- Redirected to Stripe Checkout
- Payment processed
- Webhook updates organization

### 3. Management
- Access customer portal for:
  - Update payment method
  - Change plan
  - Cancel subscription
  - View invoices

### 4. Downgrade/Cancel
- Immediate or end-of-period cancellation
- Access restricted based on new plan
- Data preserved within new limits

## 🧪 Testing

### Run All Tests
```bash
npm run test:subscription
```

### Manual Testing Checklist

- [ ] Free plan users can only access basic features
- [ ] Paid plan users can access premium features
- [ ] Usage limits are enforced
- [ ] Upgrade flow works correctly
- [ ] Customer portal functions
- [ ] Webhooks process correctly
- [ ] Billing emails are sent
- [ ] Failed payments are handled

## 📈 Monitoring

### Key Metrics to Track
- Conversion rate (Free → Paid)
- Churn rate
- Revenue per organization
- Feature usage by plan
- Payment failure rate

### Alerts to Set Up
- High payment failure rate
- Unusual subscription cancellations
- Webhook delivery failures
- Usage limit breaches

## 🔧 Troubleshooting

### Common Issues

#### Webhook Not Receiving Events
- Check webhook URL is accessible
- Verify webhook secret in environment
- Check Stripe webhook logs

#### Subscription Not Updating
- Verify webhook events are processed
- Check database connection
- Review subscription status in Stripe

#### Payment Failures
- Check customer payment methods
- Verify webhook processing for `invoice.payment_failed`
- Review customer email notifications

#### Usage Limits Not Working
- Check subscription middleware implementation
- Verify organization subscription status
- Review usage calculation logic

### Debug Mode

Enable debug logging by setting:
```env
DEBUG=stripe:*
```

## 📚 Additional Resources

- [Stripe Documentation](https://stripe.com/docs)
- [Supabase Documentation](https://supabase.com/docs)
- [Next.js App Router](https://nextjs.org/docs/app)

## 🆘 Support

If you encounter issues:

1. Check the test suite output
2. Review Stripe Dashboard logs
3. Check Supabase logs
4. Verify environment variables
5. Run the test suite again

---

## 🎉 You're Ready!

Once you've completed these steps, your CareConnect subscription system will be fully functional with:

- ✅ Complete Stripe integration
- ✅ Multi-tier subscription plans
- ✅ Usage tracking and limits
- ✅ Customer portal access
- ✅ Automated billing
- ✅ Webhook event handling
- ✅ Feature-based access control
- ✅ Comprehensive testing

Your SaaS platform is now ready to scale! 🚀
