import { Crosshair } from "lucide-react"
import { SectionHeading } from "@/components/section-heading"

const markers = [
  { top: "18%", left: "22%", label: "F1" },
  { top: "44%", left: "63%", label: "F2" },
  { top: "72%", left: "34%", label: "F3" },
]

export function AnnotatedPreview() {
  return (
    <section id="examples" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Annotated preview"
          title="See where signals overlap"
          description="Potential conflicts are marked as heuristic flags directly on your uploaded screenshot. Every marker is a starting point for human review, not a verdict."
        />

        <div className="mt-8 rounded-2xl border border-border bg-card/60 p-3 shadow-2xl shadow-primary/10 backdrop-blur-xl">
          {/* window chrome */}
          <div className="flex items-center gap-1.5 px-2 py-2">
            <span className="size-3 rounded-full bg-muted" />
            <span className="size-3 rounded-full bg-muted" />
            <span className="size-3 rounded-full bg-muted" />
            <span className="ml-3 h-5 flex-1 rounded-md bg-secondary/50" />
          </div>

          <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-gradient-to-br from-secondary/40 to-background">
            {/* faux interface skeleton */}
            <div className="absolute inset-0 p-6">
              <div className="h-6 w-32 rounded bg-muted/70" />
              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="h-24 rounded-lg bg-muted/40" />
                <div className="h-24 rounded-lg bg-muted/40" />
                <div className="h-24 rounded-lg bg-muted/40" />
              </div>
              <div className="mt-4 h-3 w-2/3 rounded bg-muted/50" />
              <div className="mt-2 h-3 w-1/2 rounded bg-muted/40" />
              <div className="mt-6 flex gap-3">
                <div className="h-9 w-28 rounded-md bg-primary/30" />
                <div className="h-9 w-28 rounded-md bg-muted/40" />
              </div>
            </div>

            {/* flag markers */}
            {markers.map((m) => (
              <div
                key={m.label}
                className="absolute flex items-center gap-1.5"
                style={{ top: m.top, left: m.left }}
              >
                <span className="flex size-7 items-center justify-center rounded-full border border-accent/60 bg-accent/20 text-[11px] font-semibold text-accent shadow-[0_0_16px] shadow-accent/40 backdrop-blur">
                  {m.label}
                </span>
                <span className="hidden rounded-md border border-border bg-card/80 px-2 py-1 text-[11px] text-muted-foreground backdrop-blur sm:inline-flex">
                  potential conflict
                </span>
              </div>
            ))}

            <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-border bg-card/70 px-3 py-1.5 text-xs text-muted-foreground backdrop-blur">
              <Crosshair className="size-3.5 text-primary" aria-hidden="true" />
              3 heuristic flags
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
