# SPEC 02 — Home (landing) en `/` y biblioteca en `/biblioteca`

> **Estado:** aprobado
> **Depende de:** SPEC 01
> **Fecha:** 2026-12-31
> **Objetivo:** Añadir la landing "Inicio" del prototipo `references/templates/home-about/` como nueva página `/` y mover la biblioteca actual a `/biblioteca`.

---

## Por qué existe este spec

El prototipo `home-about/` separa "Inicio" (landing con hero, ventajas, vista previa de juegos, estadísticas, actividad, precios y CTA final) de "Biblioteca". SPEC 01 dejó la biblioteca en `/`, así que este spec cambia el significado de la ruta raíz y obliga a revisar todos los enlaces que hoy usan `/` como "volver a la biblioteca".

---

## Alcance

**Dentro:**

- Nueva página `/` (`app/page.tsx`) con las secciones del prototipo (`home.jsx`):
  - Hero con siluetas flotantes, eyebrow "INSERTA UNA MONEDA_", título en tres líneas, subtítulo, CTAs y "DESLIZA".
  - `// 01` ¿POR QUÉ ARCADE VAULT? (4 tarjetas con icono pixel).
  - `// 02` JUEGOS DISPONIBLES AHORA (6 mini tarjetas + "VER TODOS LOS JUEGOS →").
  - Bloque de estadísticas (3 cifras).
  - `// 03` ACTIVIDAD EN VIVO (últimas puntuaciones y top jugadores de hoy).
  - `// 04` PRECIOS (plan único, 3 preguntas frecuentes).
  - CTA final "¿LISTO PARA JUGAR?".
- Mover la biblioteca (`Library`) a `app/biblioteca/page.tsx` (`/biblioteca`).
- Enlace "Inicio" en el nav (escritorio y panel móvil) hacia `/`; "Biblioteca" pasa a apuntar a `/biblioteca`.
- Actualizar todos los enlaces que significaban "ir a la biblioteca" (`/` → `/biblioteca`): detalle, reproductor, salón y "VER TODOS LOS JUEGOS".
- Componente cliente `Reveal` reutilizable (efecto `.reveal` → `.in` con `IntersectionObserver`).
- Las mini tarjetas enlazan a `/juegos/[id]` con `next/link`; "CREAR CUENTA" y "EMPEZAR GRATIS" enlazan a `/acceso`; "EXPLORAR JUEGOS", "VER TODOS LOS JUEGOS" e "INSERTAR MONEDA" a `/biblioteca`; "VER SALÓN →" a `/salon`.
- Datos mock estáticos y tipados en `lib/data.ts` para características, estadísticas, actividad reciente, top del día y preguntas frecuentes.
- Estilos nuevos de la home portados a `app/globals.css` (solo el diff respecto al prototipo, sin Tailwind).
- Quitar el hero `av-hero` ("ARCADE VAULT / INSERTA UNA MONEDA PARA JUGAR") de la biblioteca, porque pasa a la landing.
- Todo el copy en español, idéntico al prototipo.

**Fuera de alcance (para otros specs):**

- Pantalla Acerca de y formulario de contacto (`about.jsx`), y el enlace "Acerca de" del nav. Sus estilos (`.about-*`, `.contact-*`, `.terminal-success`) tampoco se portan.
- Datos reales: la actividad en vivo, el top del día y las estadísticas son texto fijo. No se leen de `av_scores`, ni de backend.
- Tiempos relativos reales ("hace 2 min" queda literal).
- Registro o pago real: "EMPEZAR GRATIS" solo navega a `/acceso`.
- Cambios visuales sobre el prototipo y rediseños.
- Tests automatizados (el proyecto no tiene runner).

---

## Modelo de datos

```ts
// lib/data.ts (nuevos exports; todo constante y determinista, sin Date ni Math.random)
export type HomeFeature = {
  icon: "GAMEPAD" | "FREE" | "TROPHY" | "ROCKET";
  title: string;
  desc: string;
  color: AccentColor;
};

export type HomeStat = { n: string; unit: string; sub: string };

export type RecentScore = {
  player: string;
  game: string;       // nombre visible, p. ej. "Caída"
  score: number;
  ago: string;        // texto literal, p. ej. "hace 2 min"
  color: AccentColor;
};

export type TopPlayer = { rank: number; player: string; score: number };

export type FaqItem = { q: string; a: string };

export const HOME_FEATURES: HomeFeature[];     // 4 elementos
export const HOME_STATS: HomeStat[];           // 3 elementos
export const RECENT_SCORES: RecentScore[];     // 7 elementos
export const TOP_TODAY: TopPlayer[];           // 5 elementos
export const HOME_FAQ: FaqItem[];              // 3 elementos
```

Convenciones:

