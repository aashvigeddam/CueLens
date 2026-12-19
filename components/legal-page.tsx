import Link from "next/link"
import type { ReactNode } from "react"

const INK = "#0F248C"
const BODY = "rgba(15,36,140,0.66)"
const MUTED = "rgba(15,36,140,0.45)"

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="mt-9">
      <h2
        className="text-lg tracking-tight sm:text-xl"
        style={{ fontFamily: "var(--font-spartan), system-ui, sans-serif", color: INK }}
      >
        {heading}
      </h2>
      <div className="mt-2 flex flex-col gap-3">{children}</div>
    </section>
  )
}

export function P({ children }: { children: ReactNode }) {
  return (
    <p
      className="text-sm leading-relaxed"
      style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: BODY }}
    >
      {children}
    </p>
  )
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="flex list-disc flex-col gap-2 pl-5">
      {items.map((item, i) => (
        <li
          key={i}
          className="text-sm leading-relaxed"
          style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: BODY }}
        >
          {item}
        </li>
      ))}
    </ul>
  )
}

/** Emphasised callout for the points a reader should not miss. */
export function Callout({ children }: { children: ReactNode }) {
  return (
    <div
      className="rounded-xl px-4 py-3.5"
      style={{
        background: "rgba(102,123,227,0.08)",
        boxShadow: "inset 0 0 0 1px rgba(102,123,227,0.24)",
      }}
    >
      <p
        className="text-sm leading-relaxed"
        style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: BODY }}
      >
        {children}
      </p>
    </div>
  )
}

export function LegalPage({
  eyebrow,
  title,
  intro,
  lastUpdated,
  children,
}: {
  eyebrow: string
  title: string
  intro: string
  lastUpdated: string
  children: ReactNode
}) {
  return (
    <div className="relative min-h-screen" style={{ background: "#F2F4FF" }}>
      <main className="mx-auto max-w-3xl px-5 pb-24 pt-14 sm:px-8">
        <Link
          href="/"
          className="text-xs tracking-wide transition-opacity hover:opacity-70"
          style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: MUTED }}
        >
          Back to CueLens
        </Link>

        <p
          className="mt-8 text-[11px] tracking-[0.2em]"
          style={{ fontFamily: "var(--font-slab), Georgia, serif", color: "#0F248C" }}
        >
          {eyebrow}
        </p>

        <h1
          className="mt-2 text-3xl tracking-tight sm:text-4xl"
          style={{ fontFamily: "var(--font-spartan), system-ui, sans-serif", color: INK }}
        >
          {title}
        </h1>

        <p
          className="mt-4 text-base leading-relaxed"
          style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: BODY }}
        >
          {intro}
        </p>

        <p
          className="mt-3 text-xs"
          style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: MUTED }}
        >
          Last updated: {lastUpdated}
        </p>

        {children}

        <p
          className="mt-12 text-xs leading-relaxed"
          style={{ fontFamily: "var(--font-elms), system-ui, sans-serif", color: MUTED }}
        >
          This page describes how CueLens operates. It is written for clarity, not as
          legal advice, and it does not create a lawyer client relationship.
        </p>
      </main>
    </div>
  )
}
