import { Metadata } from 'next'
import { Users, Target, Award, Globe, Heart, Shield } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'About Us - CareConnect',
  description: 'Learn about CareConnect mission to transform healthcare delivery with intelligent technology solutions.',
}

export default function AboutPage() {
  const stats = [
    { label: 'Healthcare Providers', value: '10,000+', icon: Users },
    { label: 'Patients Served', value: '2M+', icon: Heart },
    { label: 'Appointments Monthly', value: '500K+', icon: Globe },
    { label: 'Years of Trust', value: '5+', icon: Shield },
  ]

  const values = [
    {
      icon: Heart,
      title: 'Patient-First',
      description: 'Every decision we make starts with the patient experience and outcomes in mind.'
    },
    {
      icon: Shield,
      title: 'Security & Trust',
      description: 'We protect patient data with the highest security standards and complete transparency.'
    },
    {
      icon: Target,
      title: 'Innovation',
      description: 'We continuously push boundaries to deliver cutting-edge healthcare technology.'
    },
    {
      icon: Users,
      title: 'Collaboration',
      description: 'We believe healthcare works best when providers, patients, and technology work together.'
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24">
        <div className="container mx-auto px-4 py-16">
          {/* Hero Section */}
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold tracking-tight mb-4">
              Transforming Healthcare Delivery
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              CareConnect is on a mission to make healthcare more accessible, efficient, and patient-centered 
              through intelligent technology solutions that empower providers and improve outcomes.
            </p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-20">
          {stats.map((stat) => {
            const Icon = stat.icon
            return (
              <div key={stat.label} className="text-center p-6 rounded-lg border bg-muted/30">
                <Icon className="h-8 w-8 mx-auto mb-3 text-primary" />
                <div className="text-2xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            )
          })}
        </div>

        {/* Mission */}
        <div className="mb-20">
          <div className="grid gap-12 lg:grid-cols-2 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-4">Our Mission</h2>
              <p className="text-muted-foreground mb-6">
                To revolutionize healthcare delivery by creating seamless, intelligent connections between 
                patients, providers, and healthcare systems. We envision a future where technology enhances 
                the human touch in medicine, making quality care accessible to everyone.
              </p>
              <p className="text-muted-foreground">
                Founded in 2021 by healthcare professionals and technology experts, CareConnect emerged from 
                a simple observation: healthcare systems were struggling with fragmented communication, 
                inefficient processes, and poor patient experiences. We set out to build a solution that would 
                address these challenges at their core.
              </p>
            </div>
            <div className="p-8 bg-gradient-to-br from-primary/5 to-accent/5 rounded-2xl border">
              <h3 className="text-xl font-semibold mb-4">What We Stand For</h3>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Award className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">Excellence in healthcare technology</span>
                </li>
                <li className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">Compassion in patient care</span>
                </li>
                <li className="flex items-start gap-3">
                  <Shield className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">Trust through transparency</span>
                </li>
                <li className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                  <span className="text-muted-foreground">Innovation that matters</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Values */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Our Values</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => {
              const Icon = value.icon
              return (
                <div key={value.title} className="text-center p-6 rounded-lg border">
                  <Icon className="h-12 w-12 mx-auto mb-4 text-primary" />
                  <h3 className="text-lg font-semibold mb-2">{value.title}</h3>
                  <p className="text-sm text-muted-foreground">{value.description}</p>
                </div>
              )
            })}
          </div>
        </div>

        {/* Team */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Leadership Team</h2>
          <div className="grid gap-8 md:grid-cols-3">
            <div className="text-center">
              <div className="h-24 w-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">Dr. Sarah Chen</h3>
              <p className="text-sm text-primary mb-2">CEO & Co-Founder</p>
              <p className="text-sm text-muted-foreground">
                Former Chief Medical Officer with 15+ years in healthcare innovation.
              </p>
            </div>
            <div className="text-center">
              <div className="h-24 w-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">Michael Rodriguez</h3>
              <p className="text-sm text-primary mb-2">CTO & Co-Founder</p>
              <p className="text-sm text-muted-foreground">
                Tech visionary with expertise in AI and healthcare systems architecture.
              </p>
            </div>
            <div className="text-center">
              <div className="h-24 w-24 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                <Users className="h-12 w-12 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold">Emily Watson</h3>
              <p className="text-sm text-primary mb-2">Head of Product</p>
              <p className="text-sm text-muted-foreground">
                Healthcare product leader passionate about user-centered design.
              </p>
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center p-12 rounded-3xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <h2 className="text-3xl font-bold mb-4">Join Our Mission</h2>
          <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
            We're always looking for talented individuals who share our passion for transforming healthcare.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="/careers" 
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              View Open Positions
            </a>
            <a 
              href="/contact" 
              className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Contact Us
            </a>
          </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
