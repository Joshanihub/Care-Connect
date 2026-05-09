import { Metadata } from 'next'
import { Calendar, ExternalLink, Download, Award, TrendingUp, Users } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Press - CareConnect',
  description: 'CareConnect press releases, media coverage, and company news. Latest updates on our healthcare technology platform.',
}

export default function PressPage() {
  const pressReleases = [
    {
      title: 'CareConnect Raises $50M Series C to Expand Telemedicine Platform',
      date: '2024-01-15',
      excerpt: 'Leading healthcare technology company secures funding to accelerate product development and market expansion.',
      category: 'Funding',
      downloadUrl: '/press/releases/series-c-funding.pdf'
    },
    {
      title: 'CareConnect Achieves SOC 2 Type II Certification',
      date: '2024-01-10',
      excerpt: 'Independent audit confirms CareConnect meets highest standards for security and data protection.',
      category: 'Compliance',
      downloadUrl: '/press/releases/soc2-certification.pdf'
    },
    {
      title: 'New AI-Powered Features Launch to Improve Clinical Decision Support',
      date: '2024-01-05',
      excerpt: 'Advanced AI capabilities help healthcare providers make more informed treatment decisions.',
      category: 'Product',
      downloadUrl: '/press/releases/ai-features.pdf'
    },
    {
      title: 'CareConnect Partners with Major Hospital Network for Digital Transformation',
      date: '2023-12-20',
      excerpt: 'Strategic partnership brings CareConnect platform to 50+ hospitals across the United States.',
      category: 'Partnership',
      downloadUrl: '/press/releases/hospital-partnership.pdf'
    }
  ]

  const mediaCoverage = [
    {
      publication: 'TechCrunch',
      title: 'How CareConnect is Revolutionizing Telemedicine with AI',
      date: '2024-01-12',
      excerpt: 'In-depth look at CareConnect\'s innovative approach to virtual healthcare delivery.',
      url: 'https://techcrunch.com/careconnect-ai-telemedicine',
      category: 'Technology'
    },
    {
      publication: 'Forbes',
      title: 'The Future of Healthcare is Digital: CareConnect Leads the Way',
      date: '2024-01-08',
      excerpt: 'Forbes explores how digital health platforms are transforming patient care.',
      url: 'https://forbes.com/careconnect-digital-health',
      category: 'Business'
    },
    {
      publication: 'Healthcare IT News',
      title: 'CareConnect\'s Platform Shows Promise in Reducing Patient Wait Times',
      date: '2024-01-05',
      excerpt: 'Study shows 40% reduction in patient wait times using CareConnect\'s scheduling system.',
      url: 'https://healthcareitnews.com/careconnect-wait-times',
      category: 'Healthcare'
    },
    {
      publication: 'VentureBeat',
      title: 'Why Investors are Betting Big on Healthcare Technology',
      date: '2023-12-28',
      excerpt: 'Analysis of recent funding rounds in the digital health space.',
      url: 'https://venturebeat.com/healthcare-tech-funding',
      category: 'Investment'
    }
  ]

  const companyStats = [
    {
      icon: Users,
      value: '10,000+',
      label: 'Healthcare Providers'
    },
    {
      icon: TrendingUp,
      value: '2M+',
      label: 'Patients Served'
    },
    {
      icon: Award,
      value: '99.9%',
      label: 'Uptime SLA'
    },
    {
      icon: Calendar,
      value: '5+',
      label: 'Years in Operation'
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
            Press & Media
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            The latest news, updates, and media coverage about CareConnect's mission to transform healthcare delivery.
          </p>
        </div>

        {/* Company Stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-20">
          {companyStats.map((stat) => {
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

        {/* Press Releases */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-8">Press Releases</h2>
          <div className="grid gap-6">
            {pressReleases.map((release) => (
              <article key={release.title} className="p-6 rounded-lg border bg-muted/30">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm font-medium">
                        {release.category}
                      </span>
                      <span className="text-sm text-muted-foreground">{release.date}</span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{release.title}</h3>
                    <p className="text-muted-foreground mb-4">{release.excerpt}</p>
                  </div>
                  <div className="flex gap-3">
                    <a
                      href={release.downloadUrl}
                      className="flex items-center gap-2 px-4 py-2 border border-input bg-background hover:bg-accent hover:text-accent-foreground transition-colors rounded-lg text-sm"
                    >
                      <Download className="h-4 w-4" />
                      Download PDF
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Media Coverage */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-8">Media Coverage</h2>
          <div className="grid gap-6">
            {mediaCoverage.map((coverage) => (
              <article key={coverage.title} className="p-6 rounded-lg border bg-muted/30">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-medium text-primary">{coverage.publication}</span>
                      <span className="text-sm text-muted-foreground">•</span>
                      <span className="text-sm text-muted-foreground">{coverage.date}</span>
                      <span className="text-sm text-muted-foreground">•</span>
                      <span className="px-2 py-1 bg-muted text-muted-foreground rounded text-xs">
                        {coverage.category}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{coverage.title}</h3>
                    <p className="text-muted-foreground mb-4">{coverage.excerpt}</p>
                  </div>
                  <a
                    href={coverage.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground hover:bg-primary/90 transition-colors rounded-lg text-sm whitespace-nowrap"
                  >
                    Read Article
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Media Resources */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold mb-8">Media Resources</h2>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="p-6 rounded-lg border">
              <h3 className="text-xl font-semibold mb-4">Brand Assets</h3>
              <p className="text-muted-foreground mb-4">
                Download our official logos, brand guidelines, and approved imagery.
              </p>
              <div className="space-y-3">
                <a href="/press/assets/logo-kit.zip" className="flex items-center gap-2 text-primary hover:underline">
                  <Download className="h-4 w-4" />
                  Logo Kit (.zip)
                </a>
                <a href="/press/assets/brand-guidelines.pdf" className="flex items-center gap-2 text-primary hover:underline">
                  <Download className="h-4 w-4" />
                  Brand Guidelines (.pdf)
                </a>
                <a href="/press/assets/imagery.zip" className="flex items-center gap-2 text-primary hover:underline">
                  <Download className="h-4 w-4" />
                  Official Imagery (.zip)
                </a>
              </div>
            </div>
            <div className="p-6 rounded-lg border">
              <h3 className="text-xl font-semibold mb-4">Executive Team</h3>
              <p className="text-muted-foreground mb-4">
                Headshots and bios of our leadership team for media use.
              </p>
              <div className="space-y-3">
                <a href="/press/team/executive-bios.pdf" className="flex items-center gap-2 text-primary hover:underline">
                  <Download className="h-4 w-4" />
                  Executive Bios (.pdf)
                </a>
                <a href="/press/team/headshots.zip" className="flex items-center gap-2 text-primary hover:underline">
                  <Download className="h-4 w-4" />
                  Executive Headshots (.zip)
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="text-center p-12 rounded-3xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <h2 className="text-2xl font-bold mb-4">Media Inquiries</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            For press inquiries, interview requests, or additional information, please contact our media relations team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="mailto:media@careconnect.com" 
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Contact Media Relations
            </a>
            <a 
              href="/contact" 
              className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              General Contact
            </a>
          </div>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
