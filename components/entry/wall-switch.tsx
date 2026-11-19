"use client";

import {
  useEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./wall-switch.module.css";

const DRAG_THRESHOLD = 30;

interface WallSwitchProps {
  readonly on: boolean;
  readonly label: string;
  readonly reducedMotion: boolean;
  readonly onToggle: () => void;
}

export function WallSwitch({ on, label, reducedMotion, onToggle }: WallSwitchProps) {
  const rootRef = useRef<HTMLButtonElement>(null);
  const leverRef = useRef<SVGGElement>(null);
  const reflectionRef = useRef<HTMLSpanElement>(null);
  const startYRef = useRef(0);
  const suppressClickRef = useRef(false);
  const dragResetRef = useRef<number | null>(null);

  useGSAP(
    () => {
      const lever = leverRef.current;
      const reflection = reflectionRef.current;
      if (!lever || !reflection) {
        return;
      }

      if (reducedMotion) {
        gsap.set(lever, { y: on ? -30 : 0, rotation: on ? -4 : 0 });
        gsap.set(reflection, { opacity: on ? 0.5 : 0 });
        return;
      }

      gsap.to(lever, {
        y: on ? -30 : 0,
        rotation: on ? -4 : 0,
        duration: on ? 0.85 : 0.35,
        ease: on ? "elastic.out(1, 0.42)" : "power2.out",
      });
      gsap.to(reflection, {
        opacity: on ? 0.5 : 0,
        duration: on ? 0.9 : 0.25,
        ease: "power2.out",
      });
    },
    { dependencies: [on, reducedMotion], scope: rootRef, revertOnUpdate: true }
  );

  useEffect(
    () => () => {
      if (dragResetRef.current !== null) {
        window.clearTimeout(dragResetRef.current);
      }
    },
    []
  );

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    startYRef.current = event.clientY;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic events cannot capture a pointer; the click fallback still works.
    }
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (on || startYRef.current - event.clientY < DRAG_THRESHOLD) {
      return;
    }

    suppressClickRef.current = true;
    dragResetRef.current = window.setTimeout(() => {
      suppressClickRef.current = false;
      dragResetRef.current = null;
    }, 0);
    onToggle();
  };

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    onToggle();
  };

  return (
    <button
      ref={rootRef}
      data-entry-switch=""
      data-on={on ? "true" : "false"}
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className={styles.button}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => {
        startYRef.current = 0;
      }}
      onClick={handleClick}
    >
      <svg
        viewBox="0 0 120 220"
        className={styles.plate}
        aria-hidden="true"
        focusable="false"
      >
        <defs>
          <linearGradient id="brass-face" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#5F4317" />
            <stop offset="18%" stopColor="#C79B45" />
            <stop offset="42%" stopColor="#F1D99E" />
            <stop offset="64%" stopColor="#A87A2C" />
            <stop offset="100%" stopColor="#4A320F" />
          </linearGradient>
          <linearGradient id="brass-edge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5E2B2" stopOpacity="0.75" />
            <stop offset="50%" stopColor="#6B4A16" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#2E1E08" stopOpacity="0.85" />
          </linearGradient>
          <linearGradient id="lever-face" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#6C4A17" />
            <stop offset="38%" stopColor="#E8C97F" />
            <stop offset="70%" stopColor="#B88934" />
            <stop offset="100%" stopColor="#4A320F" />
          </linearGradient>
          <radialGradient id="screw-head" cx="35%" cy="30%" r="75%">
            <stop offset="0%" stopColor="#F7E5B8" />
            <stop offset="60%" stopColor="#B88934" />
            <stop offset="100%" stopColor="#4A320F" />
          </radialGradient>
        </defs>

        <rect
          x="8"
          y="8"
          width="104"
          height="204"
          rx="10"
          fill="url(#brass-face)"
          stroke="url(#brass-edge)"
          strokeWidth="3"
        />
        <rect
          x="14"
          y="14"
          width="92"
          height="192"
          rx="7"
          fill="none"
          stroke="#F8E7BC"
          strokeOpacity="0.45"
          strokeWidth="1"
        />
        <rect
          x="18"
          y="18"
          width="84"
          height="184"
          rx="5"
          fill="none"
          stroke="#3B280B"
          strokeOpacity="0.55"
          strokeWidth="1"
        />

        {Array.from({ length: 26 }, (_, index) => (
          <line
            key={index}
            x1="20"
            x2="100"
            y1={22 + index * 7}
            y2={22 + index * 7}
            stroke="#FFF1CE"
            strokeOpacity="0.055"
            strokeWidth="0.6"
          />
        ))}

        <g transform="translate(26 28) rotate(24)">
          <circle r="7" fill="url(#screw-head)" stroke="#4A320F" strokeWidth="1" />
          <path
            d="M-4 0 H4"
            stroke="#4A320F"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>
        <g transform="translate(94 192) rotate(-18)">
          <circle r="7" fill="url(#screw-head)" stroke="#4A320F" strokeWidth="1" />
          <path
            d="M-4 0 H4"
            stroke="#4A320F"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </g>

        <rect
          x="40"
          y="52"
          width="40"
          height="116"
          rx="20"
          fill="#2A1B08"
          stroke="#C79B45"
          strokeOpacity="0.6"
          strokeWidth="1.5"
        />
        <rect x="46" y="58" width="28" height="104" rx="14" fill="#0A0505" />
        <path
          d="M52 66 V154"
          stroke="#F8E7BC"
          strokeOpacity="0.12"
          strokeWidth="1"
          strokeLinecap="round"
        />

        <g ref={leverRef} className={styles.lever}>
          <rect
            x="54"
            y="92"
            width="12"
            height="74"
            rx="6"
            fill="url(#lever-face)"
            stroke="#4A320F"
            strokeWidth="1"
          />
          <ellipse
            cx="60"
            cy="92"
            rx="13"
            ry="16"
            fill="url(#lever-face)"
            stroke="#6B4A16"
            strokeWidth="1.5"
          />
          <path
            d="M55 87 Q60 82 65 87"
            fill="none"
            stroke="#FFF1CE"
            strokeOpacity="0.55"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </g>
      </svg>

      <span ref={reflectionRef} className={styles.reflection} aria-hidden="true" />
    </button>
  );
}
