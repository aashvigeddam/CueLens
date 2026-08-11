/* eslint-disable @next/next/no-img-element */
// CueLens logo mark: the brand's 3D glass-C render (white background removed,
// trimmed square master at public/cuelens-logo.png). An img, not next/image,
// so it stays a plain inline asset with no layout shift at fixed sizes.

export function LogoMark({ className }: { className?: string }) {
  return (
    <img
      src="/cuelens-logo.png"
      alt=""
      aria-hidden="true"
      className={className}
      draggable={false}
    />
  )
}
