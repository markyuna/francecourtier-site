# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## ⚠️ Next.js 16 — do not rely on training data

This repo runs **Next.js 16.2.4** with **React 19**, which has breaking changes vs. what most training data assumes. Before writing App Router / routing / data-fetching code, check `node_modules/next/dist/docs/` (topics organized under `01-app/`, `02-pages/`, `03-architecture/`, `04-community/`).

The one that bites most often: **Middleware is renamed Proxy.** There is no `middleware.ts` convention — request interception would live in `src/proxy.ts`, exporting a `proxy` function (or default export) instead of `middleware`. This project currently has no proxy file (single-locale site, nothing to intercept), but add one there if request-level logic is ever needed. See `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md`.

## Commands

```bash
npm run dev      # start dev server (Turbopack)
npm run build    # production build
npm run start    # run production build
npm run lint     # eslint (flat config, eslint.config.mjs)
```

There is no test runner configured in this project.

## Architecture

**Stack**: Next.js App Router + TypeScript, Tailwind CSS v4, Supabase (DB + Storage), Resend (email), Framer Motion, Google Places API.

**Single locale**: the site is French-only. There is no i18n library, no `[locale]` segment, and no locale-prefixed routing — routes are plain (`/`, `/a-propos`, `/pret-immobilier`, `/rachat-credit`, `/assurance-emprunteur`, `/contact`, `/devis`). Copy is hardcoded in French directly in components/pages. Use plain `next/link` and `next/navigation` everywhere.

### Two separate app trees under `src/app/`

- `src/app/{page.tsx, a-propos/, pret-immobilier/, rachat-credit/, assurance-emprunteur/, contact/, devis/}` — the public marketing site. The root `src/app/layout.tsx` sets global metadata and wraps every page in `Navbar`/`Footer`.
- `src/app/admin/...` — the admin dashboard, with its own standalone layout (no `Navbar`/`Footer`). `admin/(protected)/devis` is a route group holding the quote-requests dashboard; despite the folder name there is currently no auth/session check enforced in code — don't assume `(protected)` implies a proxy/middleware guard exists.

### Data flow

- `src/lib/supabase.ts` exports a single `supabaseAdmin` client built with the **service role key** — it has no RLS restriction and is safe to use server-side only (API routes, server components). Never import it into client components.
- Quote requests (`devis`) are submitted via `POST /api/devis` (`src/app/api/devis/route.ts`): parses `FormData`, inserts into the `devis_requests` table, uploads any attached files to the `devis-documents` Supabase Storage bucket under `devis/{devisId}/...`, then inserts rows into `devis_request_files`. Types for the shape of a devis + its files live in `src/types/devis.ts`.
- The admin dashboard (`src/app/admin/(protected)/devis/page.tsx`) reads directly from Supabase server-side (`export const dynamic = "force-dynamic"`) and generates 30-minute signed URLs for each file via `supabaseAdmin.storage.from("devis-documents").createSignedUrl(...)`.
- `POST /api/contact` sends email via Resend (`RESEND_API_KEY`), manually HTML-escaping user input before interpolating into the email body — follow the same `escapeHtml` pattern if adding new email templates.
- `GET /api/google-reviews` proxies the Google Places API (`GOOGLE_MAPS_API_KEY`, `GOOGLE_PLACE_ID`) and reshapes the response into a smaller `GoogleReviewsApiResponse`; consumed client-side by `src/hooks/useGoogleReviews.ts`.
- `src/app/api/leads/route.ts` is currently a stub (`POST` returns `{success: true}` and does nothing else).

### Required environment variables

`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `GOOGLE_MAPS_API_KEY`, `GOOGLE_PLACE_ID`, and `RESEND_API_KEY` (used but not listed in README) go in `.env.local`. There is no committed `.env.example`.

### UI conventions

- Reusable primitives live in `src/components/ui/` (Button, Card, Input, Textarea, Badge, SectionHeading); page-specific sections live under `src/components/{home,about,contact,devis,admin}/`.
- `cn()` in `src/lib/utils.ts` is a plain classname joiner (`clsx`/`tailwind-merge` are dependencies but `cn` itself doesn't currently use them — check before assuming merge/dedupe behavior).
- Path alias `@/*` maps to `src/*` (see `tsconfig.json`).
