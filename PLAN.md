# PLAN — Portafolio de Fer: "Cuarto oscuro"

**Fecha estimada:** alrededor del 1 de diciembre de 2026 (flexible; se publica cuando se cumplan los criterios de listo)
**Dedicación:** 6 horas al día
**Estado actual:** Fase 4 (Skills, Sobre mí, Contacto y CV). La Fase 3h (bug del modal) quedó resuelta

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

**No se usa:** Three.js, R3F ni PixiJS. WebGL solo si se elige para el revelado líquido del entry (Capa 2), con carga diferida.
**Motion:** se conserva. Puede usarse para el revelado líquido del entry; GSAP sigue siendo la base del resto de animaciones.

## Estructura del sitio

Entry (revelado de una foto) → Hero → Sobre mí → Proyectos (hoja de contactos) → Skills (tiras de negativos) → Blog pequeño → Contacto + CV descargable. Todo en ES/EN.

| Sección | Idea visual |
|---|---|
| Entry | Cuarto oscuro con caja «IN USE», cadena de latón y lámpara roja: primero se jala la cadena y después se agita para revelar el sitio entre niebla. "Saltar" sigue disponible |
| Hero | Visor de cámara: retícula, HUD ámbar, marcas de esquina, luz exploradora y ajustes como parámetros |
| Sobre mí | Mi historia: de la fotografía al código, con retrato en copia de papel (`FRAME 02`) |
| Proyectos | Hoja de contactos con los 4 proyectos y círculos rojos a lápiz; click abre el negativo ampliado en modal |
| Skills | Negativos (colores invertidos) que se revelan a positivo al pasar el cursor |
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

### Fase 2 — Entry + Hero

#### Capa 1 (hecha)
- [x] Entry con interruptor de latón, lámpara roja y revelado por máscara circular (sin charola, foto, contador ni revelado automático)
- [x] Una vez por sesión (sessionStorage), bloqueo de scroll, `inert`, trampa de Tab, Escape y "Saltar"
- [x] Indicador LED rojo «Open to work» en el header, enlazado a `#contact`; en móvil solo el LED
- [x] Hero con `photogram.jpg` como copia de papel (`FRAME 01`) —retirado en 2b— y retrato en About (`FRAME 02`)
- [x] `CustomCursor` eliminado (cursor nativo)

#### Capa 1b (esta entrega)
- [x] Caja «IN USE» con cadena de latón y tirador de madera: primero JALAR, después AGITAR
- [x] Lámpara roja con parpadeo corto, resplandor y cono de luz; velo rojo sobre la escena
- [x] Niebla 2D a pantalla completa que se borra con el cursor o el dedo, con "Revelar" accesible
- [x] Pistas de un verbo por paso, aria-live, movimiento reducido y foco final en el Hero sin anillo

#### Capa 2 (no implementada todavía, se mantiene)
- [ ] Efecto líquido al encender la luz del entry, que simule el revelado de una fotografía en la charola. Técnica por decidir: WebGL ligero o filtros SVG con GSAP/Motion, siempre con carga diferida solo en el entry y sin reemplazar la salida accesible de la Capa 1b ("Saltar", teclado, movimiento reducido)

#### Capa 3 (pulido)
- QA y ajustes finales del entry pasan a la Fase 5

**Hecho cuando:** se puede entrar por la cadena, por la agitación de la niebla y por "Saltar" con teclado; el indicador y la copia de papel de About se ven completas.

### Fase 2b — Hero «El visor» (hecha)

- [x] Hero a altura completa bajo el header, sin `FRAME 01`, sin fotograma y sin foto de Fer; nombre a la izquierda-centro y textos de apoyo debajo
- [x] Cuatro marcas de esquina en L, HUD ámbar y retícula de enfoque con deriva sin puntero
- [x] Copia desenfocada detrás del `h1` con máscara radial que sigue a la retícula; táctil y movimiento reducido siempre nítidos
- [x] Luz exploradora y barra de ajustes de cámara con medidor de 40 ticks (dos pares en móvil)
- [x] Entrada de retícula y destello rojo solo tras el revelado; "Saltar" y visitas repetidas la omiten
- [x] Textos ES/EN en `lib/content/hero.ts`; `photogram.jpg` y sus copias eliminados, retrato conservado en About

