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
  const closeRef = useRef<HTMLButtonElement>(null);
  const closingRef = useRef(false);
  const enteredRef = useRef(false);

  const index = Math.max(0, projects.findIndex((item) => item.slug === project.slug));
  const previous = projects[(index - 1 + projects.length) % projects.length];
  const next = projects[(index + 1) % projects.length];

  useGSAP(
    () => {
      const panel = panelRef.current;
      if (!panel) {
        return;
      }

      if (prefersReducedMotion || !originRect || enteredRef.current) {
        gsap.set(panel, { clipPath: FULL_CLIP });
        return;
      }

      enteredRef.current = true;
      const timeline = gsap.timeline();
      timeline.fromTo(
        panel,
        { clipPath: clipFromRect(originRect) },
        { clipPath: FULL_CLIP, duration: 0.55, ease: "power3.inOut" }
      );
      if (contentRef.current) {
        timeline.fromTo(
          contentRef.current,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
          0.18
        );
      }
    },
    { scope: dialogRef, dependencies: [prefersReducedMotion] }
  );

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
      if (panelRef.current) {
        gsap.killTweensOf(panelRef.current);
      }
      if (contentRef.current) {
        gsap.killTweensOf(contentRef.current);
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
      <div
        ref={panelRef}
        className={styles.panel}
        data-lenis-prevent
        onClick={requestClose}
      >
        <div
          ref={contentRef}
          className={styles.content}
          onClick={(event) => event.stopPropagation()}
        >
          <div className={styles.topBar}>
            <span className={styles.code}>{getProjectFrameNumber(project.slug)}</span>
            <button
              ref={closeRef}
              type="button"
              className={styles.closeButton}
              onClick={requestClose}
            >
              {content.close} <span aria-hidden="true">×</span>
            </button>
          </div>

          <ProjectDetail
            project={project}
            availability={availability}
            headingId={TITLE_ID}
            headingLevel="h2"
            className={styles.detail}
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
    </div>
  );
}
