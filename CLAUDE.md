# CLAUDE.md — Contexto del proyecto (portafolio de Fer)

> Resumen para Claude Code. Claude Code no ve conversaciones anteriores, así que aquí está lo esencial. Reglas técnicas completas: `AGENTS.md`. Plan: `PLAN.md`. Diseño: `DESIGN_SYSTEM.md`. Ideas aparcadas: `IDEAS.md`.

## Quién y qué
- **Fer (Fernanda Posada)**: primera carrera en artes visuales/fotografía, luego curso full stack. Busca su **primer trabajo** (frontend, abierta a full stack). Escribe en español.
- Le gustan: rojo, fotografía, plantas, orden, viajes, vacas (cow print).
- **Portafolio**: concepto **"Cuarto oscuro"** (revelado analógico), bilingüe ES/EN, Next.js.
- Flujo de trabajo: Fer usó opencode para escribir código y Claude (chat) para planear/revisar. Ahora conectó esta carpeta para que **Claude Code resuelva los bugs directamente**.

## Stack y reglas (resumen; ver AGENTS.md)
- Next.js 16 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4, GSAP (+ScrollTrigger, `@gsap/react` `useGSAP`/`contextSafe`, CustomEase "filmSnap"), Lenis.
- **Prohibido**: Three/R3F/Pixi, shadcn. **No agregar dependencias nuevas.** `motion` se conserva (Fer, 4-dic-2026): puede usarse para el revelado líquido del entry. WebGL solo para ese efecto, si se elige, con carga diferida.
- **Efecto líquido del entry (pendiente, se mantiene):** al encender la luz, un efecto líquido simula el revelado de la foto. Ver PLAN, Fase 2 Capa 2.
- Contenido ES/EN en `lib/content`. Fuentes: Space Mono (cuerpo), Space Grotesk (títulos). Paleta: darkroom #0A0505, safelight #B8261F, paper #E9DFCF, film-amber #D9922E.
- Animar solo `transform`/`opacity`. Respetar `prefers-reduced-motion` (instantáneo).

## Arquitectura de la sección Work
- `components/sections/work/contact-sheet.tsx`: hoja de contactos (15 fotogramas 01A–15A en 3 tiras de 5, fotogramas fantasma, perforaciones, "MOO FILM 400" fuera de los fotogramas, lupa 360px ×2.16). Orquesta `openProject`/`closeProject`, espejo de URL `?proyecto=<slug>` (pushState/popstate), `inert` en header/main/footer, clase `projects-modal-active`, Lenis detenido, modal vía `createPortal` a `document.body`.
- `components/sections/work/project-modal.tsx`: modal "negativo ampliado". Timeline GSAP: flash de obturador → la MISMA imagen del fotograma vuela (FLIP, "flyer") a la imagen principal → barrido iridiscente → revelado negativo→positivo (capas apiladas) → texto. ~1.8s abrir, ~0.9s cerrar; cambiar de proyecto = solo revelado. Focus trap, Escape (diferido mientras abre), flechas, cierre por backdrop requiere pointerdown+click en backdrop.
- `contact-frame.tsx`, `film-dust.tsx`, `components/shared/light-leak.tsx` (texturas WebP en `public/images/leaks/`, `<img>` plano), `components/sections/project-case/project-detail.tsx`.
- Proyectos en `lib/content/projects.ts` (posiciones: twilight-chat 2, athenea 5, globalance 8, matecode 14). Galería: portada, `01.webp` y `02.webp`.

## ✅ Bug del modal (resuelto el 21-nov-2026)
**Síntoma:** al hacer clic en un proyecto, el modal se abría y desaparecía en ~1,8 s, y la página quedaba bloqueada.
- **Causa:** en `project-modal.module.css`, `.sheetDim`, `.backdrop` y `.panel` parten de `opacity: 0`. Al terminar la apertura, `finish()` hacía `clearProps: "opacity"` y los devolvía a 0. El diálogo quedaba montado pero invisible, con `inert` y Lenis detenido.
- **Arreglo (commit `face3e5`):** `finish()` fija `opacity: 1` en esos tres elementos y solo limpia `transform`/`will-change`. **No volver a limpiar la opacidad de elementos cuyo CSS base es 0.**
- **Servidor mezclado (chunks en 500, sin estilos, #418):** se debía a correr `npm run build` mientras `next start` servía el mismo `.next`. Con build limpio (`rm -rf .next` → `npm run build` → `npm run start`) no hay #418, ni avisos de `next/image`, ni peticiones con error.
- **Verificado en producción con clics reales:** abrir, «Next project», «Close», Escape, carga directa `?proyecto=<slug>` y móvil a 390 px.
- **Sin verificar:** `prefers-reduced-motion`, cierre por click en el fondo y modo dev tras el build limpio.

### Regla de servidores
Nunca correr `npm run build` con `next dev` o `next start` activos sobre `.next`. Primero apagar, luego `rm -rf .next`, build y un solo servidor.

## Decisiones de diseño ya tomadas (no revertir sin preguntar)
- Imágenes con `contain` (sin recortar). Sin marcas X. Círculos de lápiz rojo en proyectos (02, 05, 08, 14) y azul en 10. Fotograma 01 "HI, I'M FER."
- Light leaks como texturas (no gradientes planos): 04A corner-tl, 07A streak, 11A corner-br, 13A redbars, 15A bands; hover sube opacidad y deriva; leaks de borde en extremos del viewport según cercanía del cursor.
- "Avance de película" reservado para el **footer** (IDEAS.md), no para el modal.
- Rendimiento: el culpable principal fue la decodificación en frío; se pre-decodifica con `new Image().decode()` sobre `/_next/image?url=…&w=1920&q=75`.

## Reglas de trabajo con Fer
- Hablar en español. **Dar opciones antes de cambios grandes.**
- **No cambiar nada sin que lo pida.** Reportar con honestidad lo que se verificó y lo que no.
- Un commit por tarea, **sin push**. Correr `tsc`, `lint` y `build` antes de reportar.
- Criterios de aceptación medibles en cada tarea.

## Pendiente
Fase 4 en curso: Skills, About (texto nuevo, sin "Chaotic Nature"), Contacto + CV (PDF ES/EN y links ya entregados). Después: efecto líquido del entry, responsive + QA del entry (Fase 5), Footer ("tendedero" + avance de película), blog, Lighthouse, deploy en Vercel + OG. `03.webp` descartado.

Hallazgos de la revisión del 21-nov-2026 (sin tocar todavía):
- `lucide-react` instalado pero sin imports: se puede desinstalar.
- Textos fuera de `lib/content/`: `about-content.ts`, `contact-content.ts`, `tech-stack-content.ts` en `components/sections/`.
- Restos de "Chaotic Nature": texto de About, clave `chaotic-nature:entry` en `lib/entry.ts`, comentario en `lib/motion.ts`.
- Colores sueltos en `darkroom-lamp.module.css` (17) y `pull-chain.module.css` (2) en vez de tokens.
- Ruta `/style` por borrar (Fase 6); `TODO(Fer)` en el texto de proyectos; metadatos solo en `app/layout.tsx`, sin imagen OG.
