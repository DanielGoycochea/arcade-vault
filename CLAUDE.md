# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Arcade Vault: a retro-arcade web platform to play games online and compete for high scores (UI copy is in Spanish). The project follows a spec-driven workflow (`/spec` and `/spec-impl`) using skills installed via `npx skills@latest add Klerith/fernando-skills` (see README.md).

The prototype screens are ported to App Router routes as a visual shell with mock data (specs `specs/01-mvp-pantallas-visuales.md` and `specs/02-home-landing.md`): `/` (home landing: hero, features, games preview, stats, live activity, pricing, final CTA), `/biblioteca` (library), `/juegos/[id]` (detail), `/juegos/[id]/jugar` (player, decorative arena with simulated score, no real game), `/acceso` (auth) and `/salon` (hall of fame). Still mock/out of scope: real games, backend, real auth/OAuth, and reading `av_scores` into the listings.

Layout of the port:

- `lib/data.ts` — typed `GAMES`, `CATS`, `seededScores` (deterministic, no `Math.random`/`Date`; keep it that way to avoid hydration mismatches).
- `lib/session.ts` + `components/session-provider.tsx` — mock session in `localStorage["av_user"]` and scores in `localStorage["av_scores"]`, read through `useSyncExternalStore` (server snapshot is always guest). Use the `useSession()` hook (`user`, `login`, `signOut`, `saveScore`).
- `components/` — `nav`, `footer`, `library`, `game-card`, `game-player`, `auth-form`, `hall-of-fame`, `reveal`. Only stateful pieces are Client Components; the `app/` pages stay Server Components.
- `components/home/` — Server Components of the landing (`hero-section`, `features-section`, `games-section`, `stats-section`, `activity-section`, `pricing-section`, `final-cta-section`, plus `mini-card`, `feature-icon`, `floating-silhouettes`, `section-head`). `app/page.tsx` wraps sections in the client `Reveal` (scroll-in effect via `IntersectionObserver`, shown immediately with reduced motion). Landing mock data (`HOME_FEATURES`, `HOME_STATS`, `RECENT_SCORES`, `TOP_TODAY`, `HOME_FAQ`) lives in `lib/data.ts` as static text, not read from `av_scores`.
- "Back to the library" links point to `/biblioteca`; `/` is the landing. The About/Contact screen (`about.jsx`) is not ported yet.
- `app/globals.css` already contains the full design system from the prototype; reuse its classes rather than rewriting to Tailwind utilities.
- Known quirk: with `cacheComponents`, an unknown game id renders the 404 page but the HTTP status is 200 (the response streams before `notFound()` resolves).

## Skills

usa siempre /frontend-design para diseñar la interfaz del usuario


There is no test runner configured. No git repository is initialized.

## Next.js version caveat

Next 16.5.3 / React 19.3 with breaking changes versus common training data (see AGENTS.md). Read the relevant guide in `node_modules/next/dist/docs/` before writing Next.js code. Notable project config in `next.config.ts`:

- `cacheComponents: true` and `partialPrefetching: true` — Cache Components model applies (dynamic data access must be handled accordingly; check the docs).
- `experimental.agentFeedback: true` — `next dev` rewrites the feedback block in AGENTS.md; keep it.
- Tailwind v4 is wired through a Turbopack rule (`@tailwindcss/turbopack` for `*.css`) rather than PostCSS. `app/globals.css` uses `@import "tailwindcss"` and `@theme inline`.
- `RootLayout` uses the globally generated `LayoutProps<"/">` type (no import needed).
- Path alias `@/*` maps to the repo root.

## Design reference (`references/templates/`)

A standalone prototype of the intended UI ("Arcade Vault · Portal Retro") lives in `references/templates/`. It was the visual/behavioral source of truth for the port above and remains the reference for any visual question; it is not part of the build. It is React 18 UMD + in-browser Babel, loaded by `Arcade Vault.html` as separate script files that share globals (hence renamed hooks like `useStateApp`):

- `data.jsx` — mock `GAMES` (id, title, cat, cover, color, best, plays) and other shared data.
- `app.jsx` — root `App`: hash-based router (`route = {name, id}` JSON-encoded in `location.hash`), screens `biblioteca` (Library), `detalle` (GameDetail), `player` (GamePlayer), `auth`, `salon` (HallOfFame). Auth user in `localStorage["av_user"]`, scores appended to `localStorage["av_scores"]`.
- `home-about/` — newer prototype variant with the landing (`home.jsx`), About/Contact (`about.jsx`), `nav.jsx` with Inicio/Biblioteca/Acerca de, and its own `styles.css`. Source for the `/` landing (spec 02).
- `nav.jsx`, `biblioteca.jsx`, `detalle.jsx`, `reproductor.jsx`, `auth.jsx`, `salon.jsx` — one file per screen.
- `styles.css` — full design system (CSS variables such as `--line`, `--ink-faint`, `--mono`; neon/CRT look with `av-bg`/`av-noise` layers). Fonts: Press Start 2P, Courier Prime, JetBrains Mono.

When porting, the hash router should become real App Router routes and localStorage mock auth/scores should be replaced by real persistence.
