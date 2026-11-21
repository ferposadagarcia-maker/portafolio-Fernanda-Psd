"use client";

import { useCallback, useEffect, useRef, type CSSProperties, type RefObject } from "react";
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
import { ProjectDetail } from "@/components/sections/project-case/project-detail";
import { offsetRect, stripCenterOffset } from "./film-geometry";
import styles from "./project-modal.module.css";

gsap.registerPlugin(useGSAP);

const FULL_CLIP = "inset(0px 0px 0px 0px round 0px)";
const NEGATIVE_FILTER = "invert(1) grayscale(1) blur(8px) brightness(0.8)";
const NEUTRAL_FILTER = "invert(0) grayscale(0) blur(0px) brightness(1)";
const TITLE_ID = "project-modal-title";
const VEIL_OPACITY = { "--leak-opacity": 1 } as CSSProperties;

function clipFromRect(rect: DOMRect): string {
  const top = Math.max(0, rect.top);
  const right = Math.max(0, window.innerWidth - rect.right);
  const bottom = Math.max(0, window.innerHeight - rect.bottom);
  const left = Math.max(0, rect.left);
  return `inset(${top}px ${right}px ${bottom}px ${left}px round 2px)`;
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
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const veilRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const enteredRef = useRef(false);
  const openingRef = useRef(false);
  const pendingCloseRef = useRef(false);
  const requestCloseRef = useRef<() => void>(() => {});
  const closeTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const index = Math.max(0, projects.findIndex((item) => item.slug === project.slug));
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  const stage = useCallback(() => {
    const root = sheetRef.current;
    const frame = root?.querySelector<HTMLElement>(`[data-project-frame="${project.slug}"]`);
    const cell = frame?.closest<HTMLElement>("[data-frame-number]");
    return {
      root,
      frame,
      cell,
      strip: frame?.closest<HTMLElement>("[data-strip-index]"),
      strips: Array.from(root?.querySelectorAll<HTMLElement>("[data-strip-index]") ?? []),
      cells: Array.from(root?.querySelectorAll<HTMLElement>("[data-frame-number]") ?? []),
      group: frame?.closest<HTMLElement>("[data-frame-group]") ?? null,
      glows: Array.from(root?.querySelectorAll<HTMLElement>("[data-safelight-glow]") ?? []),
      perforations: Array.from(root?.querySelectorAll<HTMLElement>("[data-perforations]") ?? []),
      filmPrints: Array.from(root?.querySelectorAll<HTMLElement>("[data-film-print]") ?? []),
      number: cell?.querySelector<HTMLElement>("[data-frame-number-label]") ?? null,
    };
  }, [project.slug, sheetRef]);

  /* Una única timeline para la apertura: avance, crecimiento, exposición,
     revelado y texto. En cambios de proyecto se omiten avance y barrido. */
  const { contextSafe } = useGSAP(
    () => {
      const dialog = dialogRef.current;
      const panel = panelRef.current;
      if (!dialog || !panel) {
        return;
      }

      const image = dialog.querySelector<HTMLElement>("[data-reveal-image]");
      const texts = gsap.utils.toArray<HTMLElement>("[data-reveal-text]", dialog);
      const veil = veilRef.current;
      const firstEntry = !enteredRef.current;
      const current = stage();
      const shouldAdvance =
        firstEntry &&
        openedFromFrame &&
        !prefersReducedMotion &&
        Boolean(current.root && current.frame && current.strip);

      if (prefersReducedMotion) {
        gsap.set(dialog, { opacity: 1 });
        gsap.set(panel, { clipPath: FULL_CLIP, opacity: 1 });
        if (veil) {
          gsap.set(veil, { opacity: 0, xPercent: -110 });
        }
        if (image) {
          gsap.set(image, { clearProps: "filter" });
        }
        gsap.set(texts, { clearProps: "opacity,transform" });
        enteredRef.current = true;
        onEntryComplete();
        return;
      }

      const timeline = gsap.timeline({
        defaults: { ease: "power2.out" },
        onComplete: () => {
          openingRef.current = false;
          const transient = [
            image,
            veil,
            current.number,
            current.group,
            current.frame,
            ...current.glows,
            ...current.perforations,
            ...current.filmPrints,
          ].filter((element): element is HTMLElement => Boolean(element));
          gsap.set(transient, { clearProps: "opacity,filter,transform" });
          onEntryComplete();
          if (pendingCloseRef.current) {
            pendingCloseRef.current = false;
            requestCloseRef.current();
          }
        },
      });
      openingRef.current = true;

      let revealAt = 0;
      if (shouldAdvance) {
        const frame = current.frame!;
        const strip = current.strip!;
        const others = current.cells.filter((cell) => cell !== frame);
        const otherStrips = current.strips.filter((item) => item !== strip);
        const offset = stripCenterOffset(strip, frame);
        const direction = Math.sign(offset) || 1;
        const centeredRect = offsetRect(frame.getBoundingClientRect(), offset);

        if (others.length > 0) {
          timeline.to(others, { opacity: 0.35, duration: 0.3 }, 0);
        }
        if (current.glows.length > 0) {
          timeline.to(current.glows, { opacity: 0.45, duration: 0.3 }, 0);
        }
        if (current.perforations.length > 0) {
          timeline.to(current.perforations, { opacity: 0.55, duration: 0.3 }, 0);
        }
        if (current.filmPrints.length > 0) {
          timeline.to(current.filmPrints, { opacity: 0.4, duration: 0.3 }, 0);
        }

        /* Señal de avance: la base se estira y se desenfoque durante el recorrido. */
        if (current.group) {
          timeline.fromTo(
            current.group,
            { scaleX: 1.014, filter: "blur(1.2px)" },
            {
              scaleX: 1,
              filter: "blur(0px)",
              duration: 0.62,
              ease: "power3.out",
              clearProps: "transform,filter",
            },
            0.05
          );
        }

        timeline
          .to(strip, { x: offset + direction * 8, duration: 0.46, ease: "power3.out" }, 0.06)
          .to(strip, { x: offset, duration: 0.12, ease: "power1.out" }, 0.52);
        if (otherStrips.length > 0) {
          timeline.to(otherStrips, { x: -direction * 24, duration: 0.62, ease: "power3.inOut" }, 0.06);
        }

        /* Asentamiento: pulso breve en el fotograma y énfasis en su número. */
        if (current.number) {
          timeline.fromTo(
            current.number,
            { scale: 1, filter: "brightness(1)" },
            {
              scale: 1.22,
              filter: "brightness(1.7)",
              duration: 0.18,
              yoyo: true,
              repeat: 1,
              ease: "power2.inOut",
              transformOrigin: "center center",
              clearProps: "transform,filter",
            },
            0.62
          );
        }
        if (frame) {
          timeline.fromTo(
            frame,
            { scale: 1 },
            {
              scale: 1.05,
              duration: 0.14,
              yoyo: true,
              repeat: 1,
              ease: "power2.out",
              clearProps: "transform",
            },
            0.64
          );
        }

        gsap.set(dialog, { opacity: 0 });
        gsap.set(panel, { clipPath: clipFromRect(centeredRect), opacity: 0 });
        timeline
          .to(dialog, { opacity: 1, duration: 0.14 }, 0.72)
          .to(panel, { opacity: 1, duration: 0.01 }, 0.72)
          .to(panel, { clipPath: FULL_CLIP, duration: 0.72, ease: "power3.inOut" }, 0.74);

        if (veil) {
          gsap.set(veil, { xPercent: -110, opacity: 0 });
          timeline
            .to(veil, { xPercent: 110, duration: 0.8, ease: "power2.inOut" }, 0.8)
            .to(veil, { opacity: 0.85, duration: 0.2 }, 0.92)
            .to(veil, { opacity: 0, duration: 0.2 }, 1.42);
        }

        if (current.glows.length > 0) {
          timeline.to(current.glows, { opacity: 1, duration: 0.5 }, 1);
        }
        if (current.perforations.length > 0) {
          timeline.to(current.perforations, { opacity: 1, duration: 0.4 }, 1);
        }
        if (current.filmPrints.length > 0) {
          timeline.to(current.filmPrints, { opacity: 1, duration: 0.4 }, 1);
        }
        revealAt = 1.08;
      } else {
        gsap.set(dialog, { opacity: 1 });
        gsap.set(panel, { clipPath: FULL_CLIP, opacity: 1 });
        if (veil) {
          gsap.set(veil, { opacity: 0, xPercent: -110 });
        }
        const restored = [
          ...current.glows,
          ...current.perforations,
          ...current.filmPrints,
          current.number,
          current.group,
          current.frame,
        ].filter((element): element is HTMLElement => Boolean(element));
        gsap.set(restored, { clearProps: "opacity,filter,transform" });
      }

      const revealDuration = shouldAdvance ? 1.1 : 0.4;
      if (image) {
        timeline.fromTo(
          image,
          { filter: NEGATIVE_FILTER },
          { filter: NEUTRAL_FILTER, duration: revealDuration, ease: "sine.out", clearProps: "filter" },
          revealAt
        );
      }
      if (texts.length > 0) {
        timeline.fromTo(
          texts,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, clearProps: "opacity,transform" },
          revealAt + (shouldAdvance ? 0.4 : 0.1)
        );
      }

      enteredRef.current = true;
    },
    {
      scope: dialogRef,
      dependencies: [project.slug, prefersReducedMotion, originRect, openedFromFrame],
      revertOnUpdate: true,
    }
  );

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

  const requestClose = useCallback(() => {
    if (closingRef.current) {
      return;
    }
    if (openingRef.current) {
      pendingCloseRef.current = true;
      return;
    }
    closingRef.current = true;

    const dialog = dialogRef.current;
    const panel = panelRef.current;
    const current = stage();
    const targetRect = current.frame?.getBoundingClientRect() ?? originRect;

    if (prefersReducedMotion || !dialog || !panel || !targetRect) {
      onClose();
      return;
    }

    const others = current.cells.filter((cell) => cell !== current.frame);
    const timeline = gsap.timeline({
      onComplete: () => {
        closeTimelineRef.current = null;
        const restored = [
          current.number,
          current.group,
          current.frame,
          ...current.glows,
          ...current.perforations,
          ...current.filmPrints,
        ].filter((element): element is HTMLElement => Boolean(element));
        gsap.set(restored, { clearProps: "opacity,filter,transform" });
        onClose();
      },
    });
    closeTimelineRef.current = timeline;
    timeline
      .to(contentRef.current, { opacity: 0, y: 8, duration: 0.18, ease: "power1.in" }, 0)
      .to(panel, { clipPath: clipFromRect(targetRect), duration: 0.65, ease: "power3.inOut" }, 0)
      .to(dialog, { opacity: 0, duration: 0.22 }, 0.78);
    if (others.length > 0) {
      timeline.to(others, { opacity: 1, duration: 0.35 }, 0.55);
    }
    if (current.glows.length > 0) {
      timeline.to(current.glows, { opacity: 1, duration: 0.4, clearProps: "opacity" }, 0.55);
    }
    if (current.perforations.length > 0) {
      timeline.to(current.perforations, { opacity: 1, duration: 0.4, clearProps: "opacity" }, 0.55);
    }
    if (current.filmPrints.length > 0) {
      timeline.to(current.filmPrints, { opacity: 1, duration: 0.4, clearProps: "opacity" }, 0.55);
    }
    if (current.number) {
      timeline.to(
        current.number,
        { scale: 1, filter: "brightness(1)", duration: 0.3, clearProps: "transform,filter" },
        0.55
      );
    }
    if (current.strips.length > 0) {
      timeline.to(current.strips, { x: 0, duration: 0.45, ease: "power3.inOut" }, 0.55);
    }
  }, [onClose, originRect, prefersReducedMotion, stage]);

  requestCloseRef.current = requestClose;

  useEffect(() => {
    return () => {
      closeTimelineRef.current?.kill();
    };
  }, []);

  useEffect(() => () => {
    if (openingRef.current) {
      onEntryComplete();
    }
  }, [onEntryComplete]);

  useEffect(
    () => () => {
      const current = stage();
      const targets = [
        dialogRef.current,
        panelRef.current,
        contentRef.current,
        veilRef.current,
        current.number,
        current.group,
        current.frame,
        ...current.strips,
        ...current.cells,
        ...current.glows,
        ...current.perforations,
        ...current.filmPrints,
      ].filter((element): element is HTMLElement => Boolean(element));
      gsap.killTweensOf(targets);
    },
    [stage]
  );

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
        <span ref={veilRef} className={styles.sweep} aria-hidden="true">
          <LightLeak direction="right" style={VEIL_OPACITY} />
        </span>
      </div>
    </div>
  );
}
