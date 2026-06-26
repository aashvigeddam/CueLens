import { FileText, ShieldAlert } from "lucide-react"
import { SectionHeading } from "@/components/section-heading"

const rows = [
  {
    id: "UE-01",
    element: "Primary confirm control",
    note: "Color may be read as a non-destructive action.",
    severity: "Draft — review",
  },
  {
    id: "UE-02",
    element: "Dosage input grouping",
    note: "Adjacent fields could be perceived as a single unit.",
    severity: "Draft — review",
  },
  {
    id: "UE-03",
    element: "Status indicator",
    note: "Indicator weight competes with the primary message.",
    severity: "Draft — review",
  },
]

export function MedicalReport() {
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Medical mode"
          title="Use-error report preview"
          description="In Medical mode, flags are formatted as draft use-error review entries for a human factors reviewer to evaluate."
        />

        <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card/60 backdrop-blur-xl">
          <div className="flex items-center gap-3 border-b border-border px-6 py-4">
            <span className="flex size-9 items-center justify-center rounded-lg bg-primary/15 ring-1 ring-primary/25">
              <FileText className="size-4.5 text-primary" aria-hidden="true" />
            </span>
            <div>
              <p className="text-sm font-semibold">Draft use-error review entries</p>
              <p className="text-xs text-muted-foreground">interface-screenshot.png</p>
            </div>
          </div>

          <div className="divide-y divide-border">
            {rows.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-1 gap-2 px-6 py-4 sm:grid-cols-[80px_1fr_140px] sm:items-center sm:gap-4"
              >
                <span className="font-mono text-xs text-primary">{row.id}</span>
                <div>
                  <p className="text-sm font-medium">{row.element}</p>
                  <p className="text-sm text-muted-foreground">{row.note}</p>
                </div>
                <span className="justify-self-start rounded-full border border-border bg-secondary/50 px-2.5 py-1 text-xs text-muted-foreground sm:justify-self-end">
                  {row.severity}
                </span>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-3 border-t border-border bg-accent/5 px-6 py-4">
            <ShieldAlert
              className="mt-0.5 size-4 shrink-0 text-accent"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-muted-foreground">
              Draft entries only. Not a regulatory submission tool and does not
              establish FDA or IEC compliance.
            </p>
          </div>
        </div>
      </div>
    </section>
  )
}
