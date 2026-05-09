import { Metadata } from 'next'
import { PricingTable } from '@/components/subscriptions/pricing-table'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Pricing - CareConnect',
  description: 'Choose the perfect plan for your healthcare practice. From solo practitioners to large hospitals.',
}

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold tracking-tight mb-4">
          Simple, Transparent Pricing
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Choose the perfect plan for your healthcare practice. 
          Start free and scale as you grow.
        </p>
      </div>

      <PricingTable />

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-semibold mb-4">
          Frequently Asked Questions
        </h2>
        <div className="max-w-3xl mx-auto text-left space-y-6">
          <div>
            <h3 className="font-semibold mb-2">Can I change plans anytime?</h3>
            <p className="text-muted-foreground">
              Yes, you can upgrade or downgrade your plan at any time. 
              Changes will be prorated and reflected in your next billing cycle.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">What happens if I exceed my plan limits?</h3>
            <p className="text-muted-foreground">
              We'll notify you when you're approaching your limits. 
              You can upgrade your plan or contact us for custom solutions.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Is my data secure and HIPAA compliant?</h3>
            <p className="text-muted-foreground">
              Yes, all plans include HIPAA compliance features. 
              Enterprise plans include a Business Associate Agreement (BAA).
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">Do you offer discounts for annual billing?</h3>
            <p className="text-muted-foreground">
              Yes, save 20% when you choose annual billing for any paid plan.
            </p>
          </div>
          <div>
            <h3 className="font-semibold mb-2">What payment methods do you accept?</h3>
            <p className="text-muted-foreground">
              We accept all major credit cards, debit cards, and ACH transfers 
              for Enterprise plans.
            </p>
          </div>
        </div>
      </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
