import type { Container, Filter, Sprite, Texture } from "pixi.js";

/**
 * Visual Lab — glass stage
 *
 * A single-image PixiJS stage with a custom filter that fakes:
 *  - soft radial refraction around the pointer,
 *  - chromatic separation at the edges of the refraction,
 *  - a warm specular sheen driven by the image luminance,
 *  - a few pixels of pointer parallax.
 *
 * It is deliberately isolated from the entry sculpture and the Hero. The only
 * moving parts are one sprite, one container and one filter, so the same
 * component can later be reused with a different source image.
 */

export interface GlassStageOptions {
  /** Local image served from /public. Falls back to a placeholder if missing. */
  source: string;
  /** 0 = off, 0.55 = moderate, 1 = intense. */
  intensity: number;
  /** Static frame, no ticker. */
  reducedMotion: boolean;
}

export interface GlassStageHandle {
  /** Whether the source image was missing and the canvas placeholder is used. */
  readonly placeholder: boolean;
  setIntensity: (value: number) => void;
  resetLight: () => void;
  destroy: () => void;
}

const VERTEX = /* glsl */ `
  in vec2 aPosition;
  out vec2 vTextureCoord;

  uniform vec4 uInputSize;
  uniform vec4 uOutputFrame;
  uniform vec4 uOutputTexture;

  vec4 filterVertexPosition( void )
  {
      vec2 position = aPosition * uOutputFrame.zw + uOutputFrame.xy;

      position.x = position.x * (2.0 / uOutputTexture.x) - 1.0;
      position.y = position.y * (2.0 * uOutputTexture.z / uOutputTexture.y) - uOutputTexture.z;

      return vec4(position, 0.0, 1.0);
  }

  vec2 filterTextureCoord( void )
  {
      return aPosition * (uOutputFrame.zw * uInputSize.zw);
  }

  void main(void)
  {
      gl_Position = filterVertexPosition();
      vTextureCoord = filterTextureCoord();
  }
`;

