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
import { LightLeak, type LightLeakVariant } from "@/components/shared/light-leak";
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
import { workContent } from "@/lib/content/work";
import { ProjectModal } from "./project-modal";
import styles from "./work.module.css";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const LENS_SIZE = 360;
const ZOOM = 2.16;
const FRAME_COUNT = 15;
const INTRO_NUMBER = 1;
const EXTRA_MOBILE_NUMBERS = [4, 7, 11, 13, 15] as const;
const LEAK_FRAMES: Readonly<Record<number, LightLeakVariant>> = {
  4: "corner-tl",
  7: "streak",
  11: "corner-br",
  13: "redbars",
  15: "bands",
};
const FILM_PRINT_FRAMES: Readonly<Record<number, "top" | "bottom">> = {
  2: "top",
  4: "bottom",
  6: "top",
  9: "bottom",
  12: "bottom",
  15: "top",
};
/* 2560 px: con el desfase máximo de 0,35 fotograma, 3 fantasmas por lado
   cubren la tira completa sin dejar huecos en los extremos del viewport. */
const GHOST_FRAMES_PER_SIDE = 3;
const GHOST_INDICES = Array.from({ length: GHOST_FRAMES_PER_SIDE }, (_, index) => index);
const STRIP_SHIFTS: readonly string[] = [
  "0px",
  "calc(var(--frame-w) * 0.35)",
  "calc(var(--frame-w) * -0.2)",
];
const BLUE_MARK_FRAMES = [10] as const;
const SPILL_FRAMES = [4] as const;
const PROJECT_PARAM = "proyecto";
const LEAK_ZONE = 220;
const LENS_MARGIN = 12;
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

const MODAL_IMAGE_WIDTH = 1920;

function decodeAsset(src: string): Promise<void> {
  const image = new window.Image();
  image.decoding = "async";
  image.src = `/_next/image?url=${encodeURIComponent(src)}&w=${MODAL_IMAGE_WIDTH}&q=75`;
  if (typeof image.decode === "function") {
    return image.decode().catch(() => undefined);
  }
  return Promise.resolve();
}

