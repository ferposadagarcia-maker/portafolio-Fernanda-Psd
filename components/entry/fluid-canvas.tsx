"use client";

import { useEffect, useRef, type MutableRefObject } from "react";
import {
  advectionShader,
  baseVertexShader,
  clearShader,
  coverageShader,
  curlShader,
  developShader,
  displayShader,
  divergenceShader,
  gradientSubtractShader,
  mistInitShader,
  pressureShader,
  splatShader,
  vorticityShader,
} from "./fluid-shaders";
import { readColorToken } from "./read-color-token";
import styles from "./fluid-canvas.module.css";

/* Ajustes del fluido. Valores bajos de resolución: es niebla, no tiene que ser nítida. */
const SIM_RESOLUTION = 128;
const DYE_RESOLUTION = 512;
const DYE_RESOLUTION_COARSE = 256;
const PRESSURE_ITERATIONS = 20;
const PRESSURE_DECAY = 0.8;
const VELOCITY_DISSIPATION = 0.25;
const CHEMICAL_DISSIPATION = 0.55;
const CURL_STRENGTH = 26;
const SPLAT_FORCE = 5200;
const SPLAT_RADIUS = 0.0038;
const SPLAT_CHEMICAL = 0.42;
const DEVELOP_RATE = 1.15;
const AMBIENT_INTERVAL_MS = 2600;
const COVERAGE_SIZE: readonly [number, number] = [64, 36];
const COVERAGE_THRESHOLD = 190;
const SAMPLE_INTERVAL_MS = 200;

export interface FluidReveal {
  progress: number;
  /** Origen del revelado final en píxeles de la ventana. */
  x: number;
  y: number;
}

interface FluidCanvasProps {
  readonly fading: boolean;
  readonly revealRef: MutableRefObject<FluidReveal>;
  readonly onCoverage: (coverage: number) => void;
  readonly onUnsupported: () => void;
}

interface Target {
  readonly texture: WebGLTexture;
  readonly framebuffer: WebGLFramebuffer;
  readonly width: number;
  readonly height: number;
}

interface DoubleTarget {
  read: Target;
  write: Target;
  readonly width: number;
  readonly height: number;
  swap: () => void;
}

interface Program {
  readonly program: WebGLProgram;
  readonly uniforms: Record<string, WebGLUniformLocation | null>;
}

function toUnit(rgb: readonly [number, number, number]): [number, number, number] {
  return [rgb[0] / 255, rgb[1] / 255, rgb[2] / 255];
}

function mixColor(
  a: readonly [number, number, number],
  b: readonly [number, number, number],
  amount: number
): [number, number, number] {
  return [
    a[0] * (1 - amount) + b[0] * amount,
    a[1] * (1 - amount) + b[1] * amount,
    a[2] * (1 - amount) + b[2] * amount,
  ];
}

