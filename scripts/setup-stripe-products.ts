import Stripe from 'stripe'
import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

const products = [
  {
    name: 'Starter',
    description: 'Perfect for small clinics and individual practices',
    metadata: {
      plan_id: 'starter',
      tier: 'basic'
    }
  },
  {
    name: 'Professional',
    description: 'Ideal for growing healthcare practices',
    metadata: {
      plan_id: 'professional',
      tier: 'professional'
    }
  },
  {
    name: 'Enterprise',
    description: 'Complete solution for large healthcare organizations',
    metadata: {
      plan_id: 'enterprise',
      tier: 'enterprise'
    }
  }
]

const prices = [
  {
    plan_id: 'starter',
    monthly_price: 2900, // $29.00 in cents
    yearly_price: 27840, // $278.40 (20% discount)
    features: [
      'Up to 5 doctors',
      'Up to 500 patients',
      '1,000 appointments/month',
      'Telemedicine',
      'AI symptom checker',
      'SMS notifications',
      'Basic analytics'
    ]
  },
  {
    plan_id: 'professional',
    monthly_price: 9900, // $99.00 in cents
    yearly_price: 95040, // $950.40 (20% discount)
    features: [
      'Up to 20 doctors',
      'Up to 5,000 patients',
      'Unlimited appointments',
      'AI clinical decision support',
      'Lab & pharmacy integration',
      'Custom branding',
      'Priority support',
      'API access'
    ]
  },
  {
    plan_id: 'enterprise',
    monthly_price: 29900, // $299.00 in cents
    yearly_price: 287040, // $2,870.40 (20% discount)
    features: [
      'Unlimited doctors',
      'Unlimited patients',
      'Unlimited appointments',
      'Dedicated infrastructure',
      'Custom integrations',
      'SLA guarantee',
      'Onboarding team',
      'HIPAA BAA',
      'Advanced analytics'
    ]
  }
]

async function setupStripeProducts() {
  console.log('🚀 Setting up Stripe products and prices...')
  
  try {
    for (const productData of products) {
      console.log(`\n📦 Creating product: ${productData.name}`)
      
      // Check if product already exists
      const existingProducts = await stripe.products.list({
        limit: 100,
        active: true
      })
      
      const existingProduct = existingProducts.data.find(p => 
        p.metadata?.plan_id === productData.metadata.plan_id
      )
      
      let product
      if (existingProduct) {
        console.log(`✅ Product ${productData.name} already exists`)
        product = existingProduct
      } else {
        product = await stripe.products.create({
          name: productData.name,
          description: productData.description,
          metadata: productData.metadata,
          images: [], // Add product images if needed
        })
        console.log(`✅ Created product: ${product.id}`)
      }
      
      // Find the corresponding price data
      const priceData = prices.find(p => p.plan_id === productData.metadata.plan_id)
      if (!priceData) {
        console.error(`❌ No price data found for ${productData.name}`)
        continue
      }
      
      // Create monthly price
      console.log(`💰 Creating monthly price for ${productData.name}`)
      const existingMonthlyPrices = await stripe.prices.list({
        product: product.id,
        type: 'recurring',
        active: true,
        limit: 100
      })
      
      const monthlyPriceExists = existingMonthlyPrices.data.some(p => 
        p.unit_amount === priceData.monthly_price && 
        p.recurring?.interval === 'month'
      )
      
      if (!monthlyPriceExists) {
        await stripe.prices.create({
          product: product.id,
          unit_amount: priceData.monthly_price,
          currency: 'usd',
          recurring: {
            interval: 'month',
            interval_count: 1,
          },
          metadata: {
            plan_id: priceData.plan_id,
            billing_interval: 'monthly'
          },
          nickname: `${productData.name} - Monthly`
        })
        console.log(`✅ Created monthly price: $${(priceData.monthly_price / 100).toFixed(2)}`)
      } else {
        console.log(`✅ Monthly price already exists`)
      }
      
      // Create yearly price
      console.log(`💰 Creating yearly price for ${productData.name}`)
      const yearlyPriceExists = existingMonthlyPrices.data.some(p => 
        p.unit_amount === priceData.yearly_price && 
        p.recurring?.interval === 'year'
      )
      
      if (!yearlyPriceExists) {
        await stripe.prices.create({
          product: product.id,
          unit_amount: priceData.yearly_price,
          currency: 'usd',
          recurring: {
            interval: 'year',
            interval_count: 1,
          },
          metadata: {
            plan_id: priceData.plan_id,
            billing_interval: 'yearly'
          },
          nickname: `${productData.name} - Yearly`
        })
        console.log(`✅ Created yearly price: $${(priceData.yearly_price / 100).toFixed(2)}`)
      } else {
        console.log(`✅ Yearly price already exists`)
      }
    }
    
    console.log('\n🎉 Stripe products and prices setup complete!')
    
    // Display all created products and prices
    console.log('\n📋 Current Products and Prices:')
    const allProducts = await stripe.products.list({ limit: 100, active: true })
    
    for (const product of allProducts.data) {
      if (product.metadata?.plan_id) {
        console.log(`\n🏷️  ${product.name}`)
        console.log(`   ID: ${product.id}`)
        console.log(`   Description: ${product.description}`)
        
        const productPrices = await stripe.prices.list({
          product: product.id,
          active: true,
          limit: 10
        })
        
        for (const price of productPrices.data) {
          if (price.type === 'recurring') {
            const interval = price.recurring?.interval || 'month'
            const amount = price.unit_amount ? (price.unit_amount / 100).toFixed(2) : '0.00'
            console.log(`   💵 $${amount}/${interval} (ID: ${price.id})`)
          }
        }
      }
    }
    
  } catch (error) {
    console.error('❌ Error setting up Stripe products:', error)
    process.exit(1)
  }
}

// Run the setup
if (import.meta.url === `file://${process.argv[1]}`) {
  setupStripeProducts()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error)
      process.exit(1)
    })
}

export { setupStripeProducts }
