"use client"

import { createContext, useCallback, useContext, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

// Page transition: the old page moves up and dims while the new one opens out
// of the button that was clicked, as a box that grows until it fills the
// screen. The box starts filled with the button's own color, so the button
// itself seems to open into the page, then the color fades to show the page.
// Built on the View Transitions API; browsers without it, or with reduced
// motion, just change page.

const VARS = ["--vt-top", "--vt-right", "--vt-bottom", "--vt-left", "--vt-round", "--vt-fill"]

/** Play the transition from `from`'s box while `update` swaps the page.
 *  The box starts in `fill`, or the button's own background if none. */
export function openFrom(
  from: Element | null | undefined,
  update: () => void | Promise<void>,
  fill?: string,
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
  if (reduced || !("startViewTransition" in document)) {
    void update()
    return
  }
  const root = document.documentElement
  const r = from?.getBoundingClientRect()
  if (from && r && r.width && r.height) {
    const cs = getComputedStyle(from)
    root.style.setProperty("--vt-top", `${r.top}px`)
    root.style.setProperty("--vt-right", `${innerWidth - r.right}px`)
    root.style.setProperty("--vt-bottom", `${innerHeight - r.bottom}px`)
    root.style.setProperty("--vt-left", `${r.left}px`)
    // A pill's radius is 9999px; clip-path would keep that round all the way
    // to full screen. Cap it at the button's real corner size.
    const radius = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2)
    root.style.setProperty("--vt-round", `${radius}px`)
    const bg = cs.backgroundColor
    if (fill) root.style.setProperty("--vt-fill", fill)
    else if (bg && bg !== "rgba(0, 0, 0, 0)" && bg !== "transparent") root.style.setProperty("--vt-fill", bg)
  }
  root.classList.add("is-page-transition")
  const vt = document.startViewTransition(async () => {
    await update()
    // Only the new page carries the fill, so it is clipped to the opening box.
    root.classList.add("vt-new")
  })
  vt.finished.finally(() => {
    root.classList.remove("is-page-transition", "vt-new")
    for (const v of VARS) root.style.removeProperty(v)
  })
}

type Navigate = (href: string, from?: Element | null) => void
const Ctx = createContext<Navigate | null>(null)

export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter()
  const pathname = usePathname()
  const resolveRef = useRef<(() => void) | null>(null)

  // The new route has rendered: let the browser snapshot it and animate.
  useEffect(() => {
    const resolve = resolveRef.current
    if (!resolve) return
    resolveRef.current = null
    // Not requestAnimationFrame: the browser pauses rendering during a view
    // transition's update, so rAF would never fire.
    resolve()
  }, [pathname])

  const navigate = useCallback<Navigate>(
    (href, from) => {
      const target = new URL(href, location.href)

      // Same page, new section: the section is the new "page".
      if (target.pathname === location.pathname) {
        const el = target.hash ? document.getElementById(target.hash.slice(1)) : null
        if (!el) {
          router.push(href)
          return
        }
        openFrom(from, () => {
          el.scrollIntoView({ behavior: "instant", block: "start" })
          history.pushState(null, "", target.hash)
        })
        return
      }

      openFrom(
        from,
        () =>
          new Promise<void>((resolve) => {
            resolveRef.current = resolve
            router.push(href)
            // Never hold the page frozen if the route is slow to commit.
            setTimeout(() => {
              if (resolveRef.current === resolve) {
                resolveRef.current = null
                resolve()
              }
            }, 1500)
          }),
      )
    },
    [router],
  )

  return (
    <Ctx.Provider value={navigate}>
      {children}
      <div className="vt-fill" aria-hidden="true" />
    </Ctx.Provider>
  )
}

/** A next/link that plays the transition when it changes page. */
export function TransitionLink({
  href,
  onClick,
  ...rest
}: React.ComponentProps<typeof Link> & { href: string }) {
  const navigate = useContext(Ctx)
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || !navigate) return
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return
        e.preventDefault()
        navigate(href, e.currentTarget)
      }}
    />
  )
}
