"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type RefObject } from "react";
import Image from "next/image";
import { useLanguage } from "@/components/shared/language-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { LightLeak } from "@/components/shared/light-leak";
import { projectCaseContent } from "@/lib/content/project-case";
import {
  getProjectFrameNumber,
  projects,
  type Project,
  type ProjectImageAvailability,
} from "@/lib/content/projects";
import { gsap, useGSAP } from "@/lib/gsap";
import { Flip } from "gsap/Flip";
import { ProjectDetail } from "@/components/sections/project-case/project-detail";
import styles from "./project-modal.module.css";

gsap.registerPlugin(Flip, useGSAP);

const FULL_CLIP = "inset(0px 0px 0px 0px round 0px)";
const NEGATIVE_FILTER = "invert(1) grayscale(1) blur(8px) brightness(0.8)";
const NEUTRAL_FILTER = "invert(0) grayscale(0) blur(0px) brightness(1)";
const SHUTTER_FILTER = "brightness(1.35)";
const TITLE_ID = "project-modal-title";
const VEIL_OPACITY = { "--leak-opacity": 1 } as CSSProperties;
const FLIGHT_SIZES = "(min-width: 1024px) 45vw, 100vw";

type BoxRect = Pick<DOMRect, "top" | "left" | "width" | "height">;

