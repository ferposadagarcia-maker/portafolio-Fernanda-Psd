OBSOLETO: se reescribe en la Fase 1

# Design System — Chaotic Nature

**Analog Optics / Digital Nature**

---

## Concepto Visual

Chaotic Nature combina el lenguaje material de la fotografía analógica con la transparencia y la refracción de los materiales ópticos, dentro de una experiencia digital contemporánea.

La identidad no recrea una cámara ni un cuarto oscuro literal. Toma sus materiales —película de 35 mm, negativos, papel fotográfico, vidrio, plata, ámbar, fugas de luz— y los traduce en una interfaz editorial cálida y sofisticada, donde la fotografía y el objeto óptico son protagonistas narrativos, no decoración.

**Principios de diseño**

- **Editorial antes que decorativo**: composiciones asimétricas, tipografía monumental y espacio negativo con intención.
- **Materia como narrativa**: el film y el cristal explican el proceso fotográfico; no se repiten como adornos en cada sección.
- **Precisión experimental**: microtipografía técnica, numeración de fotogramas y detalles de instrumento.
- **Contraste controlado**: Warm Photo Paper y Darkroom Black sostienen la lectura; el color aparece como acento y como materia.
- **Contención cromática**: Amber, Silver y Rose enmarcan reflejos y transiciones; nunca compiten con Burgundy.
- **Movimiento con propósito**: desplazamiento y transiciones fluidas, siempre respetuosas de `prefers-reduced-motion`.
- **Recursos, no geometría**: los objetos ópticos y fotográficos llegan como imágenes, renders, escenas Spline o componentes externos. No se modelan a mano con geometría personalizada.

---

## Lenguaje Visual: Film Fotográfico

La película analógica aporta estructura, ritmo y escala. Se utiliza como recurso gráfico y narrativo, no como decoración repetitiva en toda la página.

**Elementos disponibles**

- Película fotográfica de 35 mm.
- Negativos translúcidos.
- Perforaciones laterales.
- Numeración de fotogramas.
- Hojas de contacto.
- Marcos fotográficos.
- Texturas sutiles de emulsión.
- Efectos de luz y revelado.

**Aplicaciones**

| Recurso | Uso |
| --- | --- |
| Numeración de fotogramas | Índices de sección y metadatos (`01 — Hero`, `02 — Work`). |
| Hoja de contacto | Ritmo del índice de proyectos y galerías de imágenes. |
| Perforaciones | Detalle sutil en bordes o tiras de película; nunca como fondo de página completa. |
| Negativos translúcidos | Transiciones de imagen y overlays de bajo contraste. |
| Textura de emulsión | Grano muy contenido en superficies fotográficas. |
| Fugas de luz y revelado | Momentos focales: hero, contacto, transiciones de gran formato. |
| Marco fotográfico | Contenedor editorial para hero y proyectos. |

**Reglas**

- El film no debe convertir la interfaz en una cámara literal ni en un catálogo de filtros.
- Las perforaciones y la numeración se reservan para pocos puntos de la composición.
- La textura de emulsión nunca reduce el contraste del texto.
- La estética vintage exagerada está fuera de la identidad.

---

## Lenguaje Visual: Cristal Óptico

El cristal aporta profundidad, refracción y una cualidad táctil contemporánea. Convive con el papel cálido y las superficies oscuras.

**Elementos disponibles**

- Vidrio translúcido.
- Reflejos y refracciones.
- Superficies cromadas.
- Iridiscencia discreta.
- Desenfoques y transparencias.
- Objetos ópticos y fotográficos.

**Aplicaciones**

| Recurso | Uso |
| --- | --- |
| Vidrio translúcido | Navegación, tarjetas y paneles flotantes. |
| Reflejos y refracciones | Capas de luz sobre imágenes y objetos del hero. |
| Superficies cromadas | Detalles metálicos en Silver Halide, sin brillo plástico. |
| Iridiscencia discreta | Transiciones y realces de material, en opacidades bajas. |
| Desenfoques | Profundidad de campo y separación de planos. |
| Objetos ópticos | Prismas, lentes y cristales como imágenes, renders o escenas preparadas. |

**Reglas**

