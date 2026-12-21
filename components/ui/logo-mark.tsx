// CueLens logo mark: the triangle from the landing page's design, filled with
// the brain's own violet, teal and gold.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 18" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-mark-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c5cff" />
          <stop offset="0.5" stopColor="#33b7d6" />
          <stop offset="1" stopColor="#f2b94b" />
        </linearGradient>
      </defs>
      <path d="M10 0 20 18H0Z" fill="url(#logo-mark-g)" />
    </svg>
  )
}