const FRAGMENT = /* glsl */ `
  in vec2 vTextureCoord;

  uniform sampler2D uTexture;

  uniform float uTime;
  uniform float uIntensity;
  uniform float uAspect;
  uniform float uPointerX;
  uniform float uPointerY;

  uniform float uAmberR;
  uniform float uAmberG;
  uniform float uAmberB;

  uniform float uRoseR;
  uniform float uRoseG;
  uniform float uRoseB;

  uniform float uBurgundyR;
  uniform float uBurgundyG;
  uniform float uBurgundyB;

  uniform float uPaperR;
  uniform float uPaperG;
  uniform float uPaperB;

  out vec4 finalColor;

  float luma(vec3 color)
  {
      return dot(color, vec3(0.2126, 0.7152, 0.0722));
  }

  vec3 sampleRGB(vec2 uv)
  {
      return texture2D(uTexture, clamp(uv, 0.0, 1.0)).rgb;
  }

  void main(void)
  {
      vec2 uv = vTextureCoord;
      vec2 pointer = vec2(uPointerX, uPointerY);

      /* Circular falloff corrected for the stage aspect ratio. */
      vec2 delta = uv - pointer;
      delta.x *= uAspect;
      float distanceToPointer = length(delta);
      float falloff = 1.0 - smoothstep(0.0, 0.44, distanceToPointer);
      falloff *= falloff;

      vec2 direction = distanceToPointer > 0.0001
          ? delta / distanceToPointer
          : vec2(0.0);

      /* A gentle bend toward the pointer, strongest at its centre. */
      vec2 offset = direction * (0.026 * uIntensity * falloff);

      /* Slow caustic movement so the material never looks frozen. */
      float ripple = 0.0014 * uIntensity;
      offset += vec2(
          sin(uv.y * 12.0 + uTime * 0.42) + cos(uv.x * 7.0 - uTime * 0.31),
          cos(uv.x * 10.0 - uTime * 0.36) + sin(uv.y * 6.0 + uTime * 0.24)
      ) * ripple * vec2(0.62, 0.48);

      vec2 distorted = clamp(uv + offset, vec2(0.002), vec2(0.998));

      /* Very slight chromatic separation, concentrated near the light. */
      float aberration = (0.0012 + 0.0024 * falloff) * uIntensity;
      vec3 color;
      color.r = texture2D(
          uTexture,
          clamp(distorted + vec2(aberration, 0.0), 0.0, 1.0)
      ).r;
      color.g = texture2D(uTexture, distorted).g;
      color.b = texture2D(
          uTexture,
          clamp(distorted - vec2(aberration, 0.0), 0.0, 1.0)
      ).b;

      /* Luminance gradient used as a cheap surface normal. */
      float stepUv = 0.007;
      float dx = luma(sampleRGB(distorted + vec2(stepUv, 0.0)))
               - luma(sampleRGB(distorted - vec2(stepUv, 0.0)));
      float dy = luma(sampleRGB(distorted + vec2(0.0, stepUv)))
               - luma(sampleRGB(distorted - vec2(0.0, stepUv)));
      float slope = clamp(length(vec2(dx, dy)) * 7.0, 0.0, 1.0);

      vec3 normal = normalize(vec3(-dx * 7.0, -dy * 7.0, 0.55));
      vec3 lightDirection = normalize(vec3(
          (uPointerX - uv.x) * uAspect,
          (uPointerY - uv.y),
          1.0
      ));
      vec3 halfVector = normalize(lightDirection + vec3(0.0, 0.0, 1.0));
      float specular = pow(max(dot(normal, halfVector), 0.0), 26.0) * slope;

      vec3 amber = vec3(uAmberR, uAmberG, uAmberB);
      vec3 rose = vec3(uRoseR, uRoseG, uRoseB);
      vec3 burgundy = vec3(uBurgundyR, uBurgundyG, uBurgundyB);
      vec3 paper = vec3(uPaperR, uPaperG, uPaperB);

      float halo = pow(falloff, 2.6);
      float core = smoothstep(0.34, 0.0, distanceToPointer);

      /* Reflected light reads warmer than the image, but still close to the
         paper stock: a soft pool plus a restrained caustic at the pointer. */
      vec3 sheen = mix(rose, paper, 0.62);
      color += paper * specular * 1.45 * uIntensity;
      color += sheen * halo * 0.09 * uIntensity;
      color += amber * pow(core, 6.0) * 0.04 * uIntensity;

      /* Edge deepening suggests thickness without a hard vignette. */
      float edge = smoothstep(0.28, 0.46, distanceToPointer) * uIntensity;
      color *= 1.0 - edge * 0.08;
      color = mix(color, color * (burgundy + 0.55), edge * 0.22);

      finalColor = vec4(color, 1.0);
  }
`;

const AMBER = [197 / 255, 138 / 255, 86 / 255] as const;
const ROSE = [213 / 255, 170 / 255, 160 / 255] as const;
const BURGUNDY = [118 / 255, 40 / 255, 61 / 255] as const;
const PAPER = [241 / 255, 235 / 255, 225 / 255] as const;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

