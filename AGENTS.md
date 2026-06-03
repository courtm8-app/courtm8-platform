# Courtm8 — Agent Context

> Shared with [`CLAUDE.md`](CLAUDE.md). Keep both files in sync when updating project context.

Multi-tenant live court availability and QR check-in for high schools. Each school is a tenant identified by a URL slug. All data is isolated per school.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | Next.js 14 App Router, TypeScript |
| Styling | Tailwind CSS + shadcn/ui (`button`, `input` only) |
| Database | PostgreSQL via Supabase |
| ORM | Prisma 5 (snake_case `@map` on all DB columns/tables) |
| Realtime | Supabase Realtime on `courts` table (UPDATE only) |
| Background jobs | Inngest (90-min auto-expiry cron) |
| QR codes | `qrcode` library (admin panel) |

Path alias: `@/*` → project root.

## Architecture

```
Browser (CourtGrid, CheckinFlow, Admin)
    ↓ HTTP                          ↓ Realtime (UPDATE on courts)
Next.js pages + API routes          Supabase Realtime
    ↓
Prisma → Supabase Postgres
    ↑
Inngest cron (auto-expiry every 15 min)
```

**Writes** always go through Prisma → Postgres.
**Live map updates** come from Supabase Realtime listening to `UPDATE` on `courts` — not polling.
**Tenant isolation** is enforced by `resolveTenant(slug)` at the top of every page and API route, then scoping court queries to that school's `id`.

## Multi-Tenancy (Critical)

Every page and API route under `[schoolSlug]` must:

1. Call `resolveTenant(schoolSlug)` first.
2. Catch `TENANT_NOT_FOUND` → `notFound()` (pages) or `404` JSON (API).
3. Scope all court/checkin queries with `schoolId` — use `getCourtForSchool(schoolId, courtId)` from `lib/courts.ts`.

Never query courts without a school scope. Cross-tenant data leaks are a hard failure.

## Database Schema

Three models in `prisma/schema.prisma`:

- **School** — `id`, `name`, `slug` (unique), `theme` (JSON), `createdAt`
- **Court** — `id`, `schoolId`, `name`, `status` (default `free`), `updatedAt`
- **Checkin** — `id`, `courtId`, `checkerName`, `checkinTime`, `checkoutTime?`, `autoExpired`

Tables/columns use snake_case in Postgres (`schools`, `courts`, `checkins`, `school_id`, etc.) via `@@map` / `@map`.

**Court statuses:** `free` | `occupied` | `reserved`

**School theme JSON** shape:
```json
{ "primaryColor": "#000000", "schoolFullName": "...", "shortName": "..." }
```
Used as CSS custom property `--brand` on school pages.

**Seed data** (`prisma/seed.ts`): wipes checkins → courts → schools, then creates:
- `demo-north-high` — 4 courts, primaryColor `#000000`
- `demo-south-high` — 8 courts, primaryColor `#002147`

## Environment Variables

All config lives in `.env.local` (never commit). See `.env.example`.

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client-side Supabase key |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only (not yet used in MVP routes) |
| `DATABASE_URL` | Transaction pooler (port 6543) — app runtime |
| `DIRECT_URL` | Direct/session connection (port 5432) — Prisma migrations |
| `INNGEST_EVENT_KEY` / `INNGEST_SIGNING_KEY` | Inngest webhook auth |
| `ADMIN_PASSWORD` | Admin panel password (default `courtm8admin`) |
| `NEXT_PUBLIC_APP_URL` | Base URL for admin QR codes |

### Env Gotchas

- **Prisma CLI does NOT read `.env.local`** — only Next.js does. Always use npm scripts:
  ```bash
  npm run db:migrate -- --name <name>
  npm run db:seed
  ```
  These use `dotenv-cli` to load `.env.local`.

- **Both `DATABASE_URL` and `DIRECT_URL` must be set.** Prisma schema uses both (`url` + `directUrl`).

- **Do NOT `source .env.local` in zsh** if the DB password contains `$` — zsh expands it. Use the npm scripts above.

- **Seed script** uses `tsconfig.seed.json` (CommonJS) — do not use inline `--compiler-options` JSON in package.json (breaks in zsh).

## File Structure

```
app/
├── page.tsx                          # Home with demo links
├── [schoolSlug]/page.tsx             # Live court map (server)
├── [schoolSlug]/court/[courtId]/checkin/page.tsx
├── admin/[schoolSlug]/page.tsx       # Admin panel
├── admin/[schoolSlug]/login/page.tsx
├── admin/[schoolSlug]/actions.ts     # login/logout server actions
└── api/
    ├── inngest/route.ts
    └── [schoolSlug]/courts/[courtId]/
        ├── route.ts                  # GET court
        ├── checkin/route.ts          # POST checkin
        ├── checkout/route.ts         # POST checkout
        └── override/route.ts         # POST status override

components/
├── CourtGrid.tsx      # client — Supabase Realtime subscription
├── CourtCard.tsx      # client — status badge + link
├── CheckinFlow.tsx    # client — check-in state machine
├── AdminCourtList.tsx # client — force free/occupied
├── AdminQrCodes.tsx   # client — QR download
└── ui/                # shadcn button, input

lib/
├── prisma.ts          # Prisma singleton
├── tenant.ts          # resolveTenant()
├── courts.ts          # getCourtForSchool()
├── api.ts             # resolveTenantAndCourt() for API routes
├── theme.ts           # getPrimaryColor()
├── utils.ts           # cn() helper
└── supabase/
    ├── browser.ts     # createBrowserClient() — client components ONLY
    └── server.ts      # createServerClient() — server components/API ONLY

inngest/
├── client.ts
└── functions.ts       # auto-expire cron
```

