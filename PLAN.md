# PLAN — Portafolio de Fer: "Cuarto oscuro"

**Publicación objetivo:** martes 24 de noviembre de 2026
**Dedicación:** 6 horas al día
**Estado actual:** Fase 2, Capa 1 (entry + hero)

## La idea

Un portafolio que se **revela** como una fotografía analógica. Todo el sitio vive en el cuarto oscuro: fondo `#0A0505` con tinte rojo; el crema `#E9DFCF` solo para texto y copias fotográficas, nunca como fondo de sección. Luz roja de seguridad, hojas de contactos y negativos. Divertido pero creativo, con las vacas como firma discreta. De revelar fotos a revelar código.

**Objetivo:** conseguir el primer trabajo como desarrolladora (frontend, abierta a full stack). Público: reclutadores, empresas creativas y clientes freelance. Debe verse completo en español e inglés.

## Principios

1. Una sola idea, bien ejecutada.
2. No se agrega nada nuevo hasta publicar (ver "Fuera de alcance").
3. Una tarea pequeña = un commit.
4. El código también se evalúa: limpio, tipado y sin dependencias de más.
5. Regla del jueves a mediodía: desde ese momento no se amplía el alcance; solo se corrige, se verifica y se publica.

## Stack (cerrado)

Next.js, React, TypeScript, Tailwind CSS, GSAP (+ ScrollTrigger y @gsap/react). Lenis es opcional (scroll suave). Despliegue en Vercel.

**No se usa:** Three.js, R3F, PixiJS ni otro WebGL.
**Motion/Framer Motion:** solo existe en código heredado y no se usa en código nuevo; se desinstala en la Fase 5.

## Estructura del sitio

Entry (revelado de una foto) → Hero → Proyectos (hoja de contactos) → Skills (tiras de negativos) → Sobre mí → Blog pequeño → Contacto + CV descargable. Todo en ES/EN.

| Sección | Idea visual |
|---|---|
| Entry | Cuarto oscuro con interruptor de latón y lámpara roja; un clic o movimiento del cursor revela el sitio con una máscara circular. "Saltar" sigue disponible |
| Hero | Nombre, rol y fotograma analógico como copia de papel (`FRAME 01`) |
| Proyectos | Hoja de contactos con los 4 proyectos y círculos rojos a lápiz; página de caso por proyecto |
| Skills | Negativos (colores invertidos) que se revelan a positivo al pasar el cursor |
| Sobre mí | Mi historia: de la fotografía al código, con retrato en copia de papel (`FRAME 02`) |
| Blog | 1–2 entradas cortas |
| Contacto | Formulario o email + CV en PDF (ES/EN) |

Orden de proyectos: Twilight Chat, Athenea, Globalance, MateCode.

## Fases

### Fase 0 — Mié 18: respaldo y limpieza
- [x] Respaldo en rama `chaotic-nature-archive` y rama de trabajo `cuarto-oscuro`
- [x] Limpieza: quitado `/visual-lab` y PixiJS; entry reemplazado por un placeholder (`motion` y la escultura óptica del Hero se quedan temporalmente)
- [x] `PLAN.md` y `AGENTS.md` en la raíz del repo
**Hecho cuando:** `tsc`, `lint` y `build` pasan y el sitio abre con un entry placeholder.

### Fase 1 — Jue 19: sistema visual
- [x] Tokens en `globals.css`: fondo oscuro `#0A0505`, rojo de luz de seguridad, crema solo para texto y copias (paleta definitiva en Fase 1b)
- [x] Tipografías: Space Mono para todo el texto y Space Grotesk para títulos (Archivo, Instrument Serif y Manrope eliminadas)
- [x] Layout base, header, footer, selector de idioma verificado
- [x] Reescribir `DESIGN_SYSTEM.md` corto
- [x] Ruta temporal `/style` para revisar a ojo colores, tipografía y componentes base (se borra en la Fase 6)
- [x] Fase 1b: ambiente de cuarto oscuro, marco vacío en el Hero y candidatas de fuente en `/style`
- [x] Fase 1c: tipografía display Archivo condensada, marcas neutrales y candidatas de título en `/style`
- [x] Fase 1d: títulos en Space Grotesk, mayúsculas centralizadas y nombre del Hero reducido
**Hecho cuando:** la página vacía ya "se siente" del concepto.

### Fase 2 — Vie 20: Entry + Hero

#### Capa 1 (esta entrega)
- [x] Entry con interruptor de latón (clic, teclado o arrastre), lámpara roja y pista ámbar; sin charola, foto, contador ni revelado automático
- [x] Revelado por máscara circular desde el clic o el movimiento del cursor; el Hero queda debajo
- [x] Una vez por sesión (sessionStorage), con bloqueo de scroll, `inert`, trampa de Tab, Escape y "Saltar"
- [x] `prefers-reduced-motion`: sin parpadeo ni velo animado; el interruptor lleva directo al Hero
- [x] Indicador LED rojo «Open to work» en el header, enlazado a `#contact`; en móvil solo el LED
- [x] Hero con `photogram.jpg` como copia de papel (`FRAME 01`) y retrato en About (`FRAME 02`)
- [x] `CustomCursor` eliminado (cursor nativo)

#### Capa 2 (no implementada todavía)
- [ ] Revelado líquido/WebGL como capa superior, sin reemplazar la salida accesible de la Capa 1

**Hecho cuando:** se puede entrar por el interruptor, por el revelado y por "Saltar" con teclado; el indicador y las dos copias de papel se ven completas.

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
- [ ] Desinstalar `motion` (criterio: `grep` sin ningún import)
- [ ] Revisar `lucide-react`: si sigue sin usarse, desinstalarlo

### Fase 6 — Mar 24: Publicación
- [ ] Borrar la ruta temporal `/style`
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

- [x] Foto para el entry (alta resolución, la que más le guste)
- [ ] CV en PDF (ES y EN)
- [ ] Texto corto de "Sobre mí"
- [ ] Por proyecto: capturas, repo, demo, qué hizo ella y stack
- [ ] Links de contacto (email, LinkedIn, GitHub)
- [ ] 1–2 ideas para entradas de blog

## Registro de avance

| Fecha | Qué se hizo | Commit |
|---|---|---|
| Fase 0 | Respaldo y limpieza: sin `/visual-lab`, sin PixiJS, entry placeholder | fbcaa2f |
| Fase 1 | Sistema visual cuarto oscuro: tokens, tipografías, superficies, header/footer y `/style` | 6d874b3 |
| Fase 1b | Paleta oscura definitiva y tipografía mono; marco vacío en el Hero y `/style` actualizado | f383c80 |
| Fase 1c | Tipografía display Archivo condensada, metadatos neutrales y candidatas de título en `/style` | e0b7270 |
| Fase 1d | Títulos en Space Grotesk, clase `.display-title` y nombre del Hero a 96 px máx. | feat: space grotesk titles and smaller hero name |
| Fase 2 | Entry de revelado en charola con GSAP, foto en el Hero y cursor nativo | feat: darkroom reveal entry and portrait in hero |
| Fase 2 Capa 1 | Interruptor de latón, lámpara roja, revelado por máscara, indicador y retrato en About | feat: entry layer 1, wall switch, red lamp and open-to-work indicator |
| | | |