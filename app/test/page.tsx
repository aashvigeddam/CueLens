import type { Metadata } from "next"
import { TransitionLink } from "@/components/page-transition"
import { SiteNav } from "@/components/site-nav"
import { SiteFooter } from "@/components/site-footer"
import { StroopTest } from "@/components/stroop-test"
import { Words } from "@/components/ui/words"

export const metadata: Metadata = {
  title: "The 10-second Stroop test: CueLens",
  description:
    "Name the ink, not the word. Measure how much a mismatched cue slows you down.",
}

export default function TestPage() {
  return (
    <div className="field">
      <SiteNav />

      <main className="test-body rise">
        <div className="glow" aria-hidden="true" />
        <div className="test-copy">
          <h1 className="test-title">
            <Words text="Feel the beat a mixed signal costs." />
          </h1>
          <p className="test-text">
            Six color words, each in blue or red ink. Press the ink color as fast
            as you can. When the word and its color disagree, your brain has to
            override the reading, and the timer catches the pause.
          </p>
        </div>

        <div className="test-panel">
          <StroopTest />
        </div>

        <p className="test-after">
          Your interface can cause the same pause.{" "}
          <TransitionLink href="/scan">Scan a screenshot with CueLens</TransitionLink>
        </p>
      </main>
      <SiteFooter />
    </div>
  )
}
