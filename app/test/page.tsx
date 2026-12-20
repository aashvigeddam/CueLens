import type { Metadata } from "next"
import { TransitionLink } from "@/components/page-transition"
import { ArrowLeft } from "lucide-react"
import { LogoMark } from "@/components/ui/logo-mark"
import { StroopTest } from "@/components/stroop-test"

export const metadata: Metadata = {
  title: "The 10-second Stroop test: CueLens",
  description:
    "Name the ink, not the word. Measure how much a mismatched cue slows you down.",
}

export default function TestPage() {
  return (
    <main className="test-page atmos">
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

      <div className="test-body">
        <div className="test-copy">
          <h1 className="test-title">Feel the beat a mixed signal costs.</h1>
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
          <TransitionLink href="/#scan">Scan a screenshot with CueLens</TransitionLink>
        </p>
      </div>
    </main>
  )
}
