import { SiteHeader } from "@/components/site-header"
import { Hero } from "@/components/hero"
import { ChipStrip } from "@/components/chip-strip"
import { AnalysisResults } from "@/components/analysis-results"
import { AnalysisProvider } from "@/components/analysis-context"

export default function Page() {
  return (
    <div
      className="relative min-h-screen overflow-x-hidden"
      style={{ background: "#FAF7EF" }}
    >
      <AnalysisProvider>
        <SiteHeader />

        <main>
          <Hero />
          <ChipStrip />
          <AnalysisResults />
        </main>
      </AnalysisProvider>

      <footer
        className="px-4 py-10 sm:px-6"
        style={{
          background: "#FFFDF8",
          borderTop: "1px solid rgba(34,27,22,0.08)",
        }}
      >
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 sm:flex-row">
          <span
            className="text-base"
            style={{
              fontFamily: "var(--font-coconat), Georgia, serif",
              color: "#221B16",
              fontWeight: 600,
            }}
          >
            CueLens
          </span>
          <span
            className="text-xs"
            style={{
              fontFamily: "var(--font-elms), system-ui, sans-serif",
              color: "rgba(34,27,22,0.42)",
            }}
          >
            Prototype output requires human review.
          </span>
        </div>
      </footer>
    </div>
  )
}
