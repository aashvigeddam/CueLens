import { InteractiveBrain } from "@/components/interactive-brain"

export function BrainSection() {
  return (
    <section id="brain" className="brain-section">
      <div className="brain-grid">
        <div className="brain-copy">
          <h2 className="brain-title">Why a mixed signal costs a beat</h2>
          <p className="brain-text">
            When a word and its color disagree, the brain has to stop one
            reading to act on the other. Psychologists call it the Stroop
            effect. Interfaces trigger it too: a destructive button in a safe
            color, a warning placed after the action it warns about.
          </p>
          <p className="brain-text">
            Open the brain map to see which regions CueLens connects to each
            kind of conflict. It is a teaching metaphor, not anatomy.
          </p>
        </div>
        <InteractiveBrain />
      </div>
    </section>
  )
}
