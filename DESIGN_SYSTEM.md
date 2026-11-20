# Sistema visual — Cuarto oscuro

Todo el sitio vive en el cuarto oscuro: fondo casi negro con tinte rojo. El crema no es fondo de sección; es texto y "copia" fotográfica.

## Tokens (`app/globals.css`, `@theme`)

| Token | Valor | Uso |
|---|---|---|
| `--color-darkroom` | `#0A0505` | Fondo base |
| `--color-darkroom-raised` | `#140808` | Tarjetas y superficies elevadas |
| `--color-darkroom-line` | `#2A1212` | Bordes finos |
| `--color-safelight` | `#B8261F` | Rellenos, bordes y titulares grandes |
| `--color-safelight-deep` | `#6E120F` | Resplandor y énfasis de fondo |
| `--color-paper` | `#E9DFCF` | Texto principal y copias fotográficas |
| `--color-paper-dim` | `#A89A88` | Texto secundario |
| `--color-film-amber` | `#D9922E` | Códigos de borde, números y etiquetas |
| `--color-focus-green` | `#7EC89A` | Punto verde de enfoque confirmado en el HUD |
| `--color-grease-blue` | `#9FB8C9` | Marcas secundarias tipo lápiz de cera |
| `--color-contact-strip` | `#050202` | Fondo de las tiras de la hoja de contactos |

Los alias heredados (`--background`, `--accent`, `--color-soft-rose`, etc.) apuntan a estos valores. Fondos → darkroom; textos → paper. Se eliminan en fases posteriores.

## Tipografías

- `--font-display`: Space Grotesk Bold (700, subset latin) para títulos grandes; interlineado 1.0 y tracking -0.02em. La clase `.display-title` centraliza el `text-transform: uppercase` del nombre del Hero, los títulos de sección y el logotipo; tarjetas y cita no fuerzan mayúsculas. Tamaños con `clamp()`; el nombre del Hero llega como máximo a 96 px.
- `--font-mono`: Space Mono (400 y 700). Navegación, botones, etiquetas, índices `(01)`, textos pequeños y párrafos (15–16 px / 1.7 / máx. 62 ch). Estilo: mayúsculas con tracking ancho en etiquetas y botones.
- Archivo, Instrument Serif, Manrope, DM Mono, IBM Plex Mono y League Gothic quedan eliminadas. `/style` solo muestra la fuente de títulos ya aplicada.

## Superficies y ambiente

- `.surface-dark`: fondo `--color-darkroom`, texto `--color-paper`. Es la superficie por defecto.
- `.surface-paper`: copia fotográfica; fondo `--color-paper` y texto oscuro. Nunca fondo de sección.
- `.container-custom`: ancho máximo de 1400 px con padding fluido. `--space-xs` a `--space-5xl`: escala de espaciado.
- Resplandor `safelight-deep` al 32 % detrás del hero y viñeta oscura en los bordes; grano estático al 5 % con `pointer-events: none`.

## Hero «El visor»

- El Hero se aparta del header con `--header-height` (4 rem) y mide `calc(100svh - var(--header-height))` como mínimo. La composición se centra en ambos ejes y deja hueco para el HUD y la barra inferior. El nombre va en un solo renglón —`FERNANDA` en `paper` y `POSADA.` en `safelight`— con `clamp(2.2rem, 7.5vw, 6rem)`; bajo <640 px se parte en dos líneas centradas.
- Marcas de esquina en L: ámbar, 24 px desde el borde, 3 px de grosor y 40 px de largo. HUD mono ámbar (`FRAME 01 / 36` y `AF-C` con punto verde de enfoque confirmado). Aviso inicial centrado en mono ámbar tenue que se desvanece al mover el puntero o a los 6 s, y no aparece en táctil. `SCROLL` se centra bajo los ajustes con una flecha que sube y baja con GSAP. Todo decorativo es `aria-hidden` y no recibe puntero.
- Retícula de enfoque de 140 px (104 px en móvil): borde ámbar fino, cuatro tics hacia afuera y punto central. Sigue al puntero con `gsap.quickTo`; al entrar sobre el nombre pasa de escala 1 a 1,15, aviva el borde y enciende el punto verde. Sin puntero, en táctil o con `prefers-reduced-motion`, queda fija sobre el nombre.
- Desenfoque por letra: cada carácter del nombre mide su distancia al centro de la retícula y aplica `filter: blur()` de 0 a 6 px —nitidez hasta 120 px y crecimiento suave hasta 420 px—. Se actualiza en `requestAnimationFrame` mientras la retícula se mueve; las posiciones se miden al montar y al redimensionar. No hay copia fantasma ni máscara: sin puntero, en táctil o con movimiento reducido, todo queda nítido.
- Luz exploradora: resplandor radial `safelight-deep` de 320 px al 35 %, detrás del contenido; sigue al puntero y vuelve arriba al centro cuando no hay puntero.
- Barra inferior: medidor de 1 px con 48 marcas (una más larga cada seis) y marcador ámbar de 3 px que sigue la X del puntero con suavizado (fijo al centro en táctil). Debajo, cuatro columnas iguales con el valor ámbar grande y la tecnología en `paper-dim` debajo; en móvil, dos columnas en dos filas.

