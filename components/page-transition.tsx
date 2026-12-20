"use client"

import { createContext, useCallback, useContext, useEffect, useRef } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"

// Clip-reveal page transition: the old page slides up while the new one opens
// out of a small box until it fills the screen. Built on the View Transitions
// API; browsers without it (or with reduced motion) just navigate.

type Navigate = (href: string) => void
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
    (href) => {
      const target = new URL(href, location.href)
      const samePage = target.pathname === location.pathname
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
      const canAnimate = !reduced && "startViewTransition" in document

      // Same page, new section ("Try CueLens", "Scan"): the section is the
      // new "page". Swap the viewport inside a view transition so the current
      // view slides up and the section opens out of the box.
      if (samePage) {
        const el = target.hash ? document.getElementById(target.hash.slice(1)) : null
        if (!el) {
          router.push(href)
          return
        }
        const jump = () => {
          el.scrollIntoView({ behavior: "instant", block: "start" })
          history.pushState(null, "", target.hash)
        }
        if (canAnimate) document.startViewTransition(jump)
        else jump()
        return
      }

      if (!canAnimate) {
        router.push(href)
        return
      }
      document.documentElement.classList.add("is-page-transition")
      const vt = document.startViewTransition(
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
      vt.finished.finally(() => document.documentElement.classList.remove("is-page-transition"))
    },
    [router],
  )

  return <Ctx.Provider value={navigate}>{children}</Ctx.Provider>
}

/** A next/link that plays the clip-reveal when it changes page. */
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
        navigate(href)
      }}
    />
  )
}
