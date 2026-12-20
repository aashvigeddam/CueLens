"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ArrowDown, Menu, X } from "lucide-react"
import { LogoMark } from "@/components/ui/logo-mark"
import { TransitionLink } from "@/components/page-transition"
import { BrainExplorer } from "@/components/brain-explorer"
import { brainTarget } from "@/lib/brain"

type Explore = "closed" | "zooming" | "open" | "closing"

const ZOOM_MS = 1000 // keep in sync with .hero-media transition
const HANDOFF_MS = 620 // when the 3D brain may start fading in
const FADE_MS = 450 // keep in sync with .explorer transition

function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}

/** Finds the red brain in the current video frame and returns it in viewport px. */
function locateBrain(video: HTMLVideoElement) {
  const vw = video.videoWidth
  const vh = video.videoHeight
  if (!vw || !vh) return null
  const SW = 160
  const SH = Math.round((SW * vh) / vw)
  const c = document.createElement("canvas")
  c.width = SW
  c.height = SH
  const ctx = c.getContext("2d", { willReadFrequently: true })
  if (!ctx) return null
  try {
    ctx.drawImage(video, 0, 0, SW, SH)
  } catch {
    return null
  }
  const px = ctx.getImageData(0, 0, SW, SH).data
  let n = 0
  let sx = 0
  let sy = 0
  let minX = SW
  let maxX = 0
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const i = (y * SW + x) * 4
      const r = px[i]
      const g = px[i + 1]
      const b = px[i + 2]
      if (r > 150 && r - g > 80 && r - b > 40) {
        n++
        sx += x
        sy += y
        if (x < minX) minX = x
        if (x > maxX) maxX = x
      }
    }
  }
  if (n < 40) return null

  // Map sample coords to the screen, honoring object-fit: cover + object-position.
  const rect = video.getBoundingClientRect()
  const k = Math.max(rect.width / vw, rect.height / vh)
  const [opx, opy] = getComputedStyle(video)
    .objectPosition.split(" ")
    .map((v) => (v.endsWith("%") ? parseFloat(v) / 100 : 0.5))
  const offX = (rect.width - vw * k) * opx
  const offY = (rect.height - vh * k) * opy
  const toScreen = vw / SW
  return {
    x: rect.left + offX + (sx / n) * toScreen * k,
    y: rect.top + offY + (sy / n) * toScreen * k,
    width: (maxX - minX + 1) * toScreen * k,
  }
}

