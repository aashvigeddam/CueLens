"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowDown, Menu, X } from "lucide-react"
import { LogoMark } from "@/components/ui/logo-mark"
import { StroopTest } from "@/components/stroop-test"

const NAV = [
  { label: "Scan", href: "#scan" },
  { label: "Try the test", href: "#stroop" },
  { label: "Brain map", href: "#brain" },
]

function BackgroundVideo() {
  const ref = useRef<HTMLVideoElement>(null)

  // Respect reduced motion: hold on the first frame instead of looping.
  useEffect(() => {
    const v = ref.current
    if (!v) return
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)")
    const apply = () => {
      if (mq.matches) v.pause()
      else v.play().catch(() => {})
    }
    apply()
    mq.addEventListener("change", apply)
    return () => mq.removeEventListener("change", apply)
  }, [])

  return (
    <>
      <video
        ref={ref}
        className="hero-video"
        src="/hero/brain-head.mp4"
        poster="/hero/brain-head-poster.jpg"
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      />
      <div className="hero-scrim" aria-hidden="true" />
    </>
  )
}

export function Hero() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <section id="top" className="hero">
      <BackgroundVideo />

      <nav className="hero-nav" aria-label="Primary">
        <a href="#top" className="flex items-center gap-2.5" aria-label="CueLens home">
          <LogoMark className="size-9" />
          <span className="hero-wordmark">CueLens</span>
        </a>

        <div className="liquid-glass hero-nav-pill">
          {NAV.map((l) => (
            <a key={l.label} href={l.href}>
              {l.label}
            </a>
          ))}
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
          {NAV.map((l) => (
            <a
              key={l.label}
              href={l.href}
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </a>
          ))}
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
            CueLens reads a screenshot and flags the spots where a label, a
            color, or a layout says one thing while the rest of the screen says
            another.
          </p>

          <div className="hero-ctas">
            <a href="#scan" className="hero-cta">
              Try CueLens
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            <a href="#brain" className="hero-cta-ghost liquid-glass">
              Explore the brain
            </a>
          </div>
        </div>

        <div id="stroop" className="hero-stroop">
          <StroopTest />
        </div>
      </div>
    </section>
  )
}
