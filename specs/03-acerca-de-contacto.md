# SPEC 03 — Acerca de y formulario de contacto con Resend en `/acerca-de`

> **Estado:** aprobado
> **Depende de:** SPEC 01, SPEC 02
> **Fecha:** 2026-12-31
> **Objetivo:** Portar la pantalla Acerca de / Contacto de `references/templates/home-about/about.jsx` a la ruta `/acerca-de` y hacer que su formulario envíe un correo real al equipo mediante Resend desde una Server Action.

---

## Por qué existe este spec

SPEC 02 dejó fuera Acerca de y Contacto para mantenerse pequeño y quitó el enlace "Acerca de" del nav. Este spec los incorpora y, a diferencia del resto de la app (todo mock), introduce el primer código de servidor con efectos reales: un envío de correo con una clave secreta. Por eso se documentan con detalle la validación, las variables de entorno y el manejo de errores.

---

## Alcance

**Dentro:**

- Nueva ruta `/acerca-de` (`app/acerca-de/page.tsx`), Server Component, con el contenido de `about.jsx`:
  - Sección "ACERCA DE": kicker "▸ ACERCA DE", título "ACERCA DE ARCADE VAULT", párrafo de misión y 3 destacados con icono pixel (corazón magenta, navegador cian, planta verde).
  - Divisor decorativo con barras y 24 píxeles animados.
  - Sección "CONTACTO": kicker "▸ CONTACTO", título "CONTÁCTANOS", texto, 3 indicadores ("RESPUESTA EN 24-48H", "SUGERENCIAS BIENVENIDAS", "SIN SPAM, JAMÁS") y el formulario.
- Formulario `components/contact-form.tsx` (Client Component) con campos NOMBRE, CORREO ELECTRÓNICO y MENSAJE, botón "▶ ENVIAR MENSAJE" y panel de éxito estilo terminal "VAULT-OS // TERMINAL" con botón "ENVIAR OTRO MENSAJE".
- Server Action `sendContactMessage` en `app/acerca-de/actions.ts` (`"use server"`) que valida en servidor y envía el correo con el paquete oficial `resend`.
- Un único correo: aviso al equipo, con `reply-to` el correo del visitante. No hay correo de confirmación al visitante.
- Protección contra abuso: campo honeypot oculto y validación de formato y longitud en servidor.
- Estados del formulario: reposo, enviando (botón deshabilitado con "ENVIANDO…"), error de campo (mensaje bajo el input y `shake`), error de envío (línea `[ERROR]` estilo terminal, conserva lo escrito) y éxito.
- Enlace "Acerca de" en el nav (escritorio y panel móvil), activo en `/acerca-de`.
- Componente `Reveal` (SPEC 02) para las secciones con efecto de entrada, en lugar del `IntersectionObserver` manual del prototipo.
- Estilos `.about-*`, `.contact-*`, `.highlight*`, `.hl-*`, `.terminal-success` y afines copiados a `app/globals.css` desde `references/templates/home-about/styles.css`.
- Variables de entorno `RESEND_API_KEY`, `CONTACT_TO_EMAIL` y `CONTACT_FROM_EMAIL` en `.env.local` (ya ignorado por git) y un archivo `.env.example` sin secretos.
- Todo el copy en español, idéntico al prototipo.

**Fuera de alcance (para otros specs):**

- Correo de confirmación al visitante.
- Dominio propio verificado en Resend. Mientras no exista, `CONTACT_FROM_EMAIL` vale `onboarding@resend.dev` y `CONTACT_TO_EMAIL` debe ser el correo de la cuenta de Resend.
- CAPTCHA (Turnstile, reCAPTCHA) y límite de envíos por IP o por sesión.
- Guardar los mensajes en base de datos o en `localStorage`.
- Plantillas de correo con React Email; el correo es texto plano más un HTML mínimo.
- Enlace "Acerca de" en el footer.
- Desborde horizontal del nav a 375 px (sigue pendiente de SPEC 02).
- Tests automatizados (el proyecto no tiene runner).