/** Monta la simulación; lanza un error si el dispositivo no la soporta. */
function createFluid(canvas: HTMLCanvasElement, coarse: boolean) {
  const gl = canvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: false,
    powerPreference: "high-performance",
  });
  if (!gl || gl.isContextLost()) {
    throw new Error("WebGL2 no disponible");
  }

  const floatExtension =
    gl.getExtension("EXT_color_buffer_float") ?? gl.getExtension("EXT_color_buffer_half_float");
  if (!floatExtension) {
    throw new Error("Sin texturas de punto flotante renderizables");
  }

  const textures: WebGLTexture[] = [];
  const framebuffers: WebGLFramebuffer[] = [];
  const programs: WebGLProgram[] = [];
  const shaders: WebGLShader[] = [];

  const compile = (type: number, source: string) => {
    const shader = gl.createShader(type);
    if (!shader) {
      throw new Error("No se pudo crear el shader");
    }
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? "Error de compilación");
    }
    shaders.push(shader);
    return shader;
  };

  const vertex = compile(gl.VERTEX_SHADER, baseVertexShader);

  const createProgram = (fragmentSource: string): Program => {
    const program = gl.createProgram();
    if (!program) {
      throw new Error("No se pudo crear el programa");
    }
    gl.attachShader(program, vertex);
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.bindAttribLocation(program, 0, "aPosition");
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(program) ?? "Error de enlace");
    }
    programs.push(program);

    const uniforms: Record<string, WebGLUniformLocation | null> = {};
    const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS) as number;
    for (let index = 0; index < count; index += 1) {
      const info = gl.getActiveUniform(program, index);
      if (info) {
        uniforms[info.name] = gl.getUniformLocation(program, info.name);
      }
    }
    return { program, uniforms };
  };

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.enableVertexAttribArray(0);

  const createTarget = (
    width: number,
    height: number,
    internalFormat: number,
    format: number,
    type: number
  ): Target => {
    const texture = gl.createTexture();
    const framebuffer = gl.createFramebuffer();
    if (!texture || !framebuffer) {
      throw new Error("No se pudo crear el framebuffer");
    }
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, width, height, 0, format, type, null);

    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) {
      throw new Error("Framebuffer incompleto");
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);

    textures.push(texture);
    framebuffers.push(framebuffer);
    return { texture, framebuffer, width, height };
  };

  const createFloatTarget = (width: number, height: number) =>
    createTarget(width, height, gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT);

  const createDouble = (width: number, height: number): DoubleTarget => {
    const pair: DoubleTarget = {
      read: createFloatTarget(width, height),
      write: createFloatTarget(width, height),
      width,
      height,
      swap() {
        const read = pair.read;
        pair.read = pair.write;
        pair.write = read;
      },
    };
    return pair;
  };

  const resolution = (size: number): [number, number] => {
    const width = gl.drawingBufferWidth || window.innerWidth;
    const height = gl.drawingBufferHeight || window.innerHeight;
    const ratio = width / height;
    const long = Math.round(size * (ratio < 1 ? 1 / ratio : ratio));
    return ratio >= 1 ? [long, size] : [size, long];
  };

  const [simWidth, simHeight] = resolution(SIM_RESOLUTION);
  const [dyeWidth, dyeHeight] = resolution(coarse ? DYE_RESOLUTION_COARSE : DYE_RESOLUTION);

  const velocity = createDouble(simWidth, simHeight);
  const pressure = createDouble(simWidth, simHeight);
  const divergence = createFloatTarget(simWidth, simHeight);
  const curl = createFloatTarget(simWidth, simHeight);
  const dye = createDouble(dyeWidth, dyeHeight);
  const develop = createDouble(dyeWidth, dyeHeight);
  const coverage = createTarget(
    COVERAGE_SIZE[0],
    COVERAGE_SIZE[1],
    gl.RGBA8,
    gl.RGBA,
    gl.UNSIGNED_BYTE
  );

  const program = {
    mist: createProgram(mistInitShader),
    clear: createProgram(clearShader),
    splat: createProgram(splatShader),
    advection: createProgram(advectionShader),
    divergence: createProgram(divergenceShader),
    curl: createProgram(curlShader),
    vorticity: createProgram(vorticityShader),
    pressure: createProgram(pressureShader),
    gradient: createProgram(gradientSubtractShader),
    develop: createProgram(developShader),
    coverage: createProgram(coverageShader),
    display: createProgram(displayShader),
  };

  const darkroom = toUnit(readColorToken("--color-darkroom"));
  const safelightDeep = toUnit(readColorToken("--color-safelight-deep"));
  const safelight = toUnit(readColorToken("--color-safelight"));
  const amber = toUnit(readColorToken("--color-film-amber"));
  const fogColor = mixColor(darkroom, safelightDeep, 0.3);
  const glowColor = mixColor(safelight, amber, 0.35);
  const sheenColor = mixColor(safelight, amber, 0.2);

  let textureUnit = 0;
  const activate = ({ program: handle }: Program) => {
    gl.useProgram(handle);
    textureUnit = 0;
  };
  const bindTexture = (location: WebGLUniformLocation | null, texture: WebGLTexture) => {
    gl.activeTexture(gl.TEXTURE0 + textureUnit);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform1i(location, textureUnit);
    textureUnit += 1;
  };
  const draw = (target: Target | null, texelWidth: number, texelHeight: number, p: Program) => {
    gl.uniform2f(p.uniforms.uTexel, 1 / texelWidth, 1 / texelHeight);
    if (target) {
      gl.viewport(0, 0, target.width, target.height);
      gl.bindFramebuffer(gl.FRAMEBUFFER, target.framebuffer);
    } else {
      gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };

  const aspect = () => canvas.clientWidth / Math.max(1, canvas.clientHeight);

  const seedMist = () => {
    activate(program.mist);
    gl.uniform1f(program.mist.uniforms.uAspect, aspect());
    gl.uniform1f(program.mist.uniforms.uSeed, Math.random() * 40);
    draw(dye.write, dye.width, dye.height, program.mist);
    dye.swap();
  };

  const splat = (x: number, y: number, dx: number, dy: number, chemical: number, radius = 1) => {
    const ratio = aspect();
    const size = SPLAT_RADIUS * radius * (ratio > 1 ? ratio : 1);

    activate(program.splat);
    gl.uniform1f(program.splat.uniforms.uAspect, ratio);
    gl.uniform2f(program.splat.uniforms.uPoint, x, y);
    gl.uniform1f(program.splat.uniforms.uRadius, size);
    bindTexture(program.splat.uniforms.uTarget, velocity.read.texture);
    gl.uniform3f(program.splat.uniforms.uColor, dx, dy, 0);
    draw(velocity.write, velocity.width, velocity.height, program.splat);
    velocity.swap();

    if (chemical > 0) {
      activate(program.splat);
      gl.uniform1f(program.splat.uniforms.uAspect, ratio);
      gl.uniform2f(program.splat.uniforms.uPoint, x, y);
      gl.uniform1f(program.splat.uniforms.uRadius, size);
      bindTexture(program.splat.uniforms.uTarget, dye.read.texture);
      gl.uniform3f(program.splat.uniforms.uColor, chemical, 0, 0);
      draw(dye.write, dye.width, dye.height, program.splat);
      dye.swap();
    }
  };

  const step = (dt: number, reveal: FluidReveal | null) => {
    gl.disable(gl.BLEND);

    activate(program.curl);
    bindTexture(program.curl.uniforms.uVelocity, velocity.read.texture);
    draw(curl, velocity.width, velocity.height, program.curl);

    activate(program.vorticity);
    bindTexture(program.vorticity.uniforms.uVelocity, velocity.read.texture);
    bindTexture(program.vorticity.uniforms.uCurl, curl.texture);
    gl.uniform1f(program.vorticity.uniforms.uCurlStrength, CURL_STRENGTH);
    gl.uniform1f(program.vorticity.uniforms.uDt, dt);
    draw(velocity.write, velocity.width, velocity.height, program.vorticity);
    velocity.swap();

    activate(program.divergence);
    bindTexture(program.divergence.uniforms.uVelocity, velocity.read.texture);
    draw(divergence, velocity.width, velocity.height, program.divergence);

    activate(program.clear);
    bindTexture(program.clear.uniforms.uTexture, pressure.read.texture);
    gl.uniform1f(program.clear.uniforms.uValue, PRESSURE_DECAY);
    draw(pressure.write, pressure.width, pressure.height, program.clear);
    pressure.swap();

    activate(program.pressure);
    bindTexture(program.pressure.uniforms.uDivergence, divergence.texture);
    const pressureUnit = textureUnit;
    for (let index = 0; index < PRESSURE_ITERATIONS; index += 1) {
      textureUnit = pressureUnit;
      bindTexture(program.pressure.uniforms.uPressure, pressure.read.texture);
      draw(pressure.write, pressure.width, pressure.height, program.pressure);
      pressure.swap();
    }

    activate(program.gradient);
    bindTexture(program.gradient.uniforms.uPressure, pressure.read.texture);
    bindTexture(program.gradient.uniforms.uVelocity, velocity.read.texture);
    draw(velocity.write, velocity.width, velocity.height, program.gradient);
    velocity.swap();

    activate(program.advection);
    bindTexture(program.advection.uniforms.uVelocity, velocity.read.texture);
    bindTexture(program.advection.uniforms.uSource, velocity.read.texture);
    gl.uniform2f(
      program.advection.uniforms.uVelocityTexel,
      1 / velocity.width,
      1 / velocity.height
    );
    gl.uniform1f(program.advection.uniforms.uDt, dt);
    gl.uniform3f(
      program.advection.uniforms.uDissipation,
      VELOCITY_DISSIPATION,
      VELOCITY_DISSIPATION,
      0
    );
    draw(velocity.write, velocity.width, velocity.height, program.advection);
    velocity.swap();

    activate(program.advection);
    bindTexture(program.advection.uniforms.uVelocity, velocity.read.texture);
    bindTexture(program.advection.uniforms.uSource, dye.read.texture);
    gl.uniform2f(
      program.advection.uniforms.uVelocityTexel,
      1 / velocity.width,
      1 / velocity.height
    );
    gl.uniform1f(program.advection.uniforms.uDt, dt);
    gl.uniform3f(program.advection.uniforms.uDissipation, CHEMICAL_DISSIPATION, 0, 0);
    draw(dye.write, dye.width, dye.height, program.advection);
    dye.swap();

    const ratio = aspect();
    activate(program.develop);
    bindTexture(program.develop.uniforms.uDevelop, develop.read.texture);
    bindTexture(program.develop.uniforms.uDye, dye.read.texture);
    gl.uniform1f(program.develop.uniforms.uDt, dt);
    gl.uniform1f(program.develop.uniforms.uRate, DEVELOP_RATE);
    gl.uniform1f(program.develop.uniforms.uAspect, ratio);
    if (reveal && reveal.progress > 0) {
      const width = Math.max(1, canvas.clientWidth);
      const height = Math.max(1, canvas.clientHeight);
      const originX = reveal.x / width;
      const originY = 1 - reveal.y / height;
      const reach = Math.hypot(
        Math.max(originX, 1 - originX) * ratio,
        Math.max(originY, 1 - originY)
      );
      gl.uniform2f(program.develop.uniforms.uOrigin, originX, originY);
      gl.uniform1f(program.develop.uniforms.uReveal, reveal.progress);
      gl.uniform1f(program.develop.uniforms.uMaxRadius, reach + 0.45);
    } else {
      gl.uniform1f(program.develop.uniforms.uReveal, 0);
    }
    draw(develop.write, develop.width, develop.height, program.develop);
    develop.swap();
  };

  const render = () => {
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
    gl.clear(gl.COLOR_BUFFER_BIT);

    activate(program.display);
    bindTexture(program.display.uniforms.uDye, dye.read.texture);
    bindTexture(program.display.uniforms.uDevelop, develop.read.texture);
    gl.uniform3f(program.display.uniforms.uFog, ...fogColor);
    gl.uniform3f(program.display.uniforms.uGlow, ...glowColor);
    gl.uniform3f(program.display.uniforms.uSheen, ...sheenColor);
    gl.uniform1f(program.display.uniforms.uOpacity, 0.92);
    draw(null, dye.width, dye.height, program.display);
  };

  const pixels = new Uint8Array(COVERAGE_SIZE[0] * COVERAGE_SIZE[1] * 4);
  const measure = () => {
    gl.disable(gl.BLEND);
    activate(program.coverage);
    bindTexture(program.coverage.uniforms.uDevelop, develop.read.texture);
    draw(coverage, coverage.width, coverage.height, program.coverage);
    gl.readPixels(0, 0, coverage.width, coverage.height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

    let developed = 0;
    for (let index = 0; index < pixels.length; index += 4) {
      if (pixels[index] >= COVERAGE_THRESHOLD) {
        developed += 1;
      }
    }
    return developed / (coverage.width * coverage.height);
  };

  const dispose = () => {
    textures.forEach((texture) => gl.deleteTexture(texture));
    framebuffers.forEach((framebuffer) => gl.deleteFramebuffer(framebuffer));
    programs.forEach((handle) => gl.deleteProgram(handle));
    shaders.forEach((shader) => gl.deleteShader(shader));
    gl.deleteBuffer(quad);
  };

  seedMist();

  return { splat, step, render, measure, dispose };
}

export function FluidCanvas({ fading, revealRef, onCoverage, onUnsupported }: FluidCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fadingRef = useRef(fading);
  const onCoverageRef = useRef(onCoverage);
  const onUnsupportedRef = useRef(onUnsupported);

  useEffect(() => {
    fadingRef.current = fading;
    onCoverageRef.current = onCoverage;
    onUnsupportedRef.current = onUnsupported;
  }, [fading, onCoverage, onUnsupported]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const sizeCanvas = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    };
    sizeCanvas();

    const coarse = window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

    let fluid: ReturnType<typeof createFluid>;
    try {
      fluid = createFluid(canvas, coarse);
    } catch {
      onUnsupportedRef.current();
      return;
    }

    let frame = 0;
    let running = true;
    let lastTime = performance.now();
    let lastAmbient = lastTime;
    let lastSample = lastTime;
    let burstDone = false;
    let lastPoint: { x: number; y: number } | null = null;

    const toUv = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: (clientX - rect.left) / Math.max(1, rect.width),
        y: 1 - (clientY - rect.top) / Math.max(1, rect.height),
      };
    };

    /* La charola se mece sola: corrientes suaves sin revelador, solo mueven la niebla. */
    const ambient = () => {
      const angle = Math.random() * Math.PI * 2;
      const strength = 260 + Math.random() * 220;
      fluid.splat(
        0.15 + Math.random() * 0.7,
        0.15 + Math.random() * 0.7,
        Math.cos(angle) * strength,
        Math.sin(angle) * strength,
        0,
        6
      );
    };

    /* Al revelar, el químico se derrama desde el último punto hacia afuera. */
    const burst = (reveal: FluidReveal) => {
      const origin = toUv(reveal.x, reveal.y);
      for (let index = 0; index < 8; index += 1) {
        const angle = (index / 8) * Math.PI * 2 + Math.random() * 0.4;
        fluid.splat(origin.x, origin.y, Math.cos(angle) * 1800, Math.sin(angle) * 1800, 0.9, 3.2);
      }
    };

    const loop = (now: number) => {
      if (!running) {
        return;
      }
      frame = requestAnimationFrame(loop);

      const dt = Math.min(Math.max((now - lastTime) / 1000, 0), 1 / 30);
      lastTime = now;

      const reveal = revealRef.current;
      if (reveal.progress > 0 && !burstDone) {
        burstDone = true;
        burst(reveal);
      }

      if (!fadingRef.current && now - lastAmbient > AMBIENT_INTERVAL_MS) {
        lastAmbient = now;
        ambient();
      }

      fluid.step(dt, reveal.progress > 0 ? reveal : null);
      fluid.render();

      if (!fadingRef.current && now - lastSample > SAMPLE_INTERVAL_MS) {
        lastSample = now;
        onCoverageRef.current(fluid.measure());
      }
    };

    const isButton = (target: EventTarget | null) =>
      target instanceof Element && Boolean(target.closest("button"));

    const handlePointerDown = (event: PointerEvent) => {
      if (fadingRef.current || isButton(event.target)) {
        return;
      }
      const point = toUv(event.clientX, event.clientY);
      lastPoint = point;
      const angle = Math.random() * Math.PI * 2;
      fluid.splat(point.x, point.y, Math.cos(angle) * 300, Math.sin(angle) * 300, 0.8, 2.2);
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (fadingRef.current || isButton(event.target)) {
        return;
      }
      const point = toUv(event.clientX, event.clientY);
      const previous = lastPoint;
      lastPoint = point;
      if (!previous) {
        return;
      }

      const ratio = canvas.clientWidth / Math.max(1, canvas.clientHeight);
      let dx = point.x - previous.x;
      const dy = point.y - previous.y;
      if (ratio < 1) {
        dx *= ratio;
      }
      if (Math.hypot(dx, dy) < 0.0008) {
        return;
      }
      fluid.splat(point.x, point.y, dx * SPLAT_FORCE, dy * SPLAT_FORCE, SPLAT_CHEMICAL);
    };

    const clearLastPoint = () => {
      lastPoint = null;
    };

    const handleContextLost = (event: Event) => {
      event.preventDefault();
      running = false;
      cancelAnimationFrame(frame);
      onUnsupportedRef.current();
    };

    const handleResize = () => sizeCanvas();

    frame = requestAnimationFrame(loop);
    ambient();
    window.addEventListener("resize", handleResize);
    window.addEventListener("pointerdown", handlePointerDown, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerup", clearLastPoint);
    window.addEventListener("pointercancel", clearLastPoint);
    canvas.addEventListener("webglcontextlost", handleContextLost);

    return () => {
      running = false;
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", clearLastPoint);
      window.removeEventListener("pointercancel", clearLastPoint);
      canvas.removeEventListener("webglcontextlost", handleContextLost);
      fluid.dispose();
    };
  }, [revealRef]);

  return (
    <canvas ref={canvasRef} data-entry-fog="fluid" className={styles.canvas} aria-hidden="true" />
  );
}
