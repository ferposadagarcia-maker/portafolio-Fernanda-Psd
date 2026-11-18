# PLAN — Portafolio de Fer: "Cuarto oscuro"

**Publicación objetivo:** martes 24 de noviembre de 2026
**Dedicación:** 6 horas al día
**Estado actual:** Fase 0 (respaldo y limpieza)

## La idea

Un portafolio que se **revela** como una fotografía analógica. Luz roja de cuarto oscuro, papel fotográfico, hojas de contactos y negativos. Divertido pero creativo, con las vacas como firma discreta. De revelar fotos a revelar código.

**Objetivo:** conseguir el primer trabajo como desarrolladora (frontend, abierta a full stack). Público: reclutadores, empresas creativas y clientes freelance. Debe verse completo en español e inglés.

## Principios

1. Una sola idea, bien ejecutada.
2. No se agrega nada nuevo hasta publicar (ver "Fuera de alcance").
3. Una tarea pequeña = un commit.
4. El código también se evalúa: limpio, tipado y sin dependencias de más.

## Stack (cerrado)

Next.js, React, TypeScript, Tailwind CSS, GSAP (+ ScrollTrigger y @gsap/react). Lenis es opcional (scroll suave). Despliegue en Vercel.

**No se usa:** Three.js, R3F, PixiJS, Motion/Framer Motion, ni otro WebGL.

## Estructura del sitio

Entry (revelado de una foto) → Hero → Proyectos (hoja de contactos) → Skills (tiras de negativos) → Sobre mí → Blog pequeño → Contacto + CV descargable. Todo en ES/EN.

| Sección | Idea visual |
|---|---|
| Entry | Pantalla negra con luz roja; una foto se revela en la charola al arrastrar o mantener presionado, con contador 0–100 % y botón "Saltar" |
| Hero | "Hola, soy Fer" + rol + una frase divertida |
| Proyectos | Hoja de contactos con los 4 proyectos y círculos rojos a lápiz; página de caso por proyecto |
| Skills | Negativos (colores invertidos) que se revelan a positivo al pasar el cursor |
| Sobre mí | Mi historia: de la fotografía al código |
| Blog | 1–2 entradas cortas |
| Contacto | Formulario o email + CV en PDF (ES/EN) |

Orden de proyectos: Twilight Chat, Athenea, Globalance, MateCode.

## Fases

### Fase 0 — Mié 18: respaldo y limpieza
- [ ] Respaldo en rama `chaotic-nature-archive` y rama de trabajo `cuarto-oscuro`
- [ ] Limpieza (quitar `/visual-lab`, PixiJS, Motion, escultura del entry actual)
- [ ] `PLAN.md` y `AGENTS.md` en la raíz del repo
**Hecho cuando:** `tsc`, `lint` y `build` pasan y el sitio abre con un entry placeholder.

### Fase 1 — Jue 19: sistema visual
- [ ] Tokens en `globals.css`: negro cálido, rojo de luz de seguridad, papel crema (propuesta inicial, Fer ajusta)
- [ ] Tipografías (las actuales, salvo que Fer cambie)
- [ ] Layout base, header, footer, selector de idioma verificado
- [ ] Reescribir `DESIGN_SYSTEM.md` corto
**Hecho cuando:** la página vacía ya "se siente" del concepto.

### Fase 2 — Vie 20: Entry + Hero
- [ ] Entry de revelado con GSAP (sin WebGL), con "Saltar" y `prefers-reduced-motion`
- [ ] Una vez por sesión (sessionStorage)
- [ ] Hero
**Hecho cuando:** se puede entrar por el revelado y por "Saltar" con teclado.

### Fase 3 — Sáb 21: Proyectos
- [ ] Hoja de contactos con los 4 proyectos
- [ ] Página de caso por proyecto (rol, stack, qué hice, enlaces)
**Hecho cuando:** cada proyecto tiene su página con capturas y enlaces reales.

### Fase 4 — Dom 22: Skills, Sobre mí, Contacto, CV
- [ ] Skills como negativos interactivos
- [ ] Sobre mí
- [ ] Contacto y CV descargable (ES/EN)

### Fase 5 — Lun 23: Pulido
- [ ] Blog mínimo
- [ ] Traducción EN completa
- [ ] Móvil, accesibilidad y rendimiento
- [ ] Desinstalar motion (no debe quedar ningún import)

**Hecho cuando:** grep de "motion" sin resultados en imports.

### Fase 6 — Mar 24: Publicación
- [ ] Despliegue en Vercel y dominio
- [ ] Metadatos / imagen para compartir (OG)
- [ ] QA final y publicar

## Si falta tiempo, se recorta en este orden

1. Blog (se publica con 1 entrada o sin él)
2. Sonido (si se había considerado)
3. Animaciones secundarias
4. Detalles de vaca

El entry, los proyectos y las skills no se recortan.

## Fuera de alcance hasta publicar

3D/WebGL, CMS, toggle de tema claro/oscuro, transiciones elaboradas entre páginas, analítica compleja, tests e2e.

## Contenido que debe aportar Fer

- [ ] Foto para el entry (alta resolución, la que más le guste)
- [ ] CV en PDF (ES y EN)
- [ ] Texto corto de "Sobre mí"
- [ ] Por proyecto: capturas, repo, demo, qué hizo ella y stack
- [ ] Links de contacto (email, LinkedIn, GitHub)
- [ ] 1–2 ideas para entradas de blog

## Registro de avance

| Fecha | Qué se hizo | Commit |
|---|---|---|
| | | |