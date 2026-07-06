// CueLens logo mark: a monogram C that is also the magnifying lens.
// One thick C stroke forms the lens ring, its lower terminal extends into the
// magnifier handle, and a coral focus dot sits in the C's mouth: the cue
// caught at the lens opening. Inline SVG, no background tile, so it sits
// directly in the glass header.

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role="img"
      aria-hidden="true"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="cuelens-c" x1="14" y1="12" x2="52" y2="52">
          <stop offset="0" stopColor="#C0562E" />
          <stop offset="1" stopColor="#7A2621" />
        </linearGradient>
        <radialGradient id="cuelens-glass" cx="0.35" cy="0.28" r="0.95">
          <stop offset="0" stopColor="#FFFDF8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#F4C9A8" stopOpacity="0.35" />
        </radialGradient>
      </defs>

      {/* Glass inside the lens */}
      <circle cx="29" cy="27" r="14" fill="url(#cuelens-glass)" />

      {/* The C: lens ring with its mouth open to the right */}
      <path
        d="M42.4 16.5 A17 17 0 1 0 42.4 37.5"
        stroke="url(#cuelens-c)"
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* Handle: the C's lower terminal extends into the magnifier grip */}
      <path
        d="M42.5 39.5 L52.5 49.5"
        stroke="url(#cuelens-c)"
        strokeWidth="7.5"
        strokeLinecap="round"
      />

      {/* Coral cue dot held in the C's mouth */}
      <circle cx="48" cy="27" r="4.6" fill="#E85D4F" />
      <circle cx="46.4" cy="25.4" r="1.4" fill="rgba(255,253,248,0.9)" />

      {/* Lens highlight */}
      <path
        d="M20.5 20 a13.5 13.5 0 0 1 7.5 -5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
