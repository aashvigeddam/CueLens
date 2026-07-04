import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import './globals.css'

const elmsSans = localFont({
  src: './fonts/elms-sans/ElmsSans-VariableFont_wght.ttf',
  weight: '100 900',
  variable: '--font-elms',
  display: 'swap',
})

const coconat = localFont({
  src: [
    {
      path: './fonts/coconat/coconat-main/fonts/Coconat-Regular.woff2',
      weight: '400',
      style: 'normal',
    },
    {
      path: './fonts/coconat/coconat-main/fonts/Coconat-Demi.woff2',
      weight: '600',
      style: 'normal',
    },
    {
      path: './fonts/coconat/coconat-main/fonts/Coconat-Bold.woff2',
      weight: '700',
      style: 'normal',
    },
  ],
  variable: '--font-coconat',
  display: 'swap',
})

const tanker = localFont({
  src: './fonts/tanker/Tanker_Complete/Fonts/WEB/fonts/Tanker-Regular.woff2',
  weight: '400',
  variable: '--font-tanker',
  display: 'swap',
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
      className={`dark bg-background ${elmsSans.variable} ${coconat.variable} ${tanker.variable}`}
    >
      <body className="font-sans antialiased">
        {children}
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
