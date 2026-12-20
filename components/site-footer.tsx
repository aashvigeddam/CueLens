import Link from "next/link"

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <span className="site-footer-mark">CueLens</span>
        <p className="site-footer-note">Screenshots are not stored. Review output before using it.</p>
        <nav aria-label="Legal" className="site-footer-links">
          <Link href="/test">Stroop test</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  )
}
