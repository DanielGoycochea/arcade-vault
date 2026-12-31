## Arcade Vault

Es una plataforma para jugar online y competir por la mayor cantidad de puntos.

## Usa Spec Driven Design

Basado en /spec y /spec-impl

Siguiendo las buenas practicas recomendadas aquí:
https://github.com/Klerith/fernando-skills

## Skills usadas

```bash
npx skills@latest add Klerith/fernando-skills
```

## Commands

```bash
npm run dev     # next dev (Turbopack)
npm run build   # next build
npm start       # next start
npm run lint    # eslint (flat config: next core-web-vitals + typescript)
```

## Variables de entorno

El formulario de contacto (`/acerca-de`) envía correos con [Resend](https://resend.com). Copia `.env.example` a `.env.local` y rellena:

| Variable | Descripción |
| -------- | ----------- |
| `RESEND_API_KEY` | Clave de API de Resend. Solo servidor. |
| `CONTACT_TO_EMAIL` | Bandeja que recibe los mensajes. |
| `CONTACT_FROM_EMAIL` | Remitente. Por defecto `Arcade Vault <onboarding@resend.dev>`. |

Sin dominio verificado en Resend, el remitente debe ser `onboarding@resend.dev` y el destino solo puede ser el correo de tu cuenta de Resend. Para enviar a otras direcciones, verifica un dominio y cambia `CONTACT_FROM_EMAIL`.
