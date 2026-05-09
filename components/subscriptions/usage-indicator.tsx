'use client'

import React from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
  Users, 
  UserCheck, 
  Calendar, 
  AlertTriangle, 
  TrendingUp,
  ArrowUp
} from 'lucide-react'
import { useSubscription } from '@/hooks/use-subscription'

interface UsageIndicatorProps {
  className?: string
  showUpgradeButton?: boolean
}

export function UsageIndicator({ className, showUpgradeButton = true }: UsageIndicatorProps) {
  const {
    usage,
    limits,
    checkLimit,
    getUsagePercentage,
    canUpgrade,
    plan,
    isLoading,
  } = useSubscription()

  if (isLoading) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>Usage Overview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
            <div className="h-4 bg-muted rounded w-5/6"></div>
          </div>
        </CardContent>
      </Card>
    )
  }

  const usageItems = [
    {
      key: 'doctors' as const,
      label: 'Doctors',
      icon: UserCheck,
      current: usage.doctors,
      limit: limits.doctors,
      color: 'blue',
    },
    {
      key: 'patients' as const,
      label: 'Patients',
      icon: Users,
      current: usage.patients,
      limit: limits.patients,
      color: 'green',
    },
    {
      key: 'appointments' as const,
      label: 'Appointments (This Month)',
      icon: Calendar,
      current: usage.appointments,
      limit: limits.appointments,
      color: 'purple',
    },
  ]

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return 'bg-red-500'
    if (percentage >= 75) return 'bg-yellow-500'
    return 'bg-green-500'
  }

  const getBadgeVariant = (percentage: number) => {
    if (percentage >= 90) return 'destructive'
    if (percentage >= 75) return 'secondary'
    return 'default'
  }

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Usage Overview
          </CardTitle>
          {plan && (
            <Badge variant="outline">
              {plan.name} Plan
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {usageItems.map((item) => {
          const Icon = item.icon
          const percentage = getUsagePercentage(item.key)
          const isUnlimited = item.limit === -1
          const isNearLimit = !isUnlimited && percentage >= 75
          const canAddMore = checkLimit(item.key)

          return (
            <div key={item.key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{item.label}</span>
                  {isNearLimit && (
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-muted-foreground">
                    {isUnlimited 
                      ? `${item.current} / Unlimited` 
                      : `${item.current} / ${item.limit}`
                    }
                  </span>
                  {!isUnlimited && (
                    <Badge variant={getBadgeVariant(percentage)}>
                      {Math.round(percentage)}%
                    </Badge>
                  )}
                </div>
              </div>
              
              {!isUnlimited && (
                <Progress 
                  value={percentage} 
                  className="h-2"
                />
              )}

              {!canAddMore && !isUnlimited && (
                <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-yellow-600" />
                    <span className="text-sm text-yellow-800">
                      {item.key === 'appointments' 
                        ? 'Monthly appointment limit reached'
                        : `${item.label} limit reached`
                      }
                    </span>
                  </div>
                  {showUpgradeButton && canUpgrade && (
                    <Button size="sm" variant="outline">
                      <ArrowUp className="h-4 w-4 mr-1" />
                      Upgrade
                    </Button>
                  )}
                </div>
              )}
            </div>
          )
        })}

        {showUpgradeButton && canUpgrade && (
          <div className="pt-4 border-t">
            <Button className="w-full" asChild>
              <a href="/pricing">
                Upgrade Plan for More Features
              </a>
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
