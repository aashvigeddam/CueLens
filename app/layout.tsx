import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { PageTransitionProvider } from '@/components/page-transition'
import { Inter } from 'next/font/google'
import './globals.css'

// The landing page's design sets everything in Inter.
const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

const description =
  'Upload a screenshot. CueLens marks each place where a label says one thing and its color or position says another.'

// The preview image is app/opengraph-image.png (and twitter-image.png); Next
// adds their tags. On Vercel the site's own URL is used to make them absolute.
export const metadata: Metadata = {
  title: { default: 'CueLens: find the mixed signals in a UI', template: '%s' },
  description,
  applicationName: 'CueLens',
  keywords: ['Stroop effect', 'UI review', 'design QA', 'accessibility', 'screenshot review'],
  openGraph: {
    type: 'website',
    siteName: 'CueLens',
    title: 'CueLens: find the mixed signals in a UI',
    description,
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'CueLens: find the mixed signals in a UI',
    description,
  },
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#040307',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`bg-background ${inter.variable}`}
    >
      <body className="font-sans antialiased">
        <PageTransitionProvider>{children}</PageTransitionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
