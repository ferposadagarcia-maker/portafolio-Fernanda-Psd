"use client";

import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { gsap } from "@/lib/gsap";
import { heroContent } from "@/lib/content/hero";
import styles from "./hero.module.css";

const METER_TICKS = 48;
const LIGHT_TOP = 72;
const SHARP_RADIUS = 120;
const BLUR_RADIUS = 420;
const MAX_BLUR = 6;
const HINT_TIMEOUT_MS = 6000;
/* Táctil: la retícula recorre el nombre sola; un toque la lleva a ese punto. */
const DRIFT_MIN_SECONDS = 2.2;
const DRIFT_MAX_SECONDS = 3.4;
const DRIFT_HOLD_SECONDS = 0.9;
const TAP_RESUME_SECONDS = 2.8;

interface TrackedLetter {
  readonly node: HTMLElement;
  x: number;
  y: number;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function blurForDistance(
  distance: number,
  sharpRadius = SHARP_RADIUS,
  blurRadius = BLUR_RADIUS
): number {
  if (distance <= sharpRadius) {
    return 0;
  }
  const ratio = clamp((distance - sharpRadius) / (blurRadius - sharpRadius), 0, 1);
  return ratio * ratio * (3 - 2 * ratio) * MAX_BLUR;
}

export function Hero() {
  const { locale } = useLanguage();
  const content = heroContent[locale];
  const prefersReducedMotion = useReducedMotion();
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const interactive = finePointer && !prefersReducedMotion;
  const drifting = !finePointer && !prefersReducedMotion;

  const [hintVisible, setHintVisible] = useState(true);

  const sectionRef = useRef<HTMLElement>(null);
  const nameFrameRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const lightRef = useRef<HTMLDivElement>(null);
  const meterTrackRef = useRef<HTMLDivElement>(null);
  const meterMarkerRef = useRef<HTMLDivElement>(null);
  const scrollArrowRef = useRef<HTMLSpanElement>(null);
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

    section.dataset.interactive = interactive || drifting ? "true" : "false";
    section.dataset.focused = "false";

    const letters: TrackedLetter[] = Array.from(
      nameFrame.querySelectorAll<HTMLElement>("[data-letter]")
    ).map((node) => ({ node, x: 0, y: 0 }));

    const reticleX = gsap.quickTo(reticle, "x", { duration: 0.35, ease: "power3.out" });
    const reticleY = gsap.quickTo(reticle, "y", { duration: 0.35, ease: "power3.out" });
    const lightX = gsap.quickTo(light, "x", { duration: 0.55, ease: "power2.out" });
    const lightY = gsap.quickTo(light, "y", { duration: 0.55, ease: "power2.out" });
    const meterX = gsap.quickTo(meterMarker, "x", { duration: 0.3, ease: "power2.out" });

    let sectionRect = section.getBoundingClientRect();
    let nameRect = nameFrame.getBoundingClientRect();
    let meterWidth = meterTrack.clientWidth;

    const measure = () => {
      sectionRect = section.getBoundingClientRect();
      nameRect = nameFrame.getBoundingClientRect();
      meterWidth = meterTrack.clientWidth;
    };

    /* The reticle lives inside the name frame, so letters share its coordinate space. */
    const measureLetters = () => {
      measure();
      for (const letter of letters) {
        const rect = letter.node.getBoundingClientRect();
        letter.x = rect.left + rect.width / 2 - nameRect.left;
        letter.y = rect.top + rect.height / 2 - nameRect.top;
      }
    };

    gsap.set(reticle, { xPercent: -50, yPercent: -50, scale: 1, opacity: 1 });
    gsap.set(light, { xPercent: -50, yPercent: -50 });
    gsap.set(meterMarker, { xPercent: -50 });

    measureLetters();
    let homeX = nameRect.width / 2;
    let homeY = nameRect.height / 2;

    let focusFrame = 0;
    let lastX = homeX;
    let lastY = homeY;
    let focused = false;
    /* El nombre en táctil es más pequeño: el radio nítido se ajusta a su ancho. */
    let sharpRadius = SHARP_RADIUS;
    let blurRadius = BLUR_RADIUS;
    const updateRadii = () => {
      if (!drifting) {
        return;
      }
      sharpRadius = Math.max(40, nameRect.width * 0.16);
      blurRadius = Math.max(sharpRadius + 80, nameRect.width * 0.6);
    };
    updateRadii();

    const clearBlur = () => {
      for (const letter of letters) {
        letter.node.style.removeProperty("--letter-blur");
      }
    };

    const setFocused = (value: boolean) => {
      if (value === focused) {
        return;
      }
      focused = value;
      section.dataset.focused = value ? "true" : "false";
      gsap.to(reticle, {
        scale: value ? 1.15 : 1,
        duration: 0.25,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    /* Only runs while the reticle is still catching up with the pointer. */
    function requestFocusFrame() {
      if (focusFrame === 0) {
        focusFrame = window.requestAnimationFrame(applyFocus);
      }
    }

    function applyFocus() {
      focusFrame = 0;
      const x = Number(gsap.getProperty(reticle, "x"));
      const y = Number(gsap.getProperty(reticle, "y"));

      for (const letter of letters) {
        const distance = Math.hypot(letter.x - x, letter.y - y);
        letter.node.style.setProperty(
          "--letter-blur",
          `${blurForDistance(distance, sharpRadius, blurRadius).toFixed(2)}px`
        );
      }

      setFocused(x >= 0 && x <= nameRect.width && y >= 0 && y <= nameRect.height);

      if (Math.abs(x - lastX) > 0.1 || Math.abs(y - lastY) > 0.1) {
        lastX = x;
        lastY = y;
        requestFocusFrame();
      }
    }

    const resetToHome = () => {
      if (focusFrame !== 0) {
        window.cancelAnimationFrame(focusFrame);
        focusFrame = 0;
      }
      lastX = homeX;
      lastY = homeY;
      reticleX(homeX);
      reticleY(homeY);
      lightX(sectionRect.width / 2);
      lightY(LIGHT_TOP);
      meterX(meterWidth / 2);
      clearBlur();
      setFocused(false);
    };

    gsap.set(reticle, { x: homeX, y: homeY });
    gsap.set(light, { x: sectionRect.width / 2, y: LIGHT_TOP });
    gsap.set(meterMarker, { x: meterWidth / 2 });

    let hintDismissed = false;
    const dismissHint = () => {
      if (hintDismissed) {
        return;
      }
      hintDismissed = true;
      setHintVisible(false);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (!interactive || event.pointerType === "touch") {
        return;
      }

      dismissHint();
      const x = event.clientX - nameRect.left;
      const y = event.clientY - nameRect.top;
      const sectionX = event.clientX - sectionRect.left;

      reticleX(x);
      reticleY(y);
      lightX(sectionX);
      lightY(event.clientY - sectionRect.top);
      meterX(clamp(sectionX / Math.max(1, sectionRect.width), 0, 1) * meterWidth);
      requestFocusFrame();
    };

    /* Mide de nuevo al entrar: el nombre pudo moverse sin que la ventana cambiara. */
    const handlePointerEnter = () => {
      if (!interactive) {
        return;
      }
      measureLetters();
    };

    const handlePointerLeave = () => {
      if (!interactive) {
        return;
      }
      resetToHome();
    };

    /* La fuente del título llega después del montaje y cambia su ancho; también
       aparece la barra de scroll al salir del entry. Ninguno dispara "resize". */
    const handleResize = () => {
      measureLetters();
      homeX = nameRect.width / 2;
      homeY = nameRect.height / 2;
      updateRadii();
      /* En táctil la barra del navegador cambia el alto al hacer scroll: solo se mide. */
      if (!drifting) {
        resetToHome();
      }
    };

    /* Deriva: un punto invisible recorre el nombre y la retícula lo sigue. */
    const driftPoint = { x: homeX, y: homeY };
    let driftTween: gsap.core.Tween | null = null;
    let resumeCall: gsap.core.Tween | null = null;
    let heroVisible = true;

    const followDriftPoint = () => {
      gsap.set(reticle, { x: driftPoint.x, y: driftPoint.y });
      meterX(clamp(driftPoint.x / Math.max(1, nameRect.width), 0, 1) * meterWidth);
      applyFocus();
    };

    const stopDrift = () => {
      driftTween?.kill();
      driftTween = null;
      resumeCall?.kill();
      resumeCall = null;
    };

    const driftNext = () => {
      if (!heroVisible) {
        driftTween = null;
        return;
      }
      driftTween = gsap.to(driftPoint, {
        x: gsap.utils.random(0.08, 0.92) * nameRect.width,
        y: gsap.utils.random(0.15, 0.85) * nameRect.height,
        duration: gsap.utils.random(DRIFT_MIN_SECONDS, DRIFT_MAX_SECONDS),
        delay: DRIFT_HOLD_SECONDS,
        ease: "sine.inOut",
        onUpdate: followDriftPoint,
        onComplete: driftNext,
      });
    };

    const startDrift = () => {
      if (driftTween || resumeCall) {
        return;
      }
      driftNext();
    };

    const handleTap = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        return;
      }
      measure();
      const x = event.clientX - nameRect.left;
      const y = event.clientY - nameRect.top;
      if (x < 0 || y < 0 || x > nameRect.width || y > nameRect.height) {
        return;
      }

      dismissHint();
      stopDrift();
      driftTween = gsap.to(driftPoint, {
        x,
        y,
        duration: 0.45,
        ease: "power3.out",
        onUpdate: followDriftPoint,
        onComplete: () => {
          driftTween = null;
          resumeCall = gsap.delayedCall(TAP_RESUME_SECONDS, () => {
            resumeCall = null;
            startDrift();
          });
        },
      });
    };

    /* Fuera de pantalla no se gasta batería en la deriva. */
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      heroVisible = Boolean(entry?.isIntersecting);
      if (heroVisible) {
        startDrift();
      }
    });

