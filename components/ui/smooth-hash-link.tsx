"use client";

import React from "react";
import { useLenis } from "lenis/react";

type SmoothHashLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement> & {
  href: `#${string}`;
  offset?: number;
  children: React.ReactNode;
};

export function SmoothHashLink({
  href,
  offset = 80,
  children,
  onClick,
  ...props
}: SmoothHashLinkProps) {
  const lenis = useLenis();

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);

    if (event.defaultPrevented) return;

    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();

    const targetId = href.replace("#", "");
    const target =
      targetId.length > 0 ? document.getElementById(targetId) : document.body;

    if (!target) return;

    window.history.pushState(null, "", href);

    if (lenis) {
      lenis.scrollTo(target === document.body ? 0 : target, { offset: -offset });
      return;
    }

    // Fallback if Lenis is not available
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const top =
      target === document.body
        ? 0
        : window.scrollY + target.getBoundingClientRect().top - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: prefersReducedMotion ? "auto" : "smooth" });
  }

  return (
    <a href={href} onClick={handleClick} {...props}>
      {children}
    </a>
  );
}
