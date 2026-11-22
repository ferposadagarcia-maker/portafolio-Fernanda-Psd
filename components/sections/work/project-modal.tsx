"use client";

import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";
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
import { CustomEase } from "gsap/CustomEase";
import { ProjectDetail } from "@/components/sections/project-case/project-detail";
import styles from "./project-modal.module.css";

gsap.registerPlugin(CustomEase, useGSAP);
CustomEase.create(
  "filmSnap",
  "M0,0 C0.08,0 0.2,0.04 0.38,0.24 0.6,0.62 0.78,1.08 1,1"
);

const TITLE_ID = "project-modal-title";
const SWEEP_OPACITY = { "--leak-opacity": 0.8 } as CSSProperties;
const FLIGHT_SIZES = "(min-width: 1024px) 45vw, 100vw";

type BoxRect = Pick<DOMRect, "top" | "left" | "width" | "height">;

interface FlightGeometry {
  readonly x: number;
  readonly y: number;
  readonly scale: number;
}

function boxVars(rect: BoxRect) {
  return { top: rect.top, left: rect.left, width: rect.width, height: rect.height };
}

/** El flyer mide el rect final; la transformación lo lleva al rect inicial. */
function flightGeometry(from: BoxRect, to: BoxRect): FlightGeometry {
  const scale = from.width / Math.max(1, to.width);
  return {
    x: from.left - to.left,
    y: from.top + (from.height - to.height * scale) / 2 - to.top,
    scale,
  };
}

function firstAvailableShot(project: Project, availability: ProjectImageAvailability): string | null {
  if (availability.cover && project.cover) {
    return project.cover;
  }
  const index = availability.gallery.findIndex((available) => available);
  return index >= 0 ? (project.gallery[index] ?? null) : null;
}

interface ProjectModalProps {
  readonly open: boolean;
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
  open,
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
  const sweepRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const enteredRef = useRef(false);
  const openedRef = useRef(false);
  const lastSlugRef = useRef<string | null>(null);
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
      const sweep = sweepRef.current;
      const panel = panelRef.current;
      const textBlock = contentRef.current;
      if (!dialog || !backdrop || !sheetDim || !flight || !flash || !sweep || !panel || !textBlock) {
        return;
      }

      const image = dialog.querySelector<HTMLElement>("[data-reveal-image]");
      const texts = gsap.utils.toArray<HTMLElement>("[data-reveal-text]", dialog);
      const current = stage();
      const firstOpen = open && !openedRef.current;
      const projectChange = open && openedRef.current && lastSlugRef.current !== project.slug;
      openedRef.current = open;

      if (!open) {
        closingRef.current = false;
        readyRef.current = false;
        openedRef.current = false;
        enteredRef.current = false;
        lastSlugRef.current = null;
        gsap.set(dialog, { autoAlpha: 0, pointerEvents: "none" });
        return;
      }

      lastSlugRef.current = project.slug;
      const shouldFly =
        firstOpen && openedFromFrame && !prefersReducedMotion && Boolean(originRect && image);

      const finish = () => {
        openingRef.current = false;
        if (image) {
          gsap.set(image, { opacity: 1 });
        }
        gsap.set(flight, {
          display: "none",
          opacity: 0,
          x: 0,
          y: 0,
          scale: 1,
          clearProps: "top,left,width,height,willChange",
        });
        /* El CSS parte de opacity: 0; si se limpiara la opacidad, el modal
           volvería a ser invisible justo al terminar la apertura. */
        gsap.set([backdrop, sheetDim, panel], { opacity: 1, clearProps: "transform,willChange" });
        const transient = [flash, sweep, current.frame, current.glow].filter(
          (element): element is HTMLElement => Boolean(element)
        );
        gsap.set(transient, { clearProps: "opacity,transform,willChange" });
        gsap.set(texts, { clearProps: "opacity,transform,willChange" });
        gsap.set(textBlock, { pointerEvents: "auto" });
        enteredRef.current = true;
        readyRef.current = true;
        onEntryComplete();
        if (pendingCloseRef.current) {
          pendingCloseRef.current = false;
          requestCloseRef.current();
        }
      };

      gsap.set(dialog, { autoAlpha: 1, opacity: 1, pointerEvents: "auto" });
      gsap.set([backdrop, sheetDim, panel, flash, sweep], { opacity: 0, willChange: "opacity" });
      gsap.set([flight, sweep], { willChange: "transform, opacity" });
      gsap.set(flight, { display: "none", opacity: 0, x: 0, y: 0, scale: 1 });
      gsap.set(sweep, { xPercent: -110 });
      gsap.set(texts, { opacity: 0, yPercent: 100, willChange: "transform,opacity" });
      gsap.set(textBlock, { pointerEvents: "none" });
      if (image) {
        gsap.set(image, { opacity: shouldFly || projectChange ? 0 : 1, willChange: "opacity" });
      }
      if (current.frame) {
        gsap.set(current.frame, { clearProps: "transform", willChange: "transform" });
      }
      if (current.glow) {
        gsap.set(current.glow, { opacity: 0, scale: 1, willChange: "transform,opacity" });
      }