- Los objetos ópticos proceden de imágenes, renders, escenas Spline o componentes externos; no se construyen con geometría personalizada.
- Las transparencias nunca comprometen la legibilidad.
- Se evita el arcoíris saturado, el brillo tipo plástico y el vidrio decorativo sin función.
- El cristal se concentra en el hero y en puntos de interacción; el resto de la página respira en papel.

---

## Composición

- Diseño editorial contemporáneo con retícula de 12 columnas y asimetría deliberada.
- Jerarquía tipográfica marcada: un solo gesto dominante por sección.
- Espacio negativo amplio, especialmente alrededor de titulares y fotografía.
- Contraste entre Warm Photo Paper y bloques Darkroom Black.
- La fotografía y el objeto óptico son protagonistas; el texto técnico los acompaña.
- Detalles técnicos pequeños, distribuidos con precisión: índices, coordenadas, año, formato, pie de foto.
- Se evita la estética vintage exagerada, la interfaz de cámara literal y el diseño genérico de desarrollador.

---

## Paleta Cromática

### Colores principales

| Nombre | HEX | Rol |
| --- | --- | --- |
| **Warm Photo Paper** | `#F1EBE1` | Fondo principal. Marfil cálido inspirado en papel fotográfico. |
| **Darkroom Black** | `#211B1B` | Tipografía, contraste y superficies oscuras. No es negro absoluto. |
| **Deep Burgundy** | `#76283D` | Acento principal de identidad, interacción y énfasis. |

### Colores secundarios y de material

| Nombre | HEX | Rol |
| --- | --- | --- |
| **Light Leak** | `#B94D51` | Rojo cálido de fugas de luz. Acentos puntuales y overlays. |
| **Amber Emulsion** | `#C58A56` | Ámbar de emulsión y luz proyectada. Brillo y calidez material. |
| **Silver Halide** | `#B8B6B2` | Plata suave para bordes de vidrio, reflejos y superficies ópticas. |
| **Soft Rose** | `#D5AAA0` | Rosa empolvado para transiciones y reflejos sutiles. |

### Jerarquía de color

| Nivel | Color | Uso |
| --- | --- | --- |
| Dominante | Warm Photo Paper | Fondo de la experiencia. |
| Estructural | Darkroom Black | Texto, iconografía y bloques de contraste. |
| Acento | Deep Burgundy | Enlaces, foco, énfasis y elementos interactivos. |
| Matiz | Light Leak / Amber / Silver / Rose | Materiales, reflejos, degradados y detalles ópticos. |

Reglas de uso:

- Burgundy es el único acento reconocible a escala de interfaz.
- Light Leak se reserva para destellos, overlays y acentos de gran formato.
- Amber, Silver y Rose no se usan como color de texto de cuerpo.
- No se combinan todos los acentos con la misma intensidad en una misma composición.

---

## Tokens Semánticos

El tema claro es el único activo. El modo oscuro está desactivado de forma deliberada.

| Token | Valor | Uso |
| --- | --- | --- |
| `--background` | `#F1EBE1` | Fondo principal. |
| `--background-secondary` | `#EAE2D6` | Segundo plano, degradados y separación tonal. |
| `--background-dark` | `#211B1B` | Secciones y bloques oscuros. |
| `--foreground` | `#211B1B` | Color base de primer plano. |
| `--text-primary` | `#211B1B` | Titulares y texto principal. |
| `--text-secondary` | `#5C534D` | Descripciones y texto de apoyo. |
| `--text-muted` | `#70665F` | Metadatos y microtipografía. |
| `--accent` | `#76283D` | Acento principal, foco y enlaces. |
| `--accent-hover` | `#5E1F30` | Estado hover del acento. |
| `--border` | `#D8CEC0` | Bordes, divisores y contornos de vidrio. |
| `--surface` | `rgba(241, 235, 225, 0.72)` | Superficies translúcidas. |
| `--surface-strong` | `rgba(241, 235, 225, 0.9)` | Superficies elevadas y legibles. |
| `--interactive` | `#76283D` | Estados interactivos. |

Los tokens de marca también están expuestos a Tailwind:

