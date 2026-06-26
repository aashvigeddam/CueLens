import { SiteHeader } from "@/components/site-header"
import { Hero } from "@/components/hero"
import { ChipStrip } from "@/components/chip-strip"
import { AnnotatedPreview } from "@/components/annotated-preview"
import { ConflictCards } from "@/components/conflict-cards"
import { MedicalReport } from "@/components/medical-report"
import { ExportPanel } from "@/components/export-panel"
import { Limitations } from "@/components/limitations"

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Background layers */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0"
        style={{
          backgroundImage:
            "radial-gradient(900px 520px at 50% -8%, oklch(0.6 0.23 266 / 0.55), transparent 68%), radial-gradient(640px 480px at 6% 10%, oklch(0.58 0.25 300 / 0.5), transparent 70%), radial-gradient(640px 480px at 96% 24%, oklch(0.6 0.22 258 / 0.42), transparent 70%)",
        }}
      >
        <div className="absolute inset-0 cuelens-grid" />
      </div>

      <SiteHeader />

      <main className="relative z-10">
        <Hero />
        <ChipStrip />
        <AnnotatedPreview />
        <ConflictCards />
        <MedicalReport />
        <ExportPanel />
        <Limitations />
      </main>

      <footer className="relative z-10 border-t border-border/60 px-4 py-10 sm:px-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 text-sm text-muted-foreground sm:flex-row">
          <span className="font-semibold text-foreground">CueLens</span>
          <span>Cognitive UI review prototype — outputs require human review.</span>
        </div>
      </footer>
    </div>
  )
}
