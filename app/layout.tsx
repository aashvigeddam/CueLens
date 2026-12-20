import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { PageTransitionProvider } from '@/components/page-transition'
import { League_Spartan, Zilla_Slab } from 'next/font/google'
import './globals.css'

const elmsSans = localFont({
  src: './fonts/elms-sans/ElmsSans-VariableFont_wght.ttf',
  weight: '100 900',
  variable: '--font-elms',
  display: 'swap',
})

const leagueSpartan = League_Spartan({
  subsets: ['latin'],
  weight: ['500', '600', '700'],
  variable: '--font-spartan',
  display: 'swap',
})

const zillaSlab = Zilla_Slab({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-slab',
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
      className={`bg-background ${elmsSans.variable} ${leagueSpartan.variable} ${zillaSlab.variable}`}
    >
      <body className="font-sans antialiased">
        <PageTransitionProvider>{children}</PageTransitionProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
