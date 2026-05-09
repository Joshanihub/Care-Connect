import { Metadata } from 'next'
import { Search, Book, Video, MessageSquare, Download, ExternalLink, Clock, Users } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Help Center - CareConnect',
  description: 'Get help with CareConnect platform. Find guides, tutorials, and support resources for healthcare providers.',
}

export default function HelpPage() {
  const helpCategories = [
    {
      title: 'Getting Started',
      description: 'Learn the basics and set up your account',
      icon: Book,
      articles: [
        'Account Setup and Verification',
        'Understanding Your Dashboard',
        'Patient Onboarding Process',
        'Basic Scheduling Guide'
      ]
    },
    {
      title: 'Features & Tools',
      description: 'Master CareConnect\'s powerful features',
      icon: Users,
      articles: [
        'Telemedicine Video Consultations',
        'AI Clinical Decision Support',
        'Patient Records Management',
        'Prescription and Lab Orders'
      ]
    },
    {
      title: 'Integration & API',
      description: 'Connect with existing systems',
      icon: ExternalLink,
      articles: [
        'EHR Integration Guide',
        'API Documentation',
        'Webhook Setup',
        'Third-party App Connections'
      ]
    },
    {
      title: 'Billing & Payments',
      description: 'Manage subscriptions and payments',
      icon: Download,
      articles: [
        'Subscription Management',
        'Invoice and Billing',
        'Payment Methods',
        'Refund Policy'
      ]
    }
  ]

  const popularArticles = [
    {
      title: 'How to Set Up Your First Video Consultation',
      category: 'Telemedicine',
      readTime: '5 min',
      views: '2.3k'
    },
    {
      title: 'Understanding Patient Privacy Settings',
      category: 'Security',
      readTime: '3 min',
      views: '1.8k'
    },
    {
      title: 'Troubleshooting Common Login Issues',
      category: 'Account',
      readTime: '2 min',
      views: '1.5k'
    },
    {
      title: 'Setting Up Automated Appointment Reminders',
      category: 'Scheduling',
      readTime: '4 min',
      views: '1.2k'
    }
  ]

  const quickActions = [
    {
      title: 'Video Tutorials',
      description: 'Step-by-step video guides',
      icon: Video,
      action: 'Watch Videos'
    },
    {
      title: 'Live Chat Support',
      description: 'Chat with our support team',
      icon: MessageSquare,
      action: 'Start Chat'
    },
    {
      title: 'Schedule a Call',
      description: 'Book a 1-on-1 demo session',
      icon: Users,
      action: 'Book Call'
    },
    {
      title: 'Download Guides',
      description: 'PDF guides and manuals',
      icon: Download,
      action: 'Download'
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl font-bold tracking-tight mb-4">
            Help Center
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
            Everything you need to get the most out of CareConnect. Find answers, guides, and support resources.
          </p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search for help articles, guides, and tutorials..."
              className="w-full pl-12 pr-4 py-4 text-lg border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-16">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <button
                key={action.title}
                className="p-6 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors text-left"
              >
                <Icon className="h-8 w-8 text-primary mb-4" />
                <h3 className="font-semibold mb-2">{action.title}</h3>
                <p className="text-sm text-muted-foreground mb-3">{action.description}</p>
                <span className="text-sm text-primary hover:underline">{action.action} →</span>
              </button>
            )
          })}
        </div>

        <div className="grid gap-12 lg:grid-cols-3">
          {/* Main Categories */}
          <div className="lg:col-span-2">
            <h2 className="text-2xl font-bold mb-8">Browse by Category</h2>
            <div className="grid gap-6">
              {helpCategories.map((category) => {
                const Icon = category.icon
                return (
                  <div key={category.title} className="p-6 rounded-lg border bg-muted/30">
                    <div className="flex items-start gap-4">
                      <Icon className="h-6 w-6 text-primary mt-1 flex-shrink-0" />
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold mb-2">{category.title}</h3>
                        <p className="text-muted-foreground mb-4">{category.description}</p>
                        <div className="space-y-2">
                          {category.articles.map((article) => (
                            <button
                              key={article}
                              className="block w-full text-left p-3 rounded hover:bg-muted transition-colors text-sm"
                            >
                              {article}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Popular Articles */}
            <div className="p-6 rounded-lg border mb-8">
              <h3 className="text-lg font-semibold mb-4">Popular Articles</h3>
              <div className="space-y-4">
                {popularArticles.map((article) => (
                  <button
                    key={article.title}
                    className="block w-full text-left p-3 rounded hover:bg-muted transition-colors"
                  >
                    <h4 className="font-medium text-sm mb-1">{article.title}</h4>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>{article.category}</span>
                      <span>•</span>
                      <span>{article.readTime}</span>
                      <span>•</span>
                      <span>{article.views} views</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Contact Support */}
            <div className="p-6 rounded-lg border bg-gradient-to-br from-primary/5 to-accent/5">
              <h3 className="text-lg font-semibold mb-4">Still Need Help?</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Our support team is here to help you succeed with CareConnect.
              </p>
              <div className="space-y-3">
                <button className="w-full px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors text-sm font-medium">
                  Start Live Chat
                </button>
                <a 
                  href="/contact" 
                  className="block w-full px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors rounded-lg text-center text-sm font-medium"
                >
                  Email Support
                </a>
              </div>
              <div className="mt-4 pt-4 border-t">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  <span>Average response: 2 minutes</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-muted-foreground mt-1">
                  <Users className="h-3 w-3" />
                  <span>24/7 support available</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Resources Section */}
        <div className="mt-20">
          <h2 className="text-2xl font-bold text-center mb-12">Additional Resources</h2>
          <div className="grid gap-6 md:grid-cols-3">
            <div className="p-6 rounded-lg border">
              <Book className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">User Manual</h3>
              <p className="text-muted-foreground mb-4">
                Comprehensive guide covering all features and functionality.
              </p>
              <button className="text-primary hover:underline text-sm">
                Download PDF →
              </button>
            </div>
            <div className="p-6 rounded-lg border">
              <Video className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Video Library</h3>
              <p className="text-muted-foreground mb-4">
                Step-by-step video tutorials for common tasks.
              </p>
              <button className="text-primary hover:underline text-sm">
                Watch Videos →
              </button>
            </div>
            <div className="p-6 rounded-lg border">
              <MessageSquare className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-lg font-semibold mb-2">Community Forum</h3>
              <p className="text-muted-foreground mb-4">
                Connect with other healthcare professionals using CareConnect.
              </p>
              <button className="text-primary hover:underline text-sm">
                Join Forum →
              </button>
            </div>
          </div>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
