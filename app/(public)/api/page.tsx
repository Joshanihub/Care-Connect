import { Metadata } from 'next'
import { Code, Book, Users, Terminal, Zap, Shield, Globe, CheckCircle } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'API Documentation - CareConnect',
  description: 'CareConnect API documentation. Build integrations and extend healthcare platform functionality.',
}

export default function APIPage() {
  const apiFeatures = [
    {
      icon: Shield,
      title: 'Secure Authentication',
      description: 'OAuth 2.0 and API key authentication with role-based access control.'
    },
    {
      icon: Zap,
      title: 'Real-time Data',
      description: 'WebSocket connections for live updates and real-time synchronization.'
    },
    {
      icon: Globe,
      title: 'RESTful Design',
      description: 'Clean, intuitive REST API following industry best practices.'
    },
    {
      icon: CheckCircle,
      title: 'Comprehensive Coverage',
      description: 'Full access to appointments, patients, medical records, and more.'
    }
  ]

  const endpoints = [
    {
      category: 'Authentication',
      endpoints: [
        { method: 'POST', path: '/auth/login', description: 'User authentication' },
        { method: 'POST', path: '/auth/refresh', description: 'Refresh access token' },
        { method: 'POST', path: '/auth/logout', description: 'User logout' }
      ]
    },
    {
      category: 'Patients',
      endpoints: [
        { method: 'GET', path: '/patients', description: 'List patients' },
        { method: 'POST', path: '/patients', description: 'Create patient' },
        { method: 'GET', path: '/patients/{id}', description: 'Get patient details' },
        { method: 'PUT', path: '/patients/{id}', description: 'Update patient' }
      ]
    },
    {
      category: 'Appointments',
      endpoints: [
        { method: 'GET', path: '/appointments', description: 'List appointments' },
        { method: 'POST', path: '/appointments', description: 'Schedule appointment' },
        { method: 'PUT', path: '/appointments/{id}', description: 'Update appointment' },
        { method: 'DELETE', path: '/appointments/{id}', description: 'Cancel appointment' }
      ]
    },
    {
      category: 'Medical Records',
      endpoints: [
        { method: 'GET', path: '/records', description: 'List medical records' },
        { method: 'POST', path: '/records', description: 'Create medical record' },
        { method: 'GET', path: '/records/{id}', description: 'Get record details' },
        { method: 'PUT', path: '/records/{id}', description: 'Update record' }
      ]
    }
  ]

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
      case 'POST': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400'
      case 'PUT': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400'
      case 'DELETE': return 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Code className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight">API Documentation</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Build powerful healthcare applications with the CareConnect API. Access patient data, 
            manage appointments, and integrate with existing healthcare systems.
          </p>
        </div>

        {/* API Features */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-16">
          {apiFeatures.map((feature) => {
            const Icon = feature.icon
            return (
              <div key={feature.title} className="text-center p-6 rounded-lg border">
                <Icon className="h-8 w-8 mx-auto mb-4 text-primary" />
                <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
            )
          })}
        </div>

        {/* Quick Start */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8">Quick Start</h2>
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="p-6 rounded-lg border bg-muted/30">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Terminal className="h-5 w-5 text-primary" />
                Authentication
              </h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-medium mb-2">1. Get your API keys</p>
                  <code className="block p-3 bg-muted rounded text-sm">
                    curl -X POST https://api.careconnect.com/auth/api-keys \
                    <br />
                    -H "Authorization: Bearer YOUR_TOKEN"
                  </code>
                </div>
                <div>
                  <p className="text-sm font-medium mb-2">2. Make your first request</p>
                  <code className="block p-3 bg-muted rounded text-sm">
                    curl -X GET https://api.careconnect.com/patients \
                    <br />
                    -H "Authorization: Bearer YOUR_API_KEY"
                  </code>
                </div>
              </div>
            </div>
            <div className="p-6 rounded-lg border bg-muted/30">
              <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Book className="h-5 w-5 text-primary" />
                SDKs & Libraries
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-background rounded">
                  <div>
                    <p className="font-medium">JavaScript/TypeScript</p>
                    <p className="text-sm text-muted-foreground">npm install @careconnect/api</p>
                  </div>
                  <button className="text-primary hover:underline text-sm">View Docs</button>
                </div>
                <div className="flex items-center justify-between p-3 bg-background rounded">
                  <div>
                    <p className="font-medium">Python</p>
                    <p className="text-sm text-muted-foreground">pip install careconnect-python</p>
                  </div>
                  <button className="text-primary hover:underline text-sm">View Docs</button>
                </div>
                <div className="flex items-center justify-between p-3 bg-background rounded">
                  <div>
                    <p className="font-medium">Ruby</p>
                    <p className="text-sm text-muted-foreground">gem install careconnect-ruby</p>
                  </div>
                  <button className="text-primary hover:underline text-sm">View Docs</button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* API Endpoints */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold mb-8">API Endpoints</h2>
          <div className="space-y-8">
            {endpoints.map((category) => (
              <div key={category.category} className="p-6 rounded-lg border">
                <h3 className="text-xl font-semibold mb-4">{category.category}</h3>
                <div className="space-y-3">
                  {category.endpoints.map((endpoint) => (
                    <div key={endpoint.path} className="flex items-center gap-4 p-3 bg-muted/30 rounded">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getMethodColor(endpoint.method)}`}>
                        {endpoint.method}
                      </span>
                      <code className="text-sm font-mono flex-1">{endpoint.path}</code>
                      <span className="text-sm text-muted-foreground">{endpoint.description}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Rate Limits & Pricing */}
        <div className="grid gap-8 lg:grid-cols-2 mb-16">
          <div className="p-6 rounded-lg border">
            <h3 className="text-xl font-semibold mb-4">Rate Limits</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded">
                <span className="font-medium">Free Plan</span>
                <span className="text-sm text-muted-foreground">1,000 requests/hour</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded">
                <span className="font-medium">Starter Plan</span>
                <span className="text-sm text-muted-foreground">10,000 requests/hour</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded">
                <span className="font-medium">Professional Plan</span>
                <span className="text-sm text-muted-foreground">100,000 requests/hour</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-muted/30 rounded">
                <span className="font-medium">Enterprise Plan</span>
                <span className="text-sm text-muted-foreground">Unlimited</span>
              </div>
            </div>
          </div>
          <div className="p-6 rounded-lg border">
            <h3 className="text-xl font-semibold mb-4">Support & Resources</h3>
            <div className="space-y-3">
              <a href="#" className="flex items-center justify-between p-3 bg-muted/30 rounded hover:bg-muted/50 transition-colors">
                <span className="font-medium">API Reference</span>
                <span className="text-primary">→</span>
              </a>
              <a href="#" className="flex items-center justify-between p-3 bg-muted/30 rounded hover:bg-muted/50 transition-colors">
                <span className="font-medium">Code Examples</span>
                <span className="text-primary">→</span>
              </a>
              <a href="#" className="flex items-center justify-between p-3 bg-muted/30 rounded hover:bg-muted/50 transition-colors">
                <span className="font-medium">Postman Collection</span>
                <span className="text-primary">→</span>
              </a>
              <a href="/contact" className="flex items-center justify-between p-3 bg-muted/30 rounded hover:bg-muted/50 transition-colors">
                <span className="font-medium">API Support</span>
                <span className="text-primary">→</span>
              </a>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center p-12 rounded-3xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <Users className="h-12 w-12 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-bold mb-4">Ready to Build?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands of developers building innovative healthcare solutions with the CareConnect API.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button className="px-8 py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors">
              Get API Keys
            </button>
            <a 
              href="/contact" 
              className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-8 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Contact Sales
            </a>
          </div>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
