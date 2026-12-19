"use client"

import { useState } from "react"
import { CircleUserRound, Menu, X } from "lucide-react"

// Built to the "Vibrant Wellness" spec as a reference before adapting it for
// CueLens. Assets are served from /public/hero-preview, not hotlinked.
const VIDEO_SRC = "/hero-preview/hero.mp4"
const AVATARS = [1, 2, 3, 4].map((n) => `/hero-preview/avatar-${n}.jpg`)
const LINKS = ["Home", "Our Approach", "Healing Methods"]

function Logo() {
  return (
    <svg viewBox="0 0 256 256" className="h-8 w-8 md:h-9 md:w-9" fill="white" aria-label="Logo">
      <path d="M 128 128 C 198.692 128 256 185.308 256 256 L 151.883 256 C 149.812 220.307 120.213 192 84 192 C 47.787 192 18.188 220.307 16.117 256 L 0 256 C 0 185.308 57.308 128 128 128 Z M 104.117 0 C 106.188 35.694 135.787 64 172 64 C 208.213 64 237.812 35.694 239.883 0 L 256 0 C 256 70.692 198.692 128 128 128 C 57.308 128 0 70.692 0 0 Z" />
    </svg>
  )
}

// 9 squares in a right-triangle arrangement inside a 20x20 box
const TRIANGLE = [
  [0, 0],
  [0, 6], [6, 6],
  [0, 12], [6, 12], [12, 12],
  [0, 18], [6, 18], [12, 18],
]

function TriangleDots() {
  return (
    <div className="relative h-5 w-5" aria-hidden="true">
      {TRIANGLE.map(([x, y], i) => (
        <span
          key={i}
          className="absolute bg-white/60"
          style={{ left: x, top: y - 0.5, width: 2.5, height: 2.5 }}
        />
      ))}
    </div>
  )
}

function CheckerGrid() {
  return (
    <div className="grid w-fit grid-cols-3 gap-[2px]" aria-hidden="true">
      {Array.from({ length: 9 }).map((_, i) => (
        <span
          key={i}
          className={`h-1 w-1 rounded-[1px] ${i % 2 === 0 ? "bg-white/60" : "bg-white/0"}`}
        />
      ))}
    </div>
  )
}

export default function HeroPreview() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <section className="relative flex h-screen min-h-[100svh] flex-col overflow-hidden bg-[#7f8fd6] text-white">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={VIDEO_SRC}
        autoPlay
        loop
        muted
        playsInline
      />

      {/* Navigation */}
      <nav className="relative z-20 flex items-center justify-between px-5 pt-6 sm:px-8 sm:pt-8 md:px-16 lg:px-20">
        <Logo />

        <div className="liquid-glass hidden items-center gap-8 rounded-full px-8 py-3 md:flex">
          {LINKS.map((l, i) => (
            <a
              key={l}
              href="#"
              className={`text-sm font-medium transition-opacity hover:opacity-100 ${i === 0 ? "text-white" : "text-white/70"}`}
            >
              {l}
            </a>
          ))}
        </div>

        <div className="liquid-glass hidden h-10 w-10 items-center justify-center rounded-full md:flex">
          <CircleUserRound className="h-5 w-5 text-white/80" strokeWidth={1.5} />
        </div>

        <button
          type="button"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          className="liquid-glass relative z-50 flex h-10 w-10 items-center justify-center rounded-full md:hidden"
        >
          <Menu
            className={`absolute h-5 w-5 transition-all duration-300 ${menuOpen ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100"}`}
          />
          <X
            className={`absolute h-5 w-5 transition-all duration-300 ${menuOpen ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0"}`}
          />
        </button>
      </nav>

      {/* Mobile menu overlay */}
      <div
        className={`fixed inset-0 z-10 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl transition-opacity duration-500 ease-out md:hidden ${menuOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
        aria-hidden={!menuOpen}
      >
        <div
          className={`flex flex-col items-center gap-8 transition-transform duration-500 ease-out ${menuOpen ? "translate-y-0" : "-translate-y-8"}`}
        >
          {LINKS.map((l) => (
            <a key={l} href="#" onClick={() => setMenuOpen(false)} className="text-2xl font-medium">
              {l}
            </a>
          ))}
          <div className="flex items-center gap-3">
            <span className="liquid-glass flex h-10 w-10 items-center justify-center rounded-full">
              <CircleUserRound className="h-5 w-5 text-white/80" strokeWidth={1.5} />
            </span>
            <span className="text-sm font-light text-white/60">Account</span>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div
        className={`relative z-10 flex flex-1 flex-col justify-between px-5 pb-8 sm:px-8 sm:pb-10 md:px-16 md:pb-14 lg:px-20 transition-opacity duration-500 ${menuOpen ? "pointer-events-none opacity-0 md:pointer-events-auto md:opacity-100" : "opacity-100"}`}
      >
        <div className="mt-14 max-w-2xl sm:mt-20 md:mt-28">
          <div className="liquid-glass mb-5 inline-flex items-center gap-2.5 rounded-full px-3 py-1.5 sm:mb-6 sm:gap-3 sm:px-4 sm:py-2">
            <div className="flex -space-x-2">
              {AVATARS.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={src}
                  alt=""
                  className="h-5 w-5 rounded-full border-2 border-white/20 object-cover sm:h-6 sm:w-6"
                />
              ))}
            </div>
            <span className="text-xs font-light text-white/80 sm:text-sm">
              our path to natural wellness
            </span>
          </div>

          <h1
            className="text-4xl font-normal leading-[1.05] text-white sm:text-5xl md:text-6xl lg:text-7xl"
            style={{ letterSpacing: "-0.05em" }}
          >
            Heal Your Body
            <br />
            Naturally
          </h1>

          <p className="mt-4 text-sm font-light text-white/70 sm:mt-5 sm:text-base md:text-lg">
            Holistic wellness. Transformative results.
          </p>

          <button
            type="button"
            className="liquid-glass mt-6 rounded-full px-6 py-3 text-sm font-medium text-white transition duration-300 hover:bg-white/10 sm:mt-8 sm:px-7 sm:py-3.5"
          >
            Begin Your Journey
          </button>
        </div>

        <div className="flex items-end gap-6 sm:gap-10 md:gap-16">
          <div className="flex flex-col gap-2">
            <TriangleDots />
            <p className="text-xl font-normal text-white sm:text-2xl md:text-3xl">48 Hours</p>
            <p className="text-xs font-light text-white/60 sm:text-sm">Initial Consultation</p>
          </div>
          <div className="flex flex-col gap-2">
            <CheckerGrid />
            <p className="text-xl font-normal text-white sm:text-2xl md:text-3xl">Initial Consultation</p>
            <p className="text-xs font-light text-white/60 sm:text-sm">Healing Sessions</p>
          </div>
        </div>
      </div>
    </section>
  )
}
