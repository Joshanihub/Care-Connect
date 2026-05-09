import { Metadata } from 'next'
import { FileText, Shield, Users, AlertCircle, AlertTriangle, CheckCircle, Scale, Clock, Gavel } from 'lucide-react'
import PublicNavbar from '@/components/layout/public-navbar'
import PublicFooter from '@/components/layout/public-footer'

export const metadata: Metadata = {
  title: 'Terms of Service - CareConnect',
  description: 'CareConnect Terms of Service - Legal terms and conditions for using our healthcare platform.',
}

export default function TermsOfService() {
  return (
    <div className="min-h-screen bg-background">
      <PublicNavbar />
      <main className="pt-24"> {/* Add padding for fixed navbar */}
        <div className="container mx-auto px-4 py-16 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold tracking-tight mb-4">Terms of Service</h1>
          <p className="text-lg text-muted-foreground">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-gray dark:prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              Agreement to Terms
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              By accessing and using CareConnect ("the Service"), you agree to be bound by these Terms of Service 
              ("Terms"), our Privacy Policy, and all applicable laws and regulations. If you do not agree with any 
              of these terms, you are prohibited from using the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Users className="h-6 w-6 text-primary" />
              Eligibility and Account Registration
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Healthcare Providers</h3>
                <p className="text-muted-foreground">
                  Must be licensed healthcare professionals in good standing with relevant regulatory bodies. 
                  Professional credentials will be verified before account activation.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Patients</h3>
                <p className="text-muted-foreground">
                  Must be 18 years or older, or have parental/guardian consent for minors. Patients must provide 
                  accurate health information and consent to electronic health record management.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Organizations</h3>
                <p className="text-muted-foreground">
                  Healthcare organizations must be properly licensed and accredited. Authorized representatives 
                  must have legal authority to bind the organization to these terms.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              Acceptable Use
            </h2>
            <p className="text-muted-foreground mb-4">You agree to use the Service only for lawful purposes, including:</p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Providing legitimate healthcare services</li>
              <li>Maintaining accurate patient records</li>
              <li>Communicating with patients and other providers</li>
              <li>Scheduling and managing appointments</li>
              <li>Processing prescriptions and treatment plans</li>
            </ul>
            
            <p className="text-muted-foreground mt-4 mb-2">You agree NOT to:</p>
            <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
              <li>Provide false or misleading information</li>
              <li>Use the Service for non-healthcare purposes</li>
              <li>Attempt to gain unauthorized access to other accounts</li>
              <li>Violate patient confidentiality or HIPAA regulations</li>
              <li>Interfere with or disrupt the Service</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-primary" />
              Medical Disclaimer
            </h2>
            <div className="p-4 border-l-4 border-orange-500 bg-orange-50 dark:bg-orange-950/20">
              <p className="text-muted-foreground font-medium mb-2">IMPORTANT MEDICAL DISCLAIMER</p>
              <p className="text-muted-foreground">
                CareConnect is a healthcare management platform, not a medical device. The Service does not 
                provide medical advice, diagnosis, or treatment. Always consult qualified healthcare professionals 
                for medical decisions. In case of emergency, contact emergency services immediately.
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
              <Gavel className="h-6 w-6 text-primary" />
              Liability and Indemnification
            </h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Limitation of Liability</h3>
                <p className="text-muted-foreground">
                  CareConnect shall not be liable for any indirect, incidental, special, consequential, or punitive 
                  damages, including without limitation, loss of profits, data, use, goodwill, or other intangible 
                  losses, resulting from your use of the Service.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Indemnification</h3>
                <p className="text-muted-foreground">
                  You agree to defend, indemnify, and hold harmless CareConnect and its affiliates from and against 
                  any claims, damages, obligations, losses, liabilities, costs or debt, and expenses.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Subscription and Payment Terms</h2>
            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-medium mb-2">Subscription Plans</h3>
                <p className="text-muted-foreground">
                  CareConnect offers various subscription plans with different features and pricing. All fees are 
                  non-refundable except as required by law.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Payment Processing</h3>
                <p className="text-muted-foreground">
                  Payments are processed through secure third-party payment processors. You agree to provide accurate 
                  payment information and authorize charges for your selected subscription plan.
                </p>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Cancellation</h3>
                <p className="text-muted-foreground">
                  You may cancel your subscription at any time. Cancellation takes effect at the end of the current 
                  billing period. No refunds will be issued for partial months.
                </p>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Intellectual Property</h2>
            <p className="text-muted-foreground mb-4">
              The Service and its original content, features, and functionality are and will remain the exclusive 
              property of CareConnect and its licensors. The Service is protected by copyright, trademark, and 
              other laws.
            </p>
            <p className="text-muted-foreground">
              You retain ownership of any patient data and medical records you input into the system. CareConnect 
              only obtains the right to use, modify, and process this data to provide the Service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Termination</h2>
            <p className="text-muted-foreground mb-4">
              We may terminate or suspend your account immediately, without prior notice or liability, for any reason, 
              including if you breach the Terms.
            </p>
            <p className="text-muted-foreground">
              Upon termination, your right to use the Service will cease immediately. We will retain patient data as 
              required by law and medical record retention requirements.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Changes to Terms</h2>
            <p className="text-muted-foreground">
              We reserve the right to modify these Terms at any time. If we make material changes, we will notify 
              you by email or by posting a notice on our website prior to the effective date of the changes.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">Contact Information</h2>
            <p className="text-muted-foreground mb-4">
              If you have any questions about these Terms of Service, please contact us:
            </p>
            <div className="p-4 border rounded-lg">
              <p className="font-medium">Legal Department</p>
              <p className="text-muted-foreground">Email: legal@careconnect.com</p>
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
