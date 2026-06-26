import { FileJson, FileDown, ImageDown, ClipboardList } from "lucide-react"
import { SectionHeading } from "@/components/section-heading"

const exports = [
  { icon: FileJson, label: "JSON flags", desc: "Structured heuristic flags" },
  { icon: FileDown, label: "PDF summary", desc: "Readable review draft" },
  { icon: ImageDown, label: "Annotated image", desc: "Markers on screenshot" },
  { icon: ClipboardList, label: "Review checklist", desc: "Items to confirm" },
]

export function ExportPanel() {
  return (
    <section className="px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Export panel"
          title="Hand off to a human reviewer"
          description="Package the session into formats a reviewer can read, annotate, and decide on. Nothing here is a final determination."
        />

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {exports.map((item) => (
            <button
              key={item.label}
              type="button"
              className="group flex flex-col items-start rounded-2xl border border-border bg-card/60 p-5 text-left backdrop-blur-xl transition-colors hover:border-primary/30 hover:bg-card/80"
            >
              <span className="flex size-10 items-center justify-center rounded-xl bg-primary/15 ring-1 ring-primary/25 transition-transform group-hover:scale-105">
                <item.icon className="size-5 text-primary" aria-hidden="true" />
              </span>
              <span className="mt-4 text-sm font-semibold">{item.label}</span>
              <span className="mt-1 text-xs text-muted-foreground">{item.desc}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