**Hecho cuando:** el Hero se lee como un visor, el contenido se mantiene legible y accesible en ES/EN, y el revelado conecta con él sin romper el concepto.

### Fase 3 — Sáb 21: Proyectos como hoja de contactos (hecha)
- [x] Hoja de contactos con los 4 proyectos: tiras con perforaciones, numeración `01A…15A`, descartes, papel crema y marcas de lápiz
- [x] Fotogramos de proyecto con portada provisional, gris/color, retiro al hover/foco, trazo repintado y lupa desktop con `gsap.quickTo`
- [x] Página de caso por proyecto (rol, stack, qué hice, enlaces, galería, anterior/siguiente y vuelta a `/#work`) con `generateStaticParams`, `generateMetadata`, ES/EN y `notFound()`
- [x] QA de la hoja de contactos y las páginas de caso a 1440×800, 768×1024 y 390×800
**Hecho cuando:** cada proyecto tiene su página; faltan las capturas y los enlaces reales que debe aportar Fer (ver `TODO(Fer)`).

### Fase 3b — Proyectos como «negativo ampliado» (hecha)
- [x] Modal a viewport completo con `role="dialog"`, `aria-modal`, foco atrapado, Escape, botón «Cerrar» y click en el fondo; crece desde el fotograma con GSAP `clip-path` y vuelve a él al cerrar
- [x] Navegación entre los 4 proyectos con botones y flechas ← →; URL espejo `?proyecto=<slug>` con `pushState`/`popstate` y carga directa sin animación de origen
- [x] Contenido compacto reutilizado en el modal y en `/projects/[slug]`: número de fotograma, título ≤2 rem, rol, resumen, chips, «Qué hice» (máx. 4), demo y repo; galería con principal + miniaturas y placeholder de negativo si falta una captura
- [x] Scroll del body bloqueado y Lenis pausado mientras el modal está abierto; `prefers-reduced-motion` sin animación
- [x] Pista «VER CASO / VIEW CASE» al hover/foco y lupa más ágil (120 px, `quickTo` a 0,1 s)
- [x] Escala reducida ~25–30 % en Proyectos y en la página de caso; títulos de sección ≤3 rem
- [x] Links reales de demo y repo y roles definitivos; convención de capturas documentada
**Hecho cuando:** el modal se abre, se navega y se cierra por teclado y ratón, la URL acompaña y las páginas directas siguen funcionando con el mismo contenido compacto.

### Fase 3c — Película 35 mm, imágenes completas y revelado (hecha)
- [x] Fotogramas 3:2 y caja principal del modal 16:10 con `object-fit: contain`: las capturas completas, con franjas negras, sin recortes
- [x] Galería con portada + capturas existentes; se ocultan las miniaturas vacías y la fila aparece solo con más de una captura
- [x] Cada tira como película continua: esquinas redondeadas, perforaciones CSS repetidas y números `▸ 05A`
- [x] Fugas de luz en los bordes de la tira y marcas de lápiz sobre la hoja
- [x] Transición de revelado del modal con GSAP: crecimiento, destello rojo, negativo a positivo y entrada escalonada del texto; al cambiar de proyecto o miniatura solo se repite lo necesario
- [x] Stacks finales y «Qué hice» actualizado en ES/EN; documentación actualizada
**Hecho cuando:** la hoja se lee como película 35 mm, las capturas no se recortan y el modal revela cada proyecto sin regresiones de foco, teclado o URL.

