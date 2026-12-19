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
    <section
      id="review-modes"
      className="px-4 py-10 sm:px-6"
      style={{ background: "#F2F4FF" }}
    >
      <div className="mx-auto max-w-6xl">
        <p
          className="text-center text-xs tracking-[0.18em]"
          style={{
            fontFamily: "var(--font-elms), system-ui, sans-serif",
            color: "rgba(15,36,140,0.45)",
          }}
        >
          REVIEW MODES AND COGNITIVE MECHANISMS
        </p>

        <div className="relative mt-5 overflow-hidden">
          {/* Edge fades — ivory to match section bg */}
          <div
            className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20"
            style={{
              background: "linear-gradient(to right, #F2F4FF, transparent)",
            }}
          />
          <div
            className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20"
            style={{
              background: "linear-gradient(to left, #F2F4FF, transparent)",
            }}
          />

          <div className="flex w-max cuelens-marquee gap-2.5">
            {[...chips, ...chips].map((chip, i) => (
              <span
                key={`${chip}-${i}`}
                className="whitespace-nowrap rounded-full border px-4 py-2 text-xs"
                style={{
                  fontFamily: "var(--font-elms), system-ui, sans-serif",
                  borderColor: "rgba(15,36,140,0.12)",
                  background: "#FAFBFF",
                  color: "rgba(15,36,140,0.58)",
                  boxShadow: "0 1px 3px rgba(15,36,140,0.04)",
                }}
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
