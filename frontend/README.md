# Built in Saudi

Marketing site for Built in Saudi, built as a cinematic, scroll-driven experience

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

## Contact form email

The enquiry form posts through a Next.js Server Action (`src/app/actions/contact.ts`)
and is delivered with [Resend](https://resend.com) (`src/lib/mail.ts`). Resend's
free tier (3,000 emails/month) and HTTPS API keep the send fast and dependency-free
from the browser's point of view; the API key never leaves the server.

Setup:

1. Create a free Resend account using **cdwebtintern06@gmail.com**.
2. Create an API key, then copy `.env.example` to `.env.local` and fill in
   `RESEND_API_KEY`.
3. Restart `pnpm dev`.

Enquiries are sent to `cdwebtintern06@gmail.com` (override with
`CONTACT_TO_EMAIL`). Resend's shared `onboarding@resend.dev` sender works without
a domain, but only delivers to the account owner's inbox. Once a domain is
verified, set `CONTACT_FROM_EMAIL` to an address on it.

## Routes

| Route      | Page                                                                  |
| ---------- | --------------------------------------------------------------------- |
| `/`        | Home: hero, mission, experience, services, approach, closing over the earth stage |
| `/about`   | About: story, principles and contact over the monument stage           |
| `/country-desk` | Country Desk: 19 country desks, global fulfilment centres and contact |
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
    sections/          Page content sections (Hero, Mission, About, CountryDesk, ...)
    three/             3D stages and scenes
    ui/                Small shared UI pieces
    effects/           Smooth scroll and reveal helpers
  i18n/                next-intl routing and request config
```



