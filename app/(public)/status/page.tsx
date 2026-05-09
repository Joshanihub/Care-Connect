import { Metadata } from 'next'
import { CheckCircle, AlertCircle, Clock, Activity, Server, Database, Wifi } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'System Status - CareConnect',
  description: 'Real-time status of CareConnect services and systems. Monitor uptime and performance.',
}

export default function StatusPage() {
  const services = [
    {
      name: 'API Services',
      status: 'operational',
      description: 'Core API endpoints and services',
      uptime: '99.99%',
      lastChecked: '2 minutes ago'
    },
    {
      name: 'Database',
      status: 'operational',
      description: 'Patient records and data storage',
      uptime: '99.98%',
      lastChecked: '1 minute ago'
    },
    {
      name: 'Authentication',
      status: 'operational',
      description: 'User login and session management',
      uptime: '99.99%',
      lastChecked: '30 seconds ago'
    },
    {
      name: 'Telemedicine',
      status: 'operational',
      description: 'Video consultation services',
      uptime: '99.95%',
      lastChecked: '2 minutes ago'
    },
    {
      name: 'Payment Processing',
      status: 'operational',
      description: 'Subscription and billing services',
      uptime: '99.97%',
      lastChecked: '1 minute ago'
    },
    {
      name: 'Email Notifications',
      status: 'operational',
      description: 'Appointment reminders and alerts',
      uptime: '99.96%',
      lastChecked: '3 minutes ago'
    }
  ]

  const incidents = [
    {
      date: '2024-01-15',
      status: 'resolved',
      title: 'Scheduled Maintenance Complete',
      description: 'Database optimization completed successfully. All systems operational.',
      duration: '2 hours'
    },
    {
      date: '2024-01-10',
      status: 'resolved',
      title: 'Minor API Latency',
      description: 'Experienced brief latency issues in API responses. Issue resolved.',
      duration: '15 minutes'
    },
    {
      date: '2024-01-05',
      status: 'resolved',
      title: 'Email Delivery Delay',
      description: 'Some email notifications were delayed. Issue resolved with provider.',
      duration: '45 minutes'
    }
  ]

  const uptimeStats = [
    { period: 'Last 24 hours', uptime: '100%' },
    { period: 'Last 7 days', uptime: '99.98%' },
    { period: 'Last 30 days', uptime: '99.97%' },
    { period: 'Last 90 days', uptime: '99.96%' },
    { period: 'Last 12 months', uptime: '99.95%' }
  ]

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'degraded':
        return <AlertCircle className="h-5 w-5 text-yellow-500" />
      case 'down':
        return <AlertCircle className="h-5 w-5 text-red-500" />
      default:
        return <Clock className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational':
        return 'text-green-600 bg-green-50 dark:bg-green-950/20'
      case 'degraded':
        return 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20'
      case 'down':
        return 'text-red-600 bg-red-50 dark:bg-red-950/20'
      default:
        return 'text-gray-600 bg-gray-50 dark:bg-gray-950/20'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Activity className="h-8 w-8 text-green-500" />
            <h1 className="text-4xl font-bold tracking-tight">System Status</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Real-time monitoring of CareConnect services and infrastructure
          </p>
          <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-green-50 dark:bg-green-950/20 rounded-lg">
            <CheckCircle className="h-5 w-5 text-green-500" />
            <span className="font-medium text-green-600">All Systems Operational</span>
          </div>
        </div>

        {/* Current Status */}
        <div className="mb-16">
          <h2 className="text-2xl font-bold mb-6">Service Status</h2>
          <div className="grid gap-4">
            {services.map((service) => (
              <div key={service.name} className="p-6 rounded-lg border bg-muted/30">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {getStatusIcon(service.status)}
                    <div>
                      <h3 className="font-semibold">{service.name}</h3>
                      <p className="text-sm text-muted-foreground">{service.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(service.status)}`}>
                      {service.status === 'operational' ? 'Operational' : service.status}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">Uptime: {service.uptime}</p>
                    <p className="text-xs text-muted-foreground">Checked: {service.lastChecked}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Uptime Statistics */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Uptime Statistics</h2>
            <div className="p-6 rounded-lg border bg-muted/30">
              <div className="space-y-4">
                {uptimeStats.map((stat) => (
                  <div key={stat.period} className="flex items-center justify-between">
                    <span className="text-sm font-medium">{stat.period}</span>
                    <span className="text-sm font-mono text-green-600">{stat.uptime}</span>
                  </div>
                ))}
              </div>
              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Server className="h-4 w-4" />
                  <span>Monitoring from 5 global locations</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                  <Database className="h-4 w-4" />
                  <span>60-second check intervals</span>
                </div>
              </div>
            </div>
          </div>

          {/* Recent Incidents */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Recent Incidents</h2>
            <div className="space-y-4">
              {incidents.map((incident) => (
                <div key={incident.date} className="p-6 rounded-lg border bg-muted/30">
                  <div className="flex items-start justify-between mb-2">
                    <h3 className="font-semibold">{incident.title}</h3>
                    <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                      incident.status === 'resolved' 
                        ? 'text-green-600 bg-green-50 dark:bg-green-950/20' 
                        : 'text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20'
                    }`}>
                      {incident.status === 'resolved' ? 'Resolved' : 'Investigating'}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{incident.description}</p>
                  <div className="flex items-center gap-4 text-xs text-muted-foreground">
                    <span>{incident.date}</span>
                    <span>Duration: {incident.duration}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Subscribe to Updates */}
        <div className="mt-20 p-8 rounded-2xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <div className="text-center">
            <Wifi className="h-12 w-12 mx-auto mb-4 text-primary" />
            <h2 className="text-2xl font-bold mb-4">Subscribe to Status Updates</h2>
            <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
              Get notified about service disruptions and maintenance windows via email or SMS.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
              />
              <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-12 text-center text-sm text-muted-foreground">
          <p>
            Last updated: {new Date().toLocaleString()} | 
            Data refreshed every 60 seconds | 
            View historical data and subscribe to alerts
          </p>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
