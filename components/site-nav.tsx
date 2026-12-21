"use client"

import { usePathname } from "next/navigation"
import { TransitionLink } from "@/components/page-transition"
import { LogoMark } from "@/components/ui/logo-mark"

const LINKS = [
  { label: "Scan", href: "/scan" },
  { label: "Stroop test", href: "/test" },
]

export function SiteNav() {
  const path = usePathname()
  return (
    <nav className="site-nav" aria-label="Primary">
      <TransitionLink href="/" className="flex items-center gap-2.5" aria-label="CueLens home">
        <LogoMark className="h-[22px] w-6" />
        <span className="site-wordmark">CueLens</span>
      </TransitionLink>
      <div className="site-nav-pill glass">
        {LINKS.map((l) => (
          <TransitionLink key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
            {l.label}
          </TransitionLink>
        ))}
      </div>
    </nav>
  )
}
