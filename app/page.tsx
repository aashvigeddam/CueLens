import { SiteFooter } from "@/components/site-footer"
import { Hero } from "@/components/hero"

export default function Page() {
  return (
    <div className="relative min-h-svh overflow-x-clip" style={{ background: "var(--bg)" }}>
      <main>
        <Hero />
      </main>
      <SiteFooter className="home-footer" />
    </div>
  )
}
