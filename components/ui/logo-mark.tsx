// CueLens logo mark: a pinky-coral squircle with the C-lens monogram in cream.
// The C is the lens ring, its lower terminal runs into the magnifier handle,
// and the dot in the C's mouth is the cue caught at the lens opening.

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
        <linearGradient id="cuelens-bg" x1="8" y1="4" x2="56" y2="60">
          <stop offset="0" stopColor="#F0666E" />
          <stop offset="1" stopColor="#C74458" />
        </linearGradient>
      </defs>

      {/* Coral squircle */}
      <rect x="2" y="2" width="60" height="60" rx="18" fill="url(#cuelens-bg)" />
      {/* Soft top sheen */}
      <path
        d="M12 6 h40 a10 10 0 0 1 8 5 c-14 4.5 -42 4.5 -56 0 a10 10 0 0 1 8 -5 Z"
        fill="rgba(255,255,255,0.28)"
      />

      {/* The C: lens ring, mouth open right */}
      <path
        d="M41.6 18.2 A15.5 15.5 0 1 0 41.6 37.8"
        stroke="#FFF6EE"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Handle: lower terminal extends into the grip */}
      <path
        d="M41.8 39.8 L50.5 48.5"
        stroke="#FFF6EE"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Cue dot in the C's mouth */}
      <circle cx="46.5" cy="28" r="4.4" fill="#FFF6EE" />
    </svg>
  )
}
