# Design System — Chaotic Nature: Organic Editorial

## Concepto Visual

Una identidad visual que combina minimalismo con composiciones orgánicas, inspirada en el editorialismo contemporáneo de arte y diseño. 

**Principios:**
- **Orgánico Editorial**: Composiciones asimétricas con elegancia editorial
- **Materialidad**: Uso sutil de vidrio, transparencias y efectos iridiscentes
- **Personalidad con profesionalismo**: Creativo sin caer en lo decorativo excesivo
- **Movimiento orgánico**: Animaciones fluidas e inesperadas, siempre con propósito
- **Espacio respirable**: El vacío es parte activa de la composición

## Paleta de Colores

### Colores Base
| Nombre | HEX | Uso |
| --- | --- | --- |
| Warm Ivory | `#F2EFE8` | Background principal (light) |
| Soft Black | `#191817` | Texto principal, background oscuro |
| Deep Burgundy | `#702B3B` | Acento estratégico |
| Stone | `#DCD6CB` | Bordes, divisores |
| Organic Sage | `#929789` | Elementos secundarios sutiles |
| Liquid Silver | `#A6A6A1` | Texto terciario |

### Tokens Semánticos
| Token | Light Mode | Dark Mode | Uso |
| --- | --- | --- | --- |
| `--background` | `#F2EFE8` | `#191817` | Fondo principal |
| `--background-secondary` | `#EDE7DF` | `#211F1D` | Fondos alternativos |
| `--background-dark` | `#191817` | `#0F0E0D` | Secciones oscuras |
| `--text-primary` | `#191817` | `#F2EFE8` | Texto principal |
| `--text-secondary` | `#5C5852` | `#A6A6A1` | Texto secundario/descripciones |
| `--accent` | `#702B3B` | `#8B3A4A` | Elementos interactivos/acento |
| `--border` | `#DCD6CB` | `rgba(220, 214, 203, 0.15)` | Bordes y separadores |
| `--surface` | `rgba(242, 239, 232, 0.8)` | `rgba(25, 24, 23, 0.8)` | Superficies con transparencia |
| `--interactive` | `#702B3B` | `#8B3A4A` | Estados interactivos |

*El borgoña se usa estratégicamente como acento, nunca como color dominante.*

## Tipografía

### Familias
| Fuente | Uso | Pesos Cargados |
| --- | --- | --- |
| **Instrument Serif** | Títulos, frases editoriales, elementos expresivos | 400 |
| **Manrope** | Texto cuerpo, navegación, botones, descripciones, info técnica | 400, 500, 600, 700 |

### Configuración
- Cargadas via `next/font/google` con `display: swap`
- Variables CSS: `--font-instrument-serif`, `--font-manrope`
- Integradas con Tailwind: `font-serif` y `font-sans`

### Escala Tipográfica (Responsive con clamp)
| Elemento | Tamaño | Notas |
| --- | --- | --- |
| `h1` | `clamp(2.5rem, 1.5rem + 5vw, 5rem)` | Display principal |
| `h2` | `clamp(2rem, 1.25rem + 3.75vw, 3.5rem)` | Secciones |
| `h3` | `clamp(1.75rem, 1.25rem + 2.5vw, 2.75rem)` | Subsecciones |
| `h4` | `clamp(1.5rem, 1.1rem + 2vw, 2.25rem)` | Títulos menores |
| `h5` | `clamp(1.25rem, 1rem + 1.25vw, 1.75rem)` | Subtítulos |
| `h6` | `clamp(1.125rem, 0.95rem + 0.875vw, 1.375rem)` | Overlines |
| Body | `clamp(0.9375rem, 0.9rem + 0.1875vw, 1rem)` | Texto base |

## Materiales y Efectos

### Clases Utilitarias Disponibles
| Clase | Propósito |
| --- | --- |
| `.glass` | Efecto glass con blur 12px, saturación 1.2 |
| `.glass-subtle` | Glass más sutil con blur 8px |
| `.gradient-iridescent` | Gradiente radial orgánico e iridiscente |
| `.border-organic` | Borde con gradiente usando máscara CSS |
| `.surface-elevated` | Superficie con sombra suave |
| `.surface-floating` | Superficie flotante con blur y sombra media |

### Variables de Efecto
- **Backdrop blur**: 8px - 12px
- **Sombras**: `--shadow-soft`, `--shadow-medium`, `--shadow-strong`, `--shadow-glow`
- **Bordes**: Redondeados con valores orgánicos (`--radius-xl` a `--radius-3xl`)
- **Transparencias**: Usadas con moderación para crear profundidad