### Fase 3d — Cinco fotogramas, fugas y avance de película (hecha)
- [x] Tres tiras continuas sobre el fondo oscuro del cuarto; título y descripción fuera del panel
- [x] Perforaciones iluminadas, marcas rojas y círculo azul legibles sobre la película; lupa intacta
- [x] Cinco fotogramas por tira (01A–15A); proyectos en 02, 05, 08 y 14; móvil sin rotura
- [x] Única marca «MOO FILM 400» en mono ámbar, dos veces por tira en posiciones intercaladas; números `▸ NN A` conservados
- [x] Componente `LightLeak` reutilizable con variantes `left`, `right`, `bottom-streak` y `top-corner`; fugas fijas en 04A, 07A, 11A y 15A, con derrame de 04A sobre 05A y fuga de borde con puntero fino
- [x] Transición del modal en una sola timeline: avance de la tira, exposición con barrido iridiscente, revelado y stagger del texto; cierre inverso y Escape diferido
- [x] Cambio de proyecto y de miniatura sin repetir avance; recentrado silencioso de las tiras bajo el modal; carga directa con revelado corto; `prefers-reduced-motion` sin animación
- [x] Documentación actualizada; sin dependencias nuevas ni WebGL
**Hecho cuando:** la película tiene cinco fotogramas por tira, las fugas iridiscentes funcionan y el modal avanza, expone y revela sin regresiones de URL, foco ni teclado.

### Fase 3e — Cuarto oscuro, película a sangre y avance legible (hecha)
- [x] Se retira el panel beige y el parpadeo: las tiras quedan sobre el fondo rojo del cuarto, con un resplandor difuso de luz de seguridad
- [x] Perforaciones con contraste luminoso medido sobre la base negra; sin caja recta ni viñeta cálida
- [x] Se retiran las marcas de rechazo; `FilmDust` aporta polvo y rayones estáticos en 03A, 06A, 09A, 12A y 13A
- [x] Tiras a sangre con fotogramas fantasma a ambos lados (4 por lado, desfases `0`, `+0,35` y `−0,2` de fotograma) y fugas de borde ancladas al grupo central; sin scroll horizontal
- [x] «MOO FILM 400» impreso en las bandas de película, fuera de los recuadros y de los números
- [x] Modal de apertura ~2,4 s: recorrido, señal de `scaleX` y blur, parallax, asentamiento con pulso y número destacado; cierre ~1,0 s
- [x] Cambio de proyecto, carga directa, foco, URL y `prefers-reduced-motion` sin regresiones; documentación actualizada
**Hecho cuando:** la hoja se lee como película revelada en cuarto oscuro, el avance del modal se entiende sin texto nuevo y todo sigue funcionando con teclado, URL y movimiento reducido.

### Fase 3f — Zoom FLIP y lupa ampliada (hecha)
- [x] Se retira por completo el avance de película del modal: sin desplazamiento de tiras, parallax, estiramiento de perforaciones, pulso, número destacado ni `film-geometry.ts`; se conservan los desfases y los fotogramas fantasma mínimos hasta 2560 px
- [x] Apertura de ~1,8 s desde el fotograma clicado: obturador y destello 0–0,3 s, crecimiento del fondo 0,3–1,2 s con `power3.inOut`, barrido `LightLeak`, negativo a positivo 1,0–1,8 s y texto escalonado desde 1,3 s
- [x] La misma imagen con `object-fit: contain` hace FLIP desde el rect del fotograma hasta la galería del modal; el cierre invierte el recorrido en ~0,9 s y devuelve la imagen a positivo
- [x] Cambio de proyecto sin crecimiento (revelado ~0,6 s), miniatura ~0,4 s, carga directa sin transición, Escape durante la apertura diferido y cierre al fotograma activo con scroll instantáneo si quedó fuera de viewport
- [x] Fugas de borde movidas a los extremos del viewport de cada tira (mín. 160 px / ~14 vw, radio de 220 px con puntero fino); lupa de 360 px con zoom ×2,16, imagen de alta resolución y posición limitada al viewport
- [x] Movimiento reducido sin crecimiento, destello, barrido ni filtros; limpieza de transforms, filtros y `will-change` al terminar; documentación y QA medido sin dependencias nuevas

**Hecho cuando:** el fotograma clicado se convierte en la imagen del modal con un FLIP continuo, el cierre vuelve al proyecto activo aunque esté fuera de pantalla, la lupa y las fugas de borde no se recortan y `tsc`, `lint` y `build` pasan sin regresiones de teclado, URL ni movimiento reducido.