    const handleScroll = () => {
      measure();
    };

    let hintTimer = 0;
    if (drifting) {
      hintTimer = window.setTimeout(dismissHint, HINT_TIMEOUT_MS);
      gsap.set(reticle, { x: driftPoint.x, y: driftPoint.y });
      section.addEventListener("pointerdown", handleTap, { passive: true });
      visibilityObserver.observe(section);
    }
    if (interactive) {
      hintTimer = window.setTimeout(dismissHint, HINT_TIMEOUT_MS);
      section.addEventListener("pointerenter", handlePointerEnter);
      section.addEventListener("pointermove", handlePointerMove, { passive: true });
      section.addEventListener("pointerleave", handlePointerLeave);
    }
    window.addEventListener("resize", handleResize);
    const resizeObserver = new ResizeObserver(handleResize);
    resizeObserver.observe(section);
    resizeObserver.observe(nameFrame);
    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.clearTimeout(hintTimer);
      resizeObserver.disconnect();
      visibilityObserver.disconnect();
      stopDrift();
      section.removeEventListener("pointerdown", handleTap);
      section.removeEventListener("pointerenter", handlePointerEnter);
      section.removeEventListener("pointermove", handlePointerMove);
      section.removeEventListener("pointerleave", handlePointerLeave);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("scroll", handleScroll);
      if (focusFrame !== 0) {
        window.cancelAnimationFrame(focusFrame);
      }
      gsap.killTweensOf([reticle, light, meterMarker]);
      clearBlur();
    };
  }, [interactive, drifting, locale]);

  useEffect(() => {
    if (prefersReducedMotion) {
      return;
    }

    const arrow = scrollArrowRef.current;
    if (!arrow) {
      return;
    }

    const tween = gsap.to(arrow, {
      y: 5,
      duration: 0.9,
      ease: "sine.inOut",
      repeat: -1,
      yoyo: true,
    });

    return () => {
      tween.kill();
      gsap.killTweensOf(arrow);
    };
  }, [prefersReducedMotion]);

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

  const renderWord = (word: string, key: string, accent = false) => (
    <span key={key} className={`${styles.word} ${styles.nameText} ${accent ? styles.accent : ""}`}>
      {Array.from(word).map((letter, index) => (
        <span key={index} data-letter="" className={styles.letter} aria-hidden="true">
          {letter}
        </span>
      ))}
    </span>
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
        <span className={styles.focusDot} />
      </span>

      {(interactive || drifting) && (
        <p className={styles.focusHint} data-visible={hintVisible ? "true" : "false"}>
          {drifting ? content.touchFocusHint : content.focusHint}
        </p>
      )}

      <div className={styles.content}>
        <div className={styles.inner}>
          <p className={styles.sectionLabel}>{content.sectionLabel}</p>

          <div ref={nameFrameRef} className={styles.nameFrame}>
            <h1
              id="hero-title"
              tabIndex={-1}
              className={styles.title}
              aria-label={`${content.name[0]} ${content.name[1]}`}
            >
              {renderWord(content.name[0], "first")}
              {renderWord(content.name[1], "second", true)}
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
          {Array.from({ length: METER_TICKS }, (_, index) => (
            <span
              key={index}
              className={styles.tickMark}
              style={{ left: `${(index / (METER_TICKS - 1)) * 100}%` }}
            />
          ))}
          <span ref={meterMarkerRef} className={styles.marker} />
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

      <p className={styles.scrollCue} aria-hidden="true">
        {content.hud.scroll}
        <span ref={scrollArrowRef} className={styles.scrollArrow} aria-hidden="true">
          {content.hud.scrollArrow}
        </span>
      </p>
    </section>
  );
}