*Los efectos son herramientas reutilizables. No deben aplicarse indiscriminadamente.*

## Escala de Espaciado

Sistema basado en rem para mantener coherencia:
| Token | Valor | Uso |
| --- | --- | --- |
| `--spacing-xs` | `0.5rem` (8px) | Espacios mínimos |
| `--spacing-sm` | `0.75rem` (12px) | Elementos compactos |
| `--spacing-md` | `1rem` (16px) | Espaciado base |
| `--spacing-lg` | `1.5rem` (24px) | Secciones internas |
| `--spacing-xl` | `2rem` (32px) | Bloques |
| `--spacing-2xl` | `3rem` (48px) | Separaciones mayores |
| `--spacing-3xl` | `4rem` (64px) | Entre secciones |
| `--spacing-4xl` | `6rem` (96px) | Grandes respiraderos |
| `--spacing-5xl` | `8rem` (128px) | Máximo espaciado |

## Principios de Animación

### Filosofía
- **Orgánico**: Movimientos fluidos, nunca robóticos
- **Propósito**: Cada animación debe guiar la atención o mejorar la comprensión
- **Sutil**: Preferir microinteracciones sobre animaciones llamativas
- **Respetuoso**: Siempre respetar `prefers-reduced-motion`

### Base Disponible (`lib/motion.ts`)
| Variante | Uso |
| --- | --- |
| `fadeIn` | Aparición con opacidad |
| `fadeInUp` / `fadeInDown` | Revelado con movimiento vertical |
| `slideInLeft` / `slideInRight` | Deslizamiento lateral |
| `scaleIn` | Aparición con escala sutil |
| `staggerContainer` / `staggerItem` | Animaciones secuenciales |
| `hoverScale` / `hoverLift` | Interacciones hover |
| `float` | Elementos flotantes orgánicos |

### Duraciones
| Token | Valor | Uso |
| --- | --- | --- |
| `--transition-fast` | `150ms` | Interacciones inmediatas |
| `--transition-base` | `250ms` | Transiciones estándar |
| `--transition-slow` | `400ms` | Transiciones deliberadas |
| `--transition-slower` | `600ms` | Revelados editoriales |

### Accesibilidad
- Media query `prefers-reduced-motion: reduce` implementado globalmente
- Hook `useReducedMotion()` disponible en `hooks/use-reduced-motion.ts`
- Las animaciones se desactivan automáticamente cuando el usuario lo prefiere

## Criterios de Responsive Design

### Breakpoints
Usar los breakpoints nativos de Tailwind CSS 4. Enfoque **mobile-first**.

### Estrategia
- **Mobile**: Composiciones verticales, espaciado compacto pero respirable
- **Tablet**: Transición a layouts más complejos manteniendo asimetría
- **Desktop**: Aprovechar espacio con composiciones asimétricas intencionales

### Consideraciones
- Tipografía fluida con `clamp()` en todos los headings
- Contenedor `.container-custom` con padding responsive
- Imágenes y elementos se adaptan manteniendo proporciones orgánicas
- Touch targets mínimos de 44x44px
- Navegación optimizada para móvil (a implementar posteriormente)

## Integración con Tailwind CSS 4

Las variables CSS están integradas via `@theme inline` en `app/globals.css`. Esto permite usar tokens directamente con clases de Tailwind cuando sea conveniente, manteniendo la fuente única de verdad en las CSS variables.

**Ejemplo de uso:**
```css
/* En componentes o CSS Modules */
.element {
  color: var(--text-primary);
  background: var(--surface);
  font-family: var(--font-serif);
}
```

```tsx
/* Con Tailwind (donde tenga sentido) */
<div className="text-[var(--text-primary)] bg-[var(--surface)]">
```

## Arquitectura de Archivos

```
app/
  globals.css        # Variables, tokens, estilos base, utilidades
  layout.tsx         # Fuentes, metadata, estructura raíz
components/
  animations/        # (Preparado) Wrappers para Motion
  layout/            # (Preparado) Layout components
  sections/          # (Preparado) Secciones del portfolio
  shared/            # (Preparado) Componentes reutilizables
hooks/
  use-reduced-motion.ts  # Hook para accesibilidad
lib/
  motion.ts          # Variantes y utilidades de Motion
```

---

*Este design system es una base viva. Se irá refinando conforme evolucione el proyecto, manteniendo siempre los principios de elegancia orgánica y profesionalismo.*