### Fase 3g — Transición robusta y fugas texturizadas (hecha)
- [x] Diagnóstico con Playwright/Chromium a DPR 2 y CPU 4×: en frío el montaje y decodificado de las imágenes del modal producía un bloqueo de ~2 s (LoAF máximo 2008 ms, 37,5 fps, sin primera pintura en 2,4 s); en caliente los filtros, `clip-path`, `mix-blend-mode`, el grano y la lupa apenas movían el max LoAF de 72 a 67–90 ms y se mantenían en ~59 fps
- [x] Modal pre-montado y oculto, portada y galería precargadas/decodificadas en idle al cargar la sección, hover/foco o entrada en viewport; el click espera la portada como máximo 150 ms y arranca tras dos `requestAnimationFrame`
- [x] Primera señal visible en 65–80 ms en frío y 61–78 ms en caliente desde el click: hoja atenuada y fotograma iluminado con `gsap.set` antes de cualquier `setState`; animación de ~1,8 s con flyer de `translate + scale`, curva `filmSnap` de CustomEase, backdrop por opacidad, negativo estático bajo positivo y barrido con texturas sin blend modes
- [x] Cierre inverso de ~0,9 s, sin crecimiento en cambio de proyecto, revelado rápido de miniatura, carga directa, Escape diferido, scroll al fotograma fuera de vista y reduced-motion inmediato; solo transform/opacity, `will-change` temporal y limpieza en `gsap.context`
- [x] `LightLeak` reescrito con las ocho texturas WebP: 04A `corner-tl`, 07A `streak`, 11A `corner-br`, 13A `redbars`, 15A `bands`, spill tenue de 04A y fugas de borde con `leak-edge` espejada y `gsap.quickTo`
- [x] QA medido: primera pintura 65–80 ms en frío y 61–78 ms en caliente, 59,1–59,6 fps, max frame 33–50 ms, 0 long tasks y 0 LoAF >50 ms tras el primer frame, 51–52 posiciones del flyer entre 0,3 y 1,2 s, apertura 1809–1816 ms; WebKit no disponible (binario no instalado)
- [x] QA funcional: 4 proyectos, pager, miniaturas, offscreen, Escape en apertura, directo, reduced-motion (39–47 ms), texturas cargadas, hover 0,6→1, bordes 0,709, sin scroll horizontal a 1280/1440/1920/2560; `tsc`, `lint` y `build` limpios

**Hecho cuando:** la apertura responde al instante incluso con CPU 4× y DPR 2, el flyer crece de forma continua y visible, las fugas salen de las texturas sin degradados ni blend modes y no hay regresiones de URL, foco, teclado ni movimiento reducido.

