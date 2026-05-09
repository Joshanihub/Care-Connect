'use client'

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Calendar, 
  CreditCard, 
  ExternalLink, 
  AlertCircle, 
  CheckCircle,
  Clock,
  RefreshCw
} from 'lucide-react'
import { formatPrice } from '@/lib/stripe/products'
import { getPlanById } from '@/lib/stripe/products'

interface SubscriptionData {
  id: string
  status: string
  current_period_start: number
  current_period_end: number
  cancel_at_period_end: boolean
  items: Array<{
    price: string
    product: string
    quantity: number
  }>
}

interface SubscriptionManagerProps {
  className?: string
}

export function SubscriptionManager({ className }: SubscriptionManagerProps) {
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null)
  const [plan, setPlan] = useState<string>('free')
  const [status, setStatus] = useState<string>('active')
  const [loading, setLoading] = useState(true)
  const [portalLoading, setPortalLoading] = useState(false)

  useEffect(() => {
    fetchSubscription()
  }, [])

  const fetchSubscription = async () => {
    try {
      const response = await fetch('/api/stripe/subscriptions')
      if (response.ok) {
        const data = await response.json()
        setSubscription(data.subscription)
        setPlan(data.plan || 'free')
        setStatus(data.status || 'active')
      }
    } catch (error) {
      console.error('Error fetching subscription:', error)
    } finally {
      setLoading(false)
    }
  }

  const openCustomerPortal = async () => {
    setPortalLoading(true)
    try {
      const response = await fetch('/api/stripe/customer-portal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          returnUrl: `${window.location.origin}/dashboard/billing`,
        }),
      })

      if (response.ok) {
        const { url } = await response.json()
        window.location.href = url
      } else {
        throw new Error('Failed to create portal session')
      }
    } catch (error) {
      console.error('Error opening customer portal:', error)
    } finally {
      setPortalLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800'
      case 'past_due':
        return 'bg-yellow-100 text-yellow-800'
      case 'canceled':
        return 'bg-red-100 text-red-800'
      case 'paused':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="h-4 w-4" />
      case 'past_due':
        return <AlertCircle className="h-4 w-4" />
      case 'canceled':
        return <AlertCircle className="h-4 w-4" />
      case 'paused':
        return <Clock className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const formatDate = (timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  const planDetails = getPlanById(plan)

  if (loading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Subscription Status</CardTitle>
          <CardDescription>Loading your subscription information...</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-8 w-8 animate-spin" />
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className={`space-y-6 ${className}`}>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Current Subscription</CardTitle>
              <CardDescription>
                Manage your CareConnect subscription and billing
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Badge className={getStatusColor(status)}>
                {getStatusIcon(status)}
                <span className="ml-1 capitalize">{status.replace('_', ' ')}</span>
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Plan Details */}
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <h3 className="font-semibold mb-2">Plan Details</h3>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Current Plan:</span>
                  <span className="font-medium">{planDetails?.name || 'Free'}</span>
                </div>
                {planDetails && planDetails.id !== 'free' && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Price:</span>
                      <span className="font-medium">
                        {formatPrice(subscription?.items?.[0]?.price ? 0 : planDetails.prices.monthly.amount)}/month
                      </span>
                    </div>
                    {subscription && (
                      <>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Started:</span>
                          <span className="font-medium">{formatDate(subscription.current_period_start)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Next Billing:</span>
                          <span className="font-medium">{formatDate(subscription.current_period_end)}</span>
                        </div>
                        {subscription.cancel_at_period_end && (
                          <div className="flex items-center space-x-2 text-sm text-orange-600">
                            <AlertCircle className="h-4 w-4" />
                            <span>Cancels on {formatDate(subscription.current_period_end)}</span>
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Quick Actions</h3>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={openCustomerPortal}
                  disabled={portalLoading}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  {portalLoading ? 'Loading...' : 'Manage Billing'}
                  <ExternalLink className="h-4 w-4 ml-auto" />
                </Button>
                
                {plan === 'free' && (
                  <Button
                    className="w-full justify-start"
                    onClick={() => window.location.href = '/pricing'}
                  >
                    <Calendar className="h-4 w-4 mr-2" />
                    Upgrade Plan
                  </Button>
                )}
              </div>
            </div>
          </div>

          <Separator />

          {/* Usage Information */}
          {planDetails && (
            <div>
              <h3 className="font-semibold mb-4">Usage Limits</h3>
              <div className="grid gap-4 md:grid-cols-3">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {planDetails.limits.doctors === -1 ? 'Unlimited' : planDetails.limits.doctors}
                  </div>
                  <div className="text-sm text-muted-foreground">Doctors</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {planDetails.limits.patients === -1 ? 'Unlimited' : planDetails.limits.patients.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Patients</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-primary">
                    {planDetails.limits.appointments === -1 ? 'Unlimited' : planDetails.limits.appointments.toLocaleString()}
                  </div>
                  <div className="text-sm text-muted-foreground">Appointments/Month</div>
                </div>
              </div>
            </div>
          )}

          {/* Billing Alerts */}
          {status === 'past_due' && (
            <div className="flex items-center space-x-2 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-yellow-800">
                  Payment Required
                </p>
                <p className="text-sm text-yellow-600">
                  Your subscription payment is overdue. Please update your payment method to continue service.
                </p>
              </div>
            </div>
          )}

          {status === 'canceled' && (
            <div className="flex items-center space-x-2 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-red-600" />
              <div className="flex-1">
                <p className="text-sm font-medium text-red-800">
                  Subscription Canceled
                </p>
                <p className="text-sm text-red-600">
                  Your subscription has been canceled. You can reactivate it from the customer portal.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
