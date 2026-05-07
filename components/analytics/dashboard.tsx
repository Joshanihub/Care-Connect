'use client'

import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { 
  Calendar, 
  Users, 
  DollarSign, 
  Activity, 
  TrendingUp, 
  TrendingDown,
  Clock,
  User,
  Stethoscope,
  Pill,
  TestTube,
  Video,
  MessageSquare,
  AlertCircle,
  CheckCircle
} from 'lucide-react'
import { useAnalytics, useRealTimeMetrics } from '@/hooks/use-analytics'
import { format } from 'date-fns'

interface AnalyticsDashboardProps {
  userRole?: string
}

export function AnalyticsDashboard({ userRole }: AnalyticsDashboardProps) {
  const [dateRange, setDateRange] = useState<'day' | 'week' | 'month' | 'year'>('month')
  const { data: analytics, isLoading, error } = useAnalytics(dateRange)
  const { data: realTimeMetrics } = useRealTimeMetrics()

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-8 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    )
  }

  if (error || !analytics) {
    return (
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-2 text-red-600">
            <AlertCircle className="h-5 w-5" />
            <span>Failed to load analytics data</span>
          </div>
        </CardContent>
      </Card>
    )
  }

  const getChangeIndicator = (current: number, previous: number) => {
    if (previous === 0) return { icon: null, color: 'text-gray-500', value: 0 }
    const change = ((current - previous) / previous) * 100
    return {
      icon: change > 0 ? TrendingUp : TrendingDown,
      color: change > 0 ? 'text-green-600' : 'text-red-600',
      value: Math.abs(change)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Analytics Dashboard</h2>
          <p className="text-muted-foreground">
            {userRole === 'admin' ? 'Organization Overview' : 'Practice Analytics'}
          </p>
        </div>
        <div className="flex items-center gap-4">
          <Select value={dateRange} onValueChange={(value: any) => setDateRange(value)}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Real-time Metrics */}
      {realTimeMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Today's Appointments</p>
                  <p className="text-2xl font-bold">{realTimeMetrics.todayAppointments}</p>
                </div>
                <Calendar className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active Users</p>
                  <p className="text-2xl font-bold">{realTimeMetrics.activeUsers}</p>
                </div>
                <Users className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Pending Lab Orders</p>
                  <p className="text-2xl font-bold">{realTimeMetrics.pendingLabOrders}</p>
                </div>
                <TestTube className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">System Health</p>
                  <p className="text-2xl font-bold capitalize">{realTimeMetrics.systemHealth}</p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.appointments.total}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.appointments.completed} completed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.patients.total}</div>
            <p className="text-xs text-muted-foreground">
              {analytics.patients.new} new this period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${analytics.revenue.total.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              ${analytics.revenue.thisMonth.toLocaleString()} this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Doctors</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{analytics.doctors.active}</div>
            <p className="text-xs text-muted-foreground">
              of {analytics.doctors.total} total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Appointment Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Appointment Analytics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Completion Rate</p>
                <div className="text-2xl font-bold">
                  {analytics.appointments.total > 0 
                    ? Math.round((analytics.appointments.completed / analytics.appointments.total) * 100)
                    : 0}%
                </div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Cancellation Rate</p>
                <div className="text-2xl font-bold">
                  {analytics.appointments.total > 0 
                    ? Math.round((analytics.appointments.cancelled / analytics.appointments.total) * 100)
                    : 0}%
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">By Type</p>
              <div className="space-y-2">
                {Object.entries(analytics.appointments.byType).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-sm capitalize">{type.replace('-', ' ')}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">By Status</p>
              <div className="space-y-2">
                {Object.entries(analytics.appointments.byStatus).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm capitalize">{status.replace('_', ' ')}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Patient Demographics */}
        <Card>
          <CardHeader>
            <CardTitle>Patient Demographics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Active Patients</p>
                <div className="text-2xl font-bold">{analytics.patients.active}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">New Patients</p>
                <div className="text-2xl font-bold">{analytics.patients.new}</div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">By Age Group</p>
              <div className="space-y-2">
                {Object.entries(analytics.patients.byAge).map(([age, count]) => (
                  <div key={age} className="flex items-center justify-between">
                    <span className="text-sm">{age}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">By Gender</p>
              <div className="space-y-2">
                {Object.entries(analytics.patients.byGender).map(([gender, count]) => (
                  <div key={gender} className="flex items-center justify-between">
                    <span className="text-sm capitalize">{gender}</span>
                    <Badge variant="outline">{count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Analytics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">This Month</p>
                <div className="text-2xl font-bold">${analytics.revenue.thisMonth.toLocaleString()}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Last Month</p>
                <div className="text-2xl font-bold">${analytics.revenue.lastMonth.toLocaleString()}</div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">By Payment Method</p>
              <div className="space-y-2">
                {Object.entries(analytics.revenue.bySource).map(([source, amount]) => (
                  <div key={source} className="flex items-center justify-between">
                    <span className="text-sm capitalize">{source}</span>
                    <Badge variant="outline">${amount.toLocaleString()}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Prescription Analytics */}
        <Card>
          <CardHeader>
            <CardTitle>Prescription Analytics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Prescriptions</p>
                <div className="text-2xl font-bold">{analytics.prescriptions.total}</div>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Refills</p>
                <div className="text-2xl font-bold">{analytics.prescriptions.refills}</div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium mb-2">Top Medications</p>
              <div className="space-y-2">
                {analytics.prescriptions.topMedications.slice(0, 5).map((med, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <span className="text-sm truncate flex-1">{med.name}</span>
                    <Badge variant="outline">{med.count}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Lab Orders Analytics */}
      <Card>
        <CardHeader>
          <CardTitle>Lab Orders Analytics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm text-muted-foreground">Total Orders</p>
              <div className="text-2xl font-bold">{analytics.labOrders.total}</div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Pending</p>
              <div className="text-2xl font-bold">{analytics.labOrders.pending}</div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Completed</p>
              <div className="text-2xl font-bold">{analytics.labOrders.completed}</div>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Avg Turnaround</p>
              <div className="text-2xl font-bold">{analytics.labOrders.averageTurnaround}h</div>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-sm font-medium mb-2">By Test Type</p>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(analytics.labOrders.byType).map(([type, count]) => (
                <div key={type} className="text-center p-3 border rounded">
                  <div className="text-lg font-bold">{count}</div>
                  <div className="text-xs text-muted-foreground capitalize">{type.replace('_', ' ')}</div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
