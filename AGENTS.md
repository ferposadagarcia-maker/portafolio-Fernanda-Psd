# AGENTS.md — Reglas para agentes de IA

Proyecto: portafolio personal de Fer, concepto "Cuarto oscuro" (revelado de fotografía analógica).
**Antes de cada tarea, lee `PLAN.md`.**

## Reglas generales

- Haz solo lo que pide la tarea. Si ves algo más por mejorar, anótalo al final del reporte; no lo hagas.
- No agregues dependencias nuevas sin que la tarea lo pida. No quites dependencias salvo que la tarea lo indique.
- No toques archivos fuera del alcance de la tarea.
- Si algo es ambiguo, elige la opción más simple y dilo en el reporte.
- Prefiere borrar código sobrante antes que dejarlo comentado.

## Stack permitido

Next.js, React, TypeScript, Tailwind CSS, GSAP (+ ScrollTrigger y @gsap/react), Lenis (opcional), Lucide.
**Prohibido:** Three.js, R3F y PixiJS. WebGL solo para el revelado líquido del entry (Capa 2 del plan), si se elige esa técnica, con carga diferida. Motion se conserva: puede usarse en el revelado líquido del entry; para lo demás, GSAP.

## Convenciones

- Todo texto visible vive en `lib/content/` con versión ES y EN. Nada de textos fijos dentro de los componentes.
- Componentes en `components/<sección>/`. Server Components por defecto; `"use client"` solo si hay estado o efectos.
- Estilos con Tailwind y los tokens definidos en `globals.css`. No uses colores sueltos.
- TypeScript estricto. Sin `any`.

## Animación

- Solo GSAP. Limpia timelines y listeners al desmontar.
- Respeta `prefers-reduced-motion` en todo: sin animación, el contenido debe verse completo.
- Nada de canvas ni WebGL pesado. La única excepción posible es el revelado líquido del entry, con carga diferida.

## Accesibilidad

- El entry siempre tiene un botón "Saltar" visible y usable con teclado.
- Foco visible, `alt` en imágenes, contraste suficiente, HTML semántico.

## Rendimiento

- Imágenes con `next/image`, en formatos optimizados (webp/avif).
- No cargues JS de más: carga diferida (`dynamic import`) para lo que solo se use en una sección.

## Verificación obligatoria antes de dar por terminada una tarea

1. `npx tsc --noEmit`
2. `npm run lint`
3. `npm run build`

Si algo falla, corrígelo antes de reportar.

## Git

- Un commit por tarea, solo cuando la verificación pase.
- Mensajes con prefijo: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`.
- **Nunca hagas push.** Nunca incluyas `.env` ni secretos.

## Formato del reporte final

1. Qué cambió (lista de archivos).
2. Resultado de `tsc`, `lint` y `build`.
3. Dudas o cosas pendientes que viste pero no tocaste.
4. Hash del commit.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
