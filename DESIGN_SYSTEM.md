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
| `--color-grease-blue` | `#9FB8C9` | Marcas secundarias tipo lápiz de cera |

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

- El Hero se aparta del header con `--header-height` (4 rem) y mide `calc(100svh - var(--header-height))` como mínimo. El nombre sigue en Space Grotesk, con `FERNANDA` en `paper` y `POSADA.` en `safelight`.
- Marcas de esquina en L: ámbar, 24 px desde el borde, 3 px de grosor y 40 px de largo. HUD mono ámbar (`FRAME 01 / 36`, `AF-C`, `SCROLL ↓`). Todo decorativo es `aria-hidden` y no recibe puntero.
- Retícula de enfoque de 140 px (104 px en móvil): borde ámbar fino, cuatro tics hacia afuera y punto central. Sigue al puntero con `gsap.quickTo`; al entrar sobre el nombre pasa de escala 1 a 1,15 y aviva el borde. Sin puntero deriva entre tres puntos del nombre.
- El nombre duplica una copia desenfocada (2 px) detrás del `h1`; la capa nítida lleva una máscara radial que sigue a la retícula y nunca baja del 62 % de opacidad, así que el texto se lee siempre. En táctil o `prefers-reduced-motion` no hay máscara ni desenfoque y la retícula queda fija sobre el nombre.
- Luz exploradora: resplandor radial `safelight-deep` de 320 px al 35 %, detrás del contenido; sigue al puntero y vuelve arriba al centro cuando no hay puntero.
- Barra inferior de ajustes: medidor de 40 ticks con marcador ámbar según la posición X del puntero y pares «valor + tecnología». En móvil solo se muestran dos pares y el medidor no responde al puntero.

## Reglas de uso

- Texto pequeño siempre en `paper` o `paper-dim`. `safelight` solo en rellenos, bordes y texto de 24 px o más. Botón primario: fondo `safelight`, texto `paper`.
- `:focus-visible` con anillo rojo; el foco programático (`[tabindex="-1"]`) no muestra anillo.
- Todo texto visible vive en `lib/content/` con versiones ES y EN.
- Sin WebGL, Three/R3F, Pixi ni Motion en código nuevo. Solo GSAP para animar.
- `prefers-reduced-motion`: sin animación y con el contenido siempre completo.
- La ruta `/style` es una revisión temporal; se borra en la Fase 6.