---

## Modelo de datos

```ts
// app/acerca-de/actions.ts
export type ContactField = "name" | "email" | "message";

export type ContactState =
  | { status: "idle" }
  | { status: "success"; name: string }
  | {
      status: "error";
      fieldErrors?: Partial<Record<ContactField, string>>; // mensaje en español por campo
      formError?: string;                                  // fallo de envío, p. ej. "NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO."
      values?: { name: string; email: string; message: string }; // para no perder lo escrito
    };

export async function sendContactMessage(
  prev: ContactState,
  formData: FormData,
): Promise<ContactState>;
```

Campos del `FormData`: `name`, `email`, `message` y el honeypot `website` (debe llegar vacío).

Reglas de validación (se aplican en servidor; el cliente solo usa `required` y `type="email"` nativos):

- `name`: obligatorio, tras `trim()` entre 1 y 60 caracteres.
- `email`: obligatorio, formato de correo válido, máximo 120 caracteres.
- `message`: obligatorio, tras `trim()` entre 1 y 2000 caracteres.
- `website` no vacío: se responde `success` sin enviar nada, para no dar pistas a los bots.

Variables de entorno (solo servidor, sin prefijo `NEXT_PUBLIC_`):

```
RESEND_API_KEY=       # clave de Resend
CONTACT_TO_EMAIL=     # bandeja que recibe los mensajes
CONTACT_FROM_EMAIL=   # por defecto "Arcade Vault <onboarding@resend.dev>"
```

Convenciones:

- Asunto del correo: `[Arcade Vault] Mensaje de {nombre}`.
- Los valores del visitante se escapan antes de entrar al HTML del correo, y los saltos de línea del mensaje se conservan.
- El nombre del visitante no se interpola en cabeceras (el `reply-to` usa solo el correo validado).
- El saludo del panel de éxito usa el nombre en mayúsculas, como el prototipo.
- Esta feature no cambia `lib/data.ts` ni `localStorage`.

---

## Plan de implementación

Cada paso deja la app compilando y navegable. Antes de escribir código de Next se leen las guías correspondientes en `node_modules/next/dist/docs/` (Server Actions / `"use server"`, `useActionState`, Cache Components y variables de entorno). La UI se diseña siguiendo `/frontend-design`, manteniendo la estética del prototipo.

1. **Dependencia y entorno.** Instalar `resend` con npm. Crear `.env.example` con las tres variables sin valores y documentarlas en `README.md`. Verificación: `npm run build` sin errores y `.env.local` sigue ignorado por git.
2. **Estilos.** Copiar a `app/globals.css` los bloques `.about-*`, `.contact-*`, `.highlight*`, `.hl-*`, `.terminal-success` (con `.term-*`, `.dot`, `.line`, `.prompt`, `.caret`) y sus media queries desde `references/templates/home-about/styles.css`. Hacer diff por selector y no duplicar reglas existentes (`.field`, `.kicker`, `.shake`). Comprobar que `@keyframes shake` existe. Verificación: la app compila y las demás pantallas no cambian.
3. **Piezas estáticas.** Crear `components/about/highlight-icon.tsx` (iconos `HEART`, `BROWSER`, `PLANT` portados de `HighlightIcon`) y `components/about/about-hero.tsx` con misión y destacados. Verificación: se renderizan los 3 destacados con su color.
4. **Página sin formulario.** Crear `app/acerca-de/page.tsx` que compone hero, divisor y sección de contacto (columna de texto y tips), con `Reveal`. Verificación: `/acerca-de` se ve como el prototipo salvo el formulario.
5. **Server Action.** Crear `app/acerca-de/actions.ts`: valida con las reglas del modelo, trata el honeypot, lee las variables de entorno, envía con `resend.emails.send` y devuelve `ContactState`. Si falta `RESEND_API_KEY`, `CONTACT_TO_EMAIL` o `CONTACT_FROM_EMAIL`, o si Resend devuelve `error`, responde con `formError` y registra el motivo solo en el log del servidor (sin filtrar la clave ni el detalle al cliente). Verificación: llamada manual con un envío válido llega a la bandeja y con datos inválidos devuelve `fieldErrors`.
6. **Formulario.** Crear `components/contact-form.tsx` (Client Component con `useActionState`): errores bajo cada input, `shake` al fallar, botón "ENVIANDO…" mientras `pending`, honeypot oculto (fuera de pantalla, `tabIndex={-1}`, `autoComplete="off"`, `aria-hidden`), panel terminal de éxito y línea `[ERROR]` en fallo de envío. "ENVIAR OTRO MENSAJE" restablece el formulario. Montarlo en la página. Verificación: el flujo completo funciona en `npm run dev` con una clave real.
7. **Nav.** Añadir "Acerca de" a `components/nav.tsx` (escritorio y panel móvil), activo solo en `/acerca-de`. Verificación: el enlace activo es correcto en `/`, `/biblioteca`, `/acerca-de` y `/salon`.
8. **Limpieza.** Actualizar `CLAUDE.md` (ruta `/acerca-de`, Server Action, variables de entorno; quitar "The About/Contact screen is not ported yet"), y ejecutar `npm run lint` y `npm run build`.