function scheduleIdle(task: () => void): void {
  if (typeof window.requestIdleCallback === "function") {
    window.requestIdleCallback(task, { timeout: 1500 });
    return;
  }
  window.setTimeout(task, 0);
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
  const directLoadRef = useRef(false);
  const originSlugRef = useRef<string | null>(null);
  const busyRef = useRef(false);
  const openTokenRef = useRef(0);
  const coverPromisesRef = useRef(new Map<string, Promise<void>>());
  const projectPromisesRef = useRef(new Map<string, Promise<void>>());
  const edgeQuickRef = useRef(new Map<HTMLElement, QuickSetter>());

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
      directLoadRef.current = true;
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
      openTokenRef.current += 1;
      busyRef.current = false;
      directLoadRef.current = false;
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

  const preloadCover = useCallback(
    (project: Project): Promise<void> => {
      const cached = coverPromisesRef.current.get(project.slug);
      if (cached) {
        return cached;
      }
      const cover = imagesAvailable[project.slug]?.cover ? project.cover : null;
      const promise = cover ? decodeAsset(cover) : Promise.resolve();
      coverPromisesRef.current.set(project.slug, promise);
      return promise;
    },
    [imagesAvailable]
  );

  const preloadProject = useCallback(
    (project: Project): Promise<void> => {
      const cached = projectPromisesRef.current.get(project.slug);
      if (cached) {
        return cached;
      }
      const availability = imagesAvailable[project.slug];
      const promise = (async () => {
        await preloadCover(project);
        for (const [index, src] of project.gallery.entries()) {
          if (availability?.gallery[index]) {
            await decodeAsset(src);
          }
        }
      })();
      projectPromisesRef.current.set(project.slug, promise);
      return promise;
    },
    [imagesAvailable, preloadCover]
  );

  useEffect(() => {
    const root = rootRef.current;
    if (!root) {
      return;
    }
    let cancelled = false;
    scheduleIdle(() => {
      if (!cancelled) {
        for (const project of projects) {
          void preloadProject(project);
        }
      }
    });
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) {
          return;
        }
        observer.disconnect();
        scheduleIdle(() => {
          if (!cancelled) {
            for (const project of projects) {
              void preloadProject(project);
            }
          }
        });
      },
      { rootMargin: "400px" }
    );
    observer.observe(root);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [preloadProject]);

  const openProject = useCallback(
    (project: Project, frame: HTMLAnchorElement) => {
      if (busyRef.current) {
        return;
      }
      busyRef.current = true;
      const token = ++openTokenRef.current;
      const rect = frame.getBoundingClientRect();

      /* La primera señal se pinta antes de cualquier setState: sin esperar al modal. */
      if (!prefersReducedMotion) {
        if (rootRef.current) {
          gsap.set(rootRef.current, { opacity: 0.72, overwrite: "auto" });
        }
        const glow = frame.querySelector<HTMLElement>("[data-shutter-glow]");
        if (glow) {
          gsap.set(glow, { opacity: 0.85, scale: 1.04, overwrite: "auto" });
        }
      }

      originSlugRef.current = project.slug;
      pushedRef.current = true;
      window.history.pushState(null, "", projectUrl(project.slug));
      setOriginRect(rect);
      activeRect.current = null;
      setLensProject(null);

      void Promise.race([
        preloadCover(project),
        new Promise<void>((resolve) => window.setTimeout(resolve, 150)),
      ]).then(() => {
        if (token !== openTokenRef.current) {
          return;
        }
        setOriginRect(frame.getBoundingClientRect());
        setActiveSlug(project.slug);
      });
    },
    [prefersReducedMotion, preloadCover]
  );

  const navigateProject = useCallback((slug: string) => {
    if (!getProject(slug)) {
      return;
    }
    openTokenRef.current += 1;
    busyRef.current = false;
    originSlugRef.current = slug;
    window.history.replaceState(null, "", projectUrl(slug));
    setActiveSlug(slug);
  }, []);

  const closeProject = useCallback(() => {
    openTokenRef.current += 1;
    busyRef.current = false;
    if (directLoadRef.current) {
      directLoadRef.current = false;
      pushedRef.current = false;
      window.history.replaceState(null, "", projectUrl(null));
      setActiveSlug(null);
      setOriginRect(null);
      return;
    }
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

  useEffect(() => {
    if (activeSlug !== null) {
      return;
    }
    const root = rootRef.current;
    const glows = Array.from(root?.querySelectorAll<HTMLElement>("[data-shutter-glow]") ?? []);
    if (root) {
      gsap.to(root, { opacity: 1, duration: 0.2, ease: "power2.out", overwrite: "auto" });
    }
    gsap.to(glows, {
      opacity: 0,
      scale: 1,
      duration: 0.2,
      ease: "power2.out",
      overwrite: "auto",
      clearProps: "opacity,transform",
    });
  }, [activeSlug]);

  const placeLens = (clientX: number, clientY: number, rect: DOMRect, immediate = false) => {
    const localX = clientX - rect.left;
    const localY = clientY - rect.top;
    const x = gsap.utils.clamp(
      LENS_MARGIN,
      Math.max(LENS_MARGIN, window.innerWidth - LENS_SIZE - LENS_MARGIN),
      clientX - LENS_SIZE / 2
    );
    const y = gsap.utils.clamp(
      LENS_MARGIN,
      Math.max(LENS_MARGIN, window.innerHeight - LENS_SIZE - LENS_MARGIN),
      clientY - LENS_SIZE / 2
    );
    const left = clientX - x - localX * ZOOM;
    const top = clientY - y - localY * ZOOM;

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
    void preloadProject(project);
    const rect = event.currentTarget.getBoundingClientRect();
    activeRect.current = rect;
    setLensProject(project);
    setLensSize({ width: rect.width * ZOOM, height: rect.height * ZOOM });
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
    const setters = edgeQuickRef.current;
    return () => {
      gsap.killTweensOf(leaks);
      setters.clear();
    };
  }, [layout]);

  /* Fugas en los bordes del viewport, solo al pasar cerca de ellos con puntero fino. */
  const handleStripPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!finePointer || prefersReducedMotion || activeSlug) {
      return;
    }
    const row = event.currentTarget.parentElement;
    const left = gsap.utils.clamp(0, 1, 1 - event.clientX / LEAK_ZONE);
    const right = gsap.utils.clamp(0, 1, 1 - (window.innerWidth - event.clientX) / LEAK_ZONE);

    for (const side of ["left", "right"] as const) {
      const leak = row?.querySelector<HTMLElement>(`[data-edge-leak="${side}"]`);
      if (!leak) {
        continue;
      }
      let setter = edgeQuickRef.current.get(leak);
      if (!setter) {
        setter = gsap.quickTo(leak, "opacity", { duration: 0.3, ease: "power2.out" });
        edgeQuickRef.current.set(leak, setter);
      }
      setter((side === "left" ? left : right) * 0.75);
    }
  };

  const handleStripPointerLeave = (event: ReactPointerEvent<HTMLDivElement>) => {
    const leaks = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>("[data-edge-leak]");
    for (const leak of Array.from(leaks ?? [])) {
      let setter = edgeQuickRef.current.get(leak);
      if (!setter) {
        setter = gsap.quickTo(leak, "opacity", { duration: 0.3, ease: "power2.out" });
        edgeQuickRef.current.set(leak, setter);
      }
      setter(0);
    }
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
            <span
              className={`${styles.viewportLeak} ${styles.viewportLeakLeft}`}
              data-edge-leak="left"
              aria-hidden="true"
            >
              <LightLeak variant="edge" style={LEAK_FULL_OPACITY} eager />
            </span>
            <span
              className={`${styles.viewportLeak} ${styles.viewportLeakRight}`}
              data-edge-leak="right"
              aria-hidden="true"
            >
              <LightLeak variant="edge" style={LEAK_FULL_OPACITY} eager />
            </span>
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
                      onProjectFocus={() => {
                        if (frame.kind === "project") {
                          void preloadProject(frame.project);
                        }
                      }}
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
              <Image src={lensProject.cover} alt="" fill sizes="720px" className={styles.cover} />
            ) : (
              <span className={styles.lensTitle}>{lensProject?.title}</span>
            )}
          </div>
        </div>
      ) : null}

      {activeProject
        ? createPortal(
            <ProjectModal
              open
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
