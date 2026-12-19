import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./liquid-glass.css"

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
})

export const metadata: Metadata = {
  title: "Hero preview",
  robots: { index: false, follow: false },
}

export default function HeroPreviewLayout({ children }: { children: React.ReactNode }) {
  return <div className={inter.className}>{children}</div>
}
