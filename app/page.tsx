import { SiteFooter } from "@/components/site-footer"
import { Hero } from "@/components/hero"
import { ScanSection } from "@/components/scan-section"
import { AnalysisResults } from "@/components/analysis-results"
import { AnalysisProvider } from "@/components/analysis-context"

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: "var(--night)" }}>
      <AnalysisProvider>
        <main>
          <Hero />
          <ScanSection />
          <AnalysisResults />
        </main>
      </AnalysisProvider>
      <SiteFooter />
    </div>
  )
}