- Contenido idéntico al de `home.jsx`.
- Las mini tarjetas usan `GAMES.slice(0, 6)` (ya existente).
- Números con `toLocaleString("es-ES")`, como en SPEC 01.
- Barras del top: ancho `100 - i * 16` por ciento, como el prototipo.

---

## Plan de implementación

Cada paso deja la app compilando y navegable. Antes de escribir código de Next se lee la guía correspondiente en `node_modules/next/dist/docs/`. La UI se diseña siguiendo `/frontend-design`, manteniendo la estética del prototipo.

1. **Mover la biblioteca.** Crear `app/biblioteca/page.tsx` con `<Library />` (sin el `av-hero`). Todavía no se toca `/`. Verificación: `/biblioteca` filtra por texto y categoría.
2. **Enlaces y nav.** Cambiar a `/biblioteca` los enlaces "volver a la biblioteca" en `app/juegos/[id]/page.tsx`, `components/game-player.tsx` y `components/hall-of-fame.tsx`. En `components/nav.tsx` añadir "Inicio" (activo solo en `/`) y apuntar "Biblioteca" a `/biblioteca` (activo en `/biblioteca` y `/juegos/*`), en escritorio y panel móvil. El logo sigue yendo a `/`. Verificación: el enlace activo es correcto en `/`, `/biblioteca`, `/juegos/*` y `/salon`.
3. **Datos.** Añadir a `lib/data.ts` los tipos y constantes del modelo de datos. Verificación: `npm run build` sin errores de tipos.
4. **Estilos.** Copiar a `app/globals.css` los bloques nuevos de `references/templates/home-about/styles.css` de la home (`.home`, `.home-hero`, `.home-silos`, `.feature-*`, `.mini-*`, `.stat-*`, `.activity-*`, `.ticker`, `.top-*`, `.pricing-*`, `.price-card`, `.faq-*`, `.home-final`, `.section-*`, `.reveal`) y sus media queries. No copiar los bloques `.about-*` ni `.contact-*`. No tocar las variables de fuente ya adaptadas a `next/font` (`--pixel`, `--mono`). Verificación: la app compila y las demás pantallas no cambian visualmente.
5. **`Reveal`.** Crear `components/reveal.tsx` (cliente): envuelve a sus hijos en un elemento con clase `reveal`, añade `in` al entrar en viewport con umbral 0.12 y deja de observar. Si el usuario prefiere movimiento reducido o no hay `IntersectionObserver`, muestra el contenido de inmediato. Verificación: una sección de prueba aparece al hacer scroll.
6. **Piezas de la home.** Crear en `components/home/`: `floating-silhouettes.tsx`, `feature-icon.tsx`, `mini-card.tsx` (con `next/link`) y los bloques de sección como Server Components. Solo `Reveal` es cliente. Verificación: cada sección se ve como en el prototipo.
7. **Página `/`.** Reemplazar `app/page.tsx` por la landing que compone las secciones y usa `Reveal`, con los CTAs y enlaces descritos en el alcance. Verificación: todos los enlaces llevan a la ruta indicada.
8. **Limpieza.** Actualizar `CLAUDE.md` (rutas: `/` landing, `/biblioteca` biblioteca; referencia `home-about/`), y ejecutar `npm run lint` y `npm run build`.

---

## Criterios de aceptación

- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] `/` muestra el hero con el título "EL ARCADE / CLÁSICO ESTÁ / DE VUELTA" y las 8 siluetas decorativas.
- [ ] "EXPLORAR JUEGOS" lleva a `/biblioteca` y "CREAR CUENTA" a `/acceso`.
- [ ] La sección `// 01` muestra 4 tarjetas, cada una con su icono y color.
- [ ] La sección `// 02` muestra exactamente 6 mini tarjetas, las seis primeras de `GAMES`, y cada una lleva a `/juegos/[id]` de su juego.
- [ ] "VER TODOS LOS JUEGOS →" lleva a `/biblioteca`.
- [ ] El bloque de estadísticas muestra "12+", "MILES" y "GLOBAL".
- [ ] "ÚLTIMAS PUNTUACIONES" muestra 7 filas y "TOP JUGADORES · HOY" muestra 5, con las tres primeras resaltadas.
- [ ] "VER SALÓN →" lleva a `/salon`.
- [ ] La sección de precios muestra "$0 / SIEMPRE", 6 ventajas y 3 preguntas frecuentes, y "EMPEZAR GRATIS →" lleva a `/acceso`.
- [ ] "INSERTAR MONEDA →" lleva a `/biblioteca`.
- [ ] Las secciones con `Reveal` aparecen al hacer scroll y se muestran sin animación con `prefers-reduced-motion: reduce`.
- [ ] `/biblioteca` muestra las 8 tarjetas y conserva buscador, chips y estado "NO HAY RESULTADOS", sin el hero "ARCADE VAULT".
- [ ] El nav muestra "Inicio" y "Biblioteca" en escritorio y en el panel móvil, y no muestra "Acerca de".
- [ ] El enlace activo es "Inicio" solo en `/`, "Biblioteca" en `/biblioteca` y `/juegos/*`, y "Salón de la Fama" en `/salon`.
- [ ] Los botones "VOLVER AL VAULT" y equivalentes de detalle, reproductor y salón llevan a `/biblioteca`.
- [ ] La landing se ve sin desbordes horizontales a 375 px de ancho.
- [ ] La consola no muestra errores ni warnings de hidratación en `/` ni en `/biblioteca`.
- [ ] No existen rutas ni estilos de Acerca de/Contacto.

