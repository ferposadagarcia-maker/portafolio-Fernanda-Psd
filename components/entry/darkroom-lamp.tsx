"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./darkroom-lamp.module.css";

interface DarkroomLampProps {
  readonly on: boolean;
  readonly label: string;
  readonly reducedMotion: boolean;
}

export function DarkroomLamp({ on, label, reducedMotion }: DarkroomLampProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLSpanElement>(null);
  const coneRef = useRef<HTMLSpanElement>(null);
  const glassRef = useRef<HTMLSpanElement>(null);

  useGSAP(
    () => {
      const root = rootRef.current;
      const glow = glowRef.current;
      const cone = coneRef.current;
      const glass = glassRef.current;
      if (!root || !glow || !cone || !glass) {
        return;
      }

      gsap.to(root, {
        opacity: on ? 1 : 0.06,
        duration: reducedMotion ? 0 : on ? 0.12 : 0.3,
        ease: "power2.out",
      });

      if (reducedMotion) {
        gsap.set([glow, cone], { opacity: on ? 1 : 0 });
        gsap.set(glass, { opacity: on ? 1 : 0.1 });
        return;
      }

      if (!on) {
        gsap.to([glow, cone], { opacity: 0, duration: 0.25, ease: "power2.out" });
        gsap.to(glass, { opacity: 0.1, duration: 0.25, ease: "power2.out" });
        return;
      }

      /* About 700 ms of feeble strikes before the tube settles into a steady red. */
      const timeline = gsap.timeline();
      timeline
        .fromTo(glass, { opacity: 0.08 }, { opacity: 1, duration: 0.09, ease: "none" }, 0)
        .fromTo(glow, { opacity: 0.08 }, { opacity: 0.95, duration: 0.09, ease: "none" }, 0);

      for (let pulse = 0; pulse < 3; pulse += 1) {
        const at = 0.09 + pulse * 0.15;
        timeline
          .to(glass, { opacity: 0.1, duration: 0.07, ease: "none" }, at)
          .to(glass, { opacity: 1, duration: 0.08, ease: "none" }, at + 0.07)
          .to(glow, { opacity: 0.08, duration: 0.07, ease: "none" }, at)
          .to(glow, { opacity: 0.95, duration: 0.08, ease: "none" }, at + 0.07);
      }

      timeline
        .to(glass, { opacity: 0.25, duration: 0.07, ease: "none" }, 0.54)
        .to(glass, { opacity: 1, duration: 0.1, ease: "power2.out" }, 0.61)
        .to(glow, { opacity: 0.12, duration: 0.07, ease: "none" }, 0.54)
        .to(glow, { opacity: 1, duration: 0.1, ease: "power2.out" }, 0.61)
        .to(cone, { opacity: 0.85, duration: 0.25, ease: "power2.out" }, 0.45);
    },
    { dependencies: [on, reducedMotion], scope: rootRef, revertOnUpdate: true }
  );

  return (
    <div ref={rootRef} data-on={on ? "true" : "false"} className={styles.root}>
      <span ref={coneRef} className={styles.cone} aria-hidden="true" />
      <span ref={glowRef} className={styles.glow} aria-hidden="true" />

      <div className={styles.bezel}>
        <span className={`${styles.screw} ${styles.screwLeft}`} aria-hidden="true" />
        <span className={`${styles.screw} ${styles.screwRight}`} aria-hidden="true" />

        <div className={styles.recess}>
          <span ref={glassRef} className={styles.glassFace} aria-hidden="true" />
          <span className={styles.label}>{label}</span>
        </div>

        <span className={styles.chainPort} aria-hidden="true" />
      </div>
    </div>
  );
}
