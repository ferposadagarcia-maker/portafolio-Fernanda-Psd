"use client";

import { useMediaQuery } from "./use-media-query";

/**
 * Tracks `prefers-reduced-motion`, backed by the shared media query hook.
 * Every consumer still gets a single matchMedia listener of its own, but the
 * logic and SSR behavior live in one place.
 */
export function useReducedMotion(): boolean {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
