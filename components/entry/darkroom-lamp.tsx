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

  useGSAP(
    () => {
      const root = rootRef.current;
      const glow = glowRef.current;
      if (!root || !glow) {
        return;
      }

      if (reducedMotion) {
        gsap.set(root, { opacity: on ? 1 : 0.06 });
        gsap.set(glow, { opacity: on ? 1 : 0 });
        return;
      }

      gsap.to(root, {
        opacity: on ? 1 : 0.06,
        duration: on ? 0.12 : 0.3,
        ease: "power2.out",
      });

      if (!on) {
        gsap.to(glow, { opacity: 0, duration: 0.25 });
        return;
      }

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
        .to(glow, { opacity: 1, duration: 0.1, ease: "power2.out" });
    },
    { dependencies: [on, reducedMotion], scope: rootRef, revertOnUpdate: true }
  );

  return (
    <div ref={rootRef} data-on={on ? "true" : "false"} className={styles.root}>
      <span ref={glowRef} className={styles.glow} aria-hidden="true" />
      <div className={styles.housing}>
        <div className={styles.glass}>
          <span className={styles.label}>{label}</span>
        </div>
      </div>
    </div>
  );
}
