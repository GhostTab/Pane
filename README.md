# Pane

Mobile-first Bento identity & utility card. Build an expressive grid profile on your phone — 1-tap copy handles, live status, and subculture themes.

Product blueprint: [`pane-startup-blueprint.md`](./pane-startup-blueprint.md)

## Tech stack

| Layer | Choice |
| --- | --- |
| App | **Next.js 16** (App Router) · TypeScript · **Tailwind CSS 4** |
| Backend | **Supabase** — Postgres, Auth, Storage, RLS |
| Auth SSR | **`@supabase/ssr`** + Next.js **`proxy.ts`** session refresh |
| Hosting (planned) | Vercel or Cloudflare Pages |
| Media (planned) | Client WebP compress → Cloudflare R2 / Images |
| Payments (planned) | LemonSqueezy/Paddle + PayMongo · Google Play Billing |
| Native (post-MVP) | PWA → Capacitor / TWA Android wrapper |

## Getting started

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Fill `.env.local` with your Supabase project URL and **publishable** key (never the service role key in `NEXT_PUBLIC_*`).

## Project map

```
src/
  app/
    page.tsx              # Landing / stack overview
    canvas/               # Snap-grid editor (auth app screen 1)
    inbox/                # Guestbook & stats (screen 2)
    settings/             # Share & account (screen 3)
    [username]/           # Public SSR profile shell
    manifest.ts           # PWA manifest
  lib/supabase/           # Browser, server, and proxy clients
  types/pane.ts           # Pane / theme domain types
  proxy.ts                # Auth cookie refresh (Next.js 16)
supabase/                 # Migrations & local CLI (when linked)
```

## Roadmap (from blueprint)

1. **Now** — project + stack (this commit)
2. **Prototype** — local-state snap-grid editor + Story PNG export
3. **MVP** — Supabase auth/schema, 5 pane types, 5 themes, public `@user` pages
4. **v1.1** — sticker guestbook + analytics
5. **v2** — Android wrapper, seasonal themes, custom domains

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run start` | Serve production build |
| `npm run lint` | ESLint |
