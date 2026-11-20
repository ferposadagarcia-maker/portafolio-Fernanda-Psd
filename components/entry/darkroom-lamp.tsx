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

  useGSAP(
    () => {
      const root = rootRef.current;
      const glow = glowRef.current;
      const cone = coneRef.current;
      if (!root || !glow || !cone) {
        return;
      }

      if (reducedMotion) {
        gsap.set(root, { opacity: on ? 1 : 0.06 });
        gsap.set([glow, cone], { opacity: on ? 1 : 0 });
        return;
      }

      gsap.to(root, {
        opacity: on ? 1 : 0.06,
        duration: on ? 0.12 : 0.3,
        ease: "power2.out",
      });

      if (!on) {
        gsap.to([glow, cone], { opacity: 0, duration: 0.25 });
        return;
      }

      /* About 700 ms of feeble strikes before the tube settles into a steady red. */
      const timeline = gsap.timeline();
      timeline.fromTo(
        glow,
        { opacity: 0.08 },
        { opacity: 0.95, duration: 0.09, ease: "none" }
      );

      for (let pulse = 0; pulse < 3; pulse += 1) {
        timeline
          .to(glow, { opacity: 0.08, duration: 0.07, ease: "none" })
          .to(glow, { opacity: 0.95, duration: 0.08, ease: "none" });
      }

      timeline
        .to(glow, { opacity: 0.12, duration: 0.07, ease: "none" })
        .to(glow, { opacity: 1, duration: 0.1, ease: "power2.out" })
        .to(cone, { opacity: 0.85, duration: 0.25, ease: "power2.out" }, 0.45);
    },
    { dependencies: [on, reducedMotion], scope: rootRef, revertOnUpdate: true }
  );

  return (
    <div ref={rootRef} data-on={on ? "true" : "false"} className={styles.root}>
      <span ref={coneRef} className={styles.cone} aria-hidden="true" />
      <span ref={glowRef} className={styles.glow} aria-hidden="true" />
      <span className={`${styles.bracket} ${styles.bracketLeft}`} aria-hidden="true" />
      <span className={`${styles.bracket} ${styles.bracketRight}`} aria-hidden="true" />

      <div className={styles.housing}>
        <div className={styles.glass}>
          <span className={styles.label}>{label}</span>
        </div>
        <span className={styles.chainHole} aria-hidden="true" />
      </div>
    </div>
  );
}
