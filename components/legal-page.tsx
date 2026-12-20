import { TransitionLink } from "@/components/page-transition"
import type { ReactNode } from "react"
import { ArrowLeft } from "lucide-react"
import { LogoMark } from "@/components/ui/logo-mark"
import { SiteFooter } from "@/components/site-footer"

export function Section({ heading, children }: { heading: string; children: ReactNode }) {
  return (
    <section className="legal-section">
      <h2 className="legal-h2">{heading}</h2>
      <div className="mt-3 flex flex-col gap-3">{children}</div>
    </section>
  )
}

export function P({ children }: { children: ReactNode }) {
  return <p className="legal-p">{children}</p>
}

export function Bullets({ items }: { items: ReactNode[] }) {
  return (
    <ul className="legal-list flex list-disc flex-col gap-2 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  )
}

/** Emphasised callout for the points a reader should not miss. */
export function Callout({ children }: { children: ReactNode }) {
  return (
    <div className="legal-callout liquid-glass">
      <p className="legal-p">{children}</p>
    </div>
  )
}

export function LegalPage({
  title,
  intro,
  lastUpdated,
  children,
}: {
  /** Kept for callers; not rendered. */
  eyebrow?: string
  title: string
  intro: string
  lastUpdated: string
  children: ReactNode
}) {
  return (
    <div className="legal atmos">
      <nav className="test-nav" aria-label="Primary">
        <TransitionLink href="/" className="flex items-center gap-2.5" aria-label="CueLens home">
          <LogoMark className="size-9" />
          <span className="hero-wordmark">CueLens</span>
        </TransitionLink>
        <TransitionLink href="/" className="test-back">
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back
        </TransitionLink>
      </nav>

      <main className="legal-main">
        <h1 className="legal-title">{title}</h1>
        <p className="legal-intro">{intro}</p>
        <p className="legal-meta">Last updated {lastUpdated}</p>

        {children}

        <p className="legal-foot">
          This page describes how CueLens operates. It is written for clarity, not as legal advice,
          and it does not create a lawyer client relationship.
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}