---

## Decisiones tomadas y descartadas

- **Sí:** landing en `/` y biblioteca en `/biblioteca`. Coincide con el nav del prototipo (Inicio/Biblioteca separados). **No:** dejar la biblioteca bajo el hero en `/`, porque "Inicio" y "Biblioteca" apuntarían a lo mismo. **No:** `/juegos` para el listado.
- **Sí:** dejar fuera Acerca de y Contacto, y quitar su enlace del nav. Evita un enlace muerto y mantiene este spec pequeño. **No:** incluirlos con formulario simulado; van en un spec 03.
- **Sí:** datos de actividad, estadísticas y FAQ como constantes tipadas en `lib/data.ts`, con el mismo contenido del prototipo. Son deterministas y evitan problemas de hidratación. **No:** derivarlos de `GAMES`/`seededScores`, que cambiaría el contenido. **No:** dejarlos inline en componentes.
- **Sí:** `Reveal` como único Client Component nuevo; el resto de la home son Server Components, igual que el criterio de SPEC 01.
- **Sí:** copiar solo el diff de estilos de la home a `globals.css`, sin Tailwind y sin reescribir. **No:** reemplazar `globals.css` por el `styles.css` del prototipo, porque pisaría las variables de fuente de `next/font`.
- **Sí:** quitar el `av-hero` de la biblioteca, ya que el hero pasa a la landing. Decisión a revisar: `/biblioteca` queda sin hero, empezando directamente por el buscador y los chips. **No:** duplicar el hero en ambas páginas.
- **Sí:** mini tarjetas, CTAs y "VER SALÓN" con `next/link`, en lugar de `onClick` con `navigate`.

---

## Riesgos identificados

| Riesgo | Mitigación |
| ------ | ---------- |
| Quedan enlaces `href="/"` que debían ir a la biblioteca. | Buscar `href="/"` y `push("/")` con grep y revisar uno por uno. El login redirige a `/` a propósito (SPEC 01), a confirmar en revisión. |
| `.reveal` deja contenido invisible (`opacity: 0`) si falla JS o el observer. | `Reveal` muestra el contenido de inmediato sin `IntersectionObserver` o con movimiento reducido. |
| `min-height: calc(100vh - 60px)` del hero choca con el layout y `height: 100%` de `globals.css`. | Comprobar visualmente `/` en el paso 7 y ajustar solo lo necesario. |
| Con `cacheComponents` los hijos de `Reveal` pueden afectar el prerender. | Leer la guía de Cache Components antes del paso 5; `Reveal` no accede a datos dinámicos. |
| Estilos copiados pisan reglas existentes (`.section-*`, `.kicker`). | Hacer diff por selector antes de pegar; no duplicar reglas ya presentes. |

---

## Qué **no** entra en este spec

- Acerca de, Contacto y su enlace en el nav.
- Datos reales o en vivo en la landing.
- Backend, pagos o registro real.
- Cambios de diseño sobre el prototipo.
- Tests automatizados.
- Desborde horizontal del nav a 375 px (pendiente para el spec 03): el botón hamburguesa sobresale y la página mide 403 px de ancho en `/`, `/biblioteca` y el resto. Ya ocurre antes de este spec (la referencia `home-about/` también se desborda, 396 px). Las secciones de la landing caben en 375 px.
- Glifos `→`, `▶` y `▼` con fuente de respaldo distinta a la referencia, porque `next/font` carga Press Start 2P solo con el subset `latin`. Es cosmético.

Cada uno de ellos, si se aborda, va en su propio spec.

---

## Registro de implementación

Rama: `spec-02-home-landing`. Implementado paso a paso, con revisión del diff tras cada paso y sin commits automáticos (`AutoCommitSteps: false`).

### Pasos