      let cancelled = false;
      const start = () => {
        if (cancelled) {
          return;
        }
        if (prefersReducedMotion) {
          if (image) {
            gsap.set(image, { opacity: 1, clearProps: "willChange" });
          }
          gsap.set(texts, { opacity: 1, yPercent: 0, clearProps: "willChange" });
          gsap.set([backdrop, sheetDim, panel], { opacity: 1, clearProps: "willChange" });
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

        if (!shouldFly) {
          timeline.to([backdrop, sheetDim, panel], { opacity: 1, duration: projectChange ? 0.2 : 0.4 }, 0);
          if (image) {
            timeline.to(image, { opacity: 1, duration: projectChange ? 0.6 : 0.45, ease: "sine.out" }, 0);
          }
          timeline.to(
              texts,
              {
                opacity: 1,
                yPercent: 0,
                duration: 0.34,
                stagger: 0.04,
              },
              0.12
            );
          return;
        }

        const targetRect = image!.getBoundingClientRect();
        const geometry = flightGeometry(originRect!, targetRect);
        gsap.set(flight, {
          display: "block",
          opacity: 1,
          ...boxVars(targetRect),
          transformOrigin: "top left",
          willChange: "transform",
        });

        if (current.glow) {
          timeline.to(current.glow, { opacity: 1, scale: 1.08, duration: 0.18 }, 0);
        }
        if (current.frame) {
          timeline.to(current.frame, { scale: 1.03, duration: 0.18 }, 0);
        }

        timeline
          .to(flash, { opacity: 0.12, duration: 0.06 }, 0.06)
          .to(flash, { opacity: 0, duration: 0.12 }, 0.12)
          .to([backdrop, sheetDim], { opacity: 1, duration: 0.45 }, 0.12)
          .to(panel, { opacity: 1, duration: 0.35 }, 0.22)
          .fromTo(
            flight,
            { x: geometry.x, y: geometry.y, scale: geometry.scale },
            { x: 0, y: 0, scale: 1, duration: 1.02, ease: "filmSnap" },
            0.28
          )
          .to(sweep, { xPercent: 110, duration: 0.8, ease: "power2.inOut" }, 0.42)
          .to(sweep, { opacity: 0.85, duration: 0.14 }, 0.55)
          .to(sweep, { opacity: 0, duration: 0.18 }, 0.99)
          .to(image, { opacity: 1, duration: 0.75, ease: "sine.out" }, 0.95)
          .to(
            texts,
            { opacity: 1, yPercent: 0, duration: 0.38, stagger: 0.04 },
            1.12
          );
      };

      requestAnimationFrame(() => requestAnimationFrame(start));
      return () => {
        cancelled = true;
        /* Strict Mode ejecuta setup→cleanup→setup: si la apertura no llegó a
           terminar, el siguiente setup debe volver a tratarla como la primera. */
        if (!enteredRef.current) {
          openedRef.current = false;
          lastSlugRef.current = null;
          openingRef.current = false;
          readyRef.current = false;
        }
      };
    },
    {
      scope: dialogRef,
      dependencies: [
        open,
        project.slug,
        originRect,
        openedFromFrame,
        prefersReducedMotion,
        onEntryComplete,
      ],
      revertOnUpdate: true,
    }
  );

  const performClose = contextSafe(() => {
    const dialog = dialogRef.current;
    const backdrop = backdropRef.current;
    const sheetDim = sheetDimRef.current;
    const flight = flightRef.current;
    const flash = flashRef.current;
    const sweep = sweepRef.current;
    const panel = panelRef.current;
    const textBlock = contentRef.current;
    const image = dialog?.querySelector<HTMLElement>("[data-reveal-image]") ?? null;
    const texts = dialog ? gsap.utils.toArray<HTMLElement>("[data-reveal-text]", dialog) : [];
    const current = stage();

    if (!dialog || !backdrop || !flight || !flash || !sweep || !panel || !textBlock) {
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
    const geometry = flightGeometry(frameRect, imageRect);
    gsap.set(textBlock, { pointerEvents: "none" });
    gsap.set(image, { opacity: 0 });
    gsap.set(flight, {
      display: "block",
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transformOrigin: "top left",
      willChange: "transform",
      ...boxVars(imageRect),
    });
    if (current.glow) {
      gsap.set(current.glow, { opacity: 1, scale: 1.08 });
    }
    if (current.frame) {
      gsap.set(current.frame, { scale: 1.03 });
    }

    const timeline = gsap.timeline({
      onComplete: () => {
        closeTimelineRef.current = null;
        gsap.set(flight, {
          display: "none",
          opacity: 0,
          clearProps: "top,left,width,height,transform,willChange",
        });
        const restored = [
          backdrop,
          sheetDim,
          flash,
          sweep,
          panel,
          current.root,
          current.frame,
          current.glow,
        ].filter((element): element is HTMLElement => Boolean(element));
        gsap.set(restored, { clearProps: "opacity,transform,willChange" });
        gsap.set(texts, { clearProps: "opacity,transform,willChange" });
        onClose();
      },
    });
    closeTimelineRef.current = timeline;

    timeline
      .to(texts, { opacity: 0, yPercent: -40, duration: 0.18, stagger: 0.02, ease: "power1.in" }, 0)
      .to(image, { opacity: 0, duration: 0.18 }, 0)
      .to(
        flight,
        { x: geometry.x, y: geometry.y, scale: geometry.scale, duration: 0.65, ease: "filmSnap" },
        0.05
      )
      .to(sweep, { opacity: 0, duration: 0.15 }, 0)
      .to(flash, { opacity: 0.08, duration: 0.06 }, 0.55)
      .to(flash, { opacity: 0, duration: 0.1 }, 0.61)
      .to([backdrop, sheetDim], { opacity: 0, duration: 0.4 }, 0.25)
      .to(panel, { opacity: 0, duration: 0.3 }, 0.4);

    if (current.glow) {
      timeline.to(current.glow, { opacity: 0, duration: 0.28 }, 0.4);
    }
    if (current.frame) {
      timeline.to(current.frame, { scale: 1, duration: 0.35 }, 0.4);
    }
    timeline.to(dialog, { opacity: 0, duration: 0.14 }, 0.76);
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

  const pressRef = useRef<{ x: number; y: number; backdrop: boolean } | null>(null);

  const isBackdrop = (target: EventTarget | null) =>
    target === dialogRef.current ||
    target === backdropRef.current ||
    target === sheetDimRef.current ||
    target === panelRef.current;

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pressRef.current = {
      x: event.clientX,
      y: event.clientY,
      backdrop: isBackdrop(event.target),
    };
  };

  const handleOverlayClick = (event: ReactMouseEvent<HTMLDivElement>) => {
    const press = pressRef.current;
    pressRef.current = null;
    if (!press?.backdrop || Math.hypot(event.clientX - press.x, event.clientY - press.y) > 12) {
      return;
    }
    requestClose();
  };

  const revealCapture = contextSafe(() => {
    if (prefersReducedMotion) {
      return;
    }
    const image = dialogRef.current?.querySelector<HTMLElement>("[data-reveal-image]");
    if (!image) {
      return;
    }
    gsap.killTweensOf(image);
    gsap.fromTo(image, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: "sine.out" });
  });

  useEffect(() => {
    const flight = flightRef.current;
    return () => {
      closeTimelineRef.current?.kill();
      closeTimelineRef.current = null;
      closingRef.current = false;
      enteredRef.current = false;
      lastSlugRef.current = null;
      openedRef.current = false;
      openingRef.current = false;
      pendingCloseRef.current = false;
      readyRef.current = false;
      if (flight) {
        gsap.killTweensOf(flight);
      }
    };
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }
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
  }, [next.slug, onNavigate, open, previous.slug, requestClose]);

  return (
    <div
      ref={dialogRef}
      className={styles.overlay}
      data-open={open ? "true" : "false"}
      role="dialog"
      aria-modal="true"
      aria-labelledby={TITLE_ID}
      aria-hidden={!open}
      onPointerDown={handlePointerDown}
      onClick={handleOverlayClick}
    >
      <span ref={sheetDimRef} className={styles.sheetDim} aria-hidden="true" />
      <span ref={backdropRef} className={styles.backdrop} aria-hidden="true" />
      <div ref={panelRef} className={styles.panel} data-lenis-prevent>
        <div ref={contentRef} className={styles.content}>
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
            reveal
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

      <span ref={sweepRef} className={styles.sweep} aria-hidden="true">
        <LightLeak variant="streak" style={SWEEP_OPACITY} eager />
        <LightLeak variant="bands" style={SWEEP_OPACITY} eager />
      </span>
      <span ref={flashRef} className={styles.flash} aria-hidden="true" />
    </div>
  );
}
