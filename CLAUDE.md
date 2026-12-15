# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## ⚠️ Next.js 16 — do not rely on training data

This repo runs **Next.js 16.5** with **React 19.3**, which has breaking changes vs. what most training data assumes. Before writing App Router / routing / data-fetching code, check `node_modules/next/dist/docs/` (topics organized under `01-app/`, `02-pages/`, `03-architecture/`, `04-community/`).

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

**Stack**: Next.js App Router + TypeScript, Tailwind CSS v4, Supabase (DB + Storage), Resend (email), Framer Motion, Google Places API, `unpdf` + `exceljs` (bank statements → Excel).

**Single locale**: the site is French-only. There is no i18n library, no `[locale]` segment, and no locale-prefixed routing — routes are plain (`/`, `/a-propos`, `/pret-immobilier`, `/rachat-credit`, `/assurance-emprunteur`, `/simulateur`, `/contact`, `/devis`). Copy is hardcoded in French directly in components/pages. Use plain `next/link` and `next/navigation` everywhere.

### Two separate app trees under `src/app/`

- `src/app/(site)/...` — the public marketing site (`page.tsx`, `a-propos/`, `pret-immobilier/`, `rachat-credit/`, `assurance-emprunteur/`, `contact/`, `devis/`), route-grouped so its `layout.tsx` (which renders `Navbar`/`Footer`) doesn't leak into `/admin`. The true root `src/app/layout.tsx` only sets global metadata and the bare `<html>/<body>`.
- `src/app/admin/...` — the admin dashboard, sitting outside `(site)` so it renders with no `Navbar`/`Footer`. `admin/layout.tsx` is the shell: dark header plus section tabs (`AdminTabs`: devis, messages, analytics, with badges counting `new` devis and `new` contact messages), persistent across tab switches. `/admin` redirects to the first tab (`/admin/devis`). Each section has a `loading.tsx` skeleton, so section components render without their own page header/background. `admin/(protected)/devis` is a route group holding the quote-requests dashboard; despite the folder name there is currently no auth/session check enforced in code — don't assume `(protected)` implies a proxy/middleware guard exists. When adding routes, double-check which tree they belong in — a page dropped directly under `src/app/` instead of `src/app/(site)/` silently skips the public layout.

### Data flow

- `src/lib/supabase.ts` exports `getSupabaseAdmin()`, a lazily-created client built with the **secret key** (`SUPABASE_SECRET_KEY`) — it bypasses RLS and is safe to use server-side only (API routes, server components). Never import it into client components. It is created on first call, not at import, so `next build` doesn't need Supabase env vars.
- The database schema (tables `devis_requests` / `devis_request_files`, RLS, the private `devis-documents` bucket) lives in `supabase/migrations/`. The project has its own dedicated Supabase project; it no longer shares one with other sites. Apply new migrations in the Supabase SQL editor.
- Quote requests (`devis`) are submitted via `POST /api/devis` (`src/app/api/devis/route.ts`): parses `FormData`, inserts into the `devis_requests` table, uploads any attached files to the `devis-documents` Supabase Storage bucket under `devis/{devisId}/...`, then inserts rows into `devis_request_files`. Types for the shape of a devis + its files live in `src/types/devis.ts`.
- The admin dashboard (`src/app/admin/(protected)/devis/page.tsx`) reads directly from Supabase server-side (`export const dynamic = "force-dynamic"`) and generates 30-minute signed URLs for each file via `getSupabaseAdmin().storage.from("devis-documents").createSignedUrl(...)`. Status changes (`new` / `in_review` / `completed` / `accepted` / `cancelled` / `archived`, defined as `DEVIS_STATUSES` in `src/types/devis.ts`; must match the `devis_requests_status_check` constraint in `supabase/migrations/`) go through the `updateDevisStatus` Server Action in `src/app/admin/(protected)/devis/actions.ts`, which validates input, updates the row and calls `refresh()` from `next/cache`; the dashboard applies the change optimistically with `useOptimistic`. Like the page itself, the action has no auth check yet.
- `POST /api/contact` stores the message in `contact_messages` (migration `20261215000000_contact_messages.sql`) **and** emails it; it only fails if both fail. The messages are handled in `/admin/messages` (`DashboardMessages`, statuses `new` / `handled` / `archived` = `CONTACT_STATUSES` in `src/types/contact.ts`, `updateMessageStatus` Server Action, no auth check).
- **Emails** (Resend) all go through `src/lib/email.ts` (`sendEmail` never throws, shared `escapeHtml` — escape every user value interpolated into HTML; layout helpers). Templates live in `src/lib/emails/`: `devis.ts` (alert to the broker with the priority + acknowledgement to the client, sent by `POST /api/devis` after the row and files are saved) and `contact.ts`. Alerts go to `ADMIN_NOTIFICATION_EMAIL` (default `LEGAL.email`). Client emails are only sent when `RESEND_FROM` is set: without it the Resend test sender is used, which can only write to the account owner.
- **Provenance & suivi commercial** (migration `20261216000000_lead_source_follow_up.sql`): both forms ask an optional “Comment nous avez-vous connus ?” (`LEAD_SOURCES` in `src/lib/lead-source.ts`, must match the `*_lead_source_check` constraints) and send the `utm_*` params of the current URL; the devis form also sends `from=simulateur` (set by `buildDevisHref`) → `from_simulator`. Owner's/legal choice: this is **never** joined with the `analytics_*` sessions (that would break the CNIL consent exemption of the audience measurement) and nothing is stored on the visitor's device. Each devis has `follow_up_on` (next call date, Paris day, helpers in `src/lib/follow-up.ts`) and a `devis_notes` log (`note` / `status` / `follow_up`); the Server Actions `setDevisFollowUp`, `addDevisNote` and `updateDevisStatus` (which logs status changes) live in `src/app/admin/(protected)/devis/actions.ts`, the UI in `src/components/admin/DevisFollowUp.tsx`. “À rappeler” (`needsCall`) = follow-up due today or overdue, or a `new` devis with no follow-up date, unless cancelled/archived. The analytics tab shows “Clients par provenance” (`summarizeLeadSources`: devis, messages, accepted per declared source). Until the migration is applied, the APIs retry the insert without the new columns (PostgREST `PGRST204`) and the admin pages load without them, showing a hint.
- **Priorité estimée** of a devis: `getDevisPriority()` in `src/lib/devis-priority.ts`, a pure function (estimated debt ratio from the simulator config, down payment, property found, professional status, documents sent…) giving `haute` / `moyenne` / `basse`, a 0–100 score and the reasons. Shown in `DashboardDevis` (badge, details block, “Priorité d’abord” sort) and in the broker alert email. It is indicative, computed from declared data, never stored. Labels of devis values shared by the dashboard and the emails are in `src/lib/devis-labels.ts`.
- Google reviews: `src/lib/google-reviews.ts` (`getGoogleReviews()`) fetches **all** reviews through the Google Business Profile API (OAuth refresh token, paginated, cached 1 h) and falls back to the Places API (5 reviews max) if the OAuth/Business env vars are missing. `GET /api/google-reviews` exposes it; `TestimonialsSection` (home carousel, up to 12 reviews rated ≥ 4 with text) consumes it, and `/avis` (`src/app/(site)/avis/page.tsx`) renders every review server-side.