export function Hero() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [explore, setExplore] = useState<Explore>("closed")
  const [ready, setReady] = useState(false)
  const [handoff, setHandoff] = useState(false)
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const timers = useRef<number[]>([])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }

  // Background video: hold the first frame under reduced motion.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      if (mq.matches || explore !== "closed") v.pause()
      else v.play().catch(() => {})
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [explore])

  // Fetch the 3D model while the visitor reads the hero.
  useEffect(() => {
    const id = window.setTimeout(() => {
      import("@/components/brain-stage").then((m) => m.preloadBrain())
    }, 1500)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => () => timers.current.forEach(clearTimeout), [])

  // Lock page scroll while the explorer is up.
  useEffect(() => {
    if (explore === "closed") return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = prev
    }
  }, [explore])

  const visible = (explore === "zooming" || explore === "open") && handoff && ready

  useEffect(() => {
    if (explore === "zooming" && visible) later(() => setExplore("open"), FADE_MS)
  }, [explore, visible])

  const open = useCallback((animate: boolean) => {
    setMenuOpen(false)
    setReady(false)
    timers.current.forEach(clearTimeout)
    timers.current = []
    const media = mediaRef.current
    const video = videoRef.current
    if (animate && media && video && !reducedMotion()) {
      video.pause()
      const brain = locateBrain(video) ?? (() => {
        const r = video.getBoundingClientRect()
        return { x: r.left + r.width * 0.62, y: r.top + r.height * 0.32, width: r.width * 0.22 }
      })()
      const target = brainTarget(window.innerWidth, window.innerHeight)
      const scale = Math.min(5, Math.max(1.3, target.width / brain.width))
      const box = media.getBoundingClientRect()
      media.style.transformOrigin = `${brain.x - box.left}px ${brain.y - box.top}px`
      media.style.transform = `translate(${target.cx - brain.x}px, ${target.cy - brain.y}px) scale(${scale})`
      setHandoff(false)
      later(() => setHandoff(true), HANDOFF_MS)
    } else {
      setHandoff(true)
    }
    setExplore("zooming")
  }, [])

  const finishClose = useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setExplore("closing")
    setHandoff(false)
    const media = mediaRef.current
    if (media) media.style.transform = ""
    later(() => {
      setExplore("closed")
      if (media) media.style.transformOrigin = ""
      triggerRef.current?.focus({ preventScroll: true })
    }, reducedMotion() ? FADE_MS : ZOOM_MS)
  }, [])

  // History: #brain opens the explorer, Back closes it.
  const startExplore = useCallback(() => {
    if (location.hash !== "#brain") history.pushState({ brain: true }, "", "#brain")
    open(true)
  }, [open])

  const requestClose = useCallback(() => {
    if (history.state?.brain) history.back()
    else {
      history.replaceState(null, "", location.pathname + location.search)
      finishClose()
    }
  }, [finishClose])

  useEffect(() => {
    function onPop() {
      if (location.hash === "#brain") open(false)
      else finishClose()
    }
    window.addEventListener("popstate", onPop)
    if (location.hash === "#brain") open(false)
    return () => window.removeEventListener("popstate", onPop)
  }, [open, finishClose])

  const onReady = useCallback(() => setReady(true), [])

  const nav = [
    { label: "Scan", href: "#scan" },
    { label: "Try the test", href: "/test" },
  ]

  return (
    <section id="top" className={`hero ${explore !== "closed" && explore !== "closing" ? "is-exploring" : ""}`}>
      <div ref={mediaRef} className="hero-media" aria-hidden="true">
        <video
          ref={videoRef}
          className="hero-video"
          src="/hero/brain-head.mp4"
          poster="/hero/brain-head-poster.jpg"
          autoPlay
          loop
          muted
          playsInline
        />
        <div className="hero-scrim" />
      </div>

      <nav className="hero-nav" aria-label="Primary">
        <a href="#top" className="flex items-center gap-2.5" aria-label="CueLens home">
          <LogoMark className="size-9" />
          <span className="hero-wordmark">CueLens</span>
        </a>

        <div className="liquid-glass hero-nav-pill">
          {nav.map((l) =>
            l.href.startsWith("/") ? (
              <TransitionLink key={l.label} href={l.href}>
                {l.label}
              </TransitionLink>
            ) : (
              <a key={l.label} href={l.href}>
                {l.label}
              </a>
            ),
          )}
          <button type="button" onClick={startExplore}>
            Brain map
          </button>
        </div>

        <span className="hidden md:block md:w-[140px]" aria-hidden="true" />

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="liquid-glass hero-menu-btn"
        >
          <Menu className={`hero-menu-icon ${menuOpen ? "rotate-90 scale-0 opacity-0" : ""}`} />
          <X className={`hero-menu-icon ${menuOpen ? "" : "-rotate-90 scale-0 opacity-0"}`} />
        </button>
      </nav>

      <div className={`hero-menu ${menuOpen ? "is-open" : ""}`} aria-hidden={!menuOpen}>
        <div className="hero-menu-links">
          {nav.map((l) =>
            l.href.startsWith("/") ? (
              <TransitionLink key={l.label} href={l.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
                {l.label}
              </TransitionLink>
            ) : (
              <a key={l.label} href={l.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
                {l.label}
              </a>
            ),
          )}
          <button type="button" tabIndex={menuOpen ? 0 : -1} onClick={startExplore}>
            Brain map
          </button>
        </div>
      </div>

      <div className={`hero-body ${menuOpen ? "menu-open" : ""}`}>
        <div className="hero-copy">
          <h1 className="hero-title">
            Find where your UI
            <br />
            sends mixed signals.
          </h1>
          <p className="hero-lede">
            CueLens reads a screenshot and flags the spots where a label, a color, or a layout says
            one thing while the rest of the screen says another.
          </p>

          <div className="hero-ctas">
            <a href="#scan" className="pill-primary hero-cta">
              Try CueLens
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            <button ref={triggerRef} type="button" onClick={startExplore} className="pill-glass liquid-glass hero-cta">
              Explore the brain
            </button>
          </div>
        </div>
      </div>

      {explore !== "closed" &&
        createPortal(<BrainExplorer visible={visible} onReady={onReady} onClose={requestClose} />, document.body)}
    </section>
  )
}
