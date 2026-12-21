// CueLens logo mark: a white triangle and a gold outline of the same
// triangle, slightly out of register. Two signals that should line up and
// don't, drawn with the triangles the landing page's brain is made of.
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 22" className={className} aria-hidden="true" fill="none">
      <path d="M9.5 1 18 16H1Z" fill="#fff" />
      <path d="M14.5 5.2 22.6 20.2H6.4Z" stroke="#f2b94b" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  )
}
