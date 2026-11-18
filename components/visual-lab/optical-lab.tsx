"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useMediaQuery } from "@/hooks/use-media-query";
import { useReducedMotion } from "@/hooks/use-reduced-motion";
import {
  createGlassStage,
  type GlassStageHandle,
} from "./glass-stage";
import styles from "./optical-lab.module.css";

const SOURCE = "/visual-lab/source.webp";

const INTENSITY_LEVELS = [
  { id: "off", label: "Apagado", value: 0 },
  { id: "moderate", label: "Moderado", value: 0.55 },
  { id: "intense", label: "Intenso", value: 1 },
] as const;

type IntensityId = (typeof INTENSITY_LEVELS)[number]["id"];
type StageStatus = "loading" | "ready" | "error";
type SourceKind = "image" | "placeholder";

function intensityValue(id: IntensityId): number {
  return INTENSITY_LEVELS.find((level) => level.id === id)?.value ?? 0.55;
}

/**
 * Isolated evaluation surface for the glass image treatment.
 *
 * This route is intentionally independent from the entry sculpture and the
 * Hero. The stage is a single reusable component: a local image (or a temporary
 * canvas placeholder) plus a custom PixiJS filter controlled by the panel.
 */
export function OpticalLab() {
  const canvasHostRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<GlassStageHandle | null>(null);
  const levelRef = useRef<IntensityId>("moderate");

  const [level, setLevel] = useState<IntensityId>("moderate");
  const [status, setStatus] = useState<StageStatus>("loading");
  const [sourceKind, setSourceKind] = useState<SourceKind>("image");

  const prefersReducedMotion = useReducedMotion();
  const hasFinePointer = useMediaQuery("(pointer: fine)");

  levelRef.current = level;

  /* The site shell marks the document as `entry-active` on a first visit.
     This route has no entry overlay, so it must not inherit the scroll lock. */
  useEffect(() => {
    document.documentElement.classList.remove("entry-active");
  }, []);

  useEffect(() => {
    const host = canvasHostRef.current;
    if (!host) {
      return;
    }

    let disposed = false;
    let stage: GlassStageHandle | null = null;

    const reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    createGlassStage(host, {
      source: SOURCE,
      intensity: intensityValue(levelRef.current),
      reducedMotion,
    })
      .then((nextStage) => {
        if (disposed) {
          nextStage.destroy();
          return;
        }

        stage = nextStage;
        stageRef.current = nextStage;
        setSourceKind(nextStage.placeholder ? "placeholder" : "image");
        setStatus("ready");
      })
      .catch(() => {
        if (!disposed) {
          setStatus("error");
        }
      });

    return () => {
      disposed = true;
      stageRef.current = null;
      stage?.destroy();
    };
  }, []);

  useEffect(() => {
    stageRef.current?.setIntensity(intensityValue(level));
  }, [level]);

  const handleReset = useCallback(() => {
    stageRef.current?.resetLight();
  }, []);

  const interactionHint = prefersReducedMotion
    ? "Movimiento reducido: la imagen queda estática, sin seguimiento del puntero."
    : !hasFinePointer
      ? "Táctil: toca la imagen para inclinar la luz sobre el vidrio."
      : "Mueve el puntero sobre la imagen: la refracción y el brillo siguen la luz.";

  return (
    <main className={styles.page} data-lab-root="">
      <header className={styles.header}>
        <Link className={styles.back} href="/">
          <span aria-hidden="true">←</span> Volver al portfolio
        </Link>

        <p className={styles.kicker}>Chaotic Nature · Visual Lab 02</p>
        <h1 className={styles.title}>
          Organic <span className={styles.titleAccent}>Optics</span>
        </h1>
        <p className={styles.lede}>
          Estudio aislado de una imagen de vidrio con refracción, luz especular
          y paralaje. Una sola fotografía, un filtro y cero WebGL manual: sirve
          para medir la calidad del efecto antes de decidir si sustituye la
          escultura de la entrada.
        </p>
      </header>

      <section className={styles.layout} aria-labelledby="lab-stage-title">
        <div className={styles.stageColumn}>
          <div
            className={styles.stage}
            data-lab-intensity={level}
            data-lab-status={status}
            data-lab-source={sourceKind}
          >
            <div
              ref={canvasHostRef}
              className={styles.canvasHost}
              data-lab-canvas=""
              role="img"
              aria-label="Estudio interactivo de vidrio orgánico: la refracción y el brillo responden al puntero."
            />

            <div className={styles.stageChrome} aria-hidden="true">
              <span>
                {status === "ready" && sourceKind === "image"
                  ? "SOURCE.WEBP"
                  : sourceKind === "placeholder"
                    ? "PLACEHOLDER"
                    : "STANDBY"}
              </span>
              <span>1600 × 1200 · PIXIJS 8</span>
            </div>

            {status === "loading" ? (
              <div className={styles.loading} role="status">
                <span className={styles.loadingMark} aria-hidden="true" />
                Preparando el vidrio…
              </div>
            ) : null}

            {status === "error" ? (
              <div className={styles.error} role="alert">
                <p className={styles.errorTitle}>WebGL no disponible</p>
                <p>
                  Este laboratorio necesita WebGL para renderizar la imagen. La
                  ruta publicada sigue funcionando con su implementación
                  actual.
                </p>
              </div>
            ) : null}
          </div>

          <p id="lab-stage-title" className={styles.caption}>
            {status === "error"
              ? "Este navegador no pudo iniciar WebGL; el laboratorio no llega a cargar la imagen."
              : sourceKind === "placeholder"
                ? "Placeholder temporal. Añade la fotografía definitiva en /public/visual-lab/source.webp y recarga."
                : "La imagen se muestra con cobertura completa; el filtro trabaja sobre el resultado renderizado, no sobre el archivo original."}
          </p>
        </div>

        <aside className={styles.panel} aria-labelledby="lab-controls-title">
          <div className={styles.panelHeader}>
            <h2 id="lab-controls-title" className={styles.panelTitle}>
              Controles
            </h2>
            <span className={styles.status} data-tone={status === "error" ? "bad" : "ok"}>
              {status === "error"
                ? "Error"
                : status === "loading"
                  ? "Cargando"
                  : "Activo"}
            </span>
          </div>

          <fieldset className={styles.fieldset}>
            <legend className={styles.legend}>Intensidad del efecto</legend>
            <div
              className={styles.segmented}
              role="group"
              aria-label="Intensidad del efecto"
            >
              {INTENSITY_LEVELS.map((option) => (
                <button
                  key={option.id}
                  type="button"
                  className={styles.segment}
                  data-active={level === option.id}
                  aria-pressed={level === option.id}
                  disabled={prefersReducedMotion}
                  onClick={() => setLevel(option.id)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p className={styles.fieldHint}>
              {prefersReducedMotion
                ? "Controles desactivados: con movimiento reducido se muestra una sola imagen estática."
                : "Compara el efecto apagado, moderado e intenso. Moderado es el punto de partida recomendado para una imagen final."}
            </p>
          </fieldset>

          <div className={styles.divider} aria-hidden="true" />

          <div className={styles.panelBlock}>
            <p className={styles.blockLabel}>Interacción</p>
            <p className={styles.blockText}>{interactionHint}</p>
            <button
              type="button"
              className={styles.reset}
              onClick={handleReset}
              disabled={prefersReducedMotion}
            >
              Recentrar luz
            </button>
          </div>

          <div className={styles.divider} aria-hidden="true" />

          <dl className={styles.meta}>
            <div>
              <dt>Fuente</dt>
              <dd>{sourceKind === "placeholder" ? "Placeholder" : "source.webp"}</dd>
            </div>
            <div>
              <dt>Filtro</dt>
              <dd>Refracción + especular</dd>
            </div>
            <div>
              <dt>Capas</dt>
              <dd>Imagen única</dd>
            </div>
            <div>
              <dt>Render</dt>
              <dd>WebGL · PixiJS 8</dd>
            </div>
          </dl>

          <p className={styles.note}>
            Laboratorio cerrado: no sustituye la escultura actual ni la
            transición de la entrada.
          </p>
        </aside>
      </section>

      <footer className={styles.footer}>
        <span>Chaotic Nature — The art of capturing the unexpected.</span>
        <span>Prueba técnica aislada · Sin impacto en la página publicada</span>
      </footer>
    </main>
  );
}
