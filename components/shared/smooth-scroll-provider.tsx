"use client";

import Lenis from "lenis";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useReducedMotion } from "@/hooks/use-reduced-motion";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

const LenisContext = createContext<Lenis | null>(null);

/**
 * Single live instance for the whole document.
 *
 * React Strict Mode and Fast Refresh can mount the provider more than once;
 * keeping the instance in module scope lets us destroy the previous one before
 * creating a new one, so two RAF loops never run at the same time.
 */
let activeLenis: Lenis | null = null;

/** Exposes the current instance for future GSAP/ScrollTrigger integration. */
export function getLenis(): Lenis | null {
  return activeLenis;
}

/**
 * Reactive access to the live Lenis instance.
 *
 * The provider creates Lenis in an effect, so a child that reads it during its
 * first render would otherwise get `null` forever. Components that need to
 * stop or resume scrolling (the entry experience) can depend on this value.
 */
export function useLenis(): Lenis | null {
  return useContext(LenisContext);
}

interface SmoothScrollProviderProps {
  children: ReactNode;
}

/**
 * Global Lenis integration for the Next.js App Router.
 *
 * - Disabled entirely when `prefers-reduced-motion: reduce` is active.
 * - Wheel smoothing only: touch devices keep their native scroll.
 * - Same-page anchors are intercepted so Lenis can apply the fixed-header
 *   offset instead of hiding the target below the navigation.
 * - The instance and every listener are destroyed on unmount.
 */
export function SmoothScrollProvider({ children }: SmoothScrollProviderProps) {
  const prefersReducedMotion = useReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    // Read the media query directly as well: the hook starts as `false` during
    // SSR and hydration, and motion should never initialise for reduced-motion
    // users, not even for a single frame.
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) {
      setLenis(null);
      return;
    }

    activeLenis?.destroy();

    const instance = new Lenis({
      autoRaf: true,
      smoothWheel: true,
      syncTouch: false,
      allowNestedScroll: true,
    });

    activeLenis = instance;
    setLenis(instance);

    const handleAnchorClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const clicked = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!(clicked instanceof HTMLAnchorElement)) {
        return;
      }

      const url = new URL(clicked.href);
      if (
        url.origin !== window.location.origin ||
        url.pathname !== window.location.pathname ||
        !url.hash
      ) {
        return;
      }

      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) {
        return;
      }

      event.preventDefault();
      window.history.pushState(null, "", url.hash);

      const headerHeight =
        document.querySelector("header")?.getBoundingClientRect().height ?? 0;
      // Sections already declare `scroll-mt-*` for native/fallback jumps, and
      // Lenis subtracts that margin too. Subtract it from our own offset so the
      // target ends up exactly `header + 24px` below the viewport top.
      const scrollMargin =
        Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      const offset = scrollMargin - (headerHeight + 24);

      instance.scrollTo(target, { offset });
    };

    document.addEventListener("click", handleAnchorClick);

    return () => {
      document.removeEventListener("click", handleAnchorClick);
      instance.destroy();

      if (activeLenis === instance) {
        activeLenis = null;
      }

      setLenis(null);
    };
  }, [prefersReducedMotion]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
