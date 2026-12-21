"use client"

import dynamic from "next/dynamic"
import { TransitionLink } from "@/components/page-transition"

const ParticleBrain = dynamic(() => import("@/components/particle-brain").then((m) => m.ParticleBrain), {
  ssr: false,
})

export function Hero() {
  return (
    <section id="top" className="hero">
      <ParticleBrain className="hero-brain" />

      <nav className="hero-nav" aria-label="Primary">
        <a href="#top" className="hero-logo">
          CueLens
        </a>
        <div className="hero-links">
          <TransitionLink href="/scan">Scan</TransitionLink>
          <TransitionLink href="/test">Stroop test</TransitionLink>
        </div>
      </nav>

      <div className="hero-copy">
        <h1 className="hero-title">
          Find the
          <br />
          mixed
          <br />
          signals.
        </h1>
        <p className="hero-lede">
          CueLens is a Stroop check for interfaces. Give it a screenshot and it flags the spots where a
          label, a color, or a layout says one thing while the rest of the screen says another.
        </p>
        <TransitionLink href="/scan" className="hero-pill">
          Scan a screenshot
        </TransitionLink>
      </div>
    </section>
  )
}