```
--color-photo-paper    --color-darkroom-black   --color-deep-burgundy
--color-light-leak     --color-amber-emulsion   --color-silver-halide
--color-soft-rose
```

---

## Tipografía

### Familias

| Fuente | Uso | Pesos cargados |
| --- | --- | --- |
| **Instrument Serif** | Titulares editoriales, nombre y elementos expresivos. | 400 |
| **Manrope** | Cuerpo, navegación, botones, etiquetas técnicas e interfaz. | 400, 500, 600, 700 |

- Cargadas con `next/font/google` y `display: swap`.
- Variables CSS: `--font-instrument-serif`, `--font-manrope`.
- Integración Tailwind: `font-serif` y `font-sans`.

### Escala tipográfica

| Elemento | Tamaño | Uso |
| --- | --- | --- |
| `h1` | `clamp(2.5rem, 1.5rem + 5vw, 5rem)` | Titular principal (el hero puede ampliarlo). |
| `h2` | `clamp(2rem, 1.25rem + 3.75vw, 3.5rem)` | Secciones. |
| `h3` | `clamp(1.75rem, 1.25rem + 2.5vw, 2.75rem)` | Subsecciones. |
| `h4` | `clamp(1.5rem, 1.1rem + 2vw, 2.25rem)` | Títulos menores. |
| `h5` | `clamp(1.25rem, 1rem + 1.25vw, 1.75rem)` | Subtítulos. |
| `h6` | `clamp(1.125rem, 0.95rem + 0.875vw, 1.375rem)` | Overlines. |
| Body | `clamp(0.9375rem, 0.9rem + 0.1875vw, 1rem)` | Texto base. |

### Criterios de uso

- Instrument Serif se reserva para titulares y momentos editoriales; no se usa en párrafos largos.
- Manrope sostiene toda la interfaz. Las etiquetas técnicas usan mayúsculas, `font-medium` y tracking amplio.
- Los titulares usan `text-wrap: balance`; los párrafos, `text-wrap: pretty`.
- La microtipografía técnica debe ser discreta: tamaño pequeño, color `--text-muted` y sin competir con el titular.

---

## Espaciado

Sistema en rem con namespace propio `--space-*`. **No se declaran tokens bajo `--spacing-*`**, para no interferir con las utilidades de Tailwind (`max-w-*`, `w-*`, etc.).

| Token | Valor | Uso |
| --- | --- | --- |
| `--space-xs` | `0.5rem` (8px) | Espacios mínimos. |
| `--space-sm` | `0.75rem` (12px) | Elementos compactos. |
| `--space-md` | `1rem` (16px) | Espaciado base. |
| `--space-lg` | `1.5rem` (24px) | Secciones internas. |
| `--space-xl` | `2rem` (32px) | Bloques. |
| `--space-2xl` | `3rem` (48px) | Separaciones mayores. |
| `--space-3xl` | `4rem` (64px) | Entre secciones. |
| `--space-4xl` | `6rem` (96px) | Grandes respiraciones. |
| `--space-5xl` | `8rem` (128px) | Máximo espaciado. |

Contenedor: `.container-custom` con `max-width: 1400px` y padding lateral fluido.

---

## Superficies y Materiales

Clases disponibles en `@layer components`:

| Clase | Propósito |
| --- | --- |
| `.glass` | Vidrio óptico translúcido: blur 14px, saturación 1.15, borde cálido y brillo interior sutil. |
| `.glass-subtle` | Vidrio ligero: blur 10px, saturación 1.05 y borde Silver Halide translúcido. |
| `.gradient-iridescent` | Iridiscencia controlada en Silver, Rose y Amber sobre transparencia. |
| `.light-leak` | Overlay de fuga de luz cálida en Light Leak y Amber. |
| `.border-optical` | Contorno de instrumento óptico con gradiente Silver → Rose → Burgundy enmascarado. |
| `.surface-elevated` | Superficie opaca-elevada con sombra suave. |
| `.surface-floating` | Superficie flotante con blur y sombra media. |

Criterios:

