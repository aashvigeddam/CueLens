"use client"

import { usePathname } from "next/navigation"
import { TransitionLink } from "@/components/page-transition"
import { LogoMark } from "@/components/ui/logo-mark"

const LINKS = [
  { label: "Scan", href: "/scan" },
  { label: "Stroop test", href: "/test" },
]

/** The landing page's nav, for every other page: logo, then plain
 *  uppercase links, the current one marked in gold. */
export function SiteNav() {
  const path = usePathname()
  return (
    <nav className="site-nav" aria-label="Primary">
      <TransitionLink href="/" className="site-logo" aria-label="CueLens home">
        <LogoMark className="site-logo-mark" />
        <span>CueLens</span>
      </TransitionLink>
      <div className="site-links">
        {LINKS.map((l) => (
          <TransitionLink key={l.href} href={l.href} aria-current={path === l.href ? "page" : undefined}>
            {l.label}
          </TransitionLink>
        ))}
      </div>
    </nav>
  )
}
