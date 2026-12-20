import { TransitionLink } from "@/components/page-transition"

export function SiteFooter({ className = "" }: { className?: string }) {
  return (
    <footer className={`site-footer ${className}`}>
      <div className="site-footer-inner">
        <span className="site-footer-mark">CueLens</span>
        <p className="site-footer-note">Screenshots are not stored. Review output before using it.</p>
        <nav aria-label="Legal" className="site-footer-links">
          <TransitionLink href="/test">Stroop test</TransitionLink>
          <TransitionLink href="/privacy">Privacy</TransitionLink>
          <TransitionLink href="/terms">Terms</TransitionLink>
        </nav>
      </div>
    </footer>
  )
}
