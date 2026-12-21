"use client"

import { BrainArt } from "@/components/brain-art"
import { TransitionLink } from "@/components/page-transition"

/** The landing page as one scrolling story over a pinned stage: the hero,
 *  the brain turning to face the reader, then breaking into the triangles
 *  the last section floats on. */
export function Hero() {
  return (
    <div className="story">
      <BrainArt className="hero-brain" />

      <nav className="hero-nav" aria-label="Primary">
        <a href="#top" className="hero-logo">
          <svg viewBox="0 0 20 18" width="20" height="18" aria-hidden="true">
            <defs>
              <linearGradient id="logo-g" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#7c5cff" />
                <stop offset="0.5" stopColor="#33b7d6" />
                <stop offset="1" stopColor="#f2b94b" />
              </linearGradient>
            </defs>
            <path d="M10 0 20 18H0Z" fill="url(#logo-g)" />
          </svg>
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
          <p className="hero-kicker">A Stroop check for interfaces</p>
          <p className="hero-lede">
            Give CueLens a screenshot and it flags the spots where a label, a color, or a layout says one
            thing while the rest of the screen says another.
          </p>
          <TransitionLink href="/scan" className="hero-pill">
            Scan a screenshot
          </TransitionLink>
        </div>
      </section>

      <section className="story-turn" aria-labelledby="turn-title">
        <div className="story-turn-copy">
          <h2 id="turn-title">
            Catch the clash
            <br />
            before it ships
          </h2>
          <p>
            CueLens reads the screen the way a person does, words and color together, and marks every place
            they pull in different directions, so the fix happens in review.
          </p>
        </div>
      </section>

      <section className="story-field" aria-label="Why it matters">
        <div className="story-field-copy">
          <p>
            A red button that says Continue. A green banner that says Payment failed. Each one costs the reader
            a moment of doubt.
          </p>
          <p>
            Psychologists have measured that moment since 1935: when a word and its color disagree, people read
            slower and make more mistakes.
          </p>
          <TransitionLink href="/test" className="story-link">
            Feel it in the Stroop test
          </TransitionLink>
        </div>
      </section>
    </div>
  )
}
