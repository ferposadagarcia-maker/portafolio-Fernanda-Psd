"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import styles from "./pull-chain.module.css";

const MAX_PULL = 90;
const TURN_ON_AT = 60;
const CLICK_PULL = 40;
const DRAG_SLOP = 8;

const BEADS = Array.from({ length: 30 }, (_, index) => 12 + index * 12.6);

interface PullChainProps {
  readonly label: string;
  readonly hint: string;
  readonly hintVisible: boolean;
  readonly on: boolean;
  readonly reducedMotion: boolean;
  readonly onPull: () => void;
}

export function PullChain({
  label,
  hint,
  hintVisible,
  on,
  reducedMotion,
  onPull,
}: PullChainProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const swayRef = useRef<HTMLSpanElement>(null);
  const chainRef = useRef<SVGSVGElement>(null);
  const handleRef = useRef<HTMLSpanElement>(null);
  const arrowRef = useRef<HTMLSpanElement>(null);

  const [keyboardNav, setKeyboardNav] = useState(false);

  const startYRef = useRef(0);
  const pullRef = useRef(0);
  const draggingRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const chainHeightRef = useRef(300);
  const springRef = useRef<gsap.core.Timeline | null>(null);
  const idleSwayRef = useRef<gsap.core.Tween | null>(null);

  const startIdleSway = useCallback(() => {
    const sway = swayRef.current;
    if (!sway || reducedMotion) {
      return;
    }
    idleSwayRef.current?.kill();
    idleSwayRef.current = gsap.fromTo(
      sway,
      { rotation: -1.1 },
      {
        rotation: 1.1,
        duration: 2.4,
        ease: "sine.inOut",
        repeat: -1,
        yoyo: true,
        transformOrigin: "50% 0%",
      }
    );
  }, [reducedMotion]);

  useEffect(() => {
    const sway = swayRef.current;
    startIdleSway();
    return () => {
      idleSwayRef.current?.kill();
      if (sway) {
        gsap.killTweensOf(sway);
      }
    };
  }, [startIdleSway]);

  /* The ring belongs to keyboard focus only: never on mount, pointer or click. */
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Tab" || event.key.startsWith("Arrow")) {
        setKeyboardNav(true);
      }
    };
    const handlePointerDown = () => setKeyboardNav(false);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, []);

  useGSAP(
    () => {
      const arrow = arrowRef.current;
      if (!arrow || !hintVisible || reducedMotion) {
        return;
      }

      gsap.fromTo(
        arrow,
        { y: 0 },
        { y: 4, duration: 0.6, ease: "sine.inOut", repeat: -1, yoyo: true }
      );
    },
    { dependencies: [hintVisible, reducedMotion], scope: rootRef, revertOnUpdate: true }
  );

  useEffect(
    () => () => {
      springRef.current?.kill();
    },
    []
  );

  const releaseSwing = useCallback(() => {
    const sway = swayRef.current;
    if (!sway || reducedMotion) {
      return;
    }
    idleSwayRef.current?.kill();
    gsap.killTweensOf(sway);
    const current = Number(gsap.getProperty(sway, "rotation")) || 0;
    const amplitude = (current >= 0 ? 1 : -1) * Math.max(6, Math.abs(current));
    gsap.fromTo(
      sway,
      { rotation: amplitude },
      {
        rotation: 0,
        duration: 2,
        ease: "elastic.out(1, 0.3)",
        onComplete: startIdleSway,
      }
    );
  }, [reducedMotion, startIdleSway]);

  const applyPull = (distance: number) => {
    const chain = chainRef.current;
    const handle = handleRef.current;
    if (!chain || !handle) {
      return;
    }

    gsap.set(handle, { y: distance });
    gsap.set(chain, {
      scaleY: 1 + distance / chainHeightRef.current,
      transformOrigin: "50% 0%",
    });
  };

  const springBack = () => {
    springRef.current?.kill();
    const chain = chainRef.current;
    const handle = handleRef.current;
    if (!chain || !handle) {
      return;
    }

    releaseSwing();

    if (reducedMotion) {
      applyPull(0);
      return;
    }

    springRef.current = gsap
      .timeline()
      .to(handle, { y: 0, duration: 0.55, ease: "elastic.out(1, 0.45)" }, 0)
      .to(chain, { scaleY: 1, duration: 0.55, ease: "elastic.out(1, 0.45)" }, 0);
  };

  const playPull = (distance: number) => {
    springRef.current?.kill();
    const chain = chainRef.current;
    const handle = handleRef.current;

    releaseSwing();

    if (reducedMotion || !chain || !handle) {
      onPull();
      return;
    }

    const stretched = 1 + distance / chainHeightRef.current;
    springRef.current = gsap
      .timeline()
      .to(handle, { y: distance, duration: 0.12, ease: "power2.out" }, 0)
      .to(chain, { scaleY: stretched, duration: 0.12, ease: "power2.out" }, 0)
      .to(handle, { y: 0, duration: 0.5, ease: "elastic.out(1, 0.5)" }, 0.12)
      .to(chain, { scaleY: 1, duration: 0.5, ease: "elastic.out(1, 0.5)" }, 0.12);

    onPull();
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (on || draggingRef.current) {
      return;
    }
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    springRef.current?.kill();
    idleSwayRef.current?.kill();
    gsap.killTweensOf(swayRef.current);
    startYRef.current = event.clientY;
    pullRef.current = 0;
    draggingRef.current = true;
    pointerIdRef.current = event.pointerId;
    chainHeightRef.current = chainRef.current?.getBoundingClientRect().height || 300;

    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Synthetic events cannot capture a pointer; the click fallback still works.
    }
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!draggingRef.current || event.pointerId !== pointerIdRef.current) {
      return;
    }

    const distance = Math.min(
      MAX_PULL,
      Math.max(0, event.clientY - startYRef.current)
    );
    pullRef.current = distance;
    applyPull(distance);
  };

  const endDrag = (event: ReactPointerEvent<HTMLButtonElement>, cancelled: boolean) => {
    if (!draggingRef.current || event.pointerId !== pointerIdRef.current) {
      return;
    }

    draggingRef.current = false;
    pointerIdRef.current = null;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // Capture may already have been released by the browser.
    }

    const distance = pullRef.current;
    if (distance > DRAG_SLOP) {
      suppressClickRef.current = true;
    }

    if (cancelled) {
      springBack();
      return;
    }

    if (distance >= TURN_ON_AT) {
      playPull(MAX_PULL);
      return;
    }

    springBack();
  };

  const handleClick = () => {
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }

    if (!on) {
      playPull(CLICK_PULL);
    }
  };

  return (
    <div ref={rootRef} className={styles.root}>
      <button
        ref={buttonRef}
        data-entry-chain=""
        data-keyboard-nav={keyboardNav ? "true" : undefined}
        data-on={on ? "true" : "false"}
        type="button"
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={styles.button}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={(event) => endDrag(event, false)}
        onPointerCancel={(event) => endDrag(event, true)}
        onLostPointerCapture={() => {
          if (draggingRef.current) {
            draggingRef.current = false;
            pointerIdRef.current = null;
            springBack();
          }
        }}
        onClick={handleClick}
      >
        <span ref={swayRef} className={styles.sway}>
          <svg
            ref={chainRef}
            className={styles.chain}
            viewBox="0 0 48 400"
            preserveAspectRatio="xMidYMin meet"
            aria-hidden="true"
            focusable="false"
          >
            <defs>
              <radialGradient id="chain-bead" cx="34%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#E8CE92" />
                <stop offset="46%" stopColor="#C29A4E" />
                <stop offset="100%" stopColor="#7A5A28" />
              </radialGradient>
              <linearGradient id="chain-cord" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#3B280B" />
                <stop offset="45%" stopColor="#B88934" />
                <stop offset="100%" stopColor="#3B280B" />
              </linearGradient>
            </defs>
            <circle
              cx="24"
              cy="5"
              r="4"
              fill="none"
              stroke="url(#chain-cord)"
              strokeWidth="2"
            />
            <line
              x1="24"
              y1="8"
              x2="24"
              y2="392"
              stroke="url(#chain-cord)"
              strokeWidth="1.5"
            />
            {BEADS.map((y) => (
              <circle
                key={y}
                cx="24"
                cy={y}
                r="3.6"
                fill="url(#chain-bead)"
                stroke="#3B280B"
                strokeWidth="0.5"
              />
            ))}
            <circle cx="24" cy="392" r="3.4" fill="url(#chain-bead)" />
          </svg>

          <span ref={handleRef} className={styles.handle}>
            <svg viewBox="0 0 64 96" aria-hidden="true" focusable="false">
              <defs>
                <linearGradient id="wood-face" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#E8B36A" />
                  <stop offset="35%" stopColor="#C9863F" />
                  <stop offset="72%" stopColor="#8A4A24" />
                  <stop offset="100%" stopColor="#4A2612" />
                </linearGradient>
                <linearGradient id="wood-cap" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#5F4317" />
                  <stop offset="40%" stopColor="#E8C97F" />
                  <stop offset="100%" stopColor="#6B4A16" />
                </linearGradient>
              </defs>
              <rect
                x="26"
                y="0"
                width="12"
                height="12"
                rx="3"
                fill="url(#wood-cap)"
                stroke="#4A320F"
              />
              <path
                d="M32 9 C45 9 55 23 55 39 C55 57 43 75 32 93 C21 75 9 57 9 39 C9 23 19 9 32 9 Z"
                fill="url(#wood-face)"
                stroke="#4A2612"
                strokeWidth="1.5"
              />
              <path
                d="M23 24 C17 32 17 45 21 56"
                fill="none"
                stroke="#FFF1CE"
                strokeOpacity="0.42"
                strokeWidth="2"
                strokeLinecap="round"
              />
              <path
                d="M40 30 C44 40 43 52 38 62"
                fill="none"
                stroke="#3A1C0C"
                strokeOpacity="0.35"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                className={styles.focusRing}
                d="M32 4 C47 4 59 21 59 39 C59 59 45 78 32 96 C19 78 5 59 5 39 C5 21 17 4 32 4 Z"
                fill="none"
                stroke="var(--color-film-amber)"
                strokeWidth="2"
              />
            </svg>
          </span>
        </span>
      </button>

      <p className={styles.hint} data-visible={hintVisible ? "true" : undefined}>
        <span ref={arrowRef} className={styles.hintArrow} aria-hidden="true" />
        {hint}
      </p>
    </div>
  );
}
