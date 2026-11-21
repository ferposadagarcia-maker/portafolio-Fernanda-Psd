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
| `--color-perforation` | `lamp-on` 62% + `film-amber` | Perforaciones iluminadas sobre la base negra |
| `--color-perforation-core` | `perforation` 78% + `paper` | Núcleo claro de cada perforación |
| `--color-leak-orange` | `film-amber` 80% + `safelight` | Primer degradado de las fugas |
| `--color-leak-gold` | `film-amber` 55% + `paper` | Cola dorada y polvo de las fugas |
| `--color-leak-core` | `paper` 85% + `film-amber` | Núcleo casi blanco-amarillo de la fuga |
| `--color-leak-magenta` | `safelight` 60% + `grease-blue` | Tinte iridiscente magenta |
| `--color-leak-cyan` | `grease-blue` | Tinte iridiscente cian |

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

- La sección `#work` se lee como una película de 35 mm revelada en **cuarto oscuro**: fondo `darkroom` con un resplandor difuso de luz de seguridad, sin panel beige, caja recta ni parpadeo. Título y descripción quedan fuera, sobre el fondo oscuro. La iluminación es estática; con o sin movimiento reducido la hoja se ve completa desde el principio.
- Cada tira ocupa todo el ancho del viewport y tiene base `--color-contact-strip`, un borde superior e inferior sutil y perforaciones rectangulares arriba y abajo hechas con gradientes CSS repetidos (`22px × 10px`). Las perforaciones usan `--color-perforation` / `--color-perforation-core` para simular la luz que atraviesa la base negra; no hay taparra derecha porque la película continúa a sangre.
- Cinco fotogramas reales por tira (15 en total, `01A…15A`) y tres fotogramas fantasma a cada lado: lo mínimo para cubrir el viewport hasta 2560 px con los desfases de `0`, `+0,35` y `−0,2` de fotograma. No hay avance ni desplazamiento de las tiras al abrir el modal. Proyectos en 02A, 05A, 08A y 14A; descartes con fugas en 04A, 07A, 11A y 15A; polvo y rayones estáticos (`FilmDust`) en 03A, 06A, 09A, 12A y 13A; círculo azul en 10A. Móvil oculta los fantasmas y conserva columnas de 2 fotogramas con projects, intro y los descartes 04, 07, 11 y 15.
- La única marca impresa es `MOO FILM 400`, en mono ámbar tenue sobre las bandas de película, nunca sobre el recuadro ni sobre el número. Aparece dos veces por tira, alternando banda superior/inferior: 02A y 04A, 06A y 09A, 12A y 15A. No hay etiqueta vertical ni otras marcas de película. Los números `▸ NN A` siguen debajo de cada fotograma.
- Fotogramas de 3:2 con esquinas redondeadas pequeñas y separación reducida. La captura se muestra completa con `object-fit: contain` sobre fondo `--color-darkroom`: son normales las franjas negras y no se recorta nada. Si no hay `cover`, el fotograma es provisional: nombre del proyecto en mono sobre fondo oscuro.
- Los proyectos mantienen el `<Link>` a `/projects/[slug]` para enlace directo, y en reposo van en gris con el título en mono sobre una franja inferior. Cursor pointer y etiqueta `VIEW CASE` / `VER CASO` al hover o foco visible.
- Marcas de lápiz: óvalos SVG irregulares y doblados, no círculos perfectos. Rojo `--color-lamp-on` sobre los proyectos y el papel crema de `HOLA, SOY FER.`; azul `--color-grease-blue` en 10A. Trazo reforzado para que se lean sobre la hoja iluminada. ScrollTrigger dibuja los trazos una sola vez con `stroke-dashoffset` en ~0,9 s escalonados; con movimiento reducido aparecen completos. El hover/foco repinta el trazo y eleva el fotograma 4 px con sombra suave.
- Lupa solo en desktop con `(hover: hover) and (pointer: fine)`: círculo de 360 px (radio ~180 px) con borde ámbar delgado que sigue al puntero con `gsap.quickTo` a 0,1 s y amplía el fotograma ×2,16 con la portada servida a alta resolución (`sizes="720px"`). La posición se limita al viewport para no recortarse bajo el header. Se desactiva mientras el modal está abierto; en táctil o con movimiento reducido no se crea.

## Modal «Negativo ampliado»

