import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Kameron, Proza_Libre, Alegreya_Sans_SC } from 'next/font/google'
import { SmoothScrollProvider } from '@/components/ui/smooth-scroll-provider'
import './globals.css'

const geistSans = Geist({ variable: '--font-geist-sans', subsets: ['latin'] })
const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
})
const kameron = Kameron({
  variable: '--font-kameron',
  subsets: ['latin'],
  weight: ['400', '700'],
})
const prozaLibre = Proza_Libre({
  variable: '--font-proza-libre',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
})
const alegreyaSansSC = Alegreya_Sans_SC({
  variable: '--font-alegreya-sans-sc',
  subsets: ['latin'],
  weight: ['400', '500', '700'],
})

export const metadata: Metadata = {
  title: 'CueLens — Cognitive UI Review Prototype',
  description:
    'CueLens reviews uploaded interface screenshots and flags potential semantic-visual conflicts for human review.',
  generator: 'v0.app',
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
    apple: '/apple-icon.png',
  },
}

export const viewport: Viewport = {
  colorScheme: 'dark',
  themeColor: '#0a0c14',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`dark bg-background ${geistSans.variable} ${geistMono.variable} ${kameron.variable} ${prozaLibre.variable} ${alegreyaSansSC.variable}`}
    >
      <body className="font-sans antialiased">
        <SmoothScrollProvider>
          {children}
        </SmoothScrollProvider>
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
