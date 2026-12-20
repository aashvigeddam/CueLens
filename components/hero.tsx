"use client"

import dynamic from "next/dynamic"
import { TransitionLink } from "@/components/page-transition"
import { LogoMark } from "@/components/ui/logo-mark"

const ParticleBrain = dynamic(() => import("@/components/particle-brain").then((m) => m.ParticleBrain), {
  ssr: false,
})

export function Hero() {
  return (
    <section id="top" className="hero">
      <ParticleBrain className="hero-brain" />

      <nav className="hero-nav" aria-label="Primary">
        <a href="#top" className="hero-logo" aria-label="CueLens home">
          <LogoMark className="size-8" />
          <span>CueLens</span>
        </a>
        <div className="hero-links">
          <TransitionLink href="/scan">Scan</TransitionLink>
          <TransitionLink href="/test">Stroop test</TransitionLink>
          <TransitionLink href="/scan" className="hero-pill hero-pill-sm">
            Try CueLens
          </TransitionLink>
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
        <p className="hero-kicker">A Stroop check for interfaces</p>
        <p className="hero-lede">
          CueLens reads a screenshot and flags the spots where a label, a color, or a layout says one
          thing while the rest of the screen says another.
        </p>
        <TransitionLink href="/scan" className="hero-pill">
          Try CueLens
        </TransitionLink>
      </div>
    </section>
  )
}
