import { SiteFooter } from "@/components/site-footer"
import { Hero } from "@/components/hero"

export default function Page() {
  return (
    <div className="relative min-h-screen overflow-x-clip" style={{ background: "#0f0d14" }}>
      <main>
        <Hero />
      </main>
      <SiteFooter className="home-footer" />
    </div>
  )
}
