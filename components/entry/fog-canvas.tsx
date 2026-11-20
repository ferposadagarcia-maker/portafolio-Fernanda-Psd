"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";
import styles from "./fog-canvas.module.css";

const RESOLUTION = 0.5;
const SAMPLE_STEP = 4;
const SAMPLE_INTERVAL_MS = 200;
const CLEAR_THRESHOLD = 48;
const MIN_RADIUS = 90;
const MAX_RADIUS = 150;
const FADE_SECONDS = 0.9;

interface FogCanvasProps {
  readonly fading: boolean;
  readonly onCoverage: (coverage: number) => void;
}

interface Point {
  readonly x: number;
  readonly y: number;
  readonly time: number;
}

function readColorToken(name: string): [number, number, number] {
  const token = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  const hex = token.replace("#", "");
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((character) => character + character)
          .join("")
      : hex;

  return [
    Number.parseInt(full.slice(0, 2), 16) || 0,
    Number.parseInt(full.slice(2, 4), 16) || 0,
    Number.parseInt(full.slice(4, 6), 16) || 0,
  ];
}

export function FogCanvas({ fading, onCoverage }: FogCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadingRef = useRef(fading);
  const onCoverageRef = useRef(onCoverage);
  const segmentsRef = useRef<Array<readonly [Point, Point]>>([]);
  const frameRef = useRef<number | null>(null);
  const lastPointRef = useRef<Point | null>(null);

  useEffect(() => {
    fadingRef.current = fading;
    onCoverageRef.current = onCoverage;
  }, [fading, onCoverage]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      return;
    }

    const [darkR, darkG, darkB] = readColorToken("--color-darkroom");
    const [redR, redG, redB] = readColorToken("--color-safelight-deep");
    const fill = [
      Math.round(darkR * 0.78 + redR * 0.22),
      Math.round(darkG * 0.78 + redG * 0.22),
      Math.round(darkB * 0.78 + redB * 0.22),
    ];

    const fillFog = () => {
      context.globalCompositeOperation = "source-over";
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.fillStyle = `rgba(${fill[0]}, ${fill[1]}, ${fill[2]}, 0.85)`;
      context.fillRect(0, 0, canvas.width, canvas.height);
    };

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1) * RESOLUTION;
      canvas.width = Math.max(1, Math.round(window.innerWidth * ratio));
      canvas.height = Math.max(1, Math.round(window.innerHeight * ratio));
      fillFog();
    };

    const erase = (from: Point, to: Point) => {
      const distance = Math.hypot(to.x - from.x, to.y - from.y);
      const speed = (distance / Math.max(to.time - from.time, 8)) * 16;
      const radius = Math.min(MAX_RADIUS, MIN_RADIUS + Math.max(0, speed) * 0.25);
      const step = Math.max(12, radius * 0.3);
      const dabs = Math.max(1, Math.ceil(distance / step));

      context.globalCompositeOperation = "destination-out";
      for (let index = 0; index <= dabs; index += 1) {
        const progress = index / dabs;
        const x = (from.x + (to.x - from.x) * progress) * RESOLUTION;
        const y = (from.y + (to.y - from.y) * progress) * RESOLUTION;
        const scaledRadius = radius * RESOLUTION;
        const gradient = context.createRadialGradient(x, y, 0, x, y, scaledRadius);
        gradient.addColorStop(0, "rgba(0, 0, 0, 1)");
        gradient.addColorStop(0.55, "rgba(0, 0, 0, 0.9)");
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(x, y, scaledRadius, 0, Math.PI * 2);
        context.fill();
      }
      context.globalCompositeOperation = "source-over";
    };

    const processSegments = () => {
      frameRef.current = null;
      if (document.hidden || fadingRef.current) {
        return;
      }

      const segments = segmentsRef.current;
      segmentsRef.current = [];
      for (const [from, to] of segments) {
        erase(from, to);
      }
    };

    const scheduleDraw = () => {
      if (frameRef.current === null && !document.hidden && !fadingRef.current) {
        frameRef.current = requestAnimationFrame(processSegments);
      }
    };

    const isButton = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("button"));

    const handlePointerDown = (event: PointerEvent) => {
      if (isButton(event.target)) {
        return;
      }

      const point = { x: event.clientX, y: event.clientY, time: performance.now() };
      lastPointRef.current = point;
      segmentsRef.current.push([point, point]);
      scheduleDraw();
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (isButton(event.target)) {
        return;
      }

      const previous = lastPointRef.current;
      const point = { x: event.clientX, y: event.clientY, time: performance.now() };
      lastPointRef.current = point;

      if (!previous || Math.hypot(point.x - previous.x, point.y - previous.y) < 2) {
        return;
      }

      segmentsRef.current.push([previous, point]);
      scheduleDraw();
    };

    const clearLastPoint = () => {
      lastPointRef.current = null;
    };

    const sampleCoverage = () => {
      if (document.hidden || fadingRef.current) {
        return;
      }

      const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
      let cleared = 0;
      let total = 0;

      for (let y = 0; y < canvas.height; y += SAMPLE_STEP) {
        for (let x = 0; x < canvas.width; x += SAMPLE_STEP) {
          if (data[(y * canvas.width + x) * 4 + 3] < CLEAR_THRESHOLD) {
            cleared += 1;
          }
          total += 1;
        }
      }

      onCoverageRef.current(total > 0 ? cleared / total : 0);
    };

    const handleVisibility = () => {
      if (!document.hidden) {
        return;
      }
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      segmentsRef.current = [];
      clearLastPoint();
    };

    resize();
    const coverageTimer = window.setInterval(sampleCoverage, SAMPLE_INTERVAL_MS);
    window.addEventListener("resize", resize);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", clearLastPoint);
    window.addEventListener("pointercancel", clearLastPoint);
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      window.clearInterval(coverageTimer);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", clearLastPoint);
      window.removeEventListener("pointercancel", clearLastPoint);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
      gsap.killTweensOf(canvas);
      segmentsRef.current = [];
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    fadingRef.current = fading;
    if (!fading) {
      return;
    }

    if (frameRef.current !== null) {
      cancelAnimationFrame(frameRef.current);
      frameRef.current = null;
    }
    segmentsRef.current = [];
    gsap.to(canvas, { opacity: 0, duration: FADE_SECONDS, ease: "power2.inOut" });
  }, [fading]);

  return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
}
