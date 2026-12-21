"use client"

import { BrainArt } from "@/components/brain-art"
import { TransitionLink } from "@/components/page-transition"
import { LogoMark } from "@/components/ui/logo-mark"

/** The landing page as one scrolling story over a pinned stage: the hero,
 *  the brain turning to face the reader, then breaking into the triangles
 *  the last section floats on. */
export function Hero() {
  return (
    <div className="story">
      <BrainArt className="hero-brain" />

      <nav className="hero-nav" aria-label="Primary">
        <a href="#top" className="hero-logo">
          <LogoMark className="hero-logo-mark" />
          CueLens
        </a>
        <div className="hero-links">
          <TransitionLink href="/test">Stroop test</TransitionLink>
          <TransitionLink href="/scan" className="hero-pill">
            Scan a screenshot
          </TransitionLink>
        </div>
      </nav>

      <section id="top" className="hero">
        <div className="hero-copy">
          <h1 className="hero-title">
            Find the
            <br />
            mixed
            <br />
            signals.
          </h1>
          <p className="hero-kicker">A Stroop test for screens</p>
          <p className="hero-lede">
            Upload a screenshot. CueLens marks each place where a label says one thing and its color or
            position says another.
          </p>
          <TransitionLink href="/scan" className="hero-pill">
            Scan a screenshot
          </TransitionLink>
        </div>
      </section>

      <section className="story-turn" aria-labelledby="turn-title">
        <div className="story-turn-copy">
          <h2 id="turn-title">
            Check a screen
            <br />
            before it ships
          </h2>
          <p>
            Upload a page, a form or a dashboard. You get a pin on each spot where the text and the visuals
            disagree, with a note on how to fix it.
          </p>
        </div>
      </section>

      <section className="story-field" aria-label="Why it matters">
        <div className="story-field-copy">
          <p>
            A Continue button in red. A Payment failed banner in green. People still read them, just a
            little slower, and some of them click the wrong thing.
          </p>
          <p>
            That slowdown is the Stroop effect. J. R. Stroop measured it in 1935: ask someone to name the ink
            color of the word RED printed in blue, and they hesitate.
          </p>
          <TransitionLink href="/test" className="story-link">
            Try the Stroop test
          </TransitionLink>
        </div>
      </section>
    </div>
  )
}
