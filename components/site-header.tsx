"use client"

import { SectionScrollLink } from "@/components/ui/section-scroll-link"
import { LogoMark } from "@/components/ui/logo-mark"

const navLinks = [
  { label: "Try the test", targetId: "run" },
  { label: "Brain map", targetId: "brain" },
]

export function SiteHeader() {
  return (
    <header
      className="site-bar fixed inset-x-0 top-0 z-50 px-6 lg:px-12"
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4">

        {/* Logo — scrolls to top */}
        <SectionScrollLink
          ariaLabel="CueLens, scroll to top"
          className="flex items-center gap-2.5"
          style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.8" }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1" }}
        >
          <span
            className="flex size-9 shrink-0 items-center justify-center"
          >
            <LogoMark className="size-9" />
          </span>
          <span
            className="text-base"
            style={{
              fontFamily: "var(--font-spartan), system-ui, sans-serif",
              color: "#0F248C",
              fontWeight: 600,
              letterSpacing: "-0.01em",
            }}
          >
            CueLens
          </span>
        </SectionScrollLink>

        {/* Nav links */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <SectionScrollLink
              key={link.label}
              targetId={link.targetId}
              className="rounded-md px-3 py-2 text-sm"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(15,36,140,0.75)",
                background: "none",
                border: "none",
                cursor: "pointer",
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = "#0F248C"
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = "rgba(15,36,140,0.75)"
              }}
            >
              {link.label}
            </SectionScrollLink>
          ))}
        </nav>
      </div>
    </header>
  )
}
