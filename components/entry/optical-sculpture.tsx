"use client";

import { useId } from "react";
import styles from "./optical-sculpture.module.css";

const CENTER = 250;

function polar(radius: number, angle: number): readonly [number, number] {
  const radians = ((angle - 90) * Math.PI) / 180;
  return [
    CENTER + radius * Math.cos(radians),
    CENTER + radius * Math.sin(radians),
  ] as const;
}

function point(radius: number, angle: number): string {
  const [x, y] = polar(radius, angle);
  return `${x.toFixed(2)} ${y.toFixed(2)}`;
}

interface BladeConfig {
  readonly inner: number;
  readonly outer: number;
  readonly spread: number;
  readonly skew: number;
  readonly scale: number;
  readonly rotation: number;
  readonly opacity: number;
}

const BLADES: readonly BladeConfig[] = [
  { inner: 66, outer: 192, spread: 38, skew: -4, scale: 1, rotation: -3, opacity: 0.82 },
  { inner: 62, outer: 208, spread: 43, skew: 3, scale: 0.97, rotation: 3, opacity: 0.7 },
  { inner: 70, outer: 186, spread: 34, skew: 6, scale: 1.04, rotation: -2, opacity: 0.76 },
  { inner: 64, outer: 202, spread: 45, skew: -6, scale: 1.01, rotation: 2, opacity: 0.68 },
  { inner: 68, outer: 196, spread: 36, skew: 2, scale: 0.98, rotation: -3, opacity: 0.8 },
  { inner: 60, outer: 204, spread: 41, skew: -1, scale: 1.03, rotation: 3, opacity: 0.72 },
];

function makeBladePath(config: BladeConfig): string {
  const { inner, outer, spread, skew } = config;
  const innerStart = point(inner, -spread + skew);
  const outerStart = point(outer, -spread - 7 + skew);
  const outerControl = point(outer * 0.72, -spread * 1.32 + skew);
  const outerEnd = point(outer * 0.97, spread * 0.82 + skew);
  const innerEnd = point(inner, spread * 0.92 + skew);
  const innerControl = point(inner * 1.5, spread * 1.18 + skew);

  return [
    `M ${innerStart}`,
    `Q ${outerControl} ${outerStart}`,
    `A ${outer} ${outer} 0 0 1 ${outerEnd}`,
    `Q ${innerControl} ${innerEnd}`,
    `A ${inner} ${inner} 0 0 0 ${innerStart}`,
    "Z",
  ].join(" ");
}

function makeBladeFold(config: BladeConfig): string {
  const { inner, outer, spread, skew } = config;

  return [
    `M ${point(inner + 9, skew - spread * 0.55)}`,
    `Q ${point(outer * 0.54, skew + spread * 0.08)}`,
    point(outer * 0.93, skew + spread * 0.68),
  ].join(" ");
}

/* Deliberately irregular silhouettes: no single perfect circle defines the
   object. The optical geometry lives inside an asymmetric glass body. */
const GLASS_OUTER =
  "M 250 76 C 334 60 416 116 438 202 C 460 288 406 384 320 420 C 232 456 136 424 94 348 C 50 270 86 174 158 122 C 190 99 220 84 250 76 Z";

const SHARD_TOP =
  "M 114 196 C 130 136 184 100 248 94 C 228 120 210 152 204 194 C 176 198 144 198 114 196 Z";
const SHARD_RIGHT =
  "M 322 116 C 378 140 416 196 414 258 C 390 246 364 240 338 238 C 330 196 324 154 322 116 Z";
const SHARD_BOTTOM =
  "M 132 318 C 174 356 226 378 282 374 C 262 404 226 424 188 418 C 158 392 140 358 132 318 Z";
const SHARD_LEFT =
  "M 88 222 C 100 262 122 296 152 320 C 124 322 104 306 94 282 C 86 260 86 240 88 222 Z";
const SHARD_CENTER =
  "M 206 166 C 250 150 300 166 322 204 C 300 198 276 200 254 210 C 234 192 218 178 206 166 Z";
const SHARD_FRONT =
  "M 174 338 C 214 360 262 368 304 354 C 290 382 258 402 222 404 C 196 388 180 366 174 338 Z";

const APERTURE =
  "M 224 234 C 236 218 260 214 276 228 C 290 241 287 264 272 276 C 253 288 230 281 220 264 C 214 253 216 241 224 234 Z";

const TICKS = Array.from({ length: 22 }, (_, index) => {
  const angle = -168 + index * 4.4;
  const isMajor = index % 5 === 0;
  const base = 206 + (index % 3) * 3;
  const [x1, y1] = polar(base, angle);
  const [x2, y2] = polar(base - (isMajor ? 16 : 8), angle);

  return { key: index, x1, y1, x2, y2, isMajor };
});

