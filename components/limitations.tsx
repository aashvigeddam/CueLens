import { Info } from "lucide-react"
import { SectionHeading } from "@/components/section-heading"

const points = [
  "Outputs are heuristic flags, not findings. Every item needs human review.",
  "CueLens is a prototype and does not measure accuracy or prevent harm.",
  "Medical mode produces draft use-error review entries only — not a regulatory artifact.",
  "Context matters: a flagged signal may be intentional and correct for your product.",
  "Results depend on screenshot quality and what is visible in a single frame.",
  "No claim of compliance with FDA, IEC, or any standard is made or implied.",
]

export function Limitations() {
  return (
    <section id="limitations" className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Limitations"
          title="What CueLens does not do"
          description="Honest boundaries for a cognitive UI review prototype. Read these before relying on any output."
        />

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {points.map((point) => (
            <div
              key={point}
              className="flex items-start gap-3 rounded-xl border border-border bg-card/50 px-4 py-4 backdrop-blur"
            >
              <Info
                className="mt-0.5 size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-muted-foreground">
                {point}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
