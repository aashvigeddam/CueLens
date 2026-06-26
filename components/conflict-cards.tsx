import { Palette, LayoutGrid, MessageSquareWarning, Layers } from "lucide-react"
import { SectionHeading } from "@/components/section-heading"

const cards = [
  {
    icon: Palette,
    flag: "F1",
    title: "Color-convention mismatch",
    body: "A destructive action uses a hue commonly read as confirmation. Worth a human review for signal intent.",
  },
  {
    icon: LayoutGrid,
    flag: "F2",
    title: "Spatial grouping conflict",
    body: "Related controls appear visually separated while unrelated ones sit together, a potential grouping conflict.",
  },
  {
    icon: MessageSquareWarning,
    flag: "F3",
    title: "Response conflict",
    body: "Two elements seem to compete for the same primary action, a heuristic flag for attention hierarchy.",
  },
  {
    icon: Layers,
    flag: "F4",
    title: "Semantic-visual interference",
    body: "Label meaning and visual weight point in different directions. Human review recommended.",
  },
]

export function ConflictCards() {
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Conflict cards"
          title="Each flag, explained in plain language"
          description="Cards describe what was noticed and why it may matter. They surface potential conflicts for a reviewer to confirm or dismiss."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <div
              key={card.title}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card/60 p-6 backdrop-blur-xl transition-colors hover:border-primary/30"
            >
              <div className="flex items-start justify-between">
                <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/25">
                  <card.icon className="size-5 text-primary" aria-hidden="true" />
                </span>
                <span className="rounded-full border border-accent/40 bg-accent/15 px-2.5 py-1 text-[11px] font-semibold text-accent">
                  {card.flag}
                </span>
              </div>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">
                {card.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {card.body}
              </p>
              <p className="mt-4 text-xs font-medium text-primary/80">
                Human review recommended
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