1. **Biblioteca movida.** Nuevo `app/biblioteca/page.tsx` con `<Library />`, sin el `av-hero`. `app/page.tsx` no se tocó hasta el paso 7.
2. **Enlaces y nav.** `/` pasa a `/biblioteca` en `app/juegos/[id]/page.tsx`, `components/hall-of-fame.tsx` y `components/game-player.tsx`. En `components/nav.tsx` se añade "Inicio" (activo solo en `/`) y "Biblioteca" apunta a `/biblioteca` (activa en `/biblioteca` y `/juegos/*`), en escritorio y panel móvil. El logo sigue yendo a `/`.
3. **Datos.** `lib/data.ts` recibe los tipos `HomeFeature`, `HomeStat`, `RecentScore`, `TopPlayer`, `FaqItem` y las constantes `HOME_FEATURES` (4), `HOME_STATS` (3), `RECENT_SCORES` (7), `TOP_TODAY` (5), `HOME_FAQ` (3), con el contenido de `home.jsx`.
4. **Estilos.** `app/globals.css` recibe los bloques de la home, actividad y precios copiados de `references/templates/home-about/styles.css`. No se copió `.about-*`, `.contact-*` ni `.terminal-success`, y no se tocaron las variables de fuente.
5. **`Reveal`.** `components/reveal.tsx` (Client Component): clase `reveal`, añade `in` con `IntersectionObserver` (umbral 0.12) y deja de observar. Con `prefers-reduced-motion` o sin `IntersectionObserver` muestra el contenido de inmediato. Usa `classList`, no estado, para que no haya diferencias de hidratación. Acepta `className` y `as`.
6. **Piezas de la home.** `components/home/`: `floating-silhouettes`, `feature-icon`, `mini-card` (con `next/link`), `section-head`, `hero-section`, `features-section`, `games-section`, `stats-section`, `activity-section`, `pricing-section` y `final-cta-section`. Todos son Server Components y devuelven solo su contenido interno.
7. **Página `/`.** `app/page.tsx` compone las secciones y las envuelve en `<Reveal>` (`home-section`, `home-stats`, `home-final`).
8. **Limpieza.** `CLAUDE.md` actualizado (rutas, `components/home/`, `reveal`, referencia `home-about/`). `npm run lint` y `npm run build` sin errores.

### Desvíos respecto al plan

- Se omitieron `.live-led` y `@keyframes pulse-led` del prototipo: `home.jsx` no los usa.
- Se añadió al final de `globals.css` una regla `@media (prefers-reduced-motion: reduce)` que deja `.reveal` visible y sin transición, para cumplir el criterio de movimiento reducido (la transición CSS seguiría animando aunque `Reveal` añada `in` al instante).
- `RECENT_SCORES` conserva el orden del prototipo (ARKADYA, 7.820, antes que CYBER_LU, 18.900), porque el spec pide contenido idéntico.
- Los botones del prototipo (`onClick` con `navigate`) son `next/link` con clase `btn`.

### Verificación

- `npx tsc --noEmit`, `npm run lint` y `npm run build`: sin errores ni warnings. `/` y `/biblioteca` se prerenderizan como estáticas.
- HTML servido (`curl`): 8 siluetas, 6 mini tarjetas hacia `/juegos/[id]`, 7 filas de puntuaciones, 5 del top, 3 FAQ, 4 tarjetas de ventajas y 6 secciones `reveal`. Enlaces a `/biblioteca`, `/acceso` y `/salon` correctos.
- Playwright (build de producción, referencia servida por HTTP):
  - A 1440 px la landing y la referencia miden lo mismo (1440×3909) y coinciden sección por sección. La comparación fue visual, sin diff de píxeles. Capturas en `.playwright-mcp/ref-1440.png` e `.playwright-mcp/impl-1440.png`.
  - Sin errores ni warnings en la consola de `/`.
  - `Reveal` empieza con 0 de 6 secciones visibles y las activa al hacer scroll.
  - Con movimiento reducido las 6 salen con `in`, opacidad 1 y transición 0 s.
  - A 375 px las secciones de la landing no desbordan. La página sí mide 403 px por el nav (ver "Qué no entra").

### Pendiente de revisión humana

- Criterio "Sin desbordes horizontales a 375 px": no se cumple en página completa por el nav, que ya se desbordaba antes de este spec. Decidir si se reformula o se deja para el spec 03.
- Estado activo del nav en `/biblioteca`, `/juegos/*` y `/salon`, y los enlaces "VOLVER AL VAULT" de detalle, reproductor y salón: solo comprobados con typecheck y lectura del código.
- `components/auth-form.tsx` hace `router.push("/")` tras login o registro, que ahora lleva a la landing y no a la biblioteca. El spec lo deja "a confirmar en revisión". No se cambió.
- Actualizar el estado del spec a "Implementado" y hacer el commit final (no se ha hecho ningún commit).
