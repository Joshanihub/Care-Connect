import Link from 'next/link'
import { Stethoscope, Mail, Phone, MapPin, Facebook, Twitter, Linkedin, Instagram } from 'lucide-react'

export default function PublicFooter() {
  const footerLinks = {
    product: [
      { href: "/#features", label: "Features" },
      { href: "/#how-it-works", label: "How it Works" },
      { href: "/#security", label: "Security" },
      { href: "/pricing", label: "Pricing" },
    ],
    company: [
      { href: "/about", label: "About Us" },
      { href: "/careers", label: "Careers" },
      { href: "/blog", label: "Blog" },
      { href: "/press", label: "Press" },
    ],
    support: [
      { href: "/help", label: "Help Center" },
      { href: "/contact", label: "Contact Us" },
      { href: "/status", label: "System Status" },
      { href: "/api", label: "API Docs" },
    ],
    legal: [
      { href: "/privacy", label: "Privacy Policy" },
      { href: "/terms", label: "Terms of Service" },
      { href: "/hipaa", label: "HIPAA Statement" },
      { href: "/compliance", label: "Compliance" },
    ],
  }

  const socialLinks = [
    { href: "https://facebook.com/careconnect", icon: Facebook, label: "Facebook" },
    { href: "https://twitter.com/careconnect", icon: Twitter, label: "Twitter" },
    { href: "https://linkedin.com/company/careconnect", icon: Linkedin, label: "LinkedIn" },
    { href: "https://instagram.com/careconnect", icon: Instagram, label: "Instagram" },
  ]

  return (
    <footer className="border-t bg-background">
      <div className="container mx-auto px-4 py-16">
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-6">
          {/* Company Info */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
                <Stethoscope className="h-5 w-5 text-primary-foreground" />
              </div>
              <span className="font-bold text-lg">CareConnect</span>
            </div>
            <p className="text-muted-foreground mb-6 max-w-sm">
              Transforming healthcare delivery with intelligent, secure, and patient-centered technology solutions.
            </p>
            
            {/* Contact Info */}
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>support@careconnect.com</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>1-800-CARE-CONNECT</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>123 Healthcare Ave, Medical City, MC 12345</span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex gap-4 mt-6">
              {socialLinks.map((social) => {
                const Icon = social.icon
                return (
                  <Link
                    key={social.label}
                    href={social.href}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border bg-background hover:bg-muted transition-colors"
                    aria-label={social.label}
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                )
              })}
            </div>
          </div>

          {/* Product Links */}
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company Links */}
          <div>
            <h3 className="font-semibold mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Links */}
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Legal Links */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground hover:text-primary transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Section */}
        <div className="mt-12 pt-8 border-t">
          <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
            <p className="text-sm text-muted-foreground">
              © {new Date().getFullYear()} CareConnect Inc. Built with clinical precision.
            </p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="h-2 w-2 bg-green-500 rounded-full"></div>
                <span>All systems operational</span>
              </div>
              <Link href="/status" className="text-sm text-muted-foreground hover:text-primary">
                View Status
              </Link>
            </div>
          </div>
        </div>

        {/* Certifications */}
        <div className="mt-8 pt-8 border-t">
          <div className="flex flex-col items-center gap-4">
            <p className="text-sm text-muted-foreground">Trusted by healthcare professionals worldwide</p>
            <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <div className="h-3 w-3 bg-green-500 rounded-full"></div>
                HIPAA Compliant
              </span>
              <span className="flex items-center gap-1">
                <div className="h-3 w-3 bg-blue-500 rounded-full"></div>
                SOC 2 Type II
              </span>
              <span className="flex items-center gap-1">
                <div className="h-3 w-3 bg-purple-500 rounded-full"></div>
                ISO 27001
              </span>
              <span className="flex items-center gap-1">
                <div className="h-3 w-3 bg-orange-500 rounded-full"></div>
                GDPR Ready
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
