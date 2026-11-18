"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Reads a CSS media query with SSR-safe defaults.
 *
 * Returns `false` on the server and during the first client render, then
 * syncs with the real value once hydrated. This keeps markup deterministic
 * and avoids hydration mismatches.
 */
export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onStoreChange: () => void) => {
      const mediaQueryList = window.matchMedia(query);
      mediaQueryList.addEventListener("change", onStoreChange);

      return () => mediaQueryList.removeEventListener("change", onStoreChange);
    },
    [query]
  );

  const getSnapshot = useCallback(() => window.matchMedia(query).matches, [query]);
  const getServerSnapshot = useCallback(() => false, []);

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