- Las transparencias nunca deben comprometer la legibilidad; el texto descansa sobre `--text-primary` o `--surface-strong`.
- Los reflejos se construyen con Silver, Rose y Amber en opacidades bajas.
- Evitar brillos tipo plástico, arcoíris saturados y sombras negras duras.
- Los materiales son herramientas funcionales: no se aplican indiscriminadamente.
- El film aporta estructura (marcos, numeración, tiras de contacto); el cristal aporta profundidad (vidrio, reflejos, refracción). No compiten en la misma capa.

---

## Bordes, Radios y Sombras

### Radios

| Token | Valor |
| --- | --- |
| `--radius-sm` | `0.25rem` |
| `--radius-md` | `0.375rem` |
| `--radius-lg` | `0.5rem` |
| `--radius-xl` | `0.75rem` |
| `--radius-2xl` | `1rem` |
| `--radius-3xl` | `1.5rem` |

### Sombras

| Token | Valor |
| --- | --- |
| `--shadow-soft` | `0 4px 20px -2px rgba(33, 27, 27, 0.07)` |
| `--shadow-medium` | `0 8px 30px -4px rgba(33, 27, 27, 0.1)` |
| `--shadow-strong` | `0 20px 60px -10px rgba(33, 27, 27, 0.16)` |
| `--shadow-glow` | `0 0 40px -10px rgba(118, 40, 61, 0.28)` |

Las sombras parten de Darkroom Black con baja opacidad; el glow usa Burgundy, nunca negro puro.

---

## Gradientes

Los gradientes se definen en las clases de material, no como decoración suelta:

- **Iridiscencia**: radiales concéntricos en Silver (`0.20`), Rose (`0.16`) y Amber (`0.10`).
- **Light leak**: elipses cálidas en Light Leak (`0.20`) y Amber (`0.16`).
- **Contorno óptico**: lineal 135° de Silver a Burgundy, con máscara CSS para dibujar solo el borde.
- **Fondo global**: radial de Warm Photo Paper a `--background-secondary`, muy contenido.

---

## Accesibilidad y Contraste

Ratios calculados sobre Warm Photo Paper (`#F1EBE1`), salvo indicación:

| Combinación | Ratio | Uso permitido |
| --- | --- | --- |
| Darkroom Black / Photo Paper | 14.31:1 | Texto y titulares (AAA). |
| Text secondary `#5C534D` / Photo Paper | 6.33:1 | Texto de apoyo (AA/AAA). |
| Text muted `#70665F` / Photo Paper | 4.72:1 | Metadatos y microtipografía (AA). |
| Deep Burgundy / Photo Paper | 8.27:1 | Enlaces, foco y acentos de texto (AAA). |
| Light Leak / Photo Paper | 4.17:1 | Solo texto grande (≥24px o 18.66px bold) y gráficos. |
| Amber / Photo Paper | 2.48:1 | Solo material y decoración, nunca texto. |
| Silver / Photo Paper | 1.71:1 | Solo material, bordes y reflejos. |
| Rose / Photo Paper | 1.76:1 | Solo material y transiciones. |
| Silver / Darkroom Black | 8.38:1 | Texto sobre fondo oscuro. |
| Rose / Darkroom Black | 8.15:1 | Texto sobre fondo oscuro. |
| Amber / Darkroom Black | 5.77:1 | Texto secundario sobre fondo oscuro. |

Reglas:

- El foco visible usa `outline: 2px solid var(--accent)` con offset de 2px.
- La selección de texto usa Burgundy al 16% con texto Darkroom Black.
- No se usa color como única señal de estado.
- Las animaciones respetan `prefers-reduced-motion`; la media query global reduce duraciones a `0.01ms`.
- El contraste se verifica siempre sobre el fondo real, no sobre la superficie translúcida teórica.
- El scroll suave se desactiva por completo con `prefers-reduced-motion`; la navegación por anclas y el scroll táctil siguen funcionando de forma nativa.

---

## Movimiento e Interacción

### Stack y responsabilidades

| Herramienta | Responsabilidad | Límites |
| --- | --- | --- |
| **Motion** (`motion/react`) | Revelados de sección, hover, feedback de botones y microinteracciones de componentes. | No se mezcla con GSAP sobre el mismo elemento. |
| **Lenis** | Scroll global suave de la ventana. | Solo rueda; el táctil permanece nativo. Se desactiva con movimiento reducido. |
| **GSAP + `@gsap/react`** | Secuencias complejas, timelines y animaciones ligadas al scroll que Motion no cubre bien. | Se reserva para casos concretos; los plugins se registran en el componente que los usa. |