---

## Criterios de aceptación

- [ ] `npm run lint` y `npm run build` terminan sin errores.
- [ ] `/acerca-de` muestra "ACERCA DE ARCADE VAULT", el párrafo de misión y los 3 destacados con su icono y color.
- [ ] `/acerca-de` muestra "CONTÁCTANOS", los 3 indicadores y el formulario con NOMBRE, CORREO ELECTRÓNICO y MENSAJE.
- [ ] El nav muestra "Inicio", "Biblioteca" y "Acerca de" en escritorio y en el panel móvil, y "Acerca de" es el único activo en `/acerca-de`.
- [ ] Con las tres variables de entorno configuradas, enviar un formulario válido entrega un correo a `CONTACT_TO_EMAIL` con asunto `[Arcade Vault] Mensaje de {nombre}`, el mensaje completo y `reply-to` igual al correo del visitante.
- [ ] Tras un envío correcto el formulario se sustituye por el panel "VAULT-OS // TERMINAL" con "MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, {NOMBRE EN MAYÚSCULAS}."
- [ ] "ENVIAR OTRO MENSAJE" vuelve al formulario con los tres campos vacíos.
- [ ] Mientras se envía, el botón está deshabilitado y muestra "ENVIANDO…".
- [ ] Un campo vacío, un correo sin formato válido o un mensaje de más de 2000 caracteres no envía correo, muestra el error bajo ese campo en español y aplica `shake`.
- [ ] Las mismas validaciones se aplican en servidor: una petición directa con campos inválidos no envía correo.
- [ ] Un envío con el campo `website` relleno no genera ningún correo y devuelve éxito.
- [ ] Si Resend falla o falta una variable de entorno, se muestra una línea `[ERROR]` en el formulario, lo escrito se conserva y el cliente no recibe la clave ni el detalle técnico.
- [ ] `RESEND_API_KEY` no aparece en el HTML, en los bundles de cliente ni en la respuesta de la acción.
- [ ] Un mensaje con `<script>` o saltos de línea llega escapado y con los saltos conservados.
- [ ] Las secciones con `Reveal` aparecen al hacer scroll y se muestran sin animación con `prefers-reduced-motion: reduce`.
- [ ] Las secciones de `/acerca-de` no desbordan horizontalmente a 375 px.
- [ ] La consola no muestra errores ni warnings de hidratación en `/acerca-de`.
- [ ] `.env.local` no está en git y `.env.example` existe sin secretos.

---

## Decisiones tomadas y descartadas

