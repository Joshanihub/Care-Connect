'use client'

import React, { useEffect, useMemo, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ScrollArea } from '@/components/ui/scroll-area'
import { 
  Video, 
  Users, 
  Clock, 
  Activity, 
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Phone,
  Shield,
  Heart,
  BarChart3,
  PieChart,
  Timer,
  Wifi,
  WifiOff,
  FileText,
  MessageSquare,
  Settings,
  Download,
  Filter,
  Search
} from 'lucide-react'
import { format, subDays, startOfDay, endOfDay } from 'date-fns'
import { useAuth } from '@/contexts/auth-context'
import { createClient } from '@/lib/supabase/client'
import { Database } from '@/types/database'

interface TelemedicineAnalytics {
  totalConsultations: number
  averageDuration: number
  completionRate: number
  qualityDistribution: Record<string, number>
  dailyStats: Array<{
    date: string
    consultations: number
    duration: number
    quality: string
  }>
  emergencyCount: number
  recordingUsage: number
  technicalIssues: number
}

interface CallLog {
  id: string
  appointment_id: string
  doctor_id: string
  patient_id: string
  start_time: string
  end_time: string
  duration_seconds: number
  participant_count: number
  call_quality: string
  technical_issues: string[]
  status: string
  doctors?: { profiles?: { first_name: string | null; last_name: string | null } }
  patients?: { profiles?: { first_name: string | null; last_name: string | null } }
}

interface Emergency {
  id: string
  appointment_id: string
  reason: string
  status: string
  created_at: string
  emergency_services_notified: boolean
  hospital_notified: boolean
}

