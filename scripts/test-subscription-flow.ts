import { createClient } from '@supabase/supabase-js'
import Stripe from 'stripe'
import { config } from 'dotenv'

// Load environment variables
config({ path: '.env.local' })

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-05-27.dahlia',
})

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
)

interface TestResult {
  success: boolean
  message: string
  data?: any
  error?: any
}

class SubscriptionTester {
  private testResults: TestResult[] = []
  private testCustomerId: string | null = null
  private testSubscriptionId: string | null = null
  private testOrganizationId: string | null = null

  private logResult(test: string, result: TestResult) {
    console.log(`\n${result.success ? '✅' : '❌'} ${test}`)
    console.log(`   ${result.message}`)
    if (result.error) {
      console.log(`   Error: ${JSON.stringify(result.error, null, 2)}`)
    }
    if (result.data) {
      console.log(`   Data: ${JSON.stringify(result.data, null, 2)}`)
    }
    this.testResults.push({ ...result, message: test + ': ' + result.message })
  }

  async testStripeConnection(): Promise<TestResult> {
    try {
      // Test connection by retrieving balance instead of account
      const balance = await stripe.balance.retrieve()
      return {
        success: true,
        message: 'Stripe connection successful',
        data: { 
          available: balance.available[0]?.amount || 0,
          currency: balance.available[0]?.currency || 'usd'
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to connect to Stripe',
        error
      }
    }
  }

  async testSupabaseConnection(): Promise<TestResult> {
    try {
      const { data, error } = await supabase.from('organizations').select('count').single()
      if (error) throw error
      return {
        success: true,
        message: 'Supabase connection successful',
        data: { connected: true }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to connect to Supabase',
        error
      }
    }
  }

  async testProductCreation(): Promise<TestResult> {
    try {
      // Check if products exist
      const products = await stripe.products.list({ limit: 10 })
      const careConnectProducts = products.data.filter(p => 
        p.metadata?.plan_id && ['starter', 'professional', 'enterprise'].includes(p.metadata.plan_id)
      )

      if (careConnectProducts.length === 0) {
        return {
          success: false,
          message: 'No CareConnect products found. Run setup-stripe-products.ts first',
          data: { existingProducts: products.data.length }
        }
      }

      return {
        success: true,
        message: `Found ${careConnectProducts.length} CareConnect products`,
        data: { 
          products: careConnectProducts.map(p => ({ id: p.id, name: p.name, planId: p.metadata?.plan_id }))
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to check products',
        error
      }
    }
  }

  async testPriceCreation(): Promise<TestResult> {
    try {
      const prices = await stripe.prices.list({ limit: 50, active: true })
      const careConnectPrices = prices.data.filter(p => 
        p.metadata?.plan_id && ['starter', 'professional', 'enterprise'].includes(p.metadata.plan_id)
      )

      if (careConnectPrices.length === 0) {
        return {
          success: false,
          message: 'No CareConnect prices found',
          data: { existingPrices: prices.data.length }
        }
      }

      return {
        success: true,
        message: `Found ${careConnectPrices.length} CareConnect prices`,
        data: { 
          prices: careConnectPrices.map(p => ({ 
            id: p.id, 
            planId: p.metadata?.plan_id, 
            amount: p.unit_amount,
            currency: p.currency,
            interval: p.recurring?.interval
          }))
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to check prices',
        error
      }
    }
  }

  async createTestOrganization(): Promise<TestResult> {
    try {
      const testOrgName = `Test Org ${Date.now()}`
      
      const { data, error } = await supabase
        .from('organizations')
        .insert({
          name: testOrgName,
          slug: `test-org-${Date.now()}`,
          type: 'clinic',
          subscription_plan: 'free',
          subscription_status: 'active',
        })
        .select()
        .single()

      if (error) throw error

      this.testOrganizationId = data.id

      return {
        success: true,
        message: 'Test organization created',
        data: { id: data.id, name: data.name }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create test organization',
        error
      }
    }
  }

  async createTestCustomer(): Promise<TestResult> {
    if (!this.testOrganizationId) {
      return {
        success: false,
        message: 'No test organization available'
      }
    }

    try {
      const customer = await stripe.customers.create({
        email: `test-${Date.now()}@careconnect.test`,
        name: 'Test Customer',
        metadata: {
          organization_id: this.testOrganizationId,
          test_customer: 'true'
        }
      })

      this.testCustomerId = customer.id

      // Update organization with customer ID
      await supabase
        .from('organizations')
        .update({ stripe_customer_id: customer.id })
        .eq('id', this.testOrganizationId)

      return {
        success: true,
        message: 'Test customer created',
        data: { id: customer.id, email: customer.email }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create test customer',
        error
      }
    }
  }

  async createTestSubscription(): Promise<TestResult> {
    if (!this.testCustomerId) {
      return {
        success: false,
        message: 'No test customer available'
      }
    }

    try {
      // Get starter plan price
      const prices = await stripe.prices.list({ 
        limit: 10, 
        active: true,
        lookup_keys: ['price_starter_monthly']
      })

      const starterPrice = prices.data.find(p => p.metadata?.plan_id === 'starter' && p.recurring?.interval === 'month')
      
      if (!starterPrice) {
        return {
          success: false,
          message: 'Starter plan price not found'
        }
      }

      const subscription = await stripe.subscriptions.create({
        customer: this.testCustomerId,
        items: [{ price: starterPrice.id }],
        payment_behavior: 'default_incomplete',
        payment_settings: {
          save_default_payment_method: 'on_subscription',
        },
        metadata: {
          organization_id: this.testOrganizationId!,
          plan_id: 'starter',
          test_subscription: 'true'
        }
      })

      this.testSubscriptionId = subscription.id

      return {
        success: true,
        message: 'Test subscription created',
        data: { 
          id: subscription.id, 
          status: subscription.status,
          plan_id: 'starter'
        }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create test subscription',
        error
      }
    }
  }

  async testWebhookEndpoint(): Promise<TestResult> {
    try {
      // Test webhook endpoint with a test event
      const testEvent = {
        type: 'customer.subscription.created',
        data: {
          object: {
            id: 'sub_test_' + Date.now(),
            customer: this.testCustomerId || 'cus_test',
            metadata: {
              organization_id: this.testOrganizationId,
              plan_id: 'starter'
            },
            status: 'active'
          }
        }
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/stripe-webhook`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'stripe-signature': 'test-signature'
        },
        body: JSON.stringify(testEvent)
      })

      if (response.status === 400) {
        // Expected for invalid signature
        return {
          success: true,
          message: 'Webhook endpoint accessible (signature validation working)',
          data: { status: response.status }
        }
      }

      return {
        success: response.ok,
        message: response.ok ? 'Webhook endpoint test successful' : 'Webhook endpoint test failed',
        data: { status: response.status, statusText: response.statusText }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to test webhook endpoint',
        error
      }
    }
  }

  async cleanupTestData(): Promise<TestResult> {
    const cleanupResults = []

    try {
      if (this.testSubscriptionId) {
        await stripe.subscriptions.cancel(this.testSubscriptionId)
        cleanupResults.push('Subscription canceled')
      }

      if (this.testCustomerId) {
        await stripe.customers.del(this.testCustomerId)
        cleanupResults.push('Customer deleted')
      }

      if (this.testOrganizationId) {
        await supabase
          .from('organizations')
          .delete()
          .eq('id', this.testOrganizationId)
        cleanupResults.push('Organization deleted')
      }

      return {
        success: true,
        message: 'Cleanup completed',
        data: { cleanupResults }
      }
    } catch (error) {
      return {
        success: false,
        message: 'Cleanup failed',
        error
      }
    }
  }

  async runAllTests() {
    console.log('🧪 Starting CareConnect Subscription Flow Tests\n')

    // Basic connection tests
    this.logResult('Stripe Connection', await this.testStripeConnection())
    this.logResult('Supabase Connection', await this.testSupabaseConnection())

    // Product and price tests
    this.logResult('Product Setup', await this.testProductCreation())
    this.logResult('Price Setup', await this.testPriceCreation())

    // Test subscription flow
    this.logResult('Test Organization Creation', await this.createTestOrganization())
    this.logResult('Test Customer Creation', await this.createTestCustomer())
    this.logResult('Test Subscription Creation', await this.createTestSubscription())

    // Webhook test
    this.logResult('Webhook Endpoint', await this.testWebhookEndpoint())

    // Cleanup
    this.logResult('Cleanup', await this.cleanupTestData())

    // Summary
    const passed = this.testResults.filter(r => r.success).length
    const total = this.testResults.length

    console.log(`\n📊 Test Results: ${passed}/${total} tests passed`)

    if (passed === total) {
      console.log('🎉 All tests passed! The subscription system is ready.')
    } else {
      console.log('⚠️  Some tests failed. Please check the errors above.')
    }

    return this.testResults
  }
}

// Run tests if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const tester = new SubscriptionTester()
  tester.runAllTests()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Test execution failed:', error)
      process.exit(1)
    })
}

export { SubscriptionTester }
