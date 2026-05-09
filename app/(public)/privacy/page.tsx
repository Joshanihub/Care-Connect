import { Metadata } from 'next'
import { Shield, Lock, Eye, FileText, CheckCircle, AlertCircle, Users, Database } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Privacy Policy - CareConnect',
  description: 'CareConnect Privacy Policy - How we protect your healthcare data and ensure HIPAA compliance.',
}

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> 
        <div className="container mx-auto px-4 py-16 max-w-4xl">
          <div className="mb-8">
            <h1 className="text-4xl font-bold tracking-tight mb-4">Privacy Policy</h1>
            <p className="text-lg text-muted-foreground">
              Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>

          <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Our Commitment to Privacy
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              At CareConnect, we are deeply committed to protecting your privacy and ensuring the security of your health information. 
              As a healthcare technology platform, we adhere to the highest standards of data protection, including HIPAA, HITECH, 
              and GDPR regulations where applicable.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Information We Collect
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Protected Health Information (PHI)</h3>
                <p className="text-muted-foreground">
                  We collect and maintain PHI necessary for providing healthcare services, including medical history, 
                  treatment records, prescriptions, and communication between patients and healthcare providers.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Account Information</h3>
                <p className="text-muted-foreground">
                  Name, contact information, professional credentials, and organizational details required for account 
                  setup and service delivery.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Usage Data</h3>
                <p className="text-muted-foreground">
                  Platform usage patterns, feature interactions, and performance metrics used to improve service quality 
                  and user experience.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Lock className="h-6 w-6 text-primary" />
              How We Protect Your Data
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">End-to-End Encryption</h3>
                <p className="text-sm text-muted-foreground">
                  All data is encrypted using AES-256 encryption in transit and at rest.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">Access Controls</h3>
                <p className="text-sm text-muted-foreground">
                  Role-based access ensures only authorized personnel can access patient data.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">Audit Trails</h3>
                <p className="text-sm text-muted-foreground">
                  Comprehensive logging tracks all data access and modifications.
                </p>
              </div>
              <div className="p-4 border rounded-lg">
                <h3 className="font-medium mb-2">Regular Security Assessments</h3>
                <p className="text-sm text-muted-foreground">
                  Third-party audits and penetration testing ensure ongoing security.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Eye className="h-6 w-6 text-primary" />
              Data Sharing and Disclosure
            </h2>
            <p className="text-muted-foreground mb-4">
              We only share your information in the following circumstances:
            </p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>With your explicit consent for treatment purposes</li>
              <li>Between healthcare providers involved in your care</li>
              <li>As required by law or legal subpoena</li>
              <li>For public health activities as authorized by law</li>
              <li>To prevent serious threats to health or safety</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-green-500 inline mr-2" />
              Your Rights
            </h2>
            <div className="space-y-3">
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Access and Correction</h3>
                <p className="text-sm text-muted-foreground">
                  You have the right to access and correct your personal health information.
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Accounting of Disclosures</h3>
                <p className="text-sm text-muted-foreground">
                  You can request a list of certain disclosures we've made of your PHI.
                </p>
              </div>
              <div className="p-3 bg-muted/50 rounded-lg">
                <h3 className="font-medium mb-1">Restrictions and Communications</h3>
                <p className="text-sm text-muted-foreground">
                  You can request restrictions on how your information is used or disclosed.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-primary" />
              Data Breach Notification
            </h2>
            <p className="text-muted-foreground">
              In the event of a data breach involving unsecured PHI, we will notify affected individuals 
              without unreasonable delay and no later than 60 days after discovering the breach, as required 
              by HIPAA regulations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact Us</h2>
            <p className="text-muted-foreground mb-4">
              If you have questions about this Privacy Policy or need to exercise your rights, please contact us:
            </p>
            <div className="p-4 border rounded-lg">
              <p className="font-medium">Privacy Officer</p>
              <p className="text-muted-foreground">Email: privacy@careconnect.com</p>
              <p className="text-muted-foreground">Phone: 1-800-CARE-CONNECT</p>
              <p className="text-muted-foreground">Address: 123 Healthcare Ave, Medical City, MC 12345</p>
            </div>
          </section>
        </div>
        </div>
      </main>
      <PublicFooter />
    </div>
  )
}
