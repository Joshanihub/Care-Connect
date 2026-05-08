import type { Metadata } from 'next'
import { GeistSans } from 'geist/font/sans'
import { GeistMono } from 'geist/font/mono'
import { Analytics } from '@vercel/analytics/next'
import { Providers } from '@/components/providers'
import { CommandCenter } from '@/components/command-center'
import './globals.css'

export const metadata: Metadata = {
  title: 'CareConnect - Healthcare, Finally Intelligent',
  description: 'CareConnect connects patients, doctors, and clinics in a seamless AI-powered ecosystem. Experience the future of healthcare management with intelligent scheduling, telemedicine, and clinical decision support.',
  keywords: 'healthcare, telemedicine, appointment scheduling, AI medical assistant, clinic management, electronic health records, HIPAA compliant',
  authors: [{ name: 'CareConnect Team' }],
  creator: 'CareConnect',
  publisher: 'CareConnect',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL('https://careconnect.app'),
  alternates: {
    canonical: 'https://careconnect.app',
  },
  openGraph: {
    title: 'CareConnect - Healthcare, Finally Intelligent',
    description: 'CareConnect connects patients, doctors, and clinics in a seamless AI-powered ecosystem. Experience the future of healthcare management.',
    url: 'https://careconnect.app',
    siteName: 'CareConnect',
    locale: 'en_US',
    type: 'website',
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'CareConnect - Healthcare Platform',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CareConnect - Healthcare, Finally Intelligent',
    description: 'CareConnect connects patients, doctors, and clinics in a seamless AI-powered ecosystem.',
    images: ['/og-image.png'],
    creator: '@careconnect',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  icons: {
    icon: [
      {
        url: '/icon-light-32x32.png',
        media: '(prefers-color-scheme: light)',
      },
      {
        url: '/icon-dark-32x32.png',
        media: '(prefers-color-scheme: dark)',
      },
      {
        url: '/icon.svg',
        type: 'image/svg+xml',
      },
    ],
    apple: [
      {
        url: '/apple-icon.png',
        sizes: '180x180',
        type: 'image/png',
      },
      {
        url: '/apple-icon.png',
        sizes: '167x167',
        type: 'image/png',
      },
      {
        url: '/apple-icon.png',
        sizes: '152x152',
        type: 'image/png',
      },
      {
        url: '/apple-icon.png',
        sizes: '120x120',
        type: 'image/png',
      },
      {
        url: '/apple-icon.png',
        sizes: '76x76',
        type: 'image/png',
      },
      {
        url: '/apple-icon.png',
        sizes: '60x60',
        type: 'image/png',
      },
    ],
  },
  manifest: '/manifest.json',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning className={`font-sans antialiased selection:bg-primary/20 ${GeistSans.variable} ${GeistMono.variable}`}>
        <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
          Skip to content
        </a>
        <Providers>
          <div className="relative flex min-h-screen flex-col bg-background transition-colors duration-500">
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <CommandCenter />
          </div>
          {process.env.NODE_ENV === 'production' && <Analytics />}
        </Providers>
      </body>
    </html>
  )
}