Base de variantes disponible en `lib/motion.ts`:

| Variante | Uso |
| --- | --- |
| `fadeIn` | Aparición por opacidad. |
| `fadeInUp` / `fadeInDown` | Revelado con desplazamiento vertical. |
| `slideInLeft` / `slideInRight` | Entradas laterales. |
| `scaleIn` | Aparición con escala sutil. |
| `staggerContainer` / `staggerItem` | Secuencias escalonadas. |
| `hoverScale` / `hoverLift` | Microinteracciones hover. |
| `float` | Flotación continua para objetos. |

Duraciones:

| Token | Valor | Uso |
| --- | --- | --- |
| `--transition-fast` | `150ms` | Interacciones inmediatas. |
| `--transition-base` | `250ms` | Transiciones estándar. |
| `--transition-slow` | `400ms` | Transiciones deliberadas. |
| `--transition-slower` | `600ms` | Revelados editoriales. |

### Lenis

Implementado en `components/shared/smooth-scroll-provider.tsx` y montado una sola vez en `app/layout.tsx`, dentro de `MotionProvider`.

- `autoRaf: true` y `smoothWheel: true`.
- `syncTouch: false` y `allowNestedScroll: true`: el scroll táctil conserva su comportamiento nativo.
- Instancia única en ámbito de módulo; se destruye antes de crear otra y al desmontar.
- Los enlaces internos se interceptan para aplicar el offset de la cabecera fija; el resto de enlaces no se toca.
- Si `prefers-reduced-motion: reduce` está activo, Lenis no se inicializa. El CSS también pone `scroll-behavior: auto`.
- `getLenis()` expone la instancia para una futura integración con ScrollTrigger.

### GSAP

`lib/gsap.ts` es el punto de entrada compartido para `gsap` y `useGSAP`. No registra plugins de forma global.

```tsx
"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, useGSAP);

export function AnimatedSection() {
  const scope = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      // Animaciones y ScrollTriggers del componente.
    },
    { scope }
  );

  return <div ref={scope} />;
}
```

Reglas:

- Registrar únicamente los plugins que el componente necesita, en su propio módulo cliente.
- Usar `useGSAP` con `scope` para que el contexto revierta animaciones y triggers al desmontar.
- No animar con GSAP elementos que Motion ya controla; elegir un dueño por elemento.
- No crear ScrollTrigger global en esta etapa.

### Movimiento reducido

`MotionProvider` aplica `MotionConfig reducedMotion="user"` y `useReducedMotion()` está disponible en `hooks/use-reduced-motion.ts`. Lenis se omite por completo. La media query global de CSS reduce animaciones y transiciones a `0.01ms` y desactiva `scroll-behavior: smooth`.

---

## Entry Experience — Organic Optics

La entrada es una pantalla completa de papel cálido (`#F1EBE1`) con una escultura óptica abstracta que es, a la vez, el control de entrada. No usa WebGL ni Spline: la escultura es CSS/SVG en capas y funciona como implementación principal y como fallback visual.

### Estructura

| Archivo | Responsabilidad |
| --- | --- |
| `components/entry/entry-experience.tsx` | Diálogo modal, sesión, foco, bloqueo de scroll, respuesta hover/focus y timeline de GSAP. |
| `components/entry/entry-experience.module.css` | Composición full-screen, botón-escultura, etiqueta integrada, máscara de papel, tipografía y responsive. |
| `components/entry/optical-sculpture.tsx` | Volúmenes de vidrio, placas superpuestas, diafragma, anillos, ondas y núcleo. |
| `components/entry/optical-sculpture.module.css` | Materiales, animación ambiental en reposo y movimiento reducido. |
| `components/shared/custom-cursor.tsx` | Cursor de vidrio con inercia y etiqueta contextual `OPEN`. |
| `lib/content/entry.ts` | Copy EN/ES centralizado. |
| `lib/entry.ts` | Clave de sesión `chaotic-nature:entry` y valor `complete`. |

