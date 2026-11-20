"use client";

import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import Image from "next/image";
import { useLanguage } from "@/components/shared/language-provider";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import { gsap, useGSAP } from "@/lib/gsap";
import { projects, type Project } from "@/lib/content/projects";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ContactFrame, type ContactFrameData } from "./contact-frame";
import { workContent } from "./work-content";
import styles from "./work.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LENS_SIZE = 140;
const ZOOM = 1.8;
const FRAME_COUNT = 18;
const INTRO_NUMBER = 1;
const EXTRA_MOBILE_NUMBER = 4;
const PROJECT_POSITIONS: Readonly<Record<string, number>> = {
  "twilight-chat": 2,
  athenea: 5,
  globalance: 9,
  matecode: 16,
};

type QuickSetter = (value: number) => void;
type SheetLayout = "mobile" | "tablet" | "desktop";

const frames: readonly ContactFrameData[] = Array.from(
  { length: FRAME_COUNT },
  (_, index): ContactFrameData => {
    const number = index + 1;
    const project = projects.find((item) => PROJECT_POSITIONS[item.slug] === number);

    if (project) {
      return {
        kind: "project",
        number,
        project,
        markVariant: projects.indexOf(project),
      };
    }

    if (number === INTRO_NUMBER) {
      return { kind: "intro", number };
    }

    return {
      kind: "discard",
      number,
      variant: number % 3,
      crossed: [3, 6, 11, 14, 18].includes(number),
      blueMark: number === 12,
    };
  }
);

const mobileFrames = frames.filter(
  (frame) => frame.kind === "project" || frame.number === INTRO_NUMBER || frame.number === EXTRA_MOBILE_NUMBER
);

function chunk<T>(items: readonly T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push([...items.slice(index, index + size)]);
  }
  return groups;
}

