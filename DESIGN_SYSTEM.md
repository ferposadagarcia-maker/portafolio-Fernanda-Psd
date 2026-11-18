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

## Reglas de uso

- Texto pequeño siempre en `paper` o `paper-dim`. `safelight` solo en rellenos, bordes y texto de 24 px o más. Botón primario: fondo `safelight`, texto `paper`.
- `:focus-visible` con anillo rojo; el foco programático (`[tabindex="-1"]`) no muestra anillo.
- Todo texto visible vive en `lib/content/` con versiones ES y EN.
- Sin WebGL, Three/R3F, Pixi ni Motion en código nuevo. Solo GSAP para animar.
- `prefers-reduced-motion`: sin animación y con el contenido siempre completo.
- La ruta `/style` es una revisión temporal; se borra en la Fase 6.
