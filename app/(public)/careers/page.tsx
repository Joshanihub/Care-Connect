import { Metadata } from 'next'
import { Users, Target, Heart, MapPin, Clock, DollarSign, Award } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Careers - CareConnect',
  description: 'Join the CareConnect team and help transform healthcare delivery with innovative technology solutions.',
}

export default function CareersPage() {
  const benefits = [
    {
      icon: Heart,
      title: 'Health & Wellness',
      description: 'Comprehensive medical, dental, and vision insurance for you and your family.'
    },
    {
      icon: DollarSign,
      title: 'Competitive Compensation',
      description: 'Market-leading salaries, equity options, and performance bonuses.'
    },
    {
      icon: Clock,
      title: 'Work-Life Balance',
      description: 'Flexible work arrangements, unlimited PTO, and remote work options.'
    },
    {
      icon: Award,
      title: 'Professional Growth',
      description: 'Learning stipends, conference attendance, and career development programs.'
    }
  ]

  const openPositions = [
    {
      title: 'Senior Full Stack Developer',
      department: 'Engineering',
      location: 'Remote',
      type: 'Full-time',
      description: 'Build scalable healthcare technology solutions that impact millions of lives.'
    },
    {
      title: 'Product Manager',
      department: 'Product',
      location: 'New York, NY',
      type: 'Full-time',
      description: 'Lead product strategy for our telemedicine and patient engagement platforms.'
    },
    {
      title: 'Healthcare Implementation Specialist',
      department: 'Operations',
      location: 'Remote',
      type: 'Full-time',
      description: 'Help healthcare providers successfully implement and adopt CareConnect solutions.'
    },
    {
      title: 'UX Designer',
      department: 'Design',
      location: 'San Francisco, CA',
      type: 'Full-time',
      description: 'Create intuitive, accessible interfaces for healthcare professionals and patients.'
    },
    {
      title: 'Security Engineer',
      department: 'Engineering',
      location: 'Remote',
      type: 'Full-time',
      description: 'Ensure the security and compliance of our healthcare platform and patient data.'
    },
    {
      title: 'Customer Success Manager',
      department: 'Customer Success',
      location: 'Remote',
      type: 'Full-time',
      description: 'Help healthcare providers maximize value from CareConnect solutions.'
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
            Join Our Mission
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Help us transform healthcare delivery by building technology that makes quality care 
            accessible to everyone. Work with passionate professionals who are changing the future of medicine.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="h-4 w-4" />
              <span>200+ Team Members</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>Remote-First Culture</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Target className="h-4 w-4" />
              <span>Meaningful Impact</span>
            </div>
          </div>
        </div>

        {/* Benefits */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Why Work at CareConnect</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {benefits.map((benefit) => {
              const Icon = benefit.icon
              return (
                <div key={benefit.title} className="text-center p-6 rounded-lg border">
                  <Icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">{benefit.title}</h3>
                  <p className="text-sm text-muted-foreground">{benefit.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Open Positions */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Open Positions</h2>
          <div className="grid gap-6">
            {openPositions.map((position) => (
              <div key={position.title} className="p-6 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <h3 className="text-xl font-semibold mb-2">{position.title}</h3>
                    <p className="text-muted-foreground mb-4">{position.description}</p>
                    <div className="flex flex-wrap gap-3">
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm">
                        {position.department}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm">
                        <MapPin className="h-3 w-3" />
                        {position.location}
                      </span>
                      <span className="inline-flex items-center gap-1 px-3 py-1 bg-muted text-muted-foreground rounded-full text-sm">
                        <Clock className="h-3 w-3" />
                        {position.type}
                      </span>
                    </div>
                  </div>
                  <button className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors whitespace-nowrap">
                    Apply Now
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Culture */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Our Culture</h2>
          <div className="grid gap-8 lg:grid-cols-3">
            <div className="p-6 rounded-lg border">
              <Heart className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Patient-First Mindset</h3>
              <p className="text-muted-foreground">
                Every decision we make starts with how it impacts patients and healthcare providers. 
                We're driven by the desire to improve healthcare outcomes.
              </p>
            </div>
            <div className="p-6 rounded-lg border">
              <Users className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Collaborative Environment</h3>
              <p className="text-muted-foreground">
                We believe the best ideas come from diverse perspectives working together. 
                Our team includes healthcare professionals, engineers, designers, and more.
              </p>
            </div>
            <div className="p-6 rounded-lg border">
              <Target className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-3">Continuous Learning</h3>
              <p className="text-muted-foreground">
                Healthcare technology is constantly evolving. We invest in our team's growth 
                through learning opportunities and challenging projects.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center p-12 rounded-3xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <h2 className="text-3xl font-bold mb-4">Don't See What You're Looking For?</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            We're always looking for talented individuals who share our passion for transforming healthcare. 
            Send us your resume and we'll keep you in mind for future opportunities.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="mailto:careers@careconnect.com" 
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Send Resume
            </a>
            <a 
              href="/contact" 
              className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Learn More
            </a>
          </div>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
