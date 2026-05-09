import { Metadata } from 'next'
import { Shield, Lock, Users, FileText, CheckCircle, AlertCircle, Database, Eye, Stethoscope } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'HIPAA Compliance Statement - CareConnect',
  description: 'CareConnect HIPAA compliance statement - Our commitment to protecting patient health information.',
}

export default function HIPAAStatement() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-4">HIPAA Compliance Statement</h1>
          <p className="text-lg text-muted-foreground">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Our HIPAA Commitment
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              CareConnect is fully committed to maintaining compliance with the Health Insurance Portability and 
              Accountability Act (HIPAA) of 1996, as amended by the Health Information Technology for Economic 
              and Clinical Health (HITECH) Act. We implement comprehensive administrative, physical, and technical 
              safeguards to protect Protected Health Information (PHI).
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="h-6 w-6 text-primary" />
              HIPAA Compliance Measures
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <Users className="h-4 w-4 text-primary" />
                    Administrative Safeguards
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Privacy Officer designation</li>
                    <li>• Workforce training and awareness</li>
                    <li>• Access management policies</li>
                    <li>• Incident response procedures</li>
                    <li>• Business Associate agreements</li>
                  </ul>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <Lock className="h-4 w-4 text-primary" />
                    Physical Safeguards
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Secure data center facilities</li>
                    <li>• Restricted access controls</li>
                    <li>• Environmental monitoring</li>
                    <li>• Device and media controls</li>
                    <li>• Secure disposal procedures</li>
                  </ul>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <Eye className="h-4 w-4 text-primary" />
                    Technical Safeguards
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Access controls and authentication</li>
                    <li>• Audit logging and monitoring</li>
                    <li>• Data encryption (AES-256)</li>
                    <li>• Secure transmission protocols</li>
                    <li>• Integrity controls</li>
                  </ul>
                </div>
                
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2 flex items-center gap-2">
                    <FileText className="h-4 w-4 text-primary" />
                    Organizational Requirements
                  </h3>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Business Associate contracts</li>
                    <li>• Policies and procedures</li>
                    <li>• Documentation and records</li>
                    <li>• Compliance monitoring</li>
                    <li>• Regular risk assessments</li>
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Business Associate Agreement (BAA)</h2>
            <p className="text-muted-foreground mb-4">
              CareConnect enters into Business Associate Agreements with all covered entities that use our platform. 
              Our BAA includes:
            </p>
            <div className="p-4 bg-muted/50 rounded-lg">
              <ul className="space-y-2 text-muted-foreground">
                <li>• Commitment to implement appropriate safeguards</li>
                <li>• Agreement to report breaches of unsecured PHI</li>
                <li>• Authorization for HIPAA compliance audits</li>
                <li>• Prohibition on unauthorized use or disclosure</li>
                <li>• Requirement to return or destroy PHI upon termination</li>
              </ul>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-primary" />
              Breach Notification
            </h2>
            <p className="text-muted-foreground mb-4">
              In accordance with the HIPAA Breach Notification Rule, CareConnect maintains procedures for:
            </p>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-3 border rounded-lg">
                <h3 className="font-medium mb-2">Breach Identification</h3>
                <p className="text-sm text-muted-foreground">
                  Continuous monitoring and risk assessment to identify potential breaches of unsecured PHI.
                </p>
              </div>
              <div className="p-3 border rounded-lg">
                <h3 className="font-medium mb-2">Notification Timeline</h3>
                <p className="text-sm text-muted-foreground">
                  Individuals notified without unreasonable delay, no later than 60 days after breach discovery.
                </p>
              </div>
              <div className="p-3 border rounded-lg">
                <h3 className="font-medium mb-2">Content Requirements</h3>
                <p className="text-sm text-muted-foreground">
                  Detailed breach information including description, dates, types of data, and protective measures.
                </p>
              </div>
              <div className="p-3 border rounded-lg">
                <h3 className="font-medium mb-2">Regulatory Reporting</h3>
                <p className="text-sm text-muted-foreground">
                  Notification to the Department of Health and Human Services for breaches affecting 500+ individuals.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Patient Rights Under HIPAA</h2>
            <p className="text-muted-foreground mb-4">
              CareConnect ensures patients can exercise their HIPAA rights:
            </p>
            <div className="space-y-3">
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Right to Access</h3>
                <p className="text-sm text-muted-foreground">
                  Patients can inspect and obtain a copy of their PHI within 30 days of request.
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Right to Amend</h3>
                <p className="text-sm text-muted-foreground">
                  Patients can request amendments to their PHI if they believe it is inaccurate or incomplete.
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Right to Accounting</h3>
                <p className="text-sm text-muted-foreground">
                  Patients can receive an accounting of certain disclosures of their PHI.
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Right to Restrictions</h3>
                <p className="text-sm text-muted-foreground">
                  Patients can request restrictions on how their PHI is used or disclosed.
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Right to Confidential Communications</h3>
                <p className="text-sm text-muted-foreground">
                  Patients can request confidential communications of their PHI.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Security Risk Assessments</h2>
            <p className="text-muted-foreground mb-4">
              CareConnect conducts comprehensive security risk assessments:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Annual comprehensive risk assessments</li>
              <li>Continuous vulnerability scanning and monitoring</li>
              <li>Penetration testing by third-party security firms</li>
              <li>Regular security awareness training for all personnel</li>
              <li>Periodic policy and procedure reviews</li>
              <li>Incident response testing and drills</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Compliance Certifications</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 border rounded-lg text-center">
                <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="font-medium">SOC 2 Type II</h3>
                <p className="text-sm text-muted-foreground">Annual audit of security controls</p>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <Lock className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="font-medium">ISO 27001</h3>
                <p className="text-sm text-muted-foreground">Information security management</p>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <CheckCircle className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="font-medium">HITECH Certified</h3>
                <p className="text-sm text-muted-foreground">Meaningful use compliance</p>
              </div>
              <div className="p-4 border rounded-lg text-center">
                <Users className="h-8 w-8 text-primary mx-auto mb-2" />
                <h3 className="font-medium">ONC-ATCB</h3>
                <p className="text-sm text-muted-foreground">Certified health IT technology</p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
            <p className="text-muted-foreground mb-4">
              For HIPAA compliance inquiries or to report potential privacy violations:
            </p>
            <div className="p-4 border rounded-lg">
              <p className="font-medium">HIPAA Compliance Officer</p>
              <p className="text-muted-foreground">Email: hipaa@careconnect.com</p>
              <p className="text-muted-foreground">Phone: 1-800-CARE-CONNECT ext. HIPAA</p>
              <p className="text-muted-foreground">Address: 123 Healthcare Ave, Medical City, MC 12345</p>
              <p className="text-muted-foreground">24/7 Privacy Hotline: 1-888-PRIVACY</p>
            </div>
          </section>

          <div className="p-6 bg-primary/5 border border-primary/20 rounded-lg">
            <p className="text-sm text-muted-foreground text-center">
              This HIPAA Compliance Statement is part of our ongoing commitment to protecting patient privacy 
              and maintaining the highest standards of healthcare data security. We regularly review and update 
              our policies and procedures to ensure continued compliance with all applicable regulations.
            </p>
          </div>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