- El click o Enter en un fotograma intercepta el `<Link>` y abre un `role="dialog"` a viewport completo (`aria-modal="true"`, `aria-labelledby` del título) en un portal sobre `document.body`. El `<Link>` sigue sirviendo para abrir en pestaña nueva o navegación directa.
- La apertura desde un fotograma es una sola timeline GSAP de ~1,8 s sin avance de película. El fotograma clicado brilla (~1,35 de brillo, halo ámbar y escala 1,03) mientras un flash a pantalla completa sube a 0,14 y baja en ~0,18 s; los clics extra se ignoran y la lupa desaparece. De 0,3 a 1,2 s (`power3.inOut`) el fondo del modal crece desde el rect del fotograma, el resto de la hoja baja a 0,2 con velo oscuro y la misma imagen con `object-fit: contain` hace FLIP desde el fotograma hasta la galería principal. Un `LightLeak` barre de `-110%` a `110%` en ~0,8 s con `mix-blend-mode: screen` y opacidad máxima al centro. De 1,0 a 1,8 s la imagen pasa de negativo (`invert(1) grayscale(1) blur(8px) brightness(.8)`) a positivo; el texto entra con stagger desde 1,3 s (opacidad + 12 px). Los filtros, transforms y `will-change` temporales se limpian al terminar.
- Al cambiar de proyecto con ← → o Anterior/Siguiente no hay crecimiento ni barrido: solo se revela la nueva captura en ~0,6 s y entra el texto; el fotograma activo se actualiza internamente para el cierre. Al cambiar de miniatura, la captura se revela en ~0,4 s. El cierre (~0,9 s) saca el texto en 0,2 s, devuelve la imagen por FLIP al fotograma, encoge el fondo y restituye la opacidad de la hoja y la imagen a positivo; si el fotograma quedó fuera del viewport se hace un `scrollTo` instantáneo con Lenis todavía pausado. Escape durante la apertura espera a que termine. La carga directa con `?proyecto=` entra sin transición con revelado corto. Con `prefers-reduced-motion` no hay crecimiento, flash, barrido ni filtros: todo aparece de inmediato.
- Fondo `--color-darkroom` con velo radial de `--color-safelight-deep`; el grano global de `body::after` queda por encima del modal. Cierre por Escape, botón «Cerrar» y click en el fondo; foco inicial en «Cerrar», trampa de Tab y retorno al fotograma que abrió. El scroll del body se bloquea con `html.projects-modal-active` y se pausa Lenis mientras está abierto.
- Navegación con «Anterior / Siguiente» y flechas ← → entre los 4 proyectos. La URL refleja el estado con `?proyecto=<slug>` mediante `pushState`; los cambios de proyecto usan `replaceState`, y `popstate` cierra o cambia el modal. Una carga directa con el parámetro crea su propia entrada de historial para que «atrás» cierre.
- Contenido compacto compartido con `/projects/[slug]` (`ProjectDetail`): número de fotograma, título en Space Grotesk ≤2 rem, rol, resumen, chips de stack, «Qué hice» (máx. 4 viñetas), demo y repo (`target="_blank" rel="noopener noreferrer"`). La caja principal de la galería es 16:10 y usa `object-fit: contain` sobre `--color-darkroom` para que el layout no salte al cambiar de captura; las miniaturas incluyen la portada y solo se renderizan las que existen, con borde `--color-film-amber` en la activa. Sin ninguna captura se mantiene el placeholder grande; con una sola no aparece la fila de miniaturas. En escritorio (≥1024 px) galería a la izquierda y texto a la derecha, sin scroll largo; en móvil se apila y el panel tiene scroll interno (`data-lenis-prevent`).

## Capturas de proyectos

- Convención: `public/images/projects/<slug>/cover.webp` y `public/images/projects/<slug>/01.webp`, `02.webp`, `03.webp`. Las rutas ya están configuradas en `lib/content/projects.ts`.
- `lib/project-images.ts` comprueba en build qué archivos existen y pasa la disponibilidad a la hoja, al modal y a la página de caso. Si no hay ninguna captura se muestra un recuadro de negativo con grano y la etiqueta «Captura pendiente» / «Capture pending»; nunca se renderiza una imagen rota ni una miniatura vacía.
- Los archivos ya presentes se sirven tal cual; al añadir `03.webp` aparece como una miniatura más tras reconstruir. No se inventan capturas.

## Fugas de luz `LightLeak`

`components/shared/light-leak.tsx` es el único componente de fuga. Capas CSS con degradados naranja → rojo → dorado, una línea horizontal de núcleo `leak-core`, tinte magenta/cian en el borde y un tile SVG estático de polvo dorado (`mask-image`, sin `feTurbulence` ni canvas). Todo con `mix-blend-mode: screen`.

- Variantes: `left`, `right`, `bottom-streak` y `top-corner`. Cada una mueve el origen radial, el ángulo del degradado y la altura del núcleo; el color se deriva siempre de tokens.
- Fugas fijas y tenues (opacidad ~0,28) en 04A (`left`), 07A (`right`), 11A (`bottom-streak`) y 15A (`top-corner`). La de 04A se derrama con una segunda capa (`leakSpill`, ~0,2) sobre el borde izquierdo de 05A sin tapar su contenido.
- Con puntero fino, al pasar sobre un fotograma con fuga, GSAP sube la opacidad a 1 y desplaza la capa en ~2,4 s; el tinte cambia solo sobre ese fotograma. Al salir vuelve al estado tenue en 0,6 s. Estos fotogramas son `aria-hidden`, no reciben foco ni teclado.
- En táctil o con `prefers-reduced-motion` las fugas son estáticas. Cada tira añade dos fugas de borde del viewport con el mismo componente y opacidad máxima 0,75: ocupan ~14 vw (mínimo 160 px) en los extremos izquierdo y derecho y aparecen solo con puntero fino a menos de 220 px del borde de la tira sobre la que está el cursor. El velo de exposición del modal también reutiliza `LightLeak`.
- La doble exposición de manchas de vaca y el descartado «MUUU.» ya no existen: quedan como ideas opcionales en `IDEAS.md`.

## Reglas de uso

- Texto pequeño siempre en `paper` o `paper-dim`. `safelight` solo en rellenos, bordes y texto de 24 px o más. Botón primario: fondo `safelight`, texto `paper`.
- `:focus-visible` con anillo rojo; el foco programático (`[tabindex="-1"]`) no muestra anillo.
- Todo texto visible vive en `lib/content/` con versiones ES y EN.
- Sin WebGL, Three/R3F, Pixi ni Motion en código nuevo. Solo GSAP para animar.
- `prefers-reduced-motion`: sin animación y con el contenido siempre completo.
- La ruta `/style` es una revisión temporal; se borra en la Fase 6.
