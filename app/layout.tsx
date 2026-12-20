import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { PageTransitionProvider } from '@/components/page-transition'
import { Atkinson_Hyperlegible, Crimson_Pro } from 'next/font/google'
import './globals.css'

// Fibonacci palette, font pairing: Crimson Pro for headings, Atkinson
// Hyperlegible (built by the Braille Institute for telling letters apart) for text.
const crimson = Crimson_Pro({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-crimson',
  display: 'swap',
})

const atkinson = Atkinson_Hyperlegible({
  subsets: ['latin'],
  weight: ['400', '700'],
  variable: '--font-atkinson',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'CueLens: Cognitive UI Review',
  description:
    'CueLens reviews uploaded interface screenshots and flags potential semantic-visual conflicts for human review.',
  icons: {
    icon: '/favicon.png',
    shortcut: '/favicon.png',
    apple: '/apple-touch-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#CFC6EF',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`bg-background ${crimson.variable} ${atkinson.variable}`}
    >
      <body className="font-sans antialiased">
        <PageTransitionProvider>{children}</PageTransitionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
