'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Check, Star, Zap, Shield, Crown } from 'lucide-react'
import { subscriptionPlans, formatPrice, calculateSavings } from '@/lib/stripe/products'
import { createCheckoutSession, redirectToCheckout } from '@/lib/stripe/client'
import { useToast } from '@/hooks/use-toast'

interface PricingTableProps {
  currentPlan?: string
  onPlanChange?: (planId: string) => void
  showYearlyToggle?: boolean
  className?: string
}

export function PricingTable({ 
  currentPlan, 
  onPlanChange, 
  showYearlyToggle = true,
  className 
}: PricingTableProps) {
  const [isYearly, setIsYearly] = useState(false)
  const [loading, setLoading] = useState<string | null>(null)
  const { toast } = useToast()

  const getPlanIcon = (tier: string) => {
    switch (tier) {
      case 'free':
        return <Shield className="h-6 w-6" />
      case 'starter':
        return <Zap className="h-6 w-6" />
      case 'professional':
        return <Star className="h-6 w-6" />
      case 'enterprise':
        return <Crown className="h-6 w-6" />
      default:
        return <Shield className="h-6 w-6" />
    }
  }

  const handleSubscribe = async (planId: string, priceId: string) => {
    setLoading(planId)
    
    try {
      const successUrl = `${window.location.origin}/dashboard?success=true&plan=${planId}`
      const cancelUrl = `${window.location.origin}/pricing?canceled=true`
      
      const sessionId = await createCheckoutSession({
        priceId,
        successUrl,
        cancelUrl,
        metadata: {
          plan_id: planId,
          billing_interval: isYearly ? 'yearly' : 'monthly'
        }
      })
      
      await redirectToCheckout(sessionId)
      
      if (onPlanChange) {
        onPlanChange(planId)
      }
    } catch (error) {
      console.error('Subscription error:', error)
      toast({
        title: 'Error',
        description: 'Failed to start subscription. Please try again.',
        variant: 'destructive',
      })
    } finally {
      setLoading(null)
    }
  }

  return (
    <div className={`space-y-8 ${className}`}>
      {showYearlyToggle && (
        <div className="flex justify-center">
          <div className="flex items-center space-x-2 bg-muted p-1 rounded-lg">
            <Button
              variant={!isYearly ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setIsYearly(false)}
            >
              Monthly
            </Button>
            <Button
              variant={isYearly ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setIsYearly(true)}
            >
              Yearly
              <Badge variant="secondary" className="ml-2">
                Save 20%
              </Badge>
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-4">
        {subscriptionPlans.map((plan) => {
          const isCurrentPlan = currentPlan === plan.id
          const isPopular = plan.id === 'professional'
          
          return (
            <Card 
              key={plan.id} 
              className={`relative ${
                isPopular ? 'border-primary shadow-lg scale-105' : ''
              } ${isCurrentPlan ? 'ring-2 ring-primary' : ''}`}
            >
              {isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground">
                    Most Popular
                  </Badge>
                </div>
              )}
              
              {isCurrentPlan && (
                <div className="absolute -top-3 right-4">
                  <Badge variant="outline">
                    Current Plan
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  {getPlanIcon(plan.tier)}
                </div>
                <CardTitle className="text-xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <div className="flex items-baseline justify-center">
                    <span className="text-3xl font-bold">
                      {plan.id === 'free' 
                        ? 'Free' 
                        : formatPrice(
                            isYearly ? plan.prices.yearly.amount : plan.prices.monthly.amount
                          )
                      }
                    </span>
                    {plan.id !== 'free' && (
                      <span className="text-muted-foreground ml-1">
                        /{isYearly ? 'year' : 'month'}
                      </span>
                    )}
                  </div>
                  {isYearly && plan.id !== 'free' && (
                    <div className="text-sm text-green-600 mt-1">
                      Save ${calculateSavings(plan.prices.monthly.amount, plan.prices.yearly.amount)}%
                    </div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {plan.features.map((feature, index) => (
                  <div key={index} className="flex items-start space-x-2">
                    <Check className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </div>
                ))}
              </CardContent>

              <CardFooter>
                {plan.id === 'free' ? (
                  <Button 
                    variant="outline" 
                    className="w-full" 
                    disabled={isCurrentPlan}
                  >
                    {isCurrentPlan ? 'Current Plan' : 'Get Started'}
                  </Button>
                ) : (
                  <Button 
                    className="w-full" 
                    disabled={loading === plan.id || isCurrentPlan}
                    onClick={() => handleSubscribe(
                      plan.id, 
                      isYearly ? plan.prices.yearly.priceId : plan.prices.monthly.priceId
                    )}
                  >
                    {loading === plan.id ? 'Processing...' : 
                     isCurrentPlan ? 'Current Plan' : 
                     isPopular ? 'Start Free Trial' : 'Subscribe'}
                  </Button>
                )}
              </CardFooter>
            </Card>
          )
        })}
      </div>
    </div>
  )
}
