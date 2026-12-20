"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { ArrowRight, Menu, X } from "lucide-react"
import { LogoMark } from "@/components/ui/logo-mark"
import { TransitionLink } from "@/components/page-transition"
import { BrainExplorer } from "@/components/brain-explorer"
import { closeupTarget, yawAt } from "@/lib/brain"

// closed → zooming (video scales up onto the brain) → open (person fades,
// 3D brain stays) → leaving (brain fades, person returns) → unzooming → closed
type Phase = "closed" | "zooming" | "open" | "leaving" | "unzooming"

const ZOOM_MS = 1000 // keep in sync with .hero-media transition
const FADE_MS = 550 // keep in sync with .closeup / .hero-video transitions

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
  let minX = SW
  let maxX = 0
  let minY = SH
  let maxY = 0
  for (let y = 0; y < SH; y++) {
    for (let x = 0; x < SW; x++) {
      const i = (y * SW + x) * 4
      const r = px[i]
      const g = px[i + 1]
      const b = px[i + 2]
      if (r > 150 && r - g > 80 && r - b > 25) {
        n++
        if (x < minX) minX = x
        if (x > maxX) maxX = x
        if (y < minY) minY = y
        if (y > maxY) maxY = y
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
    x: rect.left + offX + ((minX + maxX + 1) / 2) * toScreen * k,
    y: rect.top + offY + ((minY + maxY + 1) / 2) * toScreen * k,
    height: (maxY - minY + 1) * toScreen * k,
  }
}

export function Hero() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [phase, setPhase] = useState<Phase>("closed")
  const [ready, setReady] = useState(false)
  const [zoomed, setZoomed] = useState(false)
  const [yaw, setYaw] = useState(Math.PI / 4)
  const videoRef = useRef<HTMLVideoElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const timers = useRef<number[]>([])

  const later = (fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms))
  }
  const clearTimers = () => {
    timers.current.forEach(clearTimeout)
    timers.current = []
  }

  // Background video: hold the frame under reduced motion and during the close-up.
  useEffect(() => {
    const v = videoRef.current
    if (!v) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      if (mq.matches || phase !== "closed") v.pause()
      else v.play().catch(() => {})
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [phase])

  // Fetch the 3D model while the visitor reads the hero.
  useEffect(() => {
    const id = window.setTimeout(() => {
      import("@/components/brain-stage").then((m) => m.preloadBrain())
    }, 1500)
    return () => window.clearTimeout(id)
  }, [])

  useEffect(() => () => clearTimers(), [])

  // Lock page scroll during the close-up.
  useEffect(() => {
    if (phase === "closed") return
    const html = document.documentElement
    const prev = html.style.overflow
    html.style.overflow = "hidden"
    return () => {
      html.style.overflow = prev
    }
  }, [phase])

  // Hand-off: once the zoom has landed and the 3D brain has drawn a frame.
  useEffect(() => {
    if (phase === "zooming" && zoomed && ready) setPhase("open")
  }, [phase, zoomed, ready])

  const open = useCallback((animate: boolean) => {
    setMenuOpen(false)
    clearTimers()
    window.scrollTo(0, 0)
    const media = mediaRef.current
    const video = videoRef.current
    if (video) {
      video.pause()
      setYaw(yawAt(video.currentTime))
    }
    setZoomed(false)
    if (animate && media && video && !reducedMotion()) {
      const r = video.getBoundingClientRect()
      const brain = locateBrain(video) ?? { x: r.left + r.width * 0.62, y: r.top + r.height * 0.32, height: r.height * 0.16 }
      const target = closeupTarget(window.innerWidth, window.innerHeight)
      const scale = target.height / brain.height
      const box = media.getBoundingClientRect()
      media.style.transformOrigin = `${brain.x - box.left}px ${brain.y - box.top}px`
      media.style.transform = `translate(${target.cx - brain.x}px, ${target.cy - brain.y}px) scale(${scale})`
      later(() => setZoomed(true), ZOOM_MS)
    } else {
      setZoomed(true)
    }
    setPhase("zooming")
  }, [])

  const finishClose = useCallback(() => {
    clearTimers()
    setPhase("leaving")
    const media = mediaRef.current
    later(() => {
      setPhase("unzooming")
      setReady(false)
      if (media) media.style.transform = ""
      later(() => {
        setPhase("closed")
        if (media) media.style.transformOrigin = ""
        triggerRef.current?.focus({ preventScroll: true })
      }, media?.style.transformOrigin && !reducedMotion() ? ZOOM_MS : 0)
    }, FADE_MS)
  }, [])

  // History: #brain opens the close-up, Back closes it.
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

  const exploring = phase === "zooming" || phase === "open" || phase === "leaving"

  const nav = [
    { label: "Scan", href: "/scan" },
    { label: "Try the test", href: "/test" },
  ]

  return (
    <section id="top" className={`hero ${exploring ? "is-exploring" : ""} ${phase === "open" ? "is-handoff" : ""}`}>
      <div className="hero-backdrop" aria-hidden="true" />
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
          {nav.map((l) => (
            <TransitionLink key={l.label} href={l.href}>
              {l.label}
            </TransitionLink>
          ))}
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
          {nav.map((l) => (
            <TransitionLink key={l.label} href={l.href} tabIndex={menuOpen ? 0 : -1} onClick={() => setMenuOpen(false)}>
              {l.label}
            </TransitionLink>
          ))}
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
            <TransitionLink href="/scan" className="pill-primary hero-cta">
              Try CueLens
              <ArrowRight className="size-4" aria-hidden="true" />
            </TransitionLink>
            <button ref={triggerRef} type="button" onClick={startExplore} className="pill-glass liquid-glass hero-cta">
              Explore the brain
            </button>
          </div>
        </div>
      </div>

      {exploring &&
        createPortal(
          <BrainExplorer visible={phase === "open"} yaw={yaw} onReady={onReady} onClose={requestClose} />,
          document.body,
        )}
    </section>
  )
}
