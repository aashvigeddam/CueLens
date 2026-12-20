import Link from "next/link"
import { Hero } from "@/components/hero"
import { ScanSection } from "@/components/scan-section"
import { BrainSection } from "@/components/brain-section"
import { AnalysisResults } from "@/components/analysis-results"
import { AnalysisProvider } from "@/components/analysis-context"

export default function Page() {
  return (
    <div
      className="relative min-h-screen overflow-x-clip"
      style={{ background: "#F2F4FF" }}
    >
      <AnalysisProvider>
        <main>
          <Hero />
          <ScanSection />
          <AnalysisResults />
          <BrainSection />
        </main>
      </AnalysisProvider>

      <footer
        className="px-4 py-10 sm:px-6"
        style={{
          background: "#FAFBFF",
          borderTop: "1px solid rgba(15,36,140,0.08)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span
            className="text-base"
            style={{
              fontFamily: "var(--font-spartan), system-ui, sans-serif",
              color: "#0F248C",
              fontWeight: 600,
            }}
          >
            CueLens
          </span>

          <div className="flex flex-col items-center gap-3 sm:flex-row sm:gap-5">
            <span
              className="text-xs"
              style={{
                fontFamily: "var(--font-elms), system-ui, sans-serif",
                color: "rgba(15,36,140,0.72)",
              }}
            >
              Screenshots are not stored. Review output before using it.
            </span>
            <nav aria-label="Legal" className="flex items-center gap-5">
              {[
                { href: "/privacy", label: "Privacy" },
                { href: "/terms", label: "Terms" },
              ].map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="text-xs transition-opacity hover:opacity-60"
                  style={{
                    fontFamily: "var(--font-elms), system-ui, sans-serif",
                    color: "rgba(15,36,140,0.8)",
                  }}
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      </footer>
    </div>
  )
}