### Materiales

- Cuerpo exterior de vidrio irregular y translúcido, con grosor visible y borde plata.
- Núcleo circular profundo, descentrado respecto al centro geométrico.
- Seis láminas de diafragma curvas y superpuestas, integradas en la pieza.
- Tres planos de anillos transparentes con diámetros y profundidades distintas.
- Placas de vidrio con reflejos rosa suave, ámbar y borgoña; aberración cromática muy discreta.
- Iridiscencia como luz sobre el material, sin arcoíris general ni estética sci-fi.
- Sombra de contacto, luz lateral cálida y superficies especulares. La etiqueta `ENTER` / `ENTRAR` es HTML superpuesto cerca del núcleo, no forma parte de la geometría.

### Interacción

- La escultura completa es un único `<button>`: toda la superficie visual es clicable y accesible por teclado. No hay CTA separado.
- La etiqueta integrada muestra `ENTER` / `CLICK TO OPEN` en inglés y `ENTRAR` / `HAZ CLIC PARA EXPLORAR` en español.
- Al hacer hover o recibir foco, el núcleo gana un pulso leve, cambian los reflejos y las placas se desplazan unos píxeles; la inclinación sigue al puntero. Son respuestas de material, no un glow de botón.
- Anillos, marcas, diafragma, ondas y reflejos se mueven en ciclos largos; el vidrio deriva una fracción de grado. El puntero inclina la pieza con inercia (`gsap.quickTo`) y las capas se desplazan a distinta profundidad. Solo se activa con puntero fino.
- El cursor global de vidrio sigue al puntero con inercia, crece sobre la escultura y muestra `OPEN`; en táctil desaparece y se conserva el cursor nativo. No existe un segundo cursor.
- `SKIP INTRO` / `OMITIR INTRO` y `Escape` completan la entrada al instante.
- El idioma se comparte con el header mediante `LocaleSwitch`, por lo que la elección persiste al revelar el Hero.

### Transición

1. La UI y la etiqueta se desvanecen; el vidrio hace una contracción breve.
2. Las láminas del diafragma se retraen radialmente y el núcleo se abre.
3. Los anillos se separan en planos distintos, las placas de vidrio se reorganizan y las ondas se expanden.
4. Un destello cálido refuerza la apertura mientras una máscara radial de papel (`--entry-open`) revela el Hero.
5. La escultura en reposo del Hero entra desde la misma materialidad; el objeto no desaparece en una esfera ajena.

Duración aproximada: 1.55 s. La finalización depende de `onComplete` del timeline, no de un timeout. GSAP es el único dueño de las propiedades de la entrada; Motion sigue controlando el resto de la página.

### Persistencia y acceso

- Un script inline al inicio de `<body>` lee `sessionStorage` antes de la hidratación y aplica `html[data-entry="skip"]`, evitando el destello de la entrada en visitas repetidas.
- La entrada usa `role="dialog"`, `aria-modal`, `aria-labelledby`, foco inicial en el CTA, trampa de foco y `inert` sobre header, main y footer.
- Al completar, el foco pasa al `h1` del Hero; `SKIP INTRO` y el movimiento reducido revelan el Hero sin transición.
- Si WebGL/JS no está disponible, el HTML del Hero permanece visible y la entrada se oculta con `<noscript>`.

### Movimiento reducido

La escultura se muestra estática y `ENTER` completa la entrada de inmediato, sin timeline ni máscara animada. Las animaciones CSS de reposo también se desactivan.

---

## Integración con Tailwind CSS 4

- Los tokens viven en `app/globals.css`.
- `@theme inline` expone colores, fuentes, radios, sombras y transiciones a Tailwind.
- Los estilos de elemento (`html`, `body`, `h1–h6`, `p`, `a`, selección y foco) están en `@layer base`.
- Las clases de material y contenedor están en `@layer components`.
- Las utilidades de Tailwind (`@layer utilities`) siempre pueden sobrescribir base y componentes.
- **Nunca declarar tokens de espaciado bajo `--spacing-*`**: colisionan con la escala interna de Tailwind y rompen `max-w-*`, `w-*` y `p-*`.