### Fase 3h — Bug del modal de proyectos (hecha)
- [x] Causa: `.sheetDim`, `.backdrop` y `.panel` parten de `opacity: 0` en CSS y `finish()` limpiaba su opacidad al terminar la apertura; el modal desaparecía a ~1,8 s y la página quedaba con `inert` y Lenis detenido
- [x] Arreglo: `finish()` fija `opacity: 1` en esos tres elementos y solo limpia `transform`/`will-change`
- [x] Servidor mezclado (chunks en 500, #418): `npm run build` con `next start` activo sobre el mismo `.next`; con build limpio no hay errores de consola ni avisos de `next/image`
- [x] Verificado en producción con clics reales: abrir, «Next project», «Close», Escape, carga directa y móvil a 390 px
- [x] Se retira la captura `03.webp`: cada proyecto usa portada, `01.webp` y `02.webp`

**Hecho cuando:** el modal se queda abierto tras la animación y se cierra solo por acción del usuario.

### Fase 4 — Dom 22: Skills, Sobre mí, Contacto, CV
- [ ] Skills como negativos interactivos
- [ ] Sobre mí
- [ ] Contacto y CV descargable (ES/EN)

### Fase 5 — Responsive y pulido móvil
- [ ] QA del entry en 1440×800, 768 px y 390×800: cadena, niebla, "Saltar", teclado, movimiento reducido y sin errores de consola
- [ ] Ajustes finales del entry: tiempos, contraste y limpieza de listeners y timers
- [ ] Pendientes del modal sin verificar: `prefers-reduced-motion` y cierre por click en el fondo
- [ ] Revisar el Hero a 390 px y 768 px: nombre, retícula, ajustes de cámara y medidor sin desbordes
- [ ] Revisar todas las secciones a 390 px y 768 px: Sobre mí, Proyectos, Skills y Contacto

**Hecho cuando:** entry, Hero y todas las secciones se leen y se usan completos en móvil y tablet, sin scroll horizontal.

### Fase 6 — Lun 23: Pulido
- [ ] Blog mínimo
- [ ] Traducción EN completa
- [ ] Accesibilidad y rendimiento
- [ ] Desinstalar `lucide-react` (no tiene imports). `motion` se conserva

### Fase 7 — Mar 24: Publicación
- [ ] Borrar la ruta temporal `/style`
- [ ] Despliegue en Vercel y dominio
- [ ] Metadatos / imagen para compartir (OG)
- [ ] QA final y publicar

## Criterios de listo para publicar

- [ ] Entry y Hero funcionan en desktop y móvil, con "Saltar" y movimiento reducido
- [ ] 4 proyectos con página de caso (rol, stack, qué hice, enlaces)
- [ ] Skills, Sobre mí con retrato, Contacto con borrador de correo y CV, y Footer funcional
- [ ] ES/EN completos
- [ ] `build`, `lint` y `tsc` limpios, sin errores de consola y legible a 390px
- [ ] Lighthouse de rendimiento y accesibilidad revisado por Fer
- [ ] Sin textos pendientes ni referencias a "Chaotic Nature"
- [ ] Desplegado en Vercel con metadatos y OG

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
- [x] CV en PDF (ES y EN), entregado el 4-dic-2026
- [ ] Texto corto de "Sobre mí" (se redacta con Claude a partir de preguntas)
- [x] Por proyecto: portada, `01.webp` y `02.webp`; `03.webp` descartado
- [x] Links de contacto: email, LinkedIn y GitHub, entregados el 4-dic-2026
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
| Fase 2 Capa 1b | Caja «IN USE» con cadena, lámpara con parpadeo, velo rojo y revelado por niebla 2D con «Revelar» accesible | feat: entry layer 1b, pull chain, in-use lamp and fog reveal |
| Fase 2b | Hero «El visor»: retícula, HUD, marcas de esquina, luz exploradora y ajustes de cámara | feat: viewfinder hero |
| Fase 2 Capa 1c | Caja «IN USE» empotrada, anillo de foco en el tirador y transición larga de revelado | feat: recessed in-use lamp, focus fix and long reveal transition |
| Fase 2c | Hero «El visor» centrado, nombre en una línea, desenfoque por letra, medidor fino y cuatro ajustes | feat: centered viewfinder hero with per-letter focus blur |
| Fase 2d | Orden de secciones y navegación, navbar centrado y ajustes de cámara más ligeros | feat: section order, centered navbar and lighter camera readouts |
| Fase 3 | Hoja de contactos con marcas de lápiz, lupa y páginas de caso ES/EN | feat: contact sheet projects section and case pages |
| Fase 3b | Negativo ampliado en modal con URL, foco atrapado y galería; escala reducida y links reales | feat: expanded negative project modal and tighter scale |
| Fase 3c | Película 35 mm, capturas completas, galería con portada, revelado GSAP y marcas de lápiz | feat: 35mm contact sheet, full captures and reveal transition |
| Fase 3d | Cinco fotogramas por tira, fugas iridiscentes y avance de película en el modal | feat: five-frame contact sheet and film advance transition |
| Fase 3e | Cuarto oscuro sin caja beige, película a sangre con fantasmas y avance de modal más legible | feat: dark safelight contact sheet and clearer film advance |
| Fase 3f | Zoom FLIP del fotograma al modal, fugas en bordes del viewport y lupa de 360 px | feat: flip zoom from contact frame into project modal |
| Fase 3g | Transición ligera con pre-decodificación y fugas con texturas WebP | feat: lightweight modal transition and textured light leaks |
| Fase 3h | Modal estable: la apertura ya no limpia la opacidad que lo dejaba invisible | face3e5 |
| Fase 3h | Sin captura `03.webp` en la convención de proyectos | a95471b |