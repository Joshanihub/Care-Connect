import { Metadata } from 'next'
import { Shield, CheckCircle, FileText, Award, Users, Lock, Globe, Eye } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Compliance - CareConnect',
  description: 'CareConnect compliance information including HIPAA, HITECH, GDPR, and industry certifications.',
}

export default function CompliancePage() {
  const complianceFrameworks = [
    {
      icon: Shield,
      title: 'HIPAA Compliance',
      description: 'Full compliance with the Health Insurance Portability and Accountability Act',
      features: [
        'Business Associate Agreements (BAAs)',
        'Administrative, Physical, and Technical Safeguards',
        'Breach Notification Procedures',
        'Privacy Policies and Training'
      ],
      status: 'certified'
    },
    {
      icon: FileText,
      title: 'HITECH Act',
      description: 'Health Information Technology for Economic and Clinical Health Act compliance',
      features: [
        'Meaningful Use Requirements',
        'Electronic Health Records Standards',
        'Privacy and Security Enhancements',
        'Audit and Reporting Capabilities'
      ],
      status: 'certified'
    },
    {
      icon: Globe,
      title: 'GDPR Ready',
      description: 'General Data Protection Regulation compliance for international data protection',
      features: [
        'Data Subject Rights',
        'Consent Management',
        'Data Protection Impact Assessments',
        'Cross-border Data Transfers'
      ],
      status: 'compliant'
    },
    {
      icon: Award,
      title: 'SOC 2 Type II',
      description: 'Service Organization Control 2 Type II certification for security controls',
      features: [
        'Security Controls Audit',
        'Availability Monitoring',
        'Processing Integrity',
        'Confidentiality Controls'
      ],
      status: 'certified'
    }
  ]

  const securityControls = [
    {
      category: 'Administrative Controls',
      icon: Users,
      items: [
        'Designated Privacy Officer',
        'Workforce Training Programs',
        'Access Management Policies',
        'Incident Response Procedures',
        'Business Associate Agreements'
      ]
    },
    {
      category: 'Physical Controls',
      icon: Shield,
      items: [
        'Secure Data Center Facilities',
        'Environmental Controls',
        'Access Control Systems',
        'Device and Media Security',
        'Workstation Security'
      ]
    },
    {
      category: 'Technical Controls',
      icon: Lock,
      items: [
        'Access Control Systems',
        'Audit Logging and Monitoring',
        'Data Encryption (AES-256)',
        'Secure Data Transmission',
        'Integrity Controls'
      ]
    }
  ]

  const certifications = [
    {
      name: 'ISO 27001',
      issuer: 'International Organization for Standardization',
      validUntil: '2025-12-31',
      scope: 'Information Security Management'
    },
    {
      name: 'SOC 2 Type II',
      issuer: 'AICPA',
      validUntil: '2025-06-30',
      scope: 'Security, Availability, Processing Integrity'
    },
    {
      name: 'HITECH Certified',
      issuer: 'Office of the National Coordinator',
      validUntil: '2025-12-31',
      scope: 'Electronic Health Records'
    },
    {
      name: 'HIPAA Compliant',
      issuer: 'Department of Health and Human Services',
      validUntil: 'Ongoing',
      scope: 'Protected Health Information'
    }
  ]

  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Shield className="h-8 w-8 text-primary" />
            <h1 className="text-4xl font-bold tracking-tight">Compliance & Security</h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            CareConnect maintains the highest standards of regulatory compliance and data security 
            to protect patient information and ensure trust in healthcare technology.
          </p>
        </div>

        {/* Compliance Frameworks */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Regulatory Compliance</h2>
          <div className="grid gap-8 md:grid-cols-2">
            {complianceFrameworks.map((framework) => {
              const Icon = framework.icon
              return (
                <div key={framework.title} className="p-8 rounded-2xl border bg-muted/30">
                  <div className="flex items-center gap-4 mb-4">
                    <Icon className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="text-xl font-semibold">{framework.title}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        {framework.status === 'certified' ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="text-sm text-green-600">Certified</span>
                          </>
                        ) : (
                          <>
                            <CheckCircle className="h-4 w-4 text-blue-500" />
                            <span className="text-sm text-blue-600">Compliant</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-muted-foreground mb-6">{framework.description}</p>
                  <ul className="space-y-2">
                    {framework.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>

        {/* Security Controls */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Security Controls</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {securityControls.map((control) => {
              const Icon = control.icon
              return (
                <div key={control.category} className="p-6 rounded-lg border">
                  <div className="flex items-center gap-3 mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                    <h3 className="text-lg font-semibold">{control.category}</h3>
                  </div>
                  <ul className="space-y-2">
                    {control.items.map((item, index) => (
                      <li key={index} className="flex items-start gap-2">
                        <div className="h-1.5 w-1.5 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <span className="text-sm text-muted-foreground">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </div>
        </div>

        {/* Certifications */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Certifications & Audits</h2>
          <div className="p-8 rounded-2xl border bg-muted/30">
            <div className="grid gap-6 md:grid-cols-2">
              {certifications.map((cert) => (
                <div key={cert.name} className="flex items-start gap-4 p-4 rounded-lg border bg-background">
                  <Award className="h-6 w-6 text-primary mt-1" />
                  <div>
                    <h3 className="font-semibold">{cert.name}</h3>
                    <p className="text-sm text-muted-foreground">{cert.issuer}</p>
                    <p className="text-sm text-muted-foreground">{cert.scope}</p>
                    <p className="text-sm text-primary font-medium mt-1">
                      Valid until: {cert.validUntil}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Data Protection */}
        <div className="mb-20">
          <h2 className="text-3xl font-bold text-center mb-12">Data Protection Measures</h2>
          <div className="grid gap-8 md:grid-cols-2">
            <div className="p-6 rounded-lg border">
              <Eye className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-4">Privacy by Design</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• Minimum necessary data collection</li>
                <li>• Purpose limitation principles</li>
                <li>• Data retention policies</li>
                <li>• Patient consent management</li>
                <li>• Transparency in data processing</li>
              </ul>
            </div>
            <div className="p-6 rounded-lg border">
              <Lock className="h-8 w-8 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-4">Technical Security</h3>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>• End-to-end encryption (AES-256)</li>
                <li>• Multi-factor authentication</li>
                <li>• Regular security assessments</li>
                <li>• Penetration testing</li>
                <li>• 24/7 security monitoring</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="text-center p-12 rounded-3xl bg-gradient-to-r from-primary/5 to-accent/5 border">
          <Shield className="h-12 w-12 mx-auto mb-4 text-primary" />
          <h2 className="text-2xl font-bold mb-4">Compliance Inquiries</h2>
          <p className="text-muted-foreground mb-6 max-w-2xl mx-auto">
            For questions about our compliance programs, security practices, or to request documentation, 
            please contact our compliance team.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a 
              href="mailto:compliance@careconnect.com" 
              className="inline-flex items-center justify-center rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
            >
              Contact Compliance Team
            </a>
            <a 
              href="/hipaa" 
              className="inline-flex items-center justify-center rounded-lg border border-input bg-background px-6 py-3 text-sm font-medium hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              View HIPAA Statement
            </a>
          </div>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
