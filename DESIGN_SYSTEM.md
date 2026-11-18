# Sistema visual — Cuarto oscuro

Superficie clara por defecto: luz de día sobre papel crema. El cuarto oscuro aparece solo en bloques puntuales (skills, footer y, en Fase 2, el entry).

## Tokens (`app/globals.css`, `@theme`)

| Token | Valor | Uso |
|---|---|---|
| `--color-darkroom` | `#0B0707` | Fondo de secciones oscuras |
| `--color-safelight` | `#E02B20` | Acentos, foco y selección |
| `--color-safelight-deep` | `#8F1510` | Hover y bordes rojos |
| `--color-paper` | `#F4EDE1` | Fondo claro |
| `--color-paper-dim` | `#E6DCCB` | Degradados y superficies secundarias |
| `--color-ink` | `#1A1210` | Texto sobre papel |

Los tokens anteriores (`--background`, `--background-dark`, `--accent`, etc.) siguen como alias de estos valores. Se eliminan en fases posteriores.

## Tipografías

- `--font-serif`: Instrument Serif, para títulos.
- `--font-sans`: Manrope, para texto.
- `--font-mono`: `ui-monospace, "SF Mono", Menlo, monospace`, para códigos de borde de película (`01A`, `FRAME 03`) y números de sección `(01)`.

## Superficies y layout

- `.surface-paper`: fondo `--color-paper`, texto `--color-ink`.
- `.surface-dark`: fondo `--color-darkroom`, texto `--color-paper`.
- `.container-custom`: ancho máximo de 1400 px con padding fluido.
- `--space-xs` a `--space-5xl`: escala de espaciado.

## Reglas de uso

- El rojo es acento: hover de enlaces, `:focus-visible` y `::selection`. No teñir áreas grandes.
- El grano de película es un overlay global estático al 5 % con `pointer-events: none`.
- Todo texto visible vive en `lib/content/` con versiones ES y EN.
- Sin WebGL, Three/R3F, Pixi ni Motion en código nuevo. Solo GSAP para animar.
- `prefers-reduced-motion`: sin animación y con el contenido siempre completo.
- La ruta `/style` es una revisión temporal; se borra en la Fase 6.
