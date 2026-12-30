# SPEC 01 — MVP visual: todas las pantallas del prototipo en Next.js

> **Estado:** Implementado
> **Depende de:** ninguna (parte del scaffold actual con `app/globals.css` y fuentes ya portados)
> **Fecha:** 2026-12-30
> **Objetivo:** Portar las cinco pantallas de `references/templates/` (biblioteca, detalle, reproductor, acceso y salón de la fama) a rutas reales del App Router, solo en su parte visual y sin implementar ningún juego.

---

## Por qué existe este spec

El prototipo vive como React 18 UMD con router por hash y `localStorage`. Este spec lo convierte en la base real de la app: rutas de Next, componentes tipados y datos mock. El resultado es el cascarón visual sobre el que después se montan juegos, persistencia y autenticación reales, cada uno en su propio spec.

---

## Alcance

**Dentro:**

- Layout global con `Nav` (con menú móvil) y footer, compartidos por todas las pantallas.
- Pantalla **Biblioteca** (`/`): hero, buscador por nombre, chips de categoría y grilla de tarjetas con efecto tilt y estado "NO HAY RESULTADOS".
- Pantalla **Detalle** (`/juegos/[id]`): portada, tags, descripción, métricas, botones y tabla "MEJORES PUNTUACIONES".
- Pantalla **Reproductor** (`/juegos/[id]/jugar`): HUD, marco CRT con arena decorativa, pausa y modal de fin de juego con guardado de puntaje. El puntaje sube con un contador aleatorio simulado, igual que el prototipo.
- Pantalla **Acceso** (`/acceso`): pestañas iniciar sesión / crear cuenta, "jugar como invitado" y botones sociales decorativos.
- Pantalla **Salón de la Fama** (`/salon`): pestañas por juego, podio, tabla y fila "TU MEJOR MARCA" si hay sesión.
- Datos mock tipados en `lib/data.ts` (`GAMES`, `CATS`, `seededScores`), portados de `data.jsx`.
- Sesión mock en `localStorage["av_user"]` y puntajes mock en `localStorage["av_scores"]`, como el prototipo.
- Página 404 para ids de juego inexistentes (el prototipo devolvía `null`).
- Todo el copy de la UI en español, idéntico al prototipo.

**Fuera de alcance (para otros specs):**

- Cualquier juego real (bucle de juego, canvas, controles, colisiones). La arena del reproductor es decorativa.
- Backend, base de datos, autenticación real, OAuth real (Google/GitHub son botones sin acción) y validación de credenciales.
- Leer `av_scores` para alimentar el salón o el detalle. Esos listados siguen siendo mock sembrados.
- API Routes / Route Handlers.
- Tests automatizados (el proyecto no tiene runner configurado).
- Rediseño o cambios visuales respecto al prototipo, e internacionalización.
- Contador de créditos funcional (`CRÉDITOS · 03` es texto fijo).

---

## Modelo de datos

```ts
// lib/data.ts
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type AccentColor = "cyan" | "magenta" | "yellow" | "green";

export type Game = {
  id: string;        // slug de la URL, p. ej. "bloque-buster"
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: string;     // clase CSS de portada, p. ej. "cover-bricks"
  color: AccentColor;
  best: number;
  plays: string;     // ya formateado, p. ej. "12.4K"
};

export type ScoreRow = { rank: number; name: string; score: number; date: string }; // date "DD/MM/2026"

export const GAMES: Game[];                       // los 8 juegos de data.jsx, sin cambios de contenido
export const CATS: ("TODOS" | Category)[];
export function seededScores(seed: number, count?: number): ScoreRow[]; // determinista, mismo algoritmo que data.jsx
```

```ts
// lib/session.ts (cliente)
export type SessionUser = { name: string };       // localStorage["av_user"], JSON; ausente = invitado
export type SavedScore = { game: string; score: number; name: string; at: number }; // localStorage["av_scores"], array JSON
```

Convenciones:

- `seededScores` debe devolver los mismos datos para la misma semilla en servidor y cliente (evita errores de hidratación).
- El nombre de usuario se guarda en mayúsculas y recortado a 10 caracteres, como en el prototipo.
- Números con `toLocaleString("es-ES")`.
- Las semillas se mantienen: detalle `id.length * 17 + 3` con 10 filas; salón `id.length * 23 + 7` con 12 filas.

