// CueLens logo mark: a warm glass lens whose ring is broken top-right by a
// coral cue spark (the noticed signal), with a neural scan curve inside.
// Inline SVG so it stays crisp at any size and inherits no external assets.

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
        <linearGradient id="cuelens-tile" x1="8" y1="4" x2="56" y2="60">
          <stop offset="0" stopColor="#FFFDF8" stopOpacity="0.95" />
          <stop offset="1" stopColor="#F7EAD6" stopOpacity="0.85" />
        </linearGradient>
        <linearGradient id="cuelens-ring" x1="16" y1="14" x2="48" y2="52">
          <stop offset="0" stopColor="#E85D4F" />
          <stop offset="1" stopColor="#9A3418" />
        </linearGradient>
      </defs>

      {/* Glass tile */}
      <rect
        x="2"
        y="2"
        width="60"
        height="60"
        rx="17"
        fill="url(#cuelens-tile)"
        stroke="rgba(192,86,46,0.30)"
        strokeWidth="1.5"
      />
      {/* Tile top highlight */}
      <path
        d="M14 7 h36 a10 10 0 0 1 7 4 c-12 4 -38 4 -50 0 a10 10 0 0 1 7 -4 Z"
        fill="rgba(255,255,255,0.65)"
      />

      {/* Lens ring, broken where the cue spark sits */}
      <path
        d="M42.2 17.9 A17 17 0 1 0 47.9 25"
        stroke="url(#cuelens-ring)"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Cue spark at the ring break */}
      <circle cx="47.5" cy="17.5" r="5" fill="#E85D4F" />
      <circle cx="45.8" cy="15.8" r="1.6" fill="rgba(255,253,248,0.85)" />

      {/* Neural scan curve inside the lens */}
      <path
        d="M23.5 36.5 C27.5 29.5, 31 41, 35.5 33.5 S 41 28.5, 42.5 30"
        stroke="#8F2D2D"
        strokeWidth="3.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
