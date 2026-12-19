"use client"

import { useCallback, useEffect, useRef, useState } from "react"

// A six-trial Stroop task. Half the trials show a color word in its own ink
// (congruent), half in the other ink (incongruent). The difference in mean
// reaction time is the visitor's own interference cost: the same pause a
// mismatched UI cue causes.

type Ink = "blue" | "red"
type Trial = { word: Ink; ink: Ink }
type Answer = { congruent: boolean; ms: number; correct: boolean }

const INK_HEX: Record<Ink, string> = { blue: "#9AABF7", red: "#F2876A" }
const TRIALS = 6

function makeTrials(): Trial[] {
  const set: Trial[] = [
    { word: "blue", ink: "blue" },
    { word: "red", ink: "red" },
    { word: "blue", ink: "red" },
    { word: "red", ink: "blue" },
    { word: "blue", ink: "blue" },
    { word: "red", ink: "blue" },
  ]
  for (let i = set.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[set[i], set[j]] = [set[j], set[i]]
  }
  return set
}

function mean(xs: number[]) {
  return xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0
}

type Phase = "intro" | "running" | "done"

export function StroopTest() {
  const [phase, setPhase] = useState<Phase>("intro")
  const [trials, setTrials] = useState<Trial[]>([])
  const [index, setIndex] = useState(0)
  const [answers, setAnswers] = useState<Answer[]>([])
  const [miss, setMiss] = useState(false)
  const shownAt = useRef(0)

  const start = useCallback(() => {
    setTrials(makeTrials())
    setIndex(0)
    setAnswers([])
    setPhase("running")
  }, [])

  // Stamp the moment each word appears, after paint.
  useEffect(() => {
    if (phase !== "running") return
    const raf = requestAnimationFrame(() => {
      shownAt.current = performance.now()
    })
    return () => cancelAnimationFrame(raf)
  }, [phase, index])

  const respond = useCallback(
    (choice: Ink) => {
      if (phase !== "running") return
      const trial = trials[index]
      const ms = performance.now() - shownAt.current
      const correct = choice === trial.ink
      setMiss(!correct)
      const next = [...answers, { congruent: trial.word === trial.ink, ms, correct }]
      setAnswers(next)
      if (index + 1 >= TRIALS) setPhase("done")
      else setIndex(index + 1)
    },
    [phase, trials, index, answers]
  )

  // Keyboard: B for blue, R for red.
  useEffect(() => {
    if (phase !== "running") return
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === "b") respond("blue")
      if (k === "r") respond("red")
    }
    window.addEventListener("keydown", onKey)
    return () => window.removeEventListener("keydown", onKey)
  }, [phase, respond])

  const trial = trials[index]
  const matched = answers.filter((a) => a.congruent && a.correct).map((a) => a.ms)
  const mismatched = answers.filter((a) => !a.congruent && a.correct).map((a) => a.ms)
  const cost = Math.round(mean(mismatched) - mean(matched))
  const errors = answers.filter((a) => !a.correct).length
  const errorsOnMismatch = answers.filter((a) => !a.correct && !a.congruent).length

  return (
    <div className="stroop-panel liquid-glass" aria-labelledby="stroop-title">
      <div className="stroop-head">
        <p id="stroop-title" className="stroop-kicker">
          {phase === "done" ? "Your hesitation" : "Name the ink, not the word"}
        </p>
        {phase === "running" && (
          <p className="stroop-count" aria-live="polite">
            {index + 1}/{TRIALS}
          </p>
        )}
      </div>

      <div className="stroop-stage">
        {phase === "intro" && (
          <>
            <p className="stroop-word" aria-hidden="true">
              <span style={{ color: INK_HEX.red }}>BLUE</span>
            </p>
            <p className="stroop-copy">
              Six words in blue or red ink. Press the ink color. About ten
              seconds.
            </p>
          </>
        )}

        {phase === "running" && trial && (
          <p
            key={index}
            className="stroop-word"
            style={{ color: INK_HEX[trial.ink] }}
            aria-label={`The word ${trial.word.toUpperCase()}. Which ink color is it in?`}
          >
            {trial.word.toUpperCase()}
          </p>
        )}

        {phase === "done" && (
          <div role="status" aria-live="polite" className="contents">
            {cost > 0 && mismatched.length && matched.length ? (
              <>
                <p className="stroop-number">
                  +{cost}
                  <span>ms</span>
                </p>
                <p className="stroop-copy">
                  Slower when the word and its color disagreed
                  {errorsOnMismatch
                    ? `, with ${errorsOnMismatch === 1 ? "one wrong pick" : `${errorsOnMismatch} wrong picks`}`
                    : ""}
                  . A red &ldquo;Save&rdquo; does the same to your users.
                </p>
              </>
            ) : (
              <>
                <p className="stroop-number stroop-number-small">No slowdown</p>
                <p className="stroop-copy">
                  {errors
                    ? `But ${errors === 1 ? "one pick was" : `${errors} picks were`} wrong. Mixed cues cause mistakes as well as pauses.`
                    : "Six words is a small sample. Try again, or scan a real screen."}
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <div className="stroop-controls">
        {phase === "running" ? (
          (["blue", "red"] as Ink[]).map((c) => (
            <button key={c} type="button" className="stroop-answer" onClick={() => respond(c)}>
              <span className="stroop-swatch" style={{ background: INK_HEX[c] }} aria-hidden="true" />
              {c === "blue" ? "Blue" : "Red"}
              <kbd>{c === "blue" ? "B" : "R"}</kbd>
            </button>
          ))
        ) : (
          <button type="button" className="stroop-start" onClick={start}>
            {phase === "intro" ? "Take the 10-second test" : "Run it again"}
          </button>
        )}
      </div>
      {phase === "running" && miss && (
        <p className="sr-only" aria-live="assertive">
          Wrong color
        </p>
      )}
    </div>
  )
}
