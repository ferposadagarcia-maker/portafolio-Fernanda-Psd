"use client";

import { useCallback, useEffect, useRef } from "react";
import { useLanguage } from "@/components/shared/language-provider";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { projectCaseContent } from "@/lib/content/project-case";
import {
  getProjectFrameNumber,
  projects,
  type Project,
  type ProjectImageAvailability,
} from "@/lib/content/projects";
import { gsap, useGSAP } from "@/lib/gsap";
import { ProjectDetail } from "@/components/sections/project-case/project-detail";
import styles from "./project-modal.module.css";

gsap.registerPlugin(useGSAP);

const FULL_CLIP = "inset(0px 0px 0px 0px round 0px)";
const NEGATIVE_FILTER = "invert(1) grayscale(1) blur(8px) brightness(0.8)";
const NEUTRAL_FILTER = "invert(0) grayscale(0) blur(0px) brightness(1)";
const TITLE_ID = "project-modal-title";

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
  readonly onClose: () => void;
  readonly onNavigate: (slug: string) => void;
}

export function ProjectModal({
  project,
  availability,
  originRect,
  onClose,
  onNavigate,
}: ProjectModalProps) {
  const { locale } = useLanguage();
  const content = projectCaseContent[locale];
  const prefersReducedMotion = useReducedMotion();

  const dialogRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const flashRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const enteredRef = useRef(false);

  const index = Math.max(0, projects.findIndex((item) => item.slug === project.slug));
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  /* Una única timeline para la apertura; en cambios de proyecto se omiten el
     zoom y el destello y solo se revelan la captura y el texto. */
  const { contextSafe } = useGSAP(
    () => {
      const dialog = dialogRef.current;
      const panel = panelRef.current;
      if (!dialog || !panel) {
        return;
      }

      const image = dialog.querySelector<HTMLElement>("[data-reveal-image]");
      const texts = gsap.utils.toArray<HTMLElement>("[data-reveal-text]", dialog);
      const flash = flashRef.current;
      const isFirstEntry = !enteredRef.current;
      const growsFromFrame = isFirstEntry && Boolean(originRect);

      if (prefersReducedMotion) {
        gsap.set(panel, { clipPath: FULL_CLIP });
        gsap.set(flash, { opacity: 0 });
        gsap.set(image, { clearProps: "filter" });
        gsap.set(texts, { clearProps: "opacity,transform" });
        return;
      }

      const timeline = gsap.timeline({ defaults: { ease: "power2.out" } });

      if (growsFromFrame && originRect) {
        timeline.fromTo(
          panel,
          { clipPath: clipFromRect(originRect) },
          { clipPath: FULL_CLIP, duration: 0.55, ease: "power3.inOut" },
          0
        );
        if (flash) {
          timeline
            .fromTo(flash, { opacity: 0 }, { opacity: 0.25, duration: 0.12, ease: "power1.out" }, 0.26)
            .to(flash, { opacity: 0, duration: 0.23, ease: "power1.in" }, 0.38);
        }
      } else {
        gsap.set(panel, { clipPath: FULL_CLIP });
      }

      const revealAt = growsFromFrame ? 0.38 : 0;
      if (image) {
        timeline.fromTo(
          image,
          { filter: NEGATIVE_FILTER },
          { filter: NEUTRAL_FILTER, duration: 0.9, ease: "sine.out", clearProps: "filter" },
          revealAt
        );
      }
      if (texts.length > 0) {
        timeline.fromTo(
          texts,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, clearProps: "opacity,transform" },
          revealAt + 0.35
        );
      }

      enteredRef.current = true;
    },
    {
      scope: dialogRef,
      dependencies: [project.slug, prefersReducedMotion, originRect],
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
    closingRef.current = true;

    const panel = panelRef.current;
    const targetRect =
      document.querySelector<HTMLElement>(`[data-project-frame="${project.slug}"]`)?.getBoundingClientRect() ??
      originRect;

    if (prefersReducedMotion || !panel || !targetRect) {
      onClose();
      return;
    }

    gsap.to(contentRef.current, { opacity: 0, y: 8, duration: 0.16, ease: "power1.in" });
    gsap.to(panel, {
      clipPath: clipFromRect(targetRect),
      duration: 0.42,
      ease: "power3.inOut",
      onComplete: onClose,
    });
  }, [onClose, originRect, prefersReducedMotion, project.slug]);

  useEffect(
    () => () => {
      const panel = panelRef.current;
      const content = contentRef.current;
      const flash = flashRef.current;
      if (panel) {
        gsap.killTweensOf(panel);
      }
      if (content) {
        gsap.killTweensOf(content);
      }
      if (flash) {
        gsap.killTweensOf(flash);
      }
    },
    []
  );

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        requestClose();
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
        <span ref={flashRef} className={styles.flash} aria-hidden="true" />
      </div>
    </div>
  );
}