- **Sí:** ruta `/acerca-de`, coherente con el resto de rutas en español (`/biblioteca`, `/acceso`, `/salon`). **No:** `/about` ni `/contacto` por separado; el prototipo une ambas en una pantalla.
- **Sí:** Server Action con `useActionState`. Menos superficie que un endpoint público y la clave nunca sale del servidor. **No:** Route Handler `POST /api/contacto`, que solo compensa si otro cliente lo consume.
- **Sí:** un único correo de aviso al equipo con `reply-to` del visitante. Coincide con el prototipo y evita que el formulario funcione como relay de correo a terceros. **No:** correo de confirmación al visitante; requiere dominio verificado y abre riesgo de abuso.
- **Sí:** remitente y destino por variables de entorno, con `onboarding@resend.dev` por defecto mientras no haya dominio verificado. Cambiar a un dominio propio es cambiar una variable. **No:** direcciones fijas en el código.
- **Sí:** honeypot más validación en servidor. Cubre bots simples sin dependencias. **No:** CAPTCHA, que añade cuenta y claves externas. **No:** límite por IP, que sin base de datos ni almacén compartido no es fiable en un despliegue serverless; se queda para un spec futuro.
- **Sí:** estilo terminal también para errores de envío, conservando lo escrito para reintentar. **No:** mensaje genérico sin detalle por campo.
- **Sí:** paquete oficial `resend` por tipado y manejo de errores. **No:** `fetch` directo a la API REST.
- **Sí:** `Reveal` de SPEC 02 en vez del `IntersectionObserver` manual de `about.jsx`. Evita duplicar lógica.
- **Sí:** solo `contact-form.tsx` es Client Component; la página y el hero son Server Components, como en SPEC 01 y 02.
- **Sí:** enlace "Acerca de" en el nav solo. **No:** en el footer, que no lo tiene en el prototipo.

---

## Riesgos identificados

| Riesgo | Mitigación |
| ------ | ---------- |
| Sin dominio verificado, Resend solo entrega al correo de la propia cuenta desde `onboarding@resend.dev`. | Documentarlo en `.env.example` y `README.md`; el criterio de entrega se prueba con `CONTACT_TO_EMAIL` igual al correo de la cuenta. |
| Inyección de HTML o de cabeceras con el contenido del visitante. | Escapar valores en el HTML del correo, validar el correo con formato estricto y no interpolar el nombre en cabeceras. |
| El formulario se usa como relay de spam hacia el equipo. | Honeypot, límites de longitud y un único destinatario fijo por entorno. Límite por IP queda para otro spec. |
| Filtración de `RESEND_API_KEY` o de errores internos al cliente. | Variable sin prefijo `NEXT_PUBLIC_`, lectura solo en la acción y mensajes de error genéricos hacia el cliente. |
| Con `cacheComponents` la lectura de `process.env` o el uso de la acción en una página prerenderizada puede comportarse distinto a lo esperado. | Leer la guía de Cache Components y de Server Actions antes del paso 5; la acción lee las variables dentro de su ejecución, no en la página. |
| Estilos copiados pisan reglas existentes (`.field`, `.kicker`, `.shake`). | Diff por selector antes de pegar y comprobar visualmente `/acceso` y `/biblioteca` en el paso 2. |
| Un navegador puede autocompletar el honeypot y bloquear a una persona real. | `autoComplete="off"`, nombre poco tentador para el autocompletado y `tabIndex={-1}`; el caso solo da un éxito falso, no un error. |

---

## Qué **no** entra en este spec

- Correo de confirmación al visitante.
- Dominio propio verificado en Resend.
- CAPTCHA y límite de envíos por IP.
- Persistencia de los mensajes.
- Plantillas de correo elaboradas.
- Enlace "Acerca de" en el footer.
- Desborde del nav a 375 px.
- Cambios de diseño sobre el prototipo.
- Tests automatizados.

Cada uno de ellos, si se aborda, va en su propio spec.
