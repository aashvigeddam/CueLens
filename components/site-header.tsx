"use client"

import { ScanEye } from "lucide-react"
import { SectionScrollLink } from "@/components/ui/section-scroll-link"

const navLinks = [
  { label: "Review Modes", targetId: "review-modes" },
  { label: "Examples",     targetId: "examples"     },
]

export function SiteHeader() {
  return (
    <header
      className="sticky top-0 z-50"
      style={{
        background: "#FAF7EF",
        borderBottom: "1px solid rgba(34,27,22,0.09)",
        boxShadow: "0 1px 16px rgba(34,27,22,0.06)",
      }}
    >
      <div
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-12"
      >

        {/* Logo — scrolls to top */}
        <SectionScrollLink
          ariaLabel="CueLens — scroll to top"
          className="flex items-center gap-2.5"
          style={{ cursor: "pointer", background: "none", border: "none", padding: 0 }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.opacity = "0.8" }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.opacity = "1" }}
        >
          <span
            className="flex size-8 shrink-0 items-center justify-center rounded-lg"
            style={{
              background: "rgba(232,93,79,0.12)",
              boxShadow: "inset 0 1px 0 rgba(255,255,255,0.8), 0 1px 3px rgba(232,93,79,0.1)",
            }}
          >
            <ScanEye
              className="size-4.5"
              style={{ color: "#E85D4F" }}
              aria-hidden="true"
            />
          </span>
          <span
            className="text-base"
            style={{
              fontFamily: "var(--font-coconat), Georgia, serif",
              color: "#221B16",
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
                color: "rgba(34,27,22,0.52)",
                background: "none",
                border: "none",
                cursor: "pointer",
                transition: "color 0.15s ease",
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLElement).style.color = "#221B16"
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLElement).style.color = "rgba(34,27,22,0.52)"
              }}
            >
              {link.label}
            </SectionScrollLink>
          ))}
        </nav>

        {/* Run Audit CTA */}
        <SectionScrollLink
          targetId="run"
          className="inline-flex h-9 items-center justify-center rounded-full px-5 text-sm font-medium"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            background: "#E85D4F",
            color: "#FFFDF8",
            border: "none",
            cursor: "pointer",
            boxShadow: "0 2px 12px rgba(232,93,79,0.28)",
            transition: "transform 0.15s ease, box-shadow 0.15s ease",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.transform = "translateY(-1px)"
            el.style.boxShadow = "0 4px 20px rgba(232,93,79,0.4)"
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLElement
            el.style.transform = "translateY(0)"
            el.style.boxShadow = "0 2px 12px rgba(232,93,79,0.28)"
          }}
        >
          Run Audit
        </SectionScrollLink>
      </div>
    </header>
  )
}
