import { Metadata } from 'next'
import { Mail, Phone, MapPin, Clock, MessageSquare, Send } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Contact Us - CareConnect',
  description: 'Get in touch with the CareConnect team for sales, support, or general inquiries.',
}

export default function ContactPage() {
  const contactInfo = [
    {
      icon: Phone,
      title: 'Phone Support',
      details: ['1-800-CARE-CONNECT', 'Mon-Fri: 8AM-8PM EST', 'Sat-Sun: 10AM-6PM EST'],
      action: 'tel:18002273666'
    },
    {
      icon: Mail,
      title: 'Email Support',
      details: ['support@careconnect.com', 'Response within 24 hours'],
      action: 'mailto:support@careconnect.com'
    },
    {
      icon: MapPin,
      title: 'Office Location',
      details: ['123 Healthcare Ave', 'Medical City, MC 12345', 'United States'],
      action: '#'
    },
    {
      icon: MessageSquare,
      title: 'Live Chat',
      details: ['Available 24/7', 'Average response: 2 minutes'],
      action: '#'
    }
  ]

  const departments = [
    {
      name: 'Sales',
      email: 'sales@careconnect.com',
      phone: '1-800-SALES-CARE',
      description: 'New accounts, demos, and pricing inquiries'
    },
    {
      name: 'Technical Support',
      email: 'support@careconnect.com',
      phone: '1-800-TECH-CARE',
      description: 'Technical issues, bug reports, and troubleshooting'
    },
    {
      name: 'Billing & Accounts',
      email: 'billing@careconnect.com',
      phone: '1-800-BILL-CARE',
      description: 'Invoices, payments, and subscription management'
    },
    {
      name: 'Partnerships',
      email: 'partnerships@careconnect.com',
      phone: '1-800-PARTNER',
      description: 'Integration partners and strategic alliances'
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
            Get in Touch
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Have questions about CareConnect? Our team is here to help you transform your healthcare practice.
          </p>
        </div>

        {/* Contact Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-20">
          {contactInfo.map((contact) => {
            const Icon = contact.icon
            return (
              <a
                key={contact.title}
                href={contact.action}
                className="block p-6 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
              >
                <Icon className="h-8 w-8 text-primary mb-4" />
                <h3 className="text-lg font-semibold mb-2">{contact.title}</h3>
                <div className="space-y-1">
                  {contact.details.map((detail, index) => (
                    <p key={index} className="text-sm text-muted-foreground">{detail}</p>
                  ))}
                </div>
              </a>
            )
          })}
        </div>

        <div className="grid gap-12 lg:grid-cols-2">
          {/* Contact Form */}
          <div className="p-8 rounded-2xl border bg-muted/30">
            <h2 className="text-2xl font-bold mb-6">Send us a Message</h2>
            <form className="space-y-6">
              <div className="grid gap-4 md:grid-cols-2">
                <div>
                  <label htmlFor="firstName" className="block text-sm font-medium mb-2">
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    required
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
                <div>
                  <label htmlFor="lastName" className="block text-sm font-medium mb-2">
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    required
                    className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  required
                  className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="phone" className="block text-sm font-medium mb-2">
                  Phone Number
                </label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label htmlFor="subject" className="block text-sm font-medium mb-2">
                  Subject
                </label>
                <select
                  id="subject"
                  name="subject"
                  required
                  className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">Select a topic</option>
                  <option value="sales">Sales Inquiry</option>
                  <option value="support">Technical Support</option>
                  <option value="billing">Billing Question</option>
                  <option value="partnership">Partnership</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-medium mb-2">
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  required
                  className="w-full px-3 py-2 border rounded-lg bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Tell us how we can help you..."
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
              >
                <Send className="h-4 w-4" />
                Send Message
              </button>
            </form>
          </div>

          {/* Departments */}
          <div>
            <h2 className="text-2xl font-bold mb-6">Departments</h2>
            <div className="space-y-4">
              {departments.map((dept) => (
                <div key={dept.name} className="p-6 rounded-lg border bg-muted/30">
                  <h3 className="text-lg font-semibold mb-2">{dept.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{dept.description}</p>
                  <div className="space-y-2">
                    <a href={`mailto:${dept.email}`} className="flex items-center gap-2 text-sm text-primary hover:underline">
                      <Mail className="h-4 w-4" />
                      {dept.email}
                    </a>
                    <a href={`tel:${dept.phone}`} className="flex items-center gap-2 text-sm text-primary hover:underline">
                      <Phone className="h-4 w-4" />
                      {dept.phone}
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Response Time Info */}
        <div className="mt-20 p-8 rounded-2xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <div className="grid gap-8 md:grid-cols-3 text-center">
            <div>
              <Clock className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Response Times</h3>
              <p className="text-sm text-muted-foreground">
                Email: Within 24 hours<br />
                Phone: Average 2 minutes<br />
                Chat: Under 1 minute
              </p>
            </div>
            <div>
              <MessageSquare className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Support Hours</h3>
              <p className="text-sm text-muted-foreground">
                Monday-Friday: 8AM-8PM EST<br />
                Saturday: 10AM-6PM EST<br />
                Sunday: 10AM-6PM EST
              </p>
            </div>
            <div>
              <Send className="h-8 w-8 mx-auto mb-3 text-primary" />
              <h3 className="font-semibold mb-2">Emergency Support</h3>
              <p className="text-sm text-muted-foreground">
                For critical issues affecting patient care,<br />
                call our emergency line:<br />
                <span className="font-mono text-primary">1-800-EMERGENCY</span>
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