Uso recomendado:

```css
.element {
  color: var(--text-primary);
  background: var(--surface);
  font-family: var(--font-serif);
}
```

```tsx
<div className="bg-[var(--background)] text-[var(--text-primary)]">
```

---

## Responsive

Se usan los breakpoints nativos de Tailwind CSS 4 con enfoque mobile-first.

- **Mobile**: composición vertical, espaciado compacto pero respirable.
- **Tablet**: transición a layouts más complejos manteniendo la asimetría.
- **Desktop**: composiciones editoriales amplias y recursos fotográficos y ópticos de mayor escala.

Criterios:

- Tipografía fluida con `clamp()` en todos los titulares.
- Sin desbordamiento horizontal.
- Touch targets mínimos de 44 × 44 px.
- El contenido textual siempre en HTML semántico; nunca dentro de un canvas 3D.
- Los recursos 3D, si existen, son decorativos, no contienen información y respetan movimiento reducido.

---

## Arquitectura de Archivos

```
app/
  globals.css                    # Tokens, capas base/components, materiales y Lenis
  layout.tsx                     # Fuentes, metadata, MotionProvider, SmoothScrollProvider
  page.tsx                       # Composición de la página
components/
  entry/                         # Entrada Organic Optics y escultura reutilizable
  layout/                        # Header y footer
  sections/                      # hero, work, about, tech-stack, contact
  shared/                        # Language, Motion, SmoothScroll, cursor, primitivas
hooks/
  use-reduced-motion.ts          # Accesibilidad de movimiento
  use-media-query.ts             # Media queries SSR-safe
  use-pointer.ts                 # Posición del puntero
lib/
  content/                       # Navegación, sitio, entrada y proyectos tipados
  entry.ts                       # Clave de sesión de la entrada
  locale.ts                      # Idiomas
  motion.ts                      # Variantes y easings de Motion
  gsap.ts                        # Entrada compartida de GSAP y useGSAP
```

---

## Recursos de Referencia

Galerías y librerías evaluadas para las siguientes etapas. Son referencias de patrón: cualquier código incorporado debe revisarse antes de copiarse.

| Recurso | Aporte útil | Nota |
| --- | --- | --- |
| [motionsites.ai](https://motionsites.ai/) | Referencias de landing pages y prompts de movimiento para el hero. | Inspiración; licencia del código no explícita. |
| [navbar.gallery](https://www.navbar.gallery/) | Patrones de navegación fija, sticky y menús móviles. | Referencia visual; los sitios pertenecen a sus autores. |
| [footer.design](https://www.footer.design/) | Footers editoriales y bloques de contacto. | Referencia visual. |
| [cta.gallery](https://www.cta.gallery/) | Jerarquía y tratamiento de call-to-action. | Referencia visual. |
| [404s.design](https://www.404s.design/) | Patrones para una futura página 404. | Referencia visual. |
| [unsection.com](https://www.unsection.com/) | Composiciones por sección: hero, portfolio, contacto. | Referencia visual por sección. |
| [bentogrids.com](https://bentogrids.com/) | Retículas bento para Work y Tech Stack. | Referencia visual. |
| [60fps.design](https://60fps.design/) | Detalles de animación: reveal, stagger, parallax, liquid glass. | Referencia para durations y easing. |
| [reactbits.dev](https://www.reactbits.dev/) | Componentes React con código fuente, variantes TS/Tailwind y backgrounds. | Verificar licencia y peso antes de copiar. |
| [ui.aceternity.com](https://ui.aceternity.com/) | Componentes y bloques React/Tailwind/Motion: liquid glass, bento, parallax, cards. | Parte es gratuita; los bloques Pro requieren licencia. Revisar dependencias y accesibilidad. |

Prioridad para el hero: referencias de composición en `unsection.com` y `motionsites.ai`, detalles de movimiento en `60fps.design` y componentes de vidrio/bento en `reactbits.dev` y `ui.aceternity.com`.

---

*Este design system es una base viva. Cualquier nueva incorporación debe respetar la jerarquía cromática, la materialidad fotográfica y óptica, y los criterios de contraste aquí descritos.*
