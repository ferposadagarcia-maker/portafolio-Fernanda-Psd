"use client";

import { useEffect, useRef } from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { gsap } from "@/lib/gsap";
import { heroContent } from "@/lib/content/hero";
import styles from "./hero.module.css";

const METER_TICKS = 40;
const LIGHT_TOP = 72;
const DRIFT_POINTS = [
  { x: 0.26, y: 0.3 },
  { x: 0.54, y: 0.64 },
  { x: 0.76, y: 0.36 },
] as const;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function Hero() {
  const { locale } = useLanguage();
  const content = heroContent[locale];
  const prefersReducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const isCompact = useMediaQuery("(max-width: 640px)");

  const sectionRef = useRef<HTMLElement>(null);
  const nameFrameRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const meterTrackRef = useRef<HTMLDivElement>(null);
  const meterMarkerRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const nameFrame = nameFrameRef.current;
    const reticle = reticleRef.current;
    const light = lightRef.current;
    const meterTrack = meterTrackRef.current;
    const meterMarker = meterMarkerRef.current;

    if (!section || !nameFrame || !reticle || !light || !meterTrack || !meterMarker) {
      return;
    }

    const interactive = finePointer && !prefersReducedMotion;
    section.dataset.interactive = interactive ? "true" : "false";
    section.dataset.focused = "false";
    section.dataset.pointer = interactive ? "false" : "static";

    const reticleX = gsap.quickTo(reticle, "x", { duration: 0.35, ease: "power3.out" });
    const reticleY = gsap.quickTo(reticle, "y", { duration: 0.35, ease: "power3.out" });
    const setReticleScale = (scale: number) => {
      gsap.to(reticle, { scale, duration: 0.25, ease: "power2.out", overwrite: "auto" });
    };
    const lightX = gsap.quickTo(light, "x", { duration: 0.55, ease: "power2.out" });
    const lightY = gsap.quickTo(light, "y", { duration: 0.55, ease: "power2.out" });
    const meterX = gsap.quickTo(meterMarker, "x", { duration: 0.3, ease: "power2.out" });

    const localPoint = (ratioX: number, ratioY: number) => {
      const rect = nameFrame.getBoundingClientRect();
      return { x: rect.width * ratioX, y: rect.height * ratioY };
    };

    const setMask = (x: number, y: number) => {
      nameFrame.style.setProperty("--focus-x", `${x}px`);
      nameFrame.style.setProperty("--focus-y", `${y}px`);
    };

    const markerEnd = () => Math.max(0, meterTrack.clientWidth - meterMarker.offsetWidth);

    gsap.set(reticle, { xPercent: -50, yPercent: -50, scale: 1, opacity: 1 });
    gsap.set(light, { xPercent: -50, yPercent: -50 });

    const sectionRect = section.getBoundingClientRect();
    const staticPoint = localPoint(0.5, 0.5);

    if (interactive) {
      gsap.set(light, { x: sectionRect.width / 2, y: LIGHT_TOP });
      gsap.set(meterMarker, { x: markerEnd() / 2 });
    } else {
      gsap.set(reticle, { x: staticPoint.x, y: staticPoint.y });
      setMask(staticPoint.x, staticPoint.y);
      gsap.set(light, { x: sectionRect.width / 2, y: LIGHT_TOP });
      gsap.set(meterMarker, { x: markerEnd() / 2 });
    }

    let driftTimeline: ReturnType<typeof gsap.timeline> | null = null;
    const driftState = { x: staticPoint.x, y: staticPoint.y };
    const applyDrift = () => {
      reticleX(driftState.x);
      reticleY(driftState.y);
      setMask(driftState.x, driftState.y);
    };

    const buildDrift = () => {
      driftTimeline?.kill();
      const points = DRIFT_POINTS.map((point) => localPoint(point.x, point.y));
      const first = points[0];
      gsap.set(driftState, { x: first.x, y: first.y });
      applyDrift();

      if (!interactive) {
        return;
      }

      driftTimeline = gsap.timeline({ repeat: -1, yoyo: true, onUpdate: applyDrift });
      for (let index = 1; index < points.length; index += 1) {
        driftTimeline.to(driftState, {
          x: points[index].x,
          y: points[index].y,
          duration: 2.6,
          ease: "sine.inOut",
        });
      }
    };

    if (interactive) {
      buildDrift();
    }

    let pointerFrame = 0;
    let pointerInside = false;
    let focused = false;
    let pointer = { clientX: 0, clientY: 0 };

    const updatePointer = () => {
      pointerFrame = 0;
      const nameRect = nameFrame.getBoundingClientRect();
      const currentSectionRect = section.getBoundingClientRect();
      const x = pointer.clientX - nameRect.left;
      const y = pointer.clientY - nameRect.top;
      const sectionX = pointer.clientX - currentSectionRect.left;

      reticleX(x);
      reticleY(y);
      setMask(x, y);
      lightX(sectionX);
      lightY(pointer.clientY - currentSectionRect.top);

      if (!isCompact) {
        const ratio = clamp(sectionX / Math.max(1, currentSectionRect.width), 0, 1);
        meterX(ratio * markerEnd());
      }

      const isOnName = x >= 0 && x <= nameRect.width && y >= 0 && y <= nameRect.height;
      if (isOnName !== focused) {
        focused = isOnName;
        section.dataset.focused = focused ? "true" : "false";
        setReticleScale(focused ? 1.15 : 1);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!interactive || event.pointerType === "touch") {
        return;
      }

      pointer = { clientX: event.clientX, clientY: event.clientY };
      if (!pointerInside) {
        pointerInside = true;
        section.dataset.pointer = "true";
        driftTimeline?.pause();
      }
      if (pointerFrame === 0) {
        pointerFrame = window.requestAnimationFrame(updatePointer);
      }
    };

    const handlePointerLeave = () => {
      if (!pointerInside) {
        return;
      }

      pointerInside = false;
      section.dataset.pointer = "false";
      if (focused) {
        focused = false;
        section.dataset.focused = "false";
        setReticleScale(1);
      }
      const rect = section.getBoundingClientRect();
      lightX(rect.width / 2);
      lightY(LIGHT_TOP);
      driftTimeline?.resume();
    };

    const handleResize = () => {
      const rect = section.getBoundingClientRect();
      if (!pointerInside) {
        gsap.set(light, { x: rect.width / 2, y: LIGHT_TOP });
        gsap.set(meterMarker, { x: markerEnd() / 2 });
        if (interactive) {
          buildDrift();
        } else {
          const point = localPoint(0.5, 0.5);
          gsap.set(reticle, { x: point.x, y: point.y });
          setMask(point.x, point.y);
        }
      }
    };

    section.addEventListener("pointermove", handlePointerMove, { passive: true });
    section.addEventListener("pointerleave", handlePointerLeave);
    window.addEventListener("resize", handleResize);

    return () => {
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      if (pointerFrame !== 0) {
        window.cancelAnimationFrame(pointerFrame);
      }
      driftTimeline?.kill();
      gsap.killTweensOf([reticle, light, meterMarker]);
    };
  }, [finePointer, isCompact, locale, prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const reticle = reticleRef.current;
    const flash = flashRef.current;
    if (!reticle || !flash) {
      return;
    }

    let played = false;
    const playIntro = () => {
      if (played) {
        return;
      }
      const root = document.documentElement;
      if (root.dataset.entry !== "complete" || root.dataset.entryReveal !== "revealed") {
        return;
      }

      played = true;
      gsap.fromTo(
        reticle,
        { opacity: 0, scale: 1.6 },
        { opacity: 1, scale: 1, duration: 0.5, ease: "power2.out" }
      );
      gsap.fromTo(
        flash,
        { opacity: 0 },
        { opacity: 0.3, duration: 0.12, ease: "power2.out", yoyo: true, repeat: 1 }
      );
    };

    playIntro();
    const observer = new MutationObserver(playIntro);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-entry", "data-entry-reveal"],
    });

    return () => {
      observer.disconnect();
      gsap.killTweensOf([reticle, flash]);
    };
  }, [prefersReducedMotion]);

  const nameLines = (
    <>
      <span className={styles.nameText}>{content.name[0]}</span>
      <span className={`${styles.nameText} ${styles.accent}`}>{content.name[1]}</span>
    </>
  );

  return (
    <section id="hero" ref={sectionRef} className={styles.hero} aria-labelledby="hero-title">
      <div ref={lightRef} className={styles.light} aria-hidden="true" />

      <span className={`${styles.corner} ${styles.cornerTopLeft}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerTopRight}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerBottomLeft}`} aria-hidden="true" />
      <span className={`${styles.corner} ${styles.cornerBottomRight}`} aria-hidden="true" />

      <span className={`${styles.hud} ${styles.hudTopLeft}`} aria-hidden="true">
        {content.hud.frame}
      </span>
      <span className={`${styles.hud} ${styles.hudTopRight}`} aria-hidden="true">
        {content.hud.focus}
      </span>
      <span className={`${styles.hud} ${styles.hudBottomRight}`} aria-hidden="true">
        {content.hud.scroll}
      </span>

      <div className={styles.content}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>{content.sectionLabel}</p>

          <div ref={nameFrameRef} className={styles.nameFrame}>
            <span className={styles.ghost} aria-hidden="true">
              {nameLines}
            </span>
            <h1 id="hero-title" tabIndex={-1} className={styles.title}>
              {nameLines}
            </h1>
            <span ref={flashRef} className={styles.flash} aria-hidden="true" />
            <div ref={reticleRef} className={styles.reticle} aria-hidden="true">
              <span className={`${styles.tick} ${styles.tickTop}`} />
              <span className={`${styles.tick} ${styles.tickRight}`} />
              <span className={`${styles.tick} ${styles.tickBottom}`} />
              <span className={`${styles.tick} ${styles.tickLeft}`} />
              <span className={styles.dot} />
            </div>
          </div>

          <div className={styles.details}>
            <p className={styles.role}>{content.role}</p>
            <p className={styles.description}>{content.description}</p>
          </div>

          <div className={styles.actions}>
            <a href="#work" className={`${styles.button} ${styles.primary}`}>
              {content.primaryCta}
              <span aria-hidden="true">{content.primaryArrow}</span>
            </a>
            <a href="#contact" className={`${styles.button} ${styles.secondary}`}>
              {content.secondaryCta}
            </a>
          </div>
        </div>
      </div>

      <div className={styles.settings} aria-hidden="true">
        <div ref={meterTrackRef} className={styles.meter}>
          <span ref={meterMarkerRef} className={styles.marker} />
          {Array.from({ length: METER_TICKS }, (_, index) => (
            <span key={index} className={styles.tickMark} />
          ))}
        </div>
        <div className={styles.pairs}>
          {content.settings.map((setting) => (
            <span key={setting.label} className={styles.setting}>
              <span className={styles.value}>{setting.value}</span>
              <span className={styles.label}>{setting.label}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
