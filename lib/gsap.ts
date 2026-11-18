"use client";

/**
 * Single entry point for GSAP work.
 *
 * Plugins are NOT registered here. Each client component that needs a plugin
 * must register it at module scope, so the plugin only ships where it is used:
 *
 *   import { gsap, useGSAP } from "@/lib/gsap";
 *   import { ScrollTrigger } from "gsap/ScrollTrigger";
 *   gsap.registerPlugin(ScrollTrigger, useGSAP);
 *
 * Use `useGSAP` with a `scope` so every animation and ScrollTrigger created
 * inside the callback is reverted automatically on unmount. Never target an
 * element that Motion already controls.
 */
export { gsap } from "gsap";
export { useGSAP } from "@gsap/react";