---

## Plan de implementación

Cada paso deja la app compilando y navegable. Antes de escribir código de Next hay que leer la guía correspondiente en `node_modules/next/dist/docs/` (Cache Components, `params` asíncrono, Client Components).

1. **Datos.** Crear `lib/data.ts` con los tipos, `GAMES`, `CATS` y `seededScores` portados de `data.jsx`. Verificación: `npm run build` sin errores de tipos.
2. **Sesión mock.** Crear `lib/session.ts` y un `SessionProvider` cliente (`components/session-provider.tsx`) que lee `av_user` de `localStorage`, expone `user`, `login(user | null)`, `signOut()` y `saveScore(entry)`. Montarlo en `app/layout.tsx`. Verificación: la app sigue cargando sin warnings de hidratación.
3. **Layout global.** Crear `components/nav.tsx` (cliente: enlaces con `next/link`, estado activo por `usePathname`, panel móvil, botón de sesión) y `components/footer.tsx`. Actualizar `app/layout.tsx` para renderizar `Nav`, `<main className="av-main">` y el footer. Verificación: el nav aparece con la estética del prototipo en `/`.
4. **Biblioteca.** Reemplazar `app/page.tsx` por el hero y `components/library.tsx` (cliente: búsqueda, chips, estado vacío) con `components/game-card.tsx` (tilt, navega a `/juegos/[id]`). Verificación: filtrar por texto y categoría funciona y las tarjetas enlazan al detalle.
5. **Detalle.** Crear `app/juegos/[id]/page.tsx` con `await params`, `notFound()` si el id no existe y la tabla de puntajes sembrada. Botones a `/juegos/[id]/jugar` y `/`. Verificación: `/juegos/caida` se ve igual que el prototipo y `/juegos/xyz` muestra 404.
6. **Reproductor.** Crear `app/juegos/[id]/jugar/page.tsx` y `components/game-player.tsx` (cliente: HUD, CRT, pausa, puntaje simulado, nivel, modal de fin, guardado vía `saveScore`, "jugar de nuevo", "salir" hacia el detalle, "volver al vault" hacia `/`). Verificación: la partida simulada puntúa, pausa, termina y guarda.
7. **Acceso.** Crear `app/acceso/page.tsx` y `components/auth-form.tsx` (cliente: pestañas, formulario, invitado, botones sociales decorativos). Al enviar llama `login` y redirige a `/` con `router.push`. Verificación: entrar muestra el nombre en el nav; "invitado" limpia la sesión.
8. **Salón de la Fama.** Crear `app/salon/page.tsx` y `components/hall-of-fame.tsx` (cliente: pestañas por juego, podio, tabla animada, fila "TU MEJOR MARCA" con sesión). Verificación: cambiar de pestaña cambia el podio y la tabla.
9. **Limpieza.** Eliminar los restos del scaffold (`public/next.svg` y demás assets sin uso), actualizar `CLAUDE.md` (las pantallas ya están portadas y `globals.css` ya contiene el sistema de diseño) y ejecutar `npm run lint` y `npm run build`.

---

## Criterios de aceptación

- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] `/` muestra las 8 tarjetas de `GAMES` con el hero "ARCADE VAULT".
- [ ] Escribir "caí" en el buscador deja solo la tarjeta CAÍDA y una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Pulsar el chip SHOOTER muestra exactamente INVASORES y ROCAS.
- [ ] Pulsar una tarjeta o su botón JUGAR navega a `/juegos/[id]` del juego correspondiente.
- [ ] `/juegos/[id]` muestra tags, descripción, partidas, mejor global, dificultad y 10 filas de puntajes con las tres primeras resaltadas.
- [ ] `/juegos/no-existe` muestra una página 404.
- [ ] "JUGAR AHORA" lleva a `/juegos/[id]/jugar` y "VOLVER AL VAULT" lleva a `/`.
- [ ] En el reproductor el puntaje aumenta mientras no hay pausa y se detiene con PAUSA, que muestra el overlay "EN PAUSA".
- [ ] Pulsar FIN abre el modal con la puntuación final y GUARDAR PUNTUACIÓN muestra "PUNTUACIÓN GUARDADA_" y agrega una entrada a `localStorage["av_scores"]`.
- [ ] JUGAR DE NUEVO reinicia puntaje, vidas y nivel a 0, 3 y 1.
- [ ] SALIR del reproductor lleva a `/juegos/[id]`.
- [ ] `/acceso` alterna entre INICIAR SESIÓN y CREAR CUENTA, y la segunda pestaña muestra el campo de correo.
- [ ] Enviar el formulario guarda `av_user`, redirige a `/` y el nav muestra el nombre en mayúsculas (máx. 10 caracteres).
- [ ] Pulsar el nombre en el nav cierra la sesión y vuelve a mostrar "Iniciar Sesión".
- [ ] La sesión persiste tras recargar la página.
- [ ] `/salon` muestra podio y tabla de 12 filas, y cambiar de pestaña actualiza ambos.
- [ ] La fila "TU MEJOR MARCA" aparece solo con sesión iniciada.
- [ ] El enlace activo del nav es correcto en `/`, `/juegos/*` y `/salon`.
- [ ] En ancho móvil el botón `≡` abre y cierra el panel lateral.
- [ ] La consola del navegador no muestra errores ni warnings de hidratación en ninguna de las cinco rutas.
- [ ] No existe código de ningún juego (sin canvas ni bucle de juego).

---

## Decisiones tomadas y descartadas

- **Sí:** rutas en español `/`, `/juegos/[id]`, `/juegos/[id]/jugar`, `/acceso`, `/salon`. Coinciden con el copy de la UI. **No:** nombres en inglés.
- **Sí:** datos mock en un módulo TS (`lib/data.ts`). Es lo más simple y reemplazable. **No:** Route Handlers mock, que añaden superficie sin valor visual.
- **Sí:** reproductor portado tal cual, con puntaje simulado. Permite validar HUD, pausa y modal, y deja el hueco para montar un juego real. **No:** versión estática ni placeholder "PRÓXIMAMENTE".
- **Sí:** sesión y puntajes mock en `localStorage`, con las mismas claves del prototipo (`av_user`, `av_scores`). **No:** estado solo en memoria (se pierde al recargar). **No:** backend real, que merece su propio spec.
- **Sí:** reutilizar `app/globals.css` existente como fuente visual, sin reescribirlo a Tailwind. **No:** migrar clases del prototipo a utilidades de Tailwind.
- **Sí:** el detalle responde 404 para ids inexistentes con `notFound()`. El prototipo devolvía `null`, lo que dejaba una pantalla vacía.
- **Sí:** solo los componentes con estado o efectos son Client Components. Detalle y páginas contenedoras se mantienen como Server Components.
- **No:** leer `av_scores` en el detalle o el salón. Los puntajes guardados todavía no se muestran en listados, a la espera del spec de persistencia real.

---

## Riesgos identificados

| Riesgo | Mitigación |
| ------ | ---------- |
| `cacheComponents: true` y `partialPrefetching: true` cambian cómo se acceden `params` y datos dinámicos. | Leer la guía en `node_modules/next/dist/docs/` antes del paso 5. Si hace falta, usar `generateStaticParams` con los ids de `GAMES` o envolver en `Suspense`. |
| Leer `localStorage` en el primer render causa errores de hidratación. | `SessionProvider` inicia con `user = null` y carga `av_user` en un efecto o con `useSyncExternalStore`. El nav no pinta el nombre hasta estar hidratado. |
| `localStorage` bloqueado o corrupto (modo privado, JSON inválido). | Envolver lecturas y escrituras en `try/catch`, como el prototipo. La app sigue como invitado. |
| `seededScores` difiere entre servidor y cliente. | Función pura y determinista, sin `Math.random` ni `Date`. |
| `html, body, #root { height: 100% }` en `globals.css` junto con el nuevo layout puede romper el scroll. | Comprobar visualmente cada ruta en el paso 3 y ajustar solo lo necesario. |

---

## Qué **no** entra en este spec

- Ningún juego jugable (ni siquiera uno de prueba).
- Backend, base de datos o autenticación real.
- Puntajes reales en detalle y salón.
- Tests automatizados.
- Cambios de diseño sobre el prototipo.

Cada uno de ellos, si se aborda, va en su propio spec.
