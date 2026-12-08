# Built in Saudi

Marketing site for Built in Saudi, built as a cinematic, scroll-driven experience: a fixed 3D landscape sits behind the page while content arrives as a sequence of "logs".

## Stack

- **Next.js 16** (App Router, Turbopack) with React 19 and TypeScript
- **Tailwind CSS v4** for styling, with the night palette defined in `src/app/globals.css`
- **next-intl** for localized routing and copy (`messages/*.json`)
- **react-three-fiber** / **three** / **drei** for the 3D stages
- **GSAP** + **Lenis** for scroll-scrubbed animation and smooth scrolling
- **next-themes** for theme handling

## Getting Started

The project uses pnpm (see `packageManager` in `package.json`).

```bash
pnpm install
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

Other scripts:

```bash
pnpm build     # production build
pnpm start     # serve the production build
pnpm lint      # eslint
pnpm exec tsc --noEmit   # type check
```

## Routes

| Route      | Page                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `/`        | Home: hero, mission, experience, approach, closing over the earth stage |
| `/about`   | About: story, principles and contact over the monument stage           |
| `/career`  | Career: perks, open roles, hiring process and application CTA          |
| `/contact` | Contact: contact readout strip, enquiry form and next steps            |

Every page lives under `src/app/[locale]/` and is wrapped in the shared layout in `src/app/[locale]/layout.tsx`.

## Project Structure

```
messages/              Translation files (en.json, ar.json)
src/
  app/[locale]/        Route segments and the localized layout
  components/
    cinema/            Fixed page furniture: backdrop, chrome, chapter nav, logs
    layout/            Site header and footer (hidden on cinema pages)
    sections/          Page content sections (Hero, Mission, About, Career, ...)
    three/             3D stages and scenes
    ui/                Small shared UI pieces
    effects/           Smooth scroll and reveal helpers
  i18n/                next-intl routing and request config
```

## The Cinema Design System

Pages opt into the night look by putting `data-cinema` and `cinema` on their `<main>` element. That switches to the night palette, hides the regular site header/footer, and enables the film cursor and grain overlays.

Shared building blocks:

- `src/components/cinema/Backdrop.tsx` — the dusk landscape used behind the content
- `src/components/cinema/CinemaChrome.tsx` — brand, contact button, chapter arc nav and bottom rail; takes `chapters`, `hint` and `current` so each page can supply its own journey
- `src/components/cinema/Log.tsx` — one chapter panel; pass an `id`, 1-based `index`, `title` and the page's total `count`
- `src/components/three/EarthStage.tsx` / `AboutStage.tsx` — page-wide 3D backgrounds; Career and Contact use the shared Backdrop directly
- CSS utilities in `globals.css`: `cinema-title`, `u-caps`, `log-copy`, `holo`, `bracket-btn`, `cine-underline`

Pages are built from an opening title card followed by logs, for example `src/components/sections/Contact.tsx`.

## Internationalization

Copy is read with `useTranslations` from `messages/<locale>.json`. Routing is configured in `src/i18n/routing.ts`; only `en` is enabled today, while `messages/ar.json` is kept in sync for when Arabic is turned on. To add a locale, add it to `routing.locales` and provide the matching message file.

## Commit Style

Commits are short, single-line, and use a conventional prefix such as `feat:` or `fix:`.