interface OpticalSculptureProps {
  /**
   * `entry` is driven by the entry timeline; `resting` uses CSS-only ambient
   * movement inside the Hero frame.
   */
  variant?: "entry" | "resting";
  className?: string;
}

/**
 * Layered optical sculpture.
 *
 * The piece is built from transparent CSS volumes, glass plates, SVG rings and
 * curved diaphragm blades — no WebGL, shaders or custom 3D geometry. Blades,
 * rings and shards are deliberately off-centre and non-uniform so the object
 * reads as a cast-glass sculpture rather than an eye, a camera or a product
 * lens.
 */
export function OpticalSculpture({
  variant = "entry",
  className,
}: OpticalSculptureProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `optical-${uid}-${name}`;
  const url = (name: string) => `url(#${id(name)})`;

  return (
    <div
      className={[
        styles.sculpture,
        variant === "resting" ? styles.resting : "",
        className ?? "",
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden="true"
    >
      <div className={styles.contactShadow} />
      <div className={styles.ambientLight} />
      <div className={styles.blobBack} data-blob="back" data-depth="0.22" />
      <div className={styles.blobWing} data-depth="0.3" />
      <div className={styles.blobFront} data-blob="front" data-depth="0.34" />
      <div className={styles.blobEdge} data-blob="edge" />

      <svg
        className={styles.svg}
        viewBox="0 0 500 500"
        role="presentation"
        focusable="false"
      >
        <defs>
          <radialGradient
            id={id("blade")}
            gradientUnits="userSpaceOnUse"
            cx="176"
            cy="134"
            r="336"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.74" />
            <stop offset="22%" stopColor="#F1EBE1" stopOpacity="0.48" />
            <stop offset="50%" stopColor="#D5AAA0" stopOpacity="0.3" />
            <stop offset="76%" stopColor="#C58A56" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#B8B6B2" stopOpacity="0.34" />
          </radialGradient>

          <linearGradient
            id={id("blade-edge")}
            gradientUnits="userSpaceOnUse"
            x1="52"
            y1="38"
            x2="448"
            y2="462"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="40%" stopColor="#B8B6B2" stopOpacity="0.56" />
            <stop offset="72%" stopColor="#D5AAA0" stopOpacity="0.34" />
            <stop offset="100%" stopColor="#76283D" stopOpacity="0.38" />
          </linearGradient>

          <linearGradient
            id={id("blade-shadow")}
            gradientUnits="userSpaceOnUse"
            x1="118"
            y1="402"
            x2="394"
            y2="90"
          >
            <stop offset="0%" stopColor="#76283D" stopOpacity="0.34" />
            <stop offset="48%" stopColor="#76283D" stopOpacity="0.04" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.28" />
          </linearGradient>

          <linearGradient
            id={id("ring")}
            gradientUnits="userSpaceOnUse"
            x1="56"
            y1="48"
            x2="444"
            y2="448"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="30%" stopColor="#B8B6B2" stopOpacity="0.76" />
            <stop offset="62%" stopColor="#D5AAA0" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#76283D" stopOpacity="0.44" />
          </linearGradient>

          <radialGradient
            id={id("glass")}
            gradientUnits="userSpaceOnUse"
            cx="176"
            cy="136"
            r="344"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.56" />
            <stop offset="30%" stopColor="#F1EBE1" stopOpacity="0.2" />
            <stop offset="62%" stopColor="#D5AAA0" stopOpacity="0.18" />
            <stop offset="84%" stopColor="#76283D" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#B8B6B2" stopOpacity="0.28" />
          </radialGradient>

          <linearGradient
            id={id("glass-edge")}
            gradientUnits="userSpaceOnUse"
            x1="86"
            y1="74"
            x2="418"
            y2="430"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.86" />
            <stop offset="32%" stopColor="#B8B6B2" stopOpacity="0.46" />
            <stop offset="68%" stopColor="#D5AAA0" stopOpacity="0.38" />
            <stop offset="100%" stopColor="#76283D" stopOpacity="0.3" />
          </linearGradient>

          <linearGradient
            id={id("glass-rose")}
            gradientUnits="userSpaceOnUse"
            x1="88"
            y1="124"
            x2="424"
            y2="386"
          >
            <stop offset="0%" stopColor="#F1EBE1" stopOpacity="0.34" />
            <stop offset="42%" stopColor="#D5AAA0" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#B94D51" stopOpacity="0.16" />
          </linearGradient>

          <radialGradient
            id={id("core")}
            gradientUnits="userSpaceOnUse"
            cx="222"
            cy="208"
            r="126"
          >
            <stop offset="0%" stopColor="#3A1220" />
            <stop offset="28%" stopColor="#4A1724" />
            <stop offset="56%" stopColor="#76283D" />
            <stop offset="78%" stopColor="#B94D51" stopOpacity="0.82" />
            <stop offset="92%" stopColor="#C58A56" stopOpacity="0.92" />
            <stop offset="100%" stopColor="#F1EBE1" stopOpacity="0.36" />
          </radialGradient>

          <radialGradient
            id={id("aperture")}
            gradientUnits="userSpaceOnUse"
            cx="238"
            cy="232"
            r="62"
          >
            <stop offset="0%" stopColor="#2A0F15" />
            <stop offset="52%" stopColor="#3A1220" />
            <stop offset="100%" stopColor="#6E2438" />
          </radialGradient>

          <radialGradient
            id={id("flash")}
            gradientUnits="userSpaceOnUse"
            cx="250"
            cy="250"
            r="126"
          >
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="26%" stopColor="#F1EBE1" stopOpacity="0.82" />
            <stop offset="58%" stopColor="#C58A56" stopOpacity="0.46" />
            <stop offset="100%" stopColor="#B94D51" stopOpacity="0" />
          </radialGradient>

          <radialGradient
            id={id("caustic")}
            gradientUnits="userSpaceOnUse"
            cx="332"
            cy="334"
            r="82"
          >
            <stop offset="0%" stopColor="#C58A56" stopOpacity="0.46" />
            <stop offset="58%" stopColor="#D5AAA0" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#C58A56" stopOpacity="0" />
          </radialGradient>

          <filter
            id={id("blur")}
            x="-25%"
            y="-25%"
            width="150%"
            height="150%"
          >
            <feGaussianBlur stdDeviation="8" />
          </filter>

          <filter
            id={id("blur-soft")}
            x="-30%"
            y="-30%"
            width="160%"
            height="160%"
          >
            <feGaussianBlur stdDeviation="2.4" />
          </filter>
        </defs>

        {/* Back ring plane: a large ellipse, visibly tilted and off-centre. */}
        <g data-ring-plane="back" data-depth="0.1">
          <g data-ring-spin className={styles.ringSpin}>
            <ellipse
              cx="252"
              cy="246"
              rx="232"
              ry="210"
              fill="none"
              stroke={url("ring")}
              strokeWidth="1"
              opacity="0.54"
              transform="rotate(-16 252 246)"
            />
            <ellipse
              cx="252"
              cy="246"
              rx="242"
              ry="220"
              fill="none"
              stroke="#B8B6B2"
              strokeWidth="0.9"
              strokeDasharray="3 26"
              opacity="0.36"
              transform="rotate(-16 252 246)"
            />
            <path
              d="M 62 218 A 196 182 0 0 1 196 68"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.1"
              strokeLinecap="round"
              opacity="0.54"
            />
          </g>
        </g>

        {/* Outer glass body with a soft internal diffraction. */}
        <g data-depth="0.08">
          <path
            d={GLASS_OUTER}
            fill={url("glass")}
            filter={url("blur")}
            opacity="0.5"
          />
          <path
            d={GLASS_OUTER}
            fill="none"
            stroke={url("glass-edge")}
            strokeWidth="1.3"
            opacity="0.48"
          />
          <path
            d={GLASS_OUTER}
            fill="none"
            stroke="#B94D51"
            strokeWidth="0.7"
            opacity="0.16"
            transform="translate(0.8 0)"
          />
          <path
            d={GLASS_OUTER}
            fill="none"
            stroke="#C58A56"
            strokeWidth="0.6"
            opacity="0.14"
            transform="translate(-0.6 0.3)"
          />
        </g>

        {/* Mid ring plane, set in a different depth and rotation. */}
        <g data-ring-plane="mid" data-depth="0.16">
          <g data-ring-spin-reverse className={styles.ringSpinReverse}>
            <ellipse
              cx="244"
              cy="252"
              rx="188"
              ry="174"
              fill="none"
              stroke={url("ring")}
              strokeWidth="0.9"
              strokeDasharray="1.4 7.5"
              opacity="0.5"
              transform="rotate(19 244 252)"
            />
            <ellipse
              cx="244"
              cy="252"
              rx="168"
              ry="156"
              fill="none"
              stroke="#D5AAA0"
              strokeWidth="1"
              pathLength={100}
              strokeDasharray="9 91"
              opacity="0.44"
              transform="rotate(52 244 252)"
            />
            <ellipse
              cx="244"
              cy="252"
              rx="146"
              ry="138"
              fill="none"
              stroke="#C58A56"
              strokeWidth="0.8"
              pathLength={100}
              strokeDasharray="3 97"
              opacity="0.36"
              transform="rotate(-116 244 252)"
            />
          </g>
        </g>

        {/* Overlapping glass plates: each one catches a different light. */}
        <g data-glass-sway data-depth="0.12">
          <g data-glass-shard data-hover-shard>
            <path
              d={SHARD_TOP}
              fill={url("glass")}
              stroke={url("glass-edge")}
              strokeWidth="1"
              opacity="0.62"
            />
            <path
              d={SHARD_TOP}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="1.4"
              strokeLinecap="round"
              opacity="0.4"
              filter={url("blur-soft")}
            />
          </g>

          <g data-glass-shard data-hover-shard>
            <path
              d={SHARD_RIGHT}
              fill={url("glass-rose")}
              stroke={url("glass-edge")}
              strokeWidth="0.9"
              opacity="0.58"
            />
            <path
              d={SHARD_RIGHT}
              fill="none"
              stroke="#B94D51"
              strokeWidth="0.6"
              opacity="0.24"
              transform="translate(0.7 0.2)"
            />
          </g>

          <g data-glass-shard>
            <path
              d={SHARD_LEFT}
              fill={url("glass")}
              stroke={url("glass-edge")}
              strokeWidth="0.8"
              opacity="0.46"
            />
          </g>

          <g data-glass-shard>
            <path
              d={SHARD_CENTER}
              fill={url("glass-rose")}
              stroke={url("glass-edge")}
              strokeWidth="0.8"
              opacity="0.34"
            />
          </g>
        </g>

        {/* Deep optical core, offset from the geometric centre. */}
        <g transform="translate(-5 2)">
          <g data-core data-depth="0.18">
            <ellipse
              data-core-glow
              cx="250"
              cy="250"
              rx="114"
              ry="106"
              fill={url("flash")}
              opacity="0.2"
              filter={url("blur")}
            />
            <ellipse
              cx="250"
              cy="250"
              rx="97"
              ry="91"
              fill="none"
              stroke={url("ring")}
              strokeWidth="1.4"
              opacity="0.68"
            />
            <ellipse
              cx="250"
              cy="250"
              rx="82"
              ry="76"
              fill={url("core")}
              stroke="#F1EBE1"
              strokeWidth="0.6"
              strokeOpacity="0.3"
            />
            <ellipse
              cx="250"
              cy="250"
              rx="67"
              ry="61"
              fill="none"
              stroke="#B8B6B2"
              strokeWidth="0.8"
              opacity="0.4"
            />
            <path
              data-pupil
              d={APERTURE}
              fill={url("aperture")}
              stroke="#B94D51"
              strokeWidth="0.6"
              strokeOpacity="0.4"
            />
            <path
              d="M 228 242 C 238 230 256 228 268 236 C 258 241 246 248 240 259 C 231 255 227 248 228 242 Z"
              fill="#D5AAA0"
              opacity="0.34"
              filter={url("blur-soft")}
            />
            <path
              d="M 268 270 C 278 264 286 258 292 250"
              fill="none"
              stroke="#C58A56"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.5"
            />
            <ellipse
              cx="292"
              cy="286"
              rx="18"
              ry="12"
              fill="#C58A56"
              opacity="0.24"
              filter={url("blur-soft")}
              transform="rotate(-28 292 286)"
            />
          </g>
        </g>

        {/* Six curved diaphragm blades, each a different cut. */}
        <g data-blade-sway className={styles.bladeSway}>
          {BLADES.map((blade, index) => (
            <g
              key={index}
              transform={`rotate(${index * 60 + blade.rotation} 250 250) scale(${blade.scale})`}
              className={styles.bladeGroup}
            >
              <g data-blade className={styles.blade}>
                <path
                  d={makeBladePath(blade)}
                  fill={url("blade")}
                  stroke={url("blade-edge")}
                  strokeWidth="1.05"
                  opacity={blade.opacity}
                />
                <path
                  d={makeBladePath(blade)}
                  fill="none"
                  stroke={url("blade-shadow")}
                  strokeWidth="0.9"
                  opacity="0.34"
                />
                <path
                  d={makeBladeFold(blade)}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="0.8"
                  strokeLinecap="round"
                  opacity="0.3"
                />
                <path
                  d={makeBladeFold(blade)}
                  fill="none"
                  stroke="#76283D"
                  strokeWidth="0.55"
                  strokeLinecap="round"
                  opacity="0.24"
                  transform="translate(0.8 0.4)"
                />
              </g>
            </g>
          ))}
        </g>

        {/* A glass plate in front of the blades to close the volume. */}
        <g data-depth="0.2">
          <path
            d={SHARD_BOTTOM}
            fill={url("glass-rose")}
            stroke={url("glass-edge")}
            strokeWidth="0.9"
            opacity="0.42"
          />
          <g data-hover-shard data-glass-shard>
            <path
              d={SHARD_FRONT}
              fill={url("glass")}
              stroke="#FFFFFF"
              strokeWidth="1"
              strokeLinecap="round"
              opacity="0.34"
            />
          </g>
        </g>

        {/* A broken arc of ticks, not a full instrument dial. */}
        <g data-ticks className={styles.ringTicks} data-depth="0.24">
          {TICKS.map((tick) => (
            <line
              key={tick.key}
              x1={tick.x1}
              y1={tick.y1}
              x2={tick.x2}
              y2={tick.y2}
              stroke={tick.isMajor ? "#76283D" : "#B8B6B2"}
              strokeWidth={tick.isMajor ? 1 : 0.62}
              opacity={tick.isMajor ? 0.5 : 0.3}
            />
          ))}
          <path
            d="M 48 250 A 202 184 0 0 1 206 54"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="0.7"
            strokeLinecap="round"
            opacity="0.36"
          />
        </g>

        {/* Optical waves: elliptical, offset and barely there. */}
        <g className={styles.waveGroup}>
          {[
            { rx: 118, ry: 104, rotate: -8, color: "#D5AAA0" },
            { rx: 148, ry: 132, rotate: 12, color: "#C58A56" },
            { rx: 180, ry: 158, rotate: -18, color: "#D5AAA0" },
          ].map((wave, index) => (
            <ellipse
              key={wave.rx}
              data-wave
              className={styles.wave}
              cx="250"
              cy="250"
              rx={wave.rx}
              ry={wave.ry}
              fill="none"
              stroke={wave.color}
              strokeWidth="0.9"
              strokeDasharray={index === 1 ? "18 74" : "4 56"}
              transform={`rotate(${wave.rotate} 250 250)`}
              opacity={0.28 - index * 0.04}
            />
          ))}
        </g>

        {/* Front ring plane, a partial silver arc crossing the object. */}
        <g data-ring-plane="front" data-depth="0.28">
          <ellipse
            cx="258"
            cy="244"
            rx="236"
            ry="218"
            fill="none"
            stroke={url("ring")}
            strokeWidth="1.2"
            pathLength={100}
            strokeDasharray="22 78"
            opacity="0.5"
            transform="rotate(7 258 244)"
          />
          <ellipse
            cx="258"
            cy="244"
            rx="222"
            ry="206"
            fill="none"
            stroke="#B94D51"
            strokeWidth="0.6"
            pathLength={100}
            strokeDasharray="10 90"
            opacity="0.2"
            transform="rotate(7 258 244) translate(0.8 0)"
          />
        </g>

        {/* Warm side light, silver specular and a diffuse caustic. */}
        <ellipse
          data-caustic
          cx="334"
          cy="330"
          rx="76"
          ry="62"
          fill={url("caustic")}
          opacity="0.5"
          filter={url("blur-soft")}
          transform="rotate(-24 334 330)"
        />
        <path
          d="M 124 188 C 148 126 202 94 266 90"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2.4"
          strokeLinecap="round"
          opacity="0.5"
          filter={url("blur-soft")}
        />
        <ellipse
          data-reflection
          className={styles.reflection}
          cx="188"
          cy="168"
          rx="54"
          ry="12"
          fill="#FFFFFF"
          opacity="0.28"
          transform="rotate(-36 188 168)"
          filter={url("blur-soft")}
        />

        {/* Hover light: separate elements so ambient and hover never fight. */}
        <ellipse
          data-hover-glow
          className={styles.centerTransform}
          cx="246"
          cy="252"
          rx="102"
          ry="94"
          fill={url("flash")}
          opacity="0"
          filter={url("blur")}
        />
        <ellipse
          data-hover-rim
          className={styles.centerTransform}
          cx="246"
          cy="252"
          rx="98"
          ry="90"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="1.1"
          opacity="0"
        />
        <path
          data-hover-spec
          d="M 190 144 C 214 122 248 110 282 112"
          fill="none"
          stroke="#FFFFFF"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.12"
          filter={url("blur-soft")}
        />

        <circle
          data-flash
          cx={CENTER}
          cy={CENTER}
          r={78}
          fill={url("flash")}
          opacity={0}
          filter={url("blur-soft")}
        />
      </svg>
    </div>
  );
}
