// Shared by the hero zoom and the 3D explorer so the zoomed video brain and
// the 3D brain land at the same place and size on screen.

export type BrainRegion = {
  id: string
  name: string
  shortLabel: string
  functionText: string
  productText: string
  /** Anchor in the brain group's local space (model normalized to 1.0).
      With the +PI/2 yaw, +z is the front of the brain (screen right). */
  anchor: [number, number, number]
}

// Educational metaphor, approximate, not anatomy.
export const BRAIN_REGIONS: BrainRegion[] = [
  {
    id: "prefrontal",
    name: "Prefrontal cortex",
    shortLabel: "Attention control",
    functionText: "Holds the goal in mind, focuses attention, and picks the right response.",
    productText:
      "CueLens ties this to screens that ask people to ignore a misleading visual cue and follow the actual meaning.",
    anchor: [0, 0.185, 0.282],
  },
  {
    id: "anterior-cingulate",
    name: "Anterior cingulate cortex",
    shortLabel: "Conflict detection",
    functionText:
      "Notices when two signals compete, like a word meaning one thing while its color suggests another.",
    productText:
      "The closest link to Stroop interference: text, color, hierarchy, or layout sending competing messages.",
    anchor: [0, 0.115, -0.031],
  },
  {
    id: "broca",
    name: "Broca’s area",
    shortLabel: "Language cues",
    functionText: "Processes labels, messages, and interface copy.",
    productText: "CueLens ties this to wording that says one thing while the visuals suggest another.",
    anchor: [0, -0.046, 0.25],
  },
  {
    id: "parietal",
    name: "Parietal lobe",
    shortLabel: "Spatial attention",
    functionText: "Locates information and works out what belongs together on a screen.",
    productText:
      "CueLens ties this to hidden context, separated disclosures, and layouts that make important information easy to miss.",
    anchor: [0, 0.346, -0.094],
  },
  {
    id: "visual",
    name: "Visual cortex",
    shortLabel: "Visual input",
    functionText: "Processes what people see first: color, contrast, shape, spacing, and emphasis.",
    productText:
      "CueLens checks whether the strongest visual signal on a page matches what people are supposed to understand.",
    anchor: [0, 0.115, -0.41],
  },
  {
    id: "hippocampus",
    name: "Hippocampus",
    shortLabel: "Pattern memory",
    functionText: "Supports memory for familiar patterns and learned interface habits.",
    productText: "CueLens ties this to designs that break the patterns people learned from every other interface.",
    anchor: [0, -0.139, -0.188],
  },
  {
    id: "amygdala",
    name: "Amygdala",
    shortLabel: "Salience and threat",
    functionText: "Flags emotionally important or urgent signals.",
    productText:
      "CueLens ties this to warnings, risk cues, and urgent language that is visually overplayed or underplayed.",
    anchor: [0, -0.207, 0.063],
  },
]

export const CAMERA_DISTANCE = 3
export const CAMERA_FOV = 40
const VIEW_HEIGHT_UNITS = 2 * CAMERA_DISTANCE * Math.tan(((CAMERA_FOV / 2) * Math.PI) / 180)

/** Panel width on wide screens; the stage is the rest. */
export const WIDE_MIN = 1024
export const PANEL_REM = 26

/** Where the 3D stage sits in the viewport. */
export function stageRect(vw: number, vh: number) {
  if (vw >= WIDE_MIN) {
    const panel = PANEL_REM * 16
    return { left: 0, top: 0, width: vw - panel, height: vh }
  }
  return { left: 0, top: 0, width: vw, height: Math.round(vh * 0.58) }
}

/** Center and on-screen width of the brain inside the stage. */
export function brainTarget(vw: number, vh: number) {
  const s = stageRect(vw, vh)
  const width = Math.min(s.width * 0.72, s.height * 0.95)
  return { cx: s.left + s.width / 2, cy: s.top + s.height / 2, width }
}

/** Group scale that makes a 1-unit-long brain render `widthPx` wide in a stage `stageH` tall. */
export function scaleForWidth(widthPx: number, stageH: number) {
  return (widthPx / stageH) * VIEW_HEIGHT_UNITS
}