## Key Patterns

### Tenant resolution (`lib/tenant.ts`)
```typescript
export async function resolveTenant(slug: string) {
  const school = await prisma.school.findUnique({ where: { slug } });
  if (!school) throw new Error("TENANT_NOT_FOUND");
  return school;
}
```

### Supabase clients — MUST stay split
- `lib/supabase/browser.ts` — imported by client components (`CourtGrid`)
- `lib/supabase/server.ts` — imported by server code only

**Never** combine them in one file — importing `next/headers` in a module used by client components breaks the build.

### Supabase Realtime (`CourtGrid.tsx`)
- Channel on `public.courts`, event `UPDATE` only
- Filter: `school_id=eq.{schoolId}` (snake_case column name)
- On UPDATE: patch matching court's `status` in local state

**Manual setup required:** Supabase Dashboard → Database → Replication → enable `courts` for UPDATE only.

### Check-in flow (`CheckinFlow.tsx`)
State machine:
| State | Condition |
|-------|-----------|
| `free` | Court status free, no localStorage checkin |
| `checked-in` | localStorage has checkin for this courtId |
| `checked-out` | After successful checkout API call |
| `occupied` | Court occupied and user has no local checkin |

- localStorage key: `courtm8-checkin-{courtId}` → `{ checkinId, checkerName, checkinTime }`
- On mount: fetches `GET /api/{slug}/courts/{courtId}` for latest status

### Check-in API transactions
- **POST checkin:** if status !== `free` → 409. Transaction: create Checkin + set court `occupied`.
- **POST checkout:** body `{ checkinId }`. Transaction: set `checkoutTime`, court → `free`.
- **POST override:** body `{ status }`. Direct court status update (admin use).

### Admin auth (MVP — not production-grade)
- Cookie `admin_session` value === `ADMIN_PASSWORD` env var
- Login: `app/admin/[schoolSlug]/actions.ts` server action
- Protected pages check cookie before rendering

### Inngest auto-expiry
- Cron: every 15 minutes (`*/15 * * * *`)
- Finds checkins where `checkoutTime IS NULL` and `checkinTime > 90 min ago`
- Transaction per checkin: set `checkoutTime`, `autoExpired = true`, court → `free`
- Webhook: `app/api/inngest/route.ts`

## API Routes

All under `/api/[schoolSlug]/courts/[courtId]/`:

| Route | Method | Notes |
|-------|--------|-------|
| `/` | GET | Return court JSON |
| `/checkin` | POST | `{ checkerName }` → 201 or 409 |
| `/checkout` | POST | `{ checkinId }` |
| `/override` | POST | `{ status }` — free/occupied/reserved |

Shared helper: `resolveTenantAndCourt()` in `lib/api.ts`.

## Styling Rules

- Tailwind throughout; shadcn only for form primitives
- School accent: `var(--brand)` — set on root div from `theme.primaryColor`
- Everything else: Tailwind neutral palette (`neutral-900`, `neutral-100`, etc.)
- No hardcoded hex in components except when setting `--brand` from theme JSON
- Mobile-first: min 44px touch targets, generous padding

## Commands

```bash
npm run dev              # Next.js dev server
npm run build            # Production build
npm run db:migrate -- --name <name>   # Prisma migrate (loads .env.local)
npm run db:seed          # Seed demo data (loads .env.local)
npm run seed             # Alias for db:seed
npx inngest-cli@latest dev   # Local Inngest dev server
```

## Demo URLs

| School | Slug | Courts | Map | Admin |
|--------|------|--------|-----|-------|
| North | `demo-north-high` | 4 | `/demo-north-high` | `/admin/demo-north-high` |
| South | `demo-south-high` | 8 | `/demo-south-high` | `/admin/demo-south-high` |

Production base: `https://courtm8.app`

QR check-in URL pattern: `{NEXT_PUBLIC_APP_URL}/{schoolSlug}/court/{courtId}/checkin`

## Definition of Done

- [ ] `courtm8.app/demo-north-high` shows 4 courts with live status
- [ ] `courtm8.app/demo-south-high` shows 8 courts with completely separate data
- [ ] Checking into a court on one device updates the map on another device in real time without refreshing
- [ ] Checking out releases the court and updates all connected devices
- [ ] Auto-expiry releases occupied courts after 90 minutes
- [ ] Admin panel at `/admin/demo-north-high` allows manual status override
- [ ] QR codes are downloadable from the admin panel
- [ ] No court data from one school ever appears on another school's page

## Conventions for AI Assistants

- **Minimize scope** — focused diffs, match existing patterns
- **Never skip tenant resolution** on new pages/routes
- **Never merge** Supabase browser/server clients into one file
- **Never commit** `.env.local` or secrets
- **Use npm scripts** for Prisma/seed, not raw `npx prisma` without dotenv
- **Do not add** external UI libraries beyond shadcn primitives
- **Do not edit** `.cursor/plans/` files unless asked
- Prefer extending `lib/courts.ts`, `lib/api.ts`, `lib/tenant.ts` over duplicating tenant logic
