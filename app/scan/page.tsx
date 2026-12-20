import type { Metadata } from "next"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { ScanSection } from "@/components/scan-section"
import { AnalysisResults } from "@/components/analysis-results"
import { AnalysisProvider } from "@/components/analysis-context"

export const metadata: Metadata = {
  title: "Scan a screenshot: CueLens",
  description: "Upload a screenshot. CueLens pins every spot where the words and the visuals disagree.",
}

export default function ScanPage() {
  return (
    <div className="field overflow-x-clip">
      <SiteNav />
      <AnalysisProvider>
        <main>
          <ScanSection />
          <AnalysisResults />
        </main>
      </AnalysisProvider>
      <SiteFooter />
    </div>
  )
}
