const chips = [
  "General UI",
  "Finance flows",
  "Medical-device review",
  "Semantic-visual interference",
  "Response conflict",
  "Color-convention mismatch",
  "Spatial grouping conflict",
  "Use-error review entries",
  "Human review recommended",
  "Heuristic flags",
]

export function ChipStrip() {
  return (
    <section id="review-modes" className="px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-center text-sm font-medium text-muted-foreground">
          Review modes and cognitive mechanisms
        </p>

        <div className="relative mt-6 overflow-hidden">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-background to-transparent" />

          <div className="flex w-max cuelens-marquee gap-3">
            {[...chips, ...chips].map((chip, i) => (
              <span
                key={`${chip}-${i}`}
                className="whitespace-nowrap rounded-full border border-border bg-card/50 px-4 py-2 text-sm text-muted-foreground backdrop-blur"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
