"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import { useLanguage } from "@/components/shared/language-provider";
import { useLenis } from "@/components/shared/smooth-scroll-provider";
import { LightLeak, type LightLeakDirection } from "@/components/shared/light-leak";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  getProject,
  PROJECT_FRAME_POSITIONS,
  projects,
  type Project,
  type ProjectsImageAvailability,
} from "@/lib/content/projects";
import { gsap, useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ContactFrame, type ContactFrameData } from "./contact-frame";
import { FilmDust } from "./film-dust";
import { stripCenterOffset } from "./film-geometry";
import { workContent } from "@/lib/content/work";
import { ProjectModal } from "./project-modal";
import styles from "./work.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LENS_SIZE = 120;
const ZOOM = 1.8;
const FRAME_COUNT = 15;
const INTRO_NUMBER = 1;
const EXTRA_MOBILE_NUMBERS = [4, 7, 11, 15] as const;
const LEAK_FRAMES: Readonly<Record<number, LightLeakDirection>> = {
  4: "left",
  7: "right",
  11: "bottom-streak",
  15: "top-corner",
};
const FILM_PRINT_FRAMES: Readonly<Record<number, "top" | "bottom">> = {
  2: "top",
  4: "bottom",
  6: "top",
  9: "bottom",
  12: "bottom",
  15: "top",
};
/* 2560 px: recorrido máximo ~523 px y paso ~261 px → ceil(523/261)+1 = 3;
   se añade uno más por el desfase de 0,35 fotograma entre tiras. */
const GHOST_FRAMES_PER_SIDE = 4;
const GHOST_INDICES = Array.from({ length: GHOST_FRAMES_PER_SIDE }, (_, index) => index);
const STRIP_SHIFTS: readonly string[] = [
  "0px",
  "calc(var(--frame-w) * 0.35)",
  "calc(var(--frame-w) * -0.2)",
];
const BLUE_MARK_FRAMES = [10] as const;
const SPILL_FRAMES = [4] as const;
const PROJECT_PARAM = "proyecto";
const LEAK_EDGE = 56;
const LEAK_FULL_OPACITY = { "--leak-opacity": 1 } as CSSProperties;

type QuickSetter = (value: number) => void;
type SheetLayout = "mobile" | "tablet" | "desktop";

interface ContactSheetProps {
  readonly imagesAvailable: ProjectsImageAvailability;
}

const frames: readonly ContactFrameData[] = Array.from(
  { length: FRAME_COUNT },
  (_, index): ContactFrameData => {
    const number = index + 1;
    const filmPrintSide = FILM_PRINT_FRAMES[number];
    const leak = LEAK_FRAMES[number];
    const spill = (SPILL_FRAMES as readonly number[]).includes(number);
    const project = projects.find((item) => PROJECT_FRAME_POSITIONS[item.slug] === number);

    if (project) {
      return {
        kind: "project",
        number,
        project,
        markVariant: projects.indexOf(project),
        filmPrintSide,
        leak,
        spill,
      };
    }

    if (number === INTRO_NUMBER) {
      return { kind: "intro", number, filmPrintSide, leak };
    }

    return {
      kind: "discard",
      number,
      variant: number % 3,
      blueMark: (BLUE_MARK_FRAMES as readonly number[]).includes(number),
      filmPrintSide,
      leak,
      spill,
    };
  }
);

const mobileFrames = frames.filter(
  (frame) =>
    frame.kind === "project" ||
    frame.number === INTRO_NUMBER ||
    (EXTRA_MOBILE_NUMBERS as readonly number[]).includes(frame.number)
);

function chunk<T>(items: readonly T[], size: number): T[][] {
  const groups: T[][] = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push([...items.slice(index, index + size)]);
  }
  return groups;
}

function readProjectParam(): string | null {
  const slug = new URLSearchParams(window.location.search).get(PROJECT_PARAM);
  return slug && getProject(slug) ? slug : null;
}