## Proyectos «Hoja de contactos»

- La sección `#work` se lee como una hoja de contactos: tiras negras sobre `--color-darkroom`, con perforaciones repetidas arriba y abajo y el código `FER 400 · SAFETY FILM` girado en el margen. Cada fotograma lleva su número `01A…18A` en mono ámbar debajo. Se redujo la escala ~25–30 % (sección `py-14 md:py-20`, mamparo a 2,5 rem y tipografías de fotograma más pequeñas).
- Desktop: 3 tiras de 6 fotogramas. Tablet: 2 tiras de 9. Móvil: 4 proyectos y 2 descartes en columnas de 2 fotogramas por fila. Los descartes son `aria-hidden` y no reciben puntero.
- Los proyectos están en posiciones fijas (02, 05, 09, 16), mantienen el `<Link>` a `/projects/[slug]` para enlace directo, y en reposo van en gris con el título en mono sobre una franja inferior. Cursor pointer y etiqueta `VIEW CASE` / `VER CASO` al hover o foco visible. Si no hay `cover`, el fotograma es provisional: nombre del proyecto en mono sobre fondo oscuro, sin capturas inventadas.
- Marcas de lápiz: óvalos SVG irregulares y doblados, no círculos perfectos. Rojo `--color-lamp-on` sobre los proyectos y el papel crema de `HOLA, SOY FER.`; azul `--color-grease-blue` en un descarte. ScrollTrigger dibuja los trazos una sola vez con `stroke-dashoffset` en ~0,9 s escalonados; con movimiento reducido aparecen completos. El hover/foco repinta el trazo y eleva el fotograma 4 px con sombra suave.
- Lupa solo en desktop con `(hover: hover) and (pointer: fine)`: círculo de 120 px con borde ámbar que sigue al puntero con `gsap.quickTo` a 0,1 s y amplía el fotograma ×1,8 en su interior. En táctil o con movimiento reducido no se crea; el hover/foco y las marcas siguen funcionando.

## Modal «Negativo ampliado»

- El click o Enter en un fotograma intercepta el `<Link>` y abre un `role="dialog"` a viewport completo (`aria-modal="true"`, `aria-labelledby` del título) en un portal sobre `document.body`. El `<Link>` sigue sirviendo para abrir en pestaña nueva o navegación directa.
- GSAP anima el `clip-path` del panel desde el `getBoundingClientRect()` del fotograma (`inset(top right bottom left round 2px)`) hasta `inset(0px)` en 0,55 s con `power3.inOut`; al cerrar vuelve al fotograma del proyecto activo en 0,42 s. Con `prefers-reduced-motion` el panel aparece y desaparece sin animación y el contenido está completo.
- Fondo `--color-darkroom` con velo radial de `--color-safelight-deep`; el grano global de `body::after` queda por encima del modal. Cierre por Escape, botón «Cerrar» y click en el fondo; foco inicial en «Cerrar», trampa de Tab y retorno al fotograma que abrió. El scroll del body se bloquea con `html.projects-modal-active` y se pausa Lenis mientras está abierto.
- Navegación con «Anterior / Siguiente» y flechas ← → entre los 4 proyectos. La URL refleja el estado con `?proyecto=<slug>` mediante `pushState`; los cambios de proyecto usan `replaceState`, y `popstate` cierra o cambia el modal. Una carga directa con el parámetro crea su propia entrada de historial para que «atrás» cierre.
- Contenido compacto compartido con `/projects/[slug]` (`ProjectDetail`): número de fotograma, título en Space Grotesk ≤2 rem, rol, resumen, chips de stack, «Qué hice» (máx. 4 viñetas), demo y repo (`target="_blank" rel="noopener noreferrer"`). En escritorio (≥1024 px) galería a la izquierda y texto a la derecha, sin scroll largo; en móvil se apila y el panel tiene scroll interno (`data-lenis-prevent`).

## Capturas de proyectos

- Convención: `public/images/projects/<slug>/cover.webp` y `public/images/projects/<slug>/01.webp`, `02.webp`, `03.webp`. Las rutas ya están configuradas en `lib/content/projects.ts`.
- `lib/project-images.ts` comprueba en build qué archivos existen y pasa la disponibilidad a la hoja, al modal y a la página de caso. Si falta el `cover` o alguna imagen de galería se muestra un recuadro de negativo con grano y la etiqueta «Captura pendiente» / «Capture pending»; nunca se renderiza una imagen rota.
- Los archivos ya presentes se sirven tal cual; al añadir `03.webp` aparece como tercera miniatura tras reconstruir. No se inventan capturas.

## Reglas de uso

- Texto pequeño siempre en `paper` o `paper-dim`. `safelight` solo en rellenos, bordes y texto de 24 px o más. Botón primario: fondo `safelight`, texto `paper`.
- `:focus-visible` con anillo rojo; el foco programático (`[tabindex="-1"]`) no muestra anillo.
- Todo texto visible vive en `lib/content/` con versiones ES y EN.
- Sin WebGL, Three/R3F, Pixi ni Motion en código nuevo. Solo GSAP para animar.
- `prefers-reduced-motion`: sin animación y con el contenido siempre completo.
- La ruta `/style` es una revisión temporal; se borra en la Fase 6.