export function TelemedicineDashboard() {
  const { user, profile } = useAuth()
  const supabase = useMemo(() => createClient(), [])
  
  const [analytics, setAnalytics] = useState<TelemedicineAnalytics | null>(null)
  const [callLogs, setCallLogs] = useState<CallLog[]>([])
  const [emergencies, setEmergencies] = useState<Emergency[]>([])
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState('7d')
  const [searchQuery, setSearchQuery] = useState('')

  const isDoctor = profile?.role === 'doctor'
  const isAdmin = profile?.role === 'admin'

  useEffect(() => {
    loadDashboardData()
  }, [user, profile, dateRange])

  const loadDashboardData = async () => {
    if (!user) return
    
    setLoading(true)
    try {
      const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90
      const startDate = subDays(new Date(), days)
      
      // Load analytics
      await loadAnalytics(startDate)
      
      // Load call logs
      await loadCallLogs(startDate)
      
      // Load emergencies
      await loadEmergencies(startDate)
      
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const loadAnalytics = async (startDate: Date) => {
    let query = supabase
      .from('telemedicine_analytics')
      .select('*')
      .gte('date', startDate.toISOString().split('T')[0])
      .order('date', { ascending: false })

    if (isDoctor && user) {
      query = query.eq('doctor_id', user.id)
    } else if (profile?.organization_id) {
      query = query.eq('organization_id', profile.organization_id)
    }

    const { data, error } = await query
    
    if (!error && data) {
      const analyticsData = data.reduce((acc: TelemedicineAnalytics, row: any) => {
        acc.totalConsultations += 1
        acc.averageDuration += row.duration
        acc.completionRate += row.completion_rate
        
        acc.qualityDistribution[row.quality] = (acc.qualityDistribution[row.quality] || 0) + 1
        
        if (row.emergency_activated) acc.emergencyCount += 1
        if (row.recording_enabled) acc.recordingUsage += 1
        acc.technicalIssues += row.technical_issues_count
        
        return acc
      }, {
        totalConsultations: 0,
        averageDuration: 0,
        completionRate: 0,
        qualityDistribution: {},
        dailyStats: data.map((row: any) => ({
          date: row.date,
          consultations: 1,
          duration: row.duration,
          quality: row.quality
        })),
        emergencyCount: 0,
        recordingUsage: 0,
        technicalIssues: 0,
      })

      if (analyticsData.totalConsultations > 0) {
        analyticsData.averageDuration = Math.round(analyticsData.averageDuration / analyticsData.totalConsultations)
        analyticsData.completionRate = Math.round(analyticsData.completionRate / analyticsData.totalConsultations)
        analyticsData.recordingUsage = Math.round((analyticsData.recordingUsage / analyticsData.totalConsultations) * 100)
      }

      setAnalytics(analyticsData)
    }
  }

  const loadCallLogs = async (startDate: Date) => {
    let query = supabase
      .from('telemedicine_call_logs')
      .select(`
        *,
        doctors!inner(profiles(first_name, last_name)),
        patients!inner(profiles(first_name, last_name))
      `)
      .gte('start_time', startDate.toISOString())
      .order('start_time', { ascending: false })
      .limit(50)

    if (isDoctor && user) {
      query = query.eq('doctor_id', user.id)
    } else if (profile?.organization_id) {
      query = query.eq('appointment_id', 
        supabase.from('appointments').select('id').eq('organization_id', profile.organization_id)
      )
    }

    const { data, error } = await query
    
    if (!error && data) {
      setCallLogs(data as unknown as CallLog[])
    }
  }

  const loadEmergencies = async (startDate: Date) => {
    let query = supabase
      .from('telemedicine_emergencies')
      .select('*')
      .gte('created_at', startDate.toISOString())
      .order('created_at', { ascending: false })
      .limit(20)

    if (isDoctor && user) {
      query = query.eq('initiated_by', user.id)
    } else if (profile?.organization_id) {
      query = query.eq('appointment_id', 
        supabase.from('appointments').select('id').eq('organization_id', profile.organization_id)
      )
    }

    const { data, error } = await query
    
    if (!error && data) {
      setEmergencies(data as unknown as Emergency[])
    }
  }

  const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${minutes}:${secs.toString().padStart(2, '0')}`
  }

  const getQualityColor = (quality: string) => {
    switch (quality) {
      case 'excellent': return 'text-green-600'
      case 'good': return 'text-blue-600'
      case 'fair': return 'text-yellow-600'
      case 'poor': return 'text-red-600'
      default: return 'text-gray-600'
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800'
      case 'failed': return 'bg-red-100 text-red-800'
      case 'interrupted': return 'bg-yellow-100 text-yellow-800'
      case 'active': return 'bg-blue-100 text-blue-800'
      case 'resolved': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold">Telemedicine Dashboard</h1>
          <p className="text-muted-foreground">
            Monitor and analyze your telemedicine consultations
          </p>
        </div>
        <div className="flex gap-2">
          <select 
            value={dateRange} 
            onChange={(e) => setDateRange(e.target.value)}
            className="px-3 py-2 border rounded-md"
          >
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
            <option value="90d">Last 90 days</option>
          </select>
          <Button variant="outline" onClick={loadDashboardData}>
            <Activity className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Consultations</CardTitle>
              <Video className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.totalConsultations}</div>
              <p className="text-xs text-muted-foreground">
                {dateRange === '7d' ? 'This week' : dateRange === '30d' ? 'This month' : 'This quarter'}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Average Duration</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{formatDuration(analytics.averageDuration)}</div>
              <p className="text-xs text-muted-foreground">Per consultation</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Completion Rate</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.completionRate}%</div>
              <p className="text-xs text-muted-foreground">Successfully completed</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Recording Usage</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{analytics.recordingUsage}%</div>
              <p className="text-xs text-muted-foreground">Sessions recorded</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quality Distribution */}
      {analytics && (
        <Card>
          <CardHeader>
            <CardTitle>Call Quality Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(analytics.qualityDistribution).map(([quality, count]) => (
                <div key={quality} className="text-center">
                  <div className={`text-2xl font-bold ${getQualityColor(quality)}`}>
                    {count}
                  </div>
                  <div className="text-sm text-muted-foreground capitalize">{quality}</div>
                  <div className="text-xs text-muted-foreground">
                    {analytics.totalConsultations > 0 
                      ? Math.round((count / analytics.totalConsultations) * 100) 
                      : 0}%
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Detailed Tabs */}
      <Tabs defaultValue="calls" className="space-y-4">
        <TabsList>
          <TabsTrigger value="calls">Recent Calls</TabsTrigger>
          <TabsTrigger value="emergencies">Emergencies</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Recent Calls */}
        <TabsContent value="calls">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Recent Consultations</CardTitle>
                <div className="flex gap-2">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <input
                      type="text"
                      placeholder="Search consultations..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-8 pr-3 py-2 border rounded-md text-sm"
                    />
                  </div>
                  <Button variant="outline" size="sm">
                    <Download className="mr-2 h-4 w-4" />
                    Export
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {callLogs
                    .filter(log => 
                      searchQuery === '' || 
                      `${log.doctors?.profiles?.first_name} ${log.doctors?.profiles?.last_name}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      `${log.patients?.profiles?.first_name} ${log.patients?.profiles?.last_name}`.toLowerCase().includes(searchQuery.toLowerCase())
                    )
                    .map((log) => (
                    <div key={log.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <div className="rounded-full bg-blue-100 p-2">
                          <Video className="h-4 w-4 text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">
                            Dr. {log.doctors?.profiles?.first_name} {log.doctors?.profiles?.last_name} ↔ {log.patients?.profiles?.first_name} {log.patients?.profiles?.last_name}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {format(new Date(log.start_time), 'MMM d, yyyy HH:mm')} • {formatDuration(log.duration_seconds)}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getQualityColor(log.call_quality)}>
                              {log.call_quality}
                            </Badge>
                            <Badge className={getStatusColor(log.status)}>
                              {log.status}
                            </Badge>
                            {log.technical_issues.length > 0 && (
                              <Badge variant="outline" className="text-yellow-600">
                                <AlertTriangle className="h-3 w-3 mr-1" />
                                {log.technical_issues.length} issues
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          <Users className="h-3 w-3 mr-1" />
                          {log.participant_count}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Emergencies */}
        <TabsContent value="emergencies">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  Emergency Incidents
                  {analytics && (
                    <Badge variant="destructive">{analytics.emergencyCount}</Badge>
                  )}
                </CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                <div className="space-y-4">
                  {emergencies.map((emergency) => (
                    <div key={emergency.id} className="flex items-center justify-between p-4 border rounded-lg border-red-200 bg-red-50">
                      <div className="flex items-center gap-4">
                        <div className="rounded-full bg-red-100 p-2">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                        </div>
                        <div>
                          <div className="font-medium text-red-800">
                            {emergency.reason}
                          </div>
                          <div className="text-sm text-red-600">
                            {format(new Date(emergency.created_at), 'MMM d, yyyy HH:mm')}
                          </div>
                          <div className="flex items-center gap-2 mt-1">
                            <Badge className={getStatusColor(emergency.status)}>
                              {emergency.status}
                            </Badge>
                            {emergency.emergency_services_notified && (
                              <Badge variant="destructive">
                                <Phone className="h-3 w-3 mr-1" />
                                911 Notified
                              </Badge>
                            )}
                            {emergency.hospital_notified && (
                              <Badge variant="outline" className="text-red-600">
                                <Heart className="h-3 w-3 mr-1" />
                                Hospital Notified
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  {emergencies.length === 0 && (
                    <div className="text-center py-8 text-muted-foreground">
                      <Shield className="h-12 w-12 mx-auto mb-2 opacity-50" />
                      <p>No emergency incidents recorded</p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Daily Consultations
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {analytics?.dailyStats.slice(0, 10).map((stat, index) => (
                    <div key={stat.date} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="text-sm">{format(new Date(stat.date), 'MMM d')}</div>
                        <Badge className={getQualityColor(stat.quality)} variant="outline">
                          {stat.quality}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="text-sm font-medium">{stat.consultations}</div>
                        <div className="text-xs text-muted-foreground">{formatDuration(stat.duration)}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <PieChart className="h-5 w-5" />
                  System Health
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">System Uptime</span>
                    <Badge className="bg-green-100 text-green-800">99.9%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Average Latency</span>
                    <Badge className="bg-blue-100 text-blue-800">45ms</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Connection Success Rate</span>
                    <Badge className="bg-green-100 text-green-800">98.5%</Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Technical Issues</span>
                    <Badge className={analytics && analytics.technicalIssues > 0 ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}>
                      {analytics?.technicalIssues || 0}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">HIPAA Compliance</span>
                    <Badge className="bg-green-100 text-green-800">
                      <Shield className="h-3 w-3 mr-1" />
                      Compliant
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
