"use client";

import React from "react";

type SectionScrollLinkProps = {
  targetId?: string;
  offset?: number;
  children: React.ReactNode;
  className?: string;
  ariaLabel?: string;
  updateHash?: boolean;
  style?: React.CSSProperties;
  onMouseEnter?: React.MouseEventHandler<HTMLButtonElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLButtonElement>;
};

let activeScrollFrame: number | null = null;

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function getTargetTop(target: HTMLElement | null, offset: number) {
  if (!target) return 0;

  return Math.max(
    0,
    window.scrollY + target.getBoundingClientRect().top - offset
  );
}

function animateScrollTo(top: number, duration: number) {
  if (activeScrollFrame !== null) {
    window.cancelAnimationFrame(activeScrollFrame);
    activeScrollFrame = null;
  }

  const startY = window.scrollY;
  const distance = top - startY;
  const startTime = window.performance.now();

  function step(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / duration);
    const eased = easeOutCubic(progress);

    window.scrollTo(0, startY + distance * eased);

    if (progress < 1) {
      activeScrollFrame = window.requestAnimationFrame(step);
    } else {
      activeScrollFrame = null;
    }
  }

  activeScrollFrame = window.requestAnimationFrame(step);
}

export function SectionScrollLink({
  targetId,
  offset = 80,
  children,
  className,
  ariaLabel,
  updateHash = true,
  style,
  onMouseEnter,
  onMouseLeave,
}: SectionScrollLinkProps) {
  function handleClick() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const target = targetId ? document.getElementById(targetId) : null;
    const top = targetId ? getTargetTop(target, offset) : 0;

    if (targetId && !target) {
      console.warn(`[SectionScrollLink] Missing target: #${targetId}`);
      return;
    }

    if (updateHash) {
      const hash = targetId ? `#${targetId}` : window.location.pathname;
      window.history.pushState(null, "", hash);
    }

    if (prefersReducedMotion) {
      window.scrollTo(0, top);
      return;
    }

    const distance = Math.abs(top - window.scrollY);
    const duration = Math.min(1100, Math.max(650, distance * 0.45));

    animateScrollTo(top, duration);
  }

  return (
    <button
      type="button"
      className={className}
      aria-label={ariaLabel}
      style={style}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}
