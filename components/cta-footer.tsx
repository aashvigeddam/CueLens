"use client"

import { useEffect, useRef } from "react"
import { ArrowUpRight } from "lucide-react"
import Hls from "hls.js"

const HLS_SRC =
  "https://stream.mux.com/8wrHPCX2dC3msyYU9ObwqNdm00u3ViXvOSHUMRYSEe5Q.m3u8"

export function CtaFooter() {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    if (Hls.isSupported()) {
      const hls = new Hls()
      hls.loadSource(HLS_SRC)
      hls.attachMedia(video)
      return () => hls.destroy()
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = HLS_SRC
    }
  }, [])

  return (
    <section className="relative overflow-hidden bg-black px-6 py-32 text-center md:px-16 lg:px-24">
      {/* HLS video background */}
      <video
        ref={videoRef}
        autoPlay
        loop
        muted
        playsInline
        className="absolute inset-0 z-0 h-full w-full object-cover"
        aria-hidden="true"
      />

      {/* Top fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 right-0 top-0 z-[1]"
        style={{ height: "200px", background: "linear-gradient(to bottom, black, transparent)" }}
      />
      {/* Bottom fade */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 right-0 z-[1]"
        style={{ height: "200px", background: "linear-gradient(to top, black, transparent)" }}
      />

      {/* Content */}
      <div className="relative z-10">
        <h2
          className="mx-auto mb-4 max-w-3xl text-5xl italic leading-[0.85] tracking-tight text-white md:text-6xl lg:text-7xl"
          style={{ fontFamily: "var(--font-instrument-serif), serif" }}
        >
          Surface UI conflicts before users do.
        </h2>

        <p
          className="mx-auto mb-8 max-w-xl text-sm font-light leading-relaxed text-white/60 md:text-base"
          style={{ fontFamily: "var(--font-barlow), sans-serif" }}
        >
          Run a free cognitive audit on your interface. See what AI&#8209;powered
          UI review can uncover. No commitment, no pressure. Just clarity.
        </p>

        <div className="flex items-center justify-center gap-6">
          <a
            href="#run"
            className="liquid-glass-strong flex items-center gap-2 rounded-full px-6 py-3 text-sm font-medium text-white transition-all hover:bg-white/10"
            style={{ fontFamily: "var(--font-barlow), sans-serif" }}
          >
            Run an Audit
            <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
          </a>
          <a
            href="#limitations"
            className="flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-colors hover:bg-white/90"
            style={{ fontFamily: "var(--font-barlow), sans-serif" }}
          >
            Learn More
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>

        {/* Footer bar */}
        <div
          className="mt-32 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-8 md:flex-row"
          style={{ fontFamily: "var(--font-barlow), sans-serif" }}
        >
          <p className="text-xs font-light text-white/40">
            &copy; 2026 CueLens. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {["Privacy", "Terms", "Contact"].map((link) => (
              <a
                key={link}
                href="#"
                className="text-xs font-light text-white/40 transition-colors hover:text-white/70"
              >
                {link}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