function projectUrl(slug: string | null): string {
  const url = new URL(window.location.href);
  if (slug) {
    url.searchParams.set(PROJECT_PARAM, slug);
  } else {
    url.searchParams.delete(PROJECT_PARAM);
  }
  return `${url.pathname}${url.search}${url.hash}`;
}

export function ContactSheet({ imagesAvailable }: ContactSheetProps) {
  const { locale } = useLanguage();
  const content = workContent[locale];
  const lenis = useLenis();
  const isMobile = useMediaQuery("(max-width: 639px)");
  const isTabletOnly = useMediaQuery("(min-width: 640px) and (max-width: 1023px)");
  const finePointer = useMediaQuery("(hover: hover) and (pointer: fine)");
  const prefersReducedMotion = useReducedMotion();

  const [lensProject, setLensProject] = useState<Project | null>(null);
  const [lensSize, setLensSize] = useState({ width: LENS_SIZE, height: LENS_SIZE });
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const [originRect, setOriginRect] = useState<DOMRect | null>(null);

  const layout: SheetLayout = isMobile ? "mobile" : isTabletOnly ? "tablet" : "desktop";
  const magnifierEnabled =
    layout === "desktop" && finePointer && !prefersReducedMotion && activeSlug === null;
  const sourceFrames = layout === "mobile" ? mobileFrames : frames;
  const stripSize = layout === "mobile" ? 2 : 5;
  const strips = chunk(sourceFrames, stripSize);

  const rootRef = useRef<HTMLDivElement>(null);
  const lensRef = useRef<HTMLDivElement>(null);
  const lensInnerRef = useRef<HTMLDivElement>(null);
  const activeRect = useRef<DOMRect | null>(null);
  const quickX = useRef<QuickSetter | null>(null);
  const quickY = useRef<QuickSetter | null>(null);
  const quickLeft = useRef<QuickSetter | null>(null);
  const quickTop = useRef<QuickSetter | null>(null);
  const pushedRef = useRef(false);
  const originSlugRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const previousSlugRef = useRef<string | null>(null);

  const activeProject = activeSlug ? getProject(activeSlug) : undefined;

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

      return () => {
        trigger.kill();
        gsap.killTweensOf(paths);
      };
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

    quickX.current = gsap.quickTo(lens, "x", { duration: 0.1, ease: "power3.out" });
    quickY.current = gsap.quickTo(lens, "y", { duration: 0.1, ease: "power3.out" });
    quickLeft.current = gsap.quickTo(inner, "left", { duration: 0.1, ease: "power2.out" });
    quickTop.current = gsap.quickTo(inner, "top", { duration: 0.1, ease: "power2.out" });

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

  /* URL espejo del modal: ?proyecto=<slug>. Se lee tras hidratar para no
     introducir un árbol distinto en el servidor. */
  useEffect(() => {
    const initial = readProjectParam();
    if (initial) {
      originSlugRef.current = initial;
      pushedRef.current = true;
      window.history.replaceState(null, "", projectUrl(null));
      window.history.pushState(null, "", projectUrl(initial));
      setActiveSlug(initial);
    }

    const handlePopState = () => {
      const slug = readProjectParam();
      if (slug) {
        originSlugRef.current = slug;
      }
      pushedRef.current = false;
      setOriginRect(null);
      setActiveSlug(slug);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  /* El modal vive en un portal, así que el resto del documento puede volverse
     inerte sin afectar al diálogo. */
  useEffect(() => {
    if (!activeSlug) {
      return;
    }

    const root = document.documentElement;
    root.classList.add("projects-modal-active");
    lenis?.stop();

    const regions = Array.from(
      document.querySelectorAll<HTMLElement>("header, main, footer, [data-entry-root]")
    );
    regions.forEach((region) => region.setAttribute("inert", ""));

    return () => {
      root.classList.remove("projects-modal-active");
      lenis?.start();
      regions.forEach((region) => region.removeAttribute("inert"));
    };
  }, [activeSlug, lenis]);

  useEffect(() => {
    if (activeSlug !== null) {
      return;
    }
    const slug = originSlugRef.current;
    originSlugRef.current = null;
    if (!slug) {
      return;
    }
    document.querySelector<HTMLElement>(`[data-project-frame="${slug}"]`)?.focus({ preventScroll: true });
  }, [activeSlug]);

  /* Al cambiar de proyecto bajo el modal, se recolocan las tiras en silencio
     para que el cierre vuelva al fotograma activo sin repetir el avance. */
  useEffect(() => {
    const previous = previousSlugRef.current;
    previousSlugRef.current = activeSlug;
    if (prefersReducedMotion || !previous || !activeSlug || previous === activeSlug) {
      return;
    }

    const root = rootRef.current;
    const frame = root?.querySelector<HTMLElement>(`[data-project-frame="${activeSlug}"]`);
    const strip = frame?.closest<HTMLElement>("[data-strip-index]");
    if (!root || !frame || !strip) {
      return;
    }

    const strips = Array.from(root.querySelectorAll<HTMLElement>("[data-strip-index]"));
    gsap.set(strips, { x: 0 });
    gsap.set(strip, { x: stripCenterOffset(strip, frame) });
  }, [activeSlug, prefersReducedMotion]);

  const openProject = useCallback((project: Project, frame: HTMLAnchorElement) => {
    if (busyRef.current) {
      return;
    }
    busyRef.current = true;
    originSlugRef.current = project.slug;
    pushedRef.current = true;
    window.history.pushState(null, "", projectUrl(project.slug));
    setOriginRect(frame.getBoundingClientRect());
    setActiveSlug(project.slug);
  }, []);

  const navigateProject = useCallback((slug: string) => {
    if (!getProject(slug)) {
      return;
    }
    originSlugRef.current = slug;
    window.history.replaceState(null, "", projectUrl(slug));
    setActiveSlug(slug);
  }, []);

  const closeProject = useCallback(() => {
    if (pushedRef.current) {
      pushedRef.current = false;
      window.history.back();
      return;
    }
    window.history.replaceState(null, "", projectUrl(null));
    setActiveSlug(null);
    setOriginRect(null);
  }, []);

  const onEntryComplete = useCallback(() => {
    busyRef.current = false;
  }, []);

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

  useEffect(() => {
    const leaks = Array.from(
      rootRef.current?.querySelectorAll<HTMLElement>("[data-edge-leak]") ?? []
    );
    return () => gsap.killTweensOf(leaks);
  }, [layout]);

  /* Fuga de borde: solo cerca de los extremos de cada tira y con puntero fino. */
  const handleStripPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!finePointer || prefersReducedMotion || activeSlug) {
      return;
    }
    const strip = event.currentTarget;
    const group = strip.querySelector<HTMLElement>("[data-frame-group]");
    const rect = (group ?? strip).getBoundingClientRect();
    const threshold = Math.min(LEAK_EDGE, rect.width * 0.12);
    const left = gsap.utils.clamp(0, 1, 1 - (event.clientX - rect.left) / threshold);
    const right = gsap.utils.clamp(0, 1, 1 - (rect.right - event.clientX) / threshold);

    for (const side of ["left", "right"] as const) {
      const leak = strip.querySelector<HTMLElement>(`[data-edge-leak="${side}"]`);
      if (leak) {
        gsap.to(leak, {
          opacity: (side === "left" ? left : right) * 0.75,
          duration: 0.3,
          ease: "power2.out",
          overwrite: true,
        });
      }
    }
  };

  const handleStripPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    const leaks = event.currentTarget.querySelectorAll<HTMLElement>("[data-edge-leak]");
    gsap.to(Array.from(leaks), { opacity: 0, duration: 0.4, ease: "power2.out", overwrite: true });
  };

  return (
    <div ref={rootRef} className={styles.sheet}>
      <p className="sr-only">{content.summaryLabel}</p>
      <ul className="sr-only">
        {projects.map((project) => (
          <li key={project.slug}>{project.title}</li>
        ))}
      </ul>

      <div className={styles.strips} data-layout={layout}>
        {strips.map((strip, index) => (
          <div key={`${layout}-${index}`} className={styles.stripRow}>
            <span className={styles.safelightGlow} data-safelight-glow aria-hidden="true" />
            <div
              className={styles.strip}
              data-strip-index={index}
              onPointerMove={handleStripPointerMove}
              onPointerLeave={handleStripPointerLeave}
            >
              <span
                className={`${styles.perforations} ${styles.perforationsTop}`}
                data-perforations
                aria-hidden="true"
              />
              <span
                className={`${styles.perforations} ${styles.perforationsBottom}`}
                data-perforations
                aria-hidden="true"
              />
              <div
                className={styles.film}
                data-film
                style={{ "--strip-shift": STRIP_SHIFTS[index] } as CSSProperties}
              >
                {layout !== "mobile"
                  ? GHOST_INDICES.map((ghost) => (
                      <span key={`left-${ghost}`} className={styles.ghostFrame} aria-hidden="true">
                        <FilmDust variant={(index * 5 + ghost) % 5} faint />
                      </span>
                    ))
                  : null}
                <div className={styles.frameGroup} data-frame-group>
                  <span
                    className={`${styles.edgeLeak} ${styles.edgeLeakLeft}`}
                    data-edge-leak="left"
                    aria-hidden="true"
                  >
                    <LightLeak direction="left" style={LEAK_FULL_OPACITY} />
                  </span>
                  <span
                    className={`${styles.edgeLeak} ${styles.edgeLeakRight}`}
                    data-edge-leak="right"
                    aria-hidden="true"
                  >
                    <LightLeak direction="right" style={LEAK_FULL_OPACITY} />
                  </span>
                  {strip.map((frame) => (
                    <ContactFrame
                      key={frame.number}
                      frame={frame}
                      introText={content.introFrame}
                      filmPrint={content.filmPrint}
                      frameNumberPrefix={content.frameNumberPrefix}
                      viewCasePrefix={content.viewCasePrefix}
                      viewCaseHint={content.viewCaseHint}
                      finePointer={finePointer}
                      coverAvailable={
                        frame.kind === "project"
                          ? (imagesAvailable[frame.project.slug]?.cover ?? false)
                          : false
                      }
                      onProjectOpen={openProject}
                      onProjectEnter={handleProjectEnter}
                      onProjectMove={handleProjectMove}
                      onProjectLeave={handleProjectLeave}
                    />
                  ))}
                </div>
                {layout !== "mobile"
                  ? GHOST_INDICES.map((ghost) => (
                      <span key={`right-${ghost}`} className={styles.ghostFrame} aria-hidden="true">
                        <FilmDust variant={(index * 5 + ghost + 2) % 5} faint />
                      </span>
                    ))
                  : null}
              </div>
            </div>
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
            {lensProject?.cover && imagesAvailable[lensProject.slug]?.cover ? (
              <Image src={lensProject.cover} alt="" fill sizes="120px" className={styles.cover} />
            ) : (
              <span className={styles.lensTitle}>{lensProject?.title}</span>
            )}
          </div>
        </div>
      ) : null}

      {activeProject && typeof document !== "undefined"
        ? createPortal(
            <ProjectModal
              project={activeProject}
              availability={imagesAvailable[activeProject.slug] ?? { cover: false, gallery: [] }}
              originRect={originRect}
              sheetRef={rootRef}
              openedFromFrame={originRect !== null}
              onClose={closeProject}
              onNavigate={navigateProject}
              onEntryComplete={onEntryComplete}
            />,
            document.body
          )
        : null}
    </div>
  );
}