function clipFromRect(rect: DOMRect): string {
  const top = Math.max(0, rect.top);
  const right = Math.max(0, window.innerWidth - rect.right);
  const bottom = Math.max(0, window.innerHeight - rect.bottom);
  const left = Math.max(0, rect.left);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 2px)`;
}

function boxVars(rect: BoxRect) {
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
}

function firstAvailableShot(project: Project, availability: ProjectImageAvailability): string | null {
  if (availability.cover && project.cover) {
    return project.cover;
  }
  const index = availability.gallery.findIndex((available) => available);
  return index >= 0 ? (project.gallery[index] ?? null) : null;
}

interface ProjectModalProps {
  readonly project: Project;
  readonly availability: ProjectImageAvailability;
  readonly originRect: DOMRect | null;
  readonly sheetRef: RefObject<HTMLDivElement | null>;
  readonly openedFromFrame: boolean;
  readonly onClose: () => void;
  readonly onNavigate: (slug: string) => void;
  readonly onEntryComplete: () => void;
}

export function ProjectModal({
  project,
  availability,
  originRect,
  sheetRef,
  openedFromFrame,
  onClose,
  onNavigate,
  onEntryComplete,
}: ProjectModalProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];
  const prefersReducedMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLSpanElement>(null);
  const sheetDimRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const flightRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLSpanElement>(null);
  const veilRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const enteredRef = useRef(false);
  const readyRef = useRef(false);
  const openingRef = useRef(false);
  const pendingCloseRef = useRef(false);
  const requestCloseRef = useRef<() => void>(() => {});
  const closeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const index = Math.max(0, projects.findIndex((item) => item.slug === project.slug));
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];
  const flightSrc = firstAvailableShot(project, availability);

  const stage = useCallback(() => {
    const root = sheetRef.current;
    const frame = root?.querySelector<HTMLElement>(`[data-project-frame="${project.slug}"]`);
    return {
      root,
      frame,
      visual: frame?.querySelector<HTMLElement>("[data-frame-visual]") ?? null,
      glow: frame?.querySelector<HTMLElement>("[data-shutter-glow]") ?? null,
    };
  }, [project.slug, sheetRef]);

  const { contextSafe } = useGSAP(
    () => {
      const dialog = dialogRef.current;
      const backdrop = backdropRef.current;
      const sheetDim = sheetDimRef.current;
      const flight = flightRef.current;
      const flash = flashRef.current;
      const veil = veilRef.current;
      const panel = panelRef.current;
      const textBlock = contentRef.current;
      if (!dialog || !backdrop || !flight || !panel || !textBlock) {
        return;
      }

      const image = dialog.querySelector<HTMLElement>("[data-reveal-image]");
      const texts = gsap.utils.toArray<HTMLElement>("[data-reveal-text]", dialog);
      const current = stage();
      const firstEntry = !enteredRef.current;
      const shouldFlip =
        firstEntry &&
        openedFromFrame &&
        !prefersReducedMotion &&
        Boolean(originRect && current.frame && image);

      const finish = () => {
        openingRef.current = false;
        if (image) {
          gsap.set(image, { opacity: 1, clearProps: "filter" });
        }
        gsap.set(flight, {
          display: "none",
          opacity: 0,
          clearProps: "top,left,width,height,filter,transform",
        });
        const transient = [
          flash,
          veil,
          sheetDim,
          current.frame,
          current.visual,
          current.glow,
        ].filter((element): element is HTMLElement => Boolean(element));
        gsap.set(transient, { clearProps: "opacity,filter,transform" });
        gsap.set(textBlock, { pointerEvents: "auto" });
        enteredRef.current = true;
        readyRef.current = true;
        onEntryComplete();
        if (pendingCloseRef.current) {
          pendingCloseRef.current = false;
          requestCloseRef.current();
        }
      };

      gsap.set(dialog, { opacity: 1 });
      gsap.set(backdrop, {
        clipPath: shouldFlip ? clipFromRect(originRect!) : FULL_CLIP,
        opacity: 1,
      });
      gsap.set(sheetDim, { opacity: 0 });
      gsap.set(flash, { opacity: 0 });
      gsap.set(veil, { xPercent: -110, opacity: 0 });
      gsap.set(textBlock, { opacity: 1, y: 0, pointerEvents: "none" });
      gsap.set(texts, { opacity: 0, y: 12 });
      gsap.set(flight, {
        display: "none",
        opacity: 0,
        filter: NEGATIVE_FILTER,
        clearProps: "top,left,width,height,transform",
      });
      if (image) {
        gsap.set(image, { opacity: shouldFlip ? 0 : 1, filter: NEGATIVE_FILTER });
      }
      if (current.frame) {
        gsap.set(current.frame, { clearProps: "transform,filter" });
      }
      if (current.visual) {
        gsap.set(current.visual, { clearProps: "filter" });
      }
      if (current.glow) {
        gsap.set(current.glow, { opacity: 0 });
      }

      if (prefersReducedMotion) {
        if (image) {
          gsap.set(image, { opacity: 1, filter: "none" });
        }
        gsap.set(texts, { opacity: 1, y: 0 });
        gsap.set(textBlock, { pointerEvents: "auto" });
        enteredRef.current = true;
        readyRef.current = true;
        onEntryComplete();
        if (pendingCloseRef.current) {
          pendingCloseRef.current = false;
          requestCloseRef.current();
        }
        return;
      }

      openingRef.current = true;
      const timeline = gsap.timeline({ defaults: { ease: "power2.out" }, onComplete: finish });

      if (!shouldFlip) {
        timeline
          .to(image, { filter: NEUTRAL_FILTER, duration: firstEntry ? 0.4 : 0.6, ease: "sine.out" }, 0)
          .to(
            texts,
            { opacity: 1, y: 0, duration: 0.3, stagger: 0.035, clearProps: "opacity,transform" },
            0.12
          );
        enteredRef.current = true;
        return;
      }

      const targetRect = image!.getBoundingClientRect();
      gsap.set(flight, { display: "block", opacity: 1, ...boxVars(originRect!) });
      const flipState = Flip.getState(flight, { simple: true });
      gsap.set(flight, boxVars(targetRect));
      const flip = Flip.from(flipState, {
        duration: 0.9,
        ease: "power3.inOut",
        simple: true,
        scale: false,
        paused: true,
      });

      timeline
        .to(current.frame!, { scale: 1.03, filter: SHUTTER_FILTER, duration: 0.24 }, 0)
        .to(current.glow!, { opacity: 1, duration: 0.24 }, 0)
        .to(current.visual!, { filter: NEGATIVE_FILTER, duration: 0.12 }, 0.18)
        .to(flash, { opacity: 0.14, duration: 0.07, ease: "power2.out" }, 0.12)
        .to(flash, { opacity: 0, duration: 0.11, ease: "power2.in" }, 0.19)
        .to(backdrop, { clipPath: FULL_CLIP, duration: 0.9, ease: "power3.inOut" }, 0.3)
        .to(sheetDim, { opacity: 1, duration: 0.35 }, 0.3)
        .to(current.root!, { opacity: 0.2, duration: 0.35 }, 0.3)
        .call(() => flip.play(), undefined, 0.3)
        .to(veil, { xPercent: 110, duration: 0.8, ease: "power2.inOut" }, 0.4)
        .to(veil, { opacity: 0.85, duration: 0.22 }, 0.58)
        .to(veil, { opacity: 0, duration: 0.22 }, 0.98)
        .to(flight, { filter: NEUTRAL_FILTER, duration: 0.8, ease: "sine.out" }, 1)
        .to(
          texts,
          { opacity: 1, y: 0, duration: 0.3, stagger: 0.035, clearProps: "opacity,transform" },
          1.3
        );

      enteredRef.current = true;
    },
    {
      scope: dialogRef,
      dependencies: [project.slug, prefersReducedMotion, originRect, openedFromFrame],
      revertOnUpdate: true,
    }
  );

  const performClose = contextSafe(() => {
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    const sheetDim = sheetDimRef.current;
    const flight = flightRef.current;
    const flash = flashRef.current;
    const veil = veilRef.current;
    const textBlock = contentRef.current;
    const current = stage();
    const image = dialog?.querySelector<HTMLElement>("[data-reveal-image]") ?? null;

    if (!dialog || !backdrop || !flight || !textBlock) {
      onClose();
      return;
    }

    let frameRect = current.frame?.getBoundingClientRect() ?? originRect;
    if (!frameRect) {
      onClose();
      return;
    }

    if (current.frame) {
      const visible =
        frameRect.top >= 0 &&
        frameRect.bottom <= window.innerHeight &&
        frameRect.left >= 0 &&
        frameRect.right <= window.innerWidth;
      if (!visible) {
        const top = window.scrollY + frameRect.top - (window.innerHeight - frameRect.height) / 2;
        window.scrollTo(0, Math.max(0, top));
        frameRect = current.frame.getBoundingClientRect();
      }
    }

    if (prefersReducedMotion || !image) {
      onClose();
      return;
    }

    const imageRect = image.getBoundingClientRect();
    gsap.set(textBlock, { pointerEvents: "none" });
    gsap.set(image, { opacity: 0 });
    gsap.set(flight, { display: "block", opacity: 1, filter: "none", ...boxVars(imageRect) });
    const flipState = Flip.getState(flight, { simple: true });
    gsap.set(flight, boxVars(frameRect));
    const flip = Flip.from(flipState, {
      duration: 0.65,
      ease: "power3.inOut",
      simple: true,
      scale: false,
      paused: true,
    });

    const timeline = gsap.timeline({
      onComplete: () => {
        closeTimelineRef.current = null;
        gsap.set(flight, {
          display: "none",
          opacity: 0,
          clearProps: "top,left,width,height,filter,transform",
        });
        const restored = [
          flash,
          veil,
          sheetDim,
          current.root,
          current.frame,
          current.visual,
          current.glow,
        ].filter((element): element is HTMLElement => Boolean(element));
        gsap.set(restored, { clearProps: "opacity,filter,transform" });
        onClose();
      },
    });
    closeTimelineRef.current = timeline;

    if (current.frame) {
      gsap.set(current.frame, { scale: 1.03 });
    }
    if (current.visual) {
      gsap.set(current.visual, { filter: NEGATIVE_FILTER });
    }
    if (current.glow) {
      gsap.set(current.glow, { opacity: 1 });
    }

    timeline
      .to(textBlock, { opacity: 0, y: 8, duration: 0.2, ease: "power1.in" }, 0)
      .call(() => flip.play(), undefined, 0.05)
      .to(backdrop, { clipPath: clipFromRect(frameRect), duration: 0.65, ease: "power3.inOut" }, 0.05)
      .to(current.visual!, { filter: NEUTRAL_FILTER, duration: 0.5, ease: "sine.out" }, 0.35)
      .to(sheetDim, { opacity: 0, duration: 0.45 }, 0.15)
      .to(current.root!, { opacity: 1, duration: 0.45 }, 0.35)
      .to(current.frame!, { scale: 1, duration: 0.4 }, 0.4)
      .to(current.glow!, { opacity: 0, duration: 0.3 }, 0.5)
      .to(dialog, { opacity: 0, duration: 0.2 }, 0.7);
  });

  const requestClose = useCallback(() => {
    if (closingRef.current) {
      return;
    }
    if (!readyRef.current || openingRef.current) {
      pendingCloseRef.current = true;
      return;
    }
    closingRef.current = true;
    performClose();
  }, [performClose]);

  requestCloseRef.current = requestClose;

  const revealCapture = contextSafe(() => {
    if (prefersReducedMotion) {
      return;
    }
    const image = dialogRef.current?.querySelector<HTMLElement>("[data-reveal-image]");
    if (!image) {
      return;
    }
    gsap.killTweensOf(image);
    gsap.fromTo(
      image,
      { filter: NEGATIVE_FILTER },
      { filter: NEUTRAL_FILTER, duration: 0.4, ease: "sine.out", clearProps: "filter" }
    );
  });

  useEffect(() => {
    const flight = flightRef.current;
    return () => {
      closeTimelineRef.current?.kill();
      if (flight) {
        Flip.killFlipsOf(flight, false);
      }
    };
  }, []);

  useEffect(() => () => {
    if (openingRef.current) {
      onEntryComplete();
    }
  }, [onEntryComplete]);

  useEffect(() => () => {
    const current = stage();
    const targets = [
      dialogRef.current,
      backdropRef.current,
      sheetDimRef.current,
      flightRef.current,
      flashRef.current,
      veilRef.current,
      current.root,
      current.frame,
      current.visual,
      current.glow,
    ].filter((element): element is HTMLElement => Boolean(element));
    gsap.killTweensOf(targets);
  }, [stage]);

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
        return;
      }
      if (openingRef.current) {
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        onNavigate(previous.slug);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        onNavigate(next.slug);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) {
        return;
      }

      const focusable = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter((element) => element.getClientRects().length > 0);
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [next.slug, onNavigate, previous.slug, requestClose]);

  return (
    <div
      ref={dialogRef}
      className={styles.overlay}
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      onClick={requestClose}
    >
      <span ref={sheetDimRef} className={styles.sheetDim} aria-hidden="true" />
      <span ref={backdropRef} className={styles.backdrop} aria-hidden="true" />
      <div ref={panelRef} className={styles.panel} data-lenis-prevent onClick={requestClose}>
        <div
          ref={contentRef}
          className={styles.content}
          onClick={(event) => event.stopPropagation()}
        >
          <div className={styles.topBar}>
            <span className={styles.code}>{getProjectFrameNumber(project.slug)}</span>
            <button ref={closeRef} type="button" className={styles.closeButton} onClick={requestClose}>
              {content.close} <span aria-hidden="true">×</span>
            </button>
          </div>

          <ProjectDetail
            key={project.slug}
            project={project}
            availability={availability}
            headingId={TITLE_ID}
            headingLevel="h2"
            className={styles.detail}
            onCaptureChange={revealCapture}
          />

          <nav className={styles.pager} aria-label={content.paginationLabel}>
            <button type="button" className={styles.pagerButton} onClick={() => onNavigate(previous.slug)}>
              <span aria-hidden="true">←</span> {content.previous}
            </button>
            <button
              type="button"
              className={`${styles.pagerButton} ${styles.nextButton}`}
              onClick={() => onNavigate(next.slug)}
            >
              {content.next} <span aria-hidden="true">→</span>
            </button>
          </nav>
        </div>
      </div>

      <div ref={flightRef} className={styles.flight} data-flight-image aria-hidden="true">
        {flightSrc ? (
          <Image src={flightSrc} alt="" fill sizes={FLIGHT_SIZES} className={styles.flightImage} />
        ) : (
          <span className={styles.flightFallback}>{project.title}</span>
        )}
      </div>

      <span ref={veilRef} className={styles.sweep} aria-hidden="true">
        <LightLeak direction="right" style={VEIL_OPACITY} />
      </span>
      <span ref={flashRef} className={styles.flash} aria-hidden="true" />
    </div>
  );
}