async function loadSourceTexture(
  pixi: typeof import("pixi.js"),
  source: string
): Promise<{ texture: Texture; placeholder: boolean }> {
  try {
    const response = await fetch(source, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Missing source: ${response.status}`);
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    try {
      const image = new Image();
      image.decoding = "async";
      image.src = url;
      await image.decode();

      return { texture: pixi.Texture.from(image), placeholder: false };
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    return {
      texture: pixi.Texture.from(createPlaceholderCanvas()),
      placeholder: true,
    };
  }
}

/**
 * Temporary visual stand-in, drawn on a canvas so the interaction can be
 * evaluated before the final photograph exists. It is intentionally soft and
 * abstract: a warm light field, not a CSS/SVG sculpture.
 */
function createPlaceholderCanvas(): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 1600;
  canvas.height = 1200;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    return canvas;
  }

  const background = ctx.createLinearGradient(0, 0, 1600, 1200);
  background.addColorStop(0, "#F1EBE1");
  background.addColorStop(0.55, "#E8DED0");
  background.addColorStop(1, "#CDBFB0");
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 1600, 1200);

  const shadow = ctx.createRadialGradient(1280, 1060, 80, 1280, 1060, 760);
  shadow.addColorStop(0, "rgba(33, 27, 27, 0.42)");
  shadow.addColorStop(1, "rgba(33, 27, 27, 0)");
  ctx.fillStyle = shadow;
  ctx.fillRect(0, 0, 1600, 1200);

  const rose = ctx.createRadialGradient(520, 460, 40, 520, 460, 720);
  rose.addColorStop(0, "rgba(213, 170, 160, 0.82)");
  rose.addColorStop(0.55, "rgba(213, 170, 160, 0.28)");
  rose.addColorStop(1, "rgba(213, 170, 160, 0)");
  ctx.fillStyle = rose;
  ctx.fillRect(0, 0, 1600, 1200);

  const amber = ctx.createRadialGradient(1080, 700, 60, 1080, 700, 620);
  amber.addColorStop(0, "rgba(197, 138, 86, 0.6)");
  amber.addColorStop(0.6, "rgba(197, 138, 86, 0.2)");
  amber.addColorStop(1, "rgba(197, 138, 86, 0)");
  ctx.fillStyle = amber;
  ctx.fillRect(0, 0, 1600, 1200);

  /* Soft organic body: one blurred, irregular shape with a silver rim. */
  ctx.save();
  ctx.translate(800, 610);
  ctx.rotate(-0.18);
  ctx.scale(1, 0.78);
  ctx.beginPath();
  ctx.moveTo(-380, -40);
  ctx.bezierCurveTo(-330, -300, -40, -430, 240, -360);
  ctx.bezierCurveTo(430, -310, 470, -120, 420, 90);
  ctx.bezierCurveTo(370, 300, 150, 430, -120, 390);
  ctx.bezierCurveTo(-350, 350, -430, 160, -380, -40);
  ctx.closePath();

  const body = ctx.createLinearGradient(-420, -420, 440, 420);
  body.addColorStop(0, "rgba(213, 170, 160, 0.66)");
  body.addColorStop(0.42, "rgba(197, 138, 86, 0.4)");
  body.addColorStop(1, "rgba(118, 40, 61, 0.58)");
  ctx.fillStyle = body;
  ctx.shadowColor = "rgba(33, 27, 27, 0.28)";
  ctx.shadowBlur = 90;
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.lineWidth = 6;
  ctx.strokeStyle = "rgba(241, 235, 225, 0.62)";
  ctx.stroke();
  ctx.restore();

  /* Soft highlight near the upper-left edge. */
  const highlight = ctx.createRadialGradient(640, 390, 20, 640, 390, 330);
  highlight.addColorStop(0, "rgba(255, 252, 246, 0.72)");
  highlight.addColorStop(1, "rgba(255, 252, 246, 0)");
  ctx.fillStyle = highlight;
  ctx.fillRect(0, 0, 1600, 1200);

  /* Deterministic grain so the still image has something to refract. */
  let seed = 20261110;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let index = 0; index < 2400; index += 1) {
    const x = random() * 1600;
    const y = random() * 1200;
    const alpha = 0.025 + random() * 0.045;
    ctx.fillStyle = `rgba(33, 27, 27, ${alpha.toFixed(3)})`;
    ctx.fillRect(x, y, 1 + random() * 2, 1 + random() * 2);
  }

  ctx.fillStyle = "rgba(33, 27, 27, 0.56)";
  ctx.font = "600 26px ui-sans-serif, system-ui, sans-serif";
  ctx.fillText("SOURCE PENDING — /public/visual-lab/source.webp", 88, 1110);

  return canvas;
}

export async function createGlassStage(
  container: HTMLElement,
  options: GlassStageOptions
): Promise<GlassStageHandle> {
  const pixi = await import("pixi.js");

  const width = Math.max(1, Math.round(container.clientWidth));
  const height = Math.max(1, Math.round(container.clientHeight));

  const app = new pixi.Application();
  let filter: Filter | null = null;
  let world: Container | null = null;
  let sprite: Sprite | null = null;
  let texture: Texture | null = null;

  try {
    await app.init({
      width,
      height,
      backgroundAlpha: 0,
      antialias: true,
      autoDensity: true,
      autoStart: false,
      resolution: Math.min(window.devicePixelRatio || 1, 2),
      preference: "webgl",
      powerPreference: "high-performance",
    });

    /* Pixi falls back to its Canvas2D renderer when WebGL is unavailable, and
       that renderer skips filters. Fail loudly so the lab can show its notice
       instead of a still image that looks interactive but is not. */
    if (app.renderer.type !== pixi.RendererType.WEBGL) {
      throw new Error("WebGL renderer unavailable");
    }

    const loaded = await loadSourceTexture(pixi, options.source);
    texture = loaded.texture;

    const uniformGroup = {
      uTime: { value: 0, type: "f32" as const },
      uIntensity: { value: options.intensity, type: "f32" as const },
      uAspect: { value: width / height, type: "f32" as const },
      uPointerX: { value: 0.5, type: "f32" as const },
      uPointerY: { value: 0.5, type: "f32" as const },
      uAmberR: { value: AMBER[0], type: "f32" as const },
      uAmberG: { value: AMBER[1], type: "f32" as const },
      uAmberB: { value: AMBER[2], type: "f32" as const },
      uRoseR: { value: ROSE[0], type: "f32" as const },
      uRoseG: { value: ROSE[1], type: "f32" as const },
      uRoseB: { value: ROSE[2], type: "f32" as const },
      uBurgundyR: { value: BURGUNDY[0], type: "f32" as const },
      uBurgundyG: { value: BURGUNDY[1], type: "f32" as const },
      uBurgundyB: { value: BURGUNDY[2], type: "f32" as const },
      uPaperR: { value: PAPER[0], type: "f32" as const },
      uPaperG: { value: PAPER[1], type: "f32" as const },
      uPaperB: { value: PAPER[2], type: "f32" as const },
    };

    filter = new pixi.Filter({
      glProgram: new pixi.GlProgram({ vertex: VERTEX, fragment: FRAGMENT }),
      resources: { labUniforms: uniformGroup },
    });

    const uniforms = filter.resources.labUniforms.uniforms as Record<
      string,
      number
    >;

    sprite = new pixi.Sprite(texture);
    sprite.anchor.set(0);

    world = new pixi.Container();
    world.addChild(sprite);
    world.filters = [filter];
    app.stage.addChild(world);

    const canvas = app.canvas;
    canvas.setAttribute("aria-hidden", "true");
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "pan-y";
    container.appendChild(canvas);

    let baseX = 0;
    let baseY = 0;
    let baseScale = 1;

    const layout = () => {
      const nextWidth = Math.max(1, Math.round(container.clientWidth));
      const nextHeight = Math.max(1, Math.round(container.clientHeight));

      app.renderer.resize(nextWidth, nextHeight);
      canvas.style.width = "100%";
      canvas.style.height = "100%";

      const cover = Math.max(
        nextWidth / texture!.width,
        nextHeight / texture!.height
      );
      /* A little extra cover hides the edges during the pointer parallax. */
      baseScale = cover * 1.06;
      baseX = (nextWidth - texture!.width * baseScale) / 2;
      baseY = (nextHeight - texture!.height * baseScale) / 2;

      sprite!.scale.set(baseScale);
      sprite!.position.set(baseX, baseY);

      if (world) {
        world.filterArea = new pixi.Rectangle(0, 0, nextWidth, nextHeight);
      }

      uniforms.uAspect = nextWidth / nextHeight;

      if (!running && options.reducedMotion) {
        app.render();
      }
    };

    /* Pointer state, all in 0..1 stage coordinates. */
    let targetX = 0.5;
    let targetY = 0.5;
    let smoothX = 0.5;
    let smoothY = 0.5;
    let targetIntensity = options.intensity;
    let smoothIntensity = options.reducedMotion ? 0 : options.intensity;
    let pointerInside = false;
    let isIntersecting = true;
    let running = false;
    const startedAt = performance.now();

    const tick = () => {
      const seconds = (performance.now() - startedAt) / 1000;

      /* Idle drift when the pointer is away: a slow, tiny light wander. */
      const idleX = 0.5 + Math.sin(seconds * 0.21) * 0.035;
      const idleY = 0.48 + Math.cos(seconds * 0.17) * 0.028;
      const px = pointerInside ? targetX : idleX;
      const py = pointerInside ? targetY : idleY;

      smoothX += (px - smoothX) * 0.075;
      smoothY += (py - smoothY) * 0.075;
      smoothIntensity += (targetIntensity - smoothIntensity) * 0.12;

      uniforms.uTime = seconds;
      uniforms.uPointerX = smoothX;
      uniforms.uPointerY = smoothY;
      uniforms.uIntensity = smoothIntensity;

      if (sprite) {
        const nx = smoothX * 2 - 1;
        const ny = smoothY * 2 - 1;
        sprite.position.set(
          baseX - nx * 9 * smoothIntensity,
          baseY - ny * 7 * smoothIntensity
        );
      }
    };

    const setIntensity = (value: number) => {
      targetIntensity = clamp01(value);
    };

    const resetLight = () => {
      pointerInside = false;
      targetX = 0.5;
      targetY = 0.5;
    };

    const updateFromPointer = (event: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      if (!rect.width || !rect.height) {
        return;
      }

      targetX = clamp01((event.clientX - rect.left) / rect.width);
      targetY = clamp01((event.clientY - rect.top) / rect.height);
      pointerInside = true;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") {
        return;
      }
      updateFromPointer(event);
    };

    const handlePointerDown = (event: PointerEvent) => {
      if (event.pointerType === "mouse") {
        return;
      }
      updateFromPointer(event);
    };

    const handlePointerLeave = () => {
      pointerInside = false;
    };

    container.addEventListener("pointermove", handlePointerMove, {
      passive: true,
    });
    container.addEventListener("pointerdown", handlePointerDown, {
      passive: true,
    });
    container.addEventListener("pointerleave", handlePointerLeave);

    layout();

    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;

    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(layout);
      resizeObserver.observe(container);
    }

    const startTicker = () => {
      if (running) {
        return;
      }
      running = true;
      app.start();
    };

    const stopTicker = () => {
      if (!running) {
        return;
      }
      running = false;
      app.stop();
    };

    const handleVisibility = () => {
      if (options.reducedMotion) {
        return;
      }

      if (document.hidden) {
        stopTicker();
      } else if (isIntersecting) {
        startTicker();
      }
    };

    document.addEventListener("visibilitychange", handleVisibility);

    if (!options.reducedMotion) {
      if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          ([entry]) => {
            isIntersecting = entry.isIntersecting;
            if (isIntersecting && !document.hidden) {
              startTicker();
            } else {
              stopTicker();
            }
          },
          { threshold: 0.01 }
        );
        intersectionObserver.observe(container);
      } else {
        startTicker();
      }
    } else {
      /* Reduced motion: one static frame, no ticker. */
      uniforms.uIntensity = 0;
      uniforms.uPointerX = 0.5;
      uniforms.uPointerY = 0.5;
      app.render();
    }

    let destroyed = false;

    const destroy = () => {
      if (destroyed) {
        return;
      }
      destroyed = true;

      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
      container.removeEventListener("pointermove", handlePointerMove);
      container.removeEventListener("pointerdown", handlePointerDown);
      container.removeEventListener("pointerleave", handlePointerLeave);

      if (running) {
        running = false;
        app.stop();
      }

      app.ticker.remove(tick);

      if (world) {
        world.filters = [];
        world.removeChildren();
      }
      filter?.destroy();
      filter = null;
      sprite = null;
      world = null;

      app.destroy(true, { children: true, texture: false });

      /* Release the image only after the shader and the scene have let go of it. */
      texture?.destroy(true);
      texture = null;
    };

    if (!options.reducedMotion) {
      app.ticker.add(tick);
    }

    return {
      placeholder: loaded.placeholder,
      setIntensity,
      resetLight,
      destroy,
    };
  } catch (error) {
    filter?.destroy();
    filter = null;

    try {
      app.destroy(true, { children: true, texture: false });
      texture?.destroy(true);
    } catch {
      /* The renderer never finished initialising, so there is nothing to free. */
    }

    texture = null;
    throw error;
  }
}