### Simulateur d’éligibilité (`/simulateur`)

- `src/app/(site)/simulateur/page.tsx` renders `SimulateurTabs` (`?type=pret|rachat|assurance` picks the tab). Three client simulators live in `src/components/simulateur/`; all maths are pure functions in `src/lib/simulateurs/` (`pret-immobilier.ts`, `rachat-credit.ts`, `assurance.ts`). Nothing is sent to the server or stored.
- **All rates and thresholds** (bank rates, insurance rates, HCSF 35 %, notary fees, Lemoine thresholds…) are in `src/lib/simulateurs/config.ts`. They are indicative: update them there (and `updatedAt`) when the market moves. Every result shows a "non contractuelle" disclaimer; keep it.
- The result CTA links to `/devis?projectType=…&budget=…&message=…` (`buildDevisHref`); `/devis` whitelists those params with `parseDevisParams` and passes them to `DevisForm` as `prefill`.
- Analytics events: `simulateur_start`, `simulateur_result`, `simulateur_cta` (props `type`, `verdict`).

### Relevés bancaires → Excel (in the devis dashboard)

- No separate tab (the owner removed it): in “Documents transmis” of `DashboardDevis`, every PDF in the `bank` category (“Relevés bancaires” in `DevisForm`) gets an **Excel** button (`FileRow` / `useExcelConversion`) that converts it on demand via `GET /api/admin/releves/fichier/[fileId]`. Nothing is stored; errors come back as JSON `{message}` (422 = unreadable statement) and are shown under the file row. No auth check, like the rest of `/admin`.
- **Local reading only** (owner's choice: no external/AI service sees the statements). `src/lib/releves/pdf.ts` reads the positioned text layer with `unpdf` — scanned PDFs and photos have no text and are refused with a message, never OCR'd. `parse.ts` is a generic, template-free parser: a line starting with a date and ending with amounts is an operation; the direction comes from the “Débit/Crédit” (or signed “Montant”) column under which the amount sits, else its sign, else the running balance, else a label guess flagged “Sens deviné”. It also reads ancien/nouveau solde (whose dates give the period), printed totals, bank (from the IBAN bank code) and IBAN. A statement can hold **several accounts** (Caisse d'Épargne: compte de dépôt + PEA): each opening balance starts an account section, its closing balance ends it, and the heading above it names it; operations are sorted by date within each account (CE groups them by type). Verified to the cent against real BNP Paribas (value-date column `14.09`, read as a date because French amounts use a comma), Crédit Agricole (☐ check box after the amounts, dropped as decoration), CIC, Société Générale (“suite >>>” page footers kept out of labels), La Banque Postale and Caisse d'Épargne (signed “Montant” column, group headings) statements; client PDFs are never committed.
- `excel.ts` (`exceljs`) writes **one sheet**, “Relevé”: every operation read (running balance per account, plus a “Compte” column when there are several), then, under the table, a synthesis block per account with **only** the opening balance (yellow, editable), the credit/debit totals and the closing balance (opening + credits − debits). That is all the owner wants: no categories, no monthly table, no indicators or “Écart” controls, no second sheet. Totals and balances are formulas, with cached results so previews show values. When changing the layout, keep formulas and cached results in step.

### Analytics (first-party, cookieless)

- **Collection**: `<AnalyticsTracker />` (in `src/app/(site)/layout.tsx`, public site only) sends a `pageview` per route, an `engagement` beacon (visible time + max scroll) when the page is hidden or the route changes, delegated click events (`click_phone`, `click_email`, `cta_devis`, `outbound`) and Core Web Vitals (`web_vital`). Forms call `track()` from `src/lib/analytics/client.ts` (`devis_step`, `devis_submit`, `devis_error`, `contact_submit`). The allowlist of event names is `ANALYTICS_EVENTS` in `src/lib/analytics/shared.ts`. Add new names there **and** to `EVENT_LABELS` in `src/components/admin/analytics/format.ts`.
- **Endpoint**: `POST /api/analytics/collect` validates and caps the payload, drops bots, derives the visitor id (`HMAC(ANALYTICS_SALT || SUPABASE_SECRET_KEY, Paris day | IP | UA)`, rotated daily, IP never stored), channel, device and geo (Vercel `x-vercel-ip-*` headers). It then calls the `analytics_track` RPC and always answers 204.
- **Storage**: tables `analytics_sessions` / `analytics_events` plus SQL functions `analytics_track`, `analytics_report(p_from, p_to, p_tz)` and `analytics_realtime()` in `supabase/migrations/20261205020000_analytics.sql`. Only `service_role` can execute them. Sessions expire after 30 min of inactivity, and data is purged after 13 months.
- **Dashboard**: `src/app/admin/(protected)/analytics/page.tsx` (`?range=24h|7d|30d|90d|12m`) renders `AnalyticsDashboard` from one `analytics_report` call. Realtime is polled every 30 s through the `getRealtime` Server Action. Chart primitives (no chart library) live in `src/components/admin/analytics/`.
- **Opt-out**: visiting `/admin` sets `localStorage.fc_analytics_optout = "1"` (via `src/app/admin/layout.tsx`), so the owner's own visits aren't counted. The dashboard footer toggles it.

### Required environment variables

`SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `GOOGLE_MAPS_API_KEY`, `GOOGLE_PLACE_ID`, `RESEND_API_KEY` (optional: `RESEND_FROM` — sender on a domain verified in Resend, needed for client emails; `ADMIN_NOTIFICATION_EMAIL`; `ANALYTICS_SALT`; for all Google reviews: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_REFRESH_TOKEN`, `GOOGLE_BUSINESS_ACCOUNT_ID`, `GOOGLE_BUSINESS_LOCATION_ID`, `GOOGLE_MAPS_REVIEWS_URL`) — see `.env.example`, copy to `.env.local`.

### Pending: legal data (TODO)

`/mentions-legales` and `/politique-de-confidentialite` are live. Filled in `src/lib/legal.ts` from the owner's RNE attestation (Dec. 2026): France Courtier, SASU au capital de 200 €, SIREN 953 943 610, SIRET 953 943 610 00014, RCS Lille Métropole, non assujettie à la TVA, siège 2 square Pierre Billon 59120 Loos, présidente and directrice de la publication Samya MARSAOUI (spelling of the register; she signs “Samia”), ORIAS 23005319. Still `null` (rendered "À compléter"): catégories ORIAS, assurance RCP, médiateur. The site is hosted on Vercel (the owner's old text named OVH, from the previous site). Never invent values — ask the owner, fill them in `src/lib/legal.ts`, and remind them while any is still `null`. The privacy policy sets no retention period (needs a legal review).

### UI conventions

- No shared `ui/` primitives — forms (`ContactForm`, `DevisForm`) use plain `<input>`/`<textarea>`/`<button>` styled inline with Tailwind, not a component library. Page-specific sections live under `src/components/{home,about,contact,devis,admin}/`.
- `cn()` in `src/lib/utils.ts` is a plain classname joiner (filter + join) — there's no `clsx`/`tailwind-merge` conflict resolution, so don't assume class-merge/dedupe behavior.
- Path alias `@/*` maps to `src/*` (see `tsconfig.json`).