export function ContactSheet() {
  const { locale } = useLanguage();
  const content = workContent[locale];
  const isMobile = useMediaQuery("(max-width: 639px)");
  const isTabletOnly = useMediaQuery("(min-width: 640px) and (max-width: 1023px)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const prefersReducedMotion = useReducedMotion();

  const layout: SheetLayout = isMobile ? "mobile" : isTabletOnly ? "tablet" : "desktop";
  const magnifierEnabled = layout === "desktop" && finePointer && !prefersReducedMotion;
  const sourceFrames = layout === "mobile" ? mobileFrames : frames;
  const stripSize = layout === "mobile" ? 2 : layout === "tablet" ? 9 : 6;
  const strips = chunk(sourceFrames, stripSize);

  const rootRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensInnerRef = useRef<HTMLDivElement>(null);
  const activeRect = useRef<DOMRect | null>(null);
  const quickX = useRef<QuickSetter | null>(null);
  const quickY = useRef<QuickSetter | null>(null);
  const quickLeft = useRef<QuickSetter | null>(null);
  const quickTop = useRef<QuickSetter | null>(null);

  const [lensProject, setLensProject] = useState<Project | null>(null);
  const [lensSize, setLensSize] = useState({ width: LENS_SIZE, height: LENS_SIZE });

  useGSAP(
    () => {
      const root = rootRef.current;
      if (!root || prefersReducedMotion) {
        return;
      }

      const paths = gsap.utils.toArray<SVGPathElement>(`.${styles.pencilPath}`, root);
      gsap.set(paths, { strokeDasharray: 1, strokeDashoffset: 1 });

      const trigger = ScrollTrigger.create({
        trigger: root,
        start: "top 78%",
        once: true,
        onEnter: () => {
          gsap.to(paths, {
            strokeDashoffset: 0,
            duration: 0.9,
            stagger: 0.07,
            ease: "power2.out",
          });
        },
      });

      return () => trigger.kill();
    },
    { scope: rootRef, dependencies: [layout, prefersReducedMotion] }
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root || prefersReducedMotion) {
      return;
    }

    const links = Array.from(root.querySelectorAll<HTMLAnchorElement>(`.${styles.projectFrame}`));
    const retouch = (link: HTMLAnchorElement) => {
      const paths = Array.from(link.querySelectorAll<SVGPathElement>(`.${styles.pencilPath}`));
      if (paths.length === 0) {
        return;
      }
      gsap.fromTo(
        paths,
        { strokeDashoffset: 0.14 },
        {
          strokeDashoffset: 0,
          duration: 0.32,
          stagger: 0.04,
          ease: "power2.out",
          overwrite: true,
        }
      );
    };
    const handlePointerEnter = (event: Event) => retouch(event.currentTarget as HTMLAnchorElement);
    const handleFocus = (event: FocusEvent) => retouch(event.currentTarget as HTMLAnchorElement);

    for (const link of links) {
      link.addEventListener("pointerenter", handlePointerEnter);
      link.addEventListener("focus", handleFocus);
    }

    return () => {
      for (const link of links) {
        link.removeEventListener("pointerenter", handlePointerEnter);
        link.removeEventListener("focus", handleFocus);
      }
      const paths = Array.from(root.querySelectorAll<SVGPathElement>(`.${styles.pencilPath}`));
      gsap.killTweensOf(paths);
    };
  }, [layout, prefersReducedMotion]);

  useEffect(() => {
    if (!magnifierEnabled) {
      return;
    }

    const lens = lensRef.current;
    const inner = lensInnerRef.current;
    if (!lens || !inner) {
      return;
    }

    quickX.current = gsap.quickTo(lens, "x", { duration: 0.18, ease: "power3.out" });
    quickY.current = gsap.quickTo(lens, "y", { duration: 0.18, ease: "power3.out" });
    quickLeft.current = gsap.quickTo(inner, "left", { duration: 0.12, ease: "power2.out" });
    quickTop.current = gsap.quickTo(inner, "top", { duration: 0.12, ease: "power2.out" });

    const hideLens = () => {
      activeRect.current = null;
      setLensProject(null);
    };
    window.addEventListener("scroll", hideLens, { passive: true });

    return () => {
      window.removeEventListener("scroll", hideLens);
      quickX.current = null;
      quickY.current = null;
      quickLeft.current = null;
      quickTop.current = null;
      gsap.killTweensOf([lens, inner]);
    };
  }, [magnifierEnabled]);

  const placeLens = (clientX: number, clientY: number, rect: DOMRect, immediate = false) => {
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const x = clientX - LENS_SIZE / 2;
    const y = clientY - LENS_SIZE / 2;
    const left = LENS_SIZE / 2 - localX * ZOOM;
    const top = LENS_SIZE / 2 - localY * ZOOM;

    if (immediate) {
      if (lensRef.current) {
        gsap.set(lensRef.current, { x, y });
      }
      if (lensInnerRef.current) {
        gsap.set(lensInnerRef.current, { left, top });
      }
      return;
    }

    quickX.current?.(x);
    quickY.current?.(y);
    quickLeft.current?.(left);
    quickTop.current?.(top);
  };

  const handleProjectEnter = (event: ReactPointerEvent<HTMLAnchorElement>, project: Project) => {
    if (!magnifierEnabled) {
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    activeRect.current = rect;
    setLensProject(project);
    setLensSize({ width: rect.width, height: rect.height });
    placeLens(event.clientX, event.clientY, rect, true);
  };

  const handleProjectMove = (event: ReactPointerEvent<HTMLAnchorElement>) => {
    if (!magnifierEnabled || !activeRect.current) {
      return;
    }
    placeLens(event.clientX, event.clientY, activeRect.current);
  };

  const handleProjectLeave = () => {
    activeRect.current = null;
    setLensProject(null);
  };

  return (
    <div ref={rootRef} className={styles.sheet}>
      <span className={styles.filmEdge} aria-hidden="true">
        {content.filmEdge}
      </span>

      <p className="sr-only">{content.summaryLabel}</p>
      <ul className="sr-only">
        {projects.map((project) => (
          <li key={project.slug}>{project.title}</li>
        ))}
      </ul>

      <div className={styles.strips} data-layout={layout}>
        {strips.map((strip, index) => (
          <div key={`${layout}-${index}`} className={styles.strip}>
            {strip.map((frame) => (
              <ContactFrame
                key={frame.number}
                frame={frame}
                introText={content.introFrame}
                viewCasePrefix={content.viewCasePrefix}
                onProjectEnter={handleProjectEnter}
                onProjectMove={handleProjectMove}
                onProjectLeave={handleProjectLeave}
              />
            ))}
          </div>
        ))}
      </div>

      {magnifierEnabled ? (
        <div
          ref={lensRef}
          className={styles.lens}
          data-active={lensProject ? "true" : "false"}
          aria-hidden="true"
        >
          <div
            ref={lensInnerRef}
            className={styles.lensInner}
            style={{ width: lensSize.width, height: lensSize.height }}
          >
            {lensProject?.cover ? (
              <Image src={lensProject.cover} alt="" fill sizes="140px" className={styles.cover} />
            ) : (
              <span className={styles.lensTitle}>{lensProject?.title}</span>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
