"use client"

import { useEffect, useState } from "react"

// Lazy-initialised so SSR never touches WebGL / three.js
let ShaderComponents: {
  Shader: React.ComponentType<React.PropsWithChildren<{
    style?: React.CSSProperties
    className?: string
  }>>
  Swirl: React.ComponentType<{
    colorA?: string
    colorB?: string
    detail?: number
  }>
  ChromaFlow: React.ComponentType<{
    baseColor?: string
    downColor?: string
    leftColor?: string
    rightColor?: string
    upColor?: string
    momentum?: number
    radius?: number
  }>
  FlutedGlass: React.ComponentType<{
    aberration?: number
    angle?: number
    frequency?: number
    highlight?: number
    highlightSoftness?: number
    lightAngle?: number
    refraction?: number
    shape?: string
    softness?: number
    speed?: number
  }>
  FilmGrain: React.ComponentType<{ strength?: number }>
} | null = null

// ─── CSS fallback — matches the shader stack visually ─────────────────────────
function CssFallbackBackground() {
  return (
    <>
      {/* Animated coral/amber blob layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 20% 30%, rgba(102,123,227,0.18), transparent 65%)," +
            "radial-gradient(ellipse 60% 70% at 80% 70%, rgba(102,123,227,0.14), transparent 60%)," +
            "radial-gradient(ellipse 50% 50% at 50% 10%, rgba(102,123,227,0.20), transparent 60%)",
          animation: "cuelens-drift 8s ease-in-out infinite",
        }}
      />
      {/* Fluted-glass style horizontal blur streak */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            "repeating-linear-gradient(" +
            "91deg," +
            "transparent 0px," +
            "rgba(255,255,255,0.06) 1px," +
            "transparent 2px," +
            "transparent 12px" +
            ")",
        }}
      />
      {/* Film grain overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          backgroundSize: "180px 180px",
        }}
      />
    </>
  )
}

// ─── Real shader stack ─────────────────────────────────────────────────────────
function RealShaderBackground() {
  const { Shader, Swirl, ChromaFlow, FlutedGlass, FilmGrain } = ShaderComponents!
  return (
    <Shader
      className="absolute inset-0"
      style={{ width: "100%", height: "100%" }}
    >
      <Swirl colorA="#ffffff" colorB="#f0f0f0" detail={1.7} />
      <ChromaFlow
        baseColor="#ffffff"
        downColor="#667BE3"
        leftColor="#667BE3"
        rightColor="#667BE3"
        upColor="#DDE3FA"
        momentum={13}
        radius={3.5}
      />
      <FlutedGlass
        aberration={0.61}
        angle={31}
        frequency={8}
        highlight={0.12}
        highlightSoftness={0}
        lightAngle={-90}
        refraction={4}
        shape="rounded"
        softness={1}
        speed={0.15}
      />
      <FilmGrain strength={0.05} />
    </Shader>
  )
}

// ─── Exported component ────────────────────────────────────────────────────────
export function CognitiveShaderBackground() {
  // "ready" flips to "shader" once the dynamic import resolves, or "fallback"
  // if it throws (e.g. WebGL unavailable / SSR).
  const [mode, setMode] = useState<"pending" | "shader" | "fallback">("pending")

  useEffect(() => {
    import("shaders/react")
      .then((mod) => {
        ShaderComponents = {
          Shader: mod.Shader,
          Swirl: mod.Swirl,
          ChromaFlow: mod.ChromaFlow,
          FlutedGlass: mod.FlutedGlass,
          FilmGrain: mod.FilmGrain,
        }
        setMode("shader")
      })
      .catch(() => setMode("fallback"))
  }, [])

  // While pending just show the ivory base (no flash)
  if (mode === "pending") return null

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {mode === "shader" ? <RealShaderBackground /> : <CssFallbackBackground />}
    </div>
  )
}
