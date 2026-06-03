---
name: Courtm8 MVP Build
overview: "Build the Courtm8 MVP from scratch in the existing skeleton repo: scaffold Next.js 14 + Prisma + Supabase Realtime multi-tenant court check-in app with Inngest auto-expiry and password-protected admin panel. Includes Supabase project setup since no credentials exist yet."
todos:
  - id: scaffold
    content: Recreate package.json, Next.js/Tailwind/shadcn config, root layout, globals.css, .gitignore, .env.example
    status: completed
  - id: supabase-setup
    content: Document Supabase project creation; user fills .env.local with URL, keys, DATABASE_URL, NEXT_PUBLIC_APP_URL
    status: completed
  - id: prisma
    content: Write schema.prisma with snake_case mapping, lib/prisma.ts, migrate dev --name init, seed.ts, npm run seed
    status: completed
  - id: lib-core
    content: Implement lib/tenant.ts, lib/supabase.ts, lib/courts.ts helper
    status: completed
  - id: api-routes
    content: Build GET court, POST checkin/checkout, POST override API routes with tenant scoping
    status: completed
  - id: court-map
    content: Build [schoolSlug]/page.tsx, CourtGrid (Realtime), CourtCard components
    status: completed
  - id: checkin-flow
    content: Build checkin page + CheckinFlow with localStorage, timer, and all UI states
    status: completed
  - id: inngest
    content: Implement inngest/client.ts, functions.ts (90min expiry cron), app/api/inngest/route.ts
    status: completed
  - id: admin
    content: Build admin login, panel, cookie auth, QR codes with NEXT_PUBLIC_APP_URL, override buttons
    status: completed
  - id: readme
    content: Write README with setup steps, Realtime manual step, demo URLs, Definition of Done checklist
    status: completed
isProject: false
---

# Courtm8 MVP Implementation Plan

## Current State

The repo at [`/Users/srihariraman/Desktop/Courtm8/courtm8-platform`](/Users/srihariraman/Desktop/Courtm8/courtm8-platform) has:

- [`package-lock.json`](package-lock.json) with correct dependencies already resolved (Next 14.2.15, Prisma, Supabase SSR, Inngest, qrcode, shadcn primitives)
- `node_modules/` installed
- Empty directory skeleton (`app/`, `components/`, `lib/`, `prisma/`, `inngest/`)
- **Missing**: `package.json`, all config files, all source code, Prisma schema, env files, README

This is a greenfield build inside the existing repo — no need to re-run `create-next-app` from scratch; we scaffold config + source files and recreate `package.json` from the lockfile.

---

## Architecture

```mermaid
flowchart TB
  subgraph client [Browser]
    CourtGrid[CourtGrid Realtime]
    CheckinFlow[CheckinFlow]
    Admin[Admin Panel]
  end

  subgraph next [Next.js App Router]
    Pages["/[schoolSlug] pages"]
    API["/api/[schoolSlug]/courts/*"]
    InngestRoute["/api/inngest"]
  end

  subgraph data [Data Layer]
    Prisma[Prisma Client]
    PG[(Supabase Postgres)]
    Realtime[Supabase Realtime]
  end

  subgraph jobs [Background]
    InngestFn[Auto-expiry cron 15min]
  end

  Pages --> Prisma
  API --> Prisma
  Prisma --> PG
  CourtGrid --> Realtime
  Realtime --> PG
  CheckinFlow --> API
  Admin --> API
  InngestFn --> Prisma
  InngestRoute --> InngestFn
```

**Data flow**: All writes go through Prisma → Supabase Postgres. Live map updates come from Supabase Realtime listening to `UPDATE` on the `courts` table (not from polling). Tenant isolation is enforced by `resolveTenant(slug)` at the top of every page and API route, then scoping all court queries to that school's `id`.

---

## Phase 1 — Project Scaffolding

### 1.1 Recreate `package.json` and Next.js config

Create [`package.json`](package.json) matching the lockfile with scripts:

```json
{
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts"
  },
  "prisma": { "seed": "ts-node --compiler-options {\"module\":\"CommonJS\"} prisma/seed.ts" }
}
```

Add standard Next 14 files:

| File | Purpose |
|------|---------|
| [`tsconfig.json`](tsconfig.json) | TypeScript with `@/*` path alias |
| [`next.config.mjs`](next.config.mjs) | Default Next config |
| [`tailwind.config.ts`](tailwind.config.ts) | Tailwind + shadcn animate plugin |
| [`postcss.config.mjs`](postcss.config.mjs) | PostCSS |
| [`components.json`](components.json) | shadcn config (default zinc/neutral theme) |
| [`app/globals.css`](app/globals.css) | Tailwind directives + CSS vars |
| [`app/layout.tsx`](app/layout.tsx) | Root layout |
| [`.eslintrc.json`](.eslintrc.json) | Next ESLint |

Install shadcn primitives: `button`, `input` into [`components/ui/`](components/ui/).

Utility: [`lib/utils.ts`](lib/utils.ts) with `cn()` helper (shadcn standard).

### 1.2 Environment files

Create [`.env.example`](.env.example) with all keys (empty values):

```
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
INNGEST_EVENT_KEY=
INNGEST_SIGNING_KEY=
ADMIN_PASSWORD=courtm8admin
DATABASE_URL=
NEXT_PUBLIC_APP_URL=
```

Create `.env.local` with the same keys (user fills in after Supabase setup). Update [`.gitignore`](.gitignore) to include `.env.local`, `.env*.local`, `.next/`, etc.

**New env var**: `NEXT_PUBLIC_APP_URL` — used by admin QR code generation (e.g. `https://courtm8.app` in prod, `http://localhost:3000` in dev).

---

## Phase 2 — Supabase Project Setup (Manual + Documented)

Since no Supabase project exists yet, follow these steps before running migrations:

1. **Create project** at [supabase.com](https://supabase.com) → New Project
2. **Get credentials** from Project Settings → API:
   - `NEXT_PUBLIC_SUPABASE_URL` = Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = anon/public key
   - `SUPABASE_SERVICE_ROLE_KEY` = service_role key (server-only, never expose to client)
3. **Get database URL** from Project Settings → Database → Connection string (URI mode, pooler or direct):
   - `DATABASE_URL=postgresql://postgres.[ref]:[password]@...`
4. **Enable Realtime** (after Prisma migration creates tables):
   - Dashboard → Database → Replication → enable `courts` table
   - **UPDATE events only** (not INSERT/DELETE)
5. Document all of the above in [`README.md`](README.md)

---

## Phase 3 — Database (Prisma)

### 3.1 Schema — [`prisma/schema.prisma`](prisma/schema.prisma)

Three models with snake_case DB mapping for Supabase Realtime compatibility:

```prisma
model School {
  id        String   @id @default(uuid())
  name      String
  slug      String   @unique
  theme     Json     @default("{}")
  createdAt DateTime @default(now()) @map("created_at")
  courts    Court[]
  @@map("schools")
}

model Court {
  id        String    @id @default(uuid())
  schoolId  String    @map("school_id")
  name      String
  status    String    @default("free")
  updatedAt DateTime  @updatedAt @map("updated_at")
  school    School    @relation(fields: [schoolId], references: [id])
  checkins  Checkin[]
  @@map("courts")
}

model Checkin {
  id           String    @id @default(uuid())
  courtId      String    @map("court_id")
  checkerName  String    @map("checker_name")
  checkinTime  DateTime  @default(now()) @map("checkin_time")
  checkoutTime DateTime? @map("checkout_time")
  autoExpired  Boolean   @default(false) @map("auto_expired")
  court        Court     @relation(fields: [courtId], references: [id])
  @@map("checkins")
}
```

### 3.2 Prisma client singleton — [`lib/prisma.ts`](lib/prisma.ts)

Standard global singleton pattern to avoid connection exhaustion in dev.

### 3.3 Migration + seed

Run (after `DATABASE_URL` is set):

```bash
npx prisma migrate dev --name init
npx prisma generate
npm run seed
```

### 3.4 Seed — [`prisma/seed.ts`](prisma/seed.ts)

Delete order: checkins → courts → schools. Insert 2 schools (North: 4 courts, South: 8 courts) with theme JSON as specified.

---

## Phase 4 — Core Libraries

### [`lib/tenant.ts`](lib/tenant.ts)

```typescript
export async function resolveTenant(slug: string) {
  const school = await prisma.school.findUnique({ where: { slug } });
  if (!school) throw new Error("TENANT_NOT_FOUND");
  return school;
}
```

All pages/API routes call this first. Catch `TENANT_NOT_FOUND` → `notFound()` (pages) or `404` (API).

### [`lib/supabase.ts`](lib/supabase.ts)

- `createBrowserClient()` — uses `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `createServerClient()` — uses `cookies()` from `next/headers` for API routes / server components

### [`lib/courts.ts`](lib/courts.ts) (small helper)

Shared `getCourtForSchool(schoolId, courtId)` used by all court API routes — returns court or null if wrong tenant. Keeps tenant scoping DRY across 5 API routes.

---

## Phase 5 — Pages and Components

### Live Court Map — [`app/[schoolSlug]/page.tsx`](app/[schoolSlug]/page.tsx)

- Server component: `resolveTenant` → fetch courts ordered by `name`
- `generateMetadata` → title `{schoolName} — Courtm8`
- Root div: `style={{ "--brand": primaryColor } as React.CSSProperties}`
- Pass courts + slug + theme to `<CourtGrid />`

### [`components/CourtGrid.tsx`](components/CourtGrid.tsx) (client)

- Props: `initialCourts`, `schoolSlug`, `schoolId`
- On mount: Supabase channel on `courts` table, filter `school_id=eq.{schoolId}`, event `UPDATE`
- On UPDATE: patch matching court's `status` in local state
- Grid: `grid-cols-2 md:grid-cols-4 gap-4`
- Cleanup channel on unmount

### [`components/CourtCard.tsx`](components/CourtCard.tsx) (client)

- Link to `/{schoolSlug}/court/{courtId}/checkin`
- Status badge: green/red/yellow circle + label (free/occupied/reserved)
- Hover lift + shadow transition, min 44px touch targets

### QR Checkin — [`app/[schoolSlug]/court/[courtId]/checkin/page.tsx`](app/[schoolSlug]/court/[courtId]/checkin/page.tsx)

- Resolve tenant → verify court belongs to school → `notFound()` if not
- Pass court, slug, status to `<CheckinFlow />`

### [`components/CheckinFlow.tsx`](components/CheckinFlow.tsx) (client)

State machine:

| Condition | UI |
|-----------|-----|
| Court occupied + no local checkin | Red "occupied" state + back button |
| Court free + not checked in | Name input + Check In button |
| Checked in (localStorage + API) | Confirmation + elapsed timer + Check Out |
| Checked out | Thank you + back to map |

- On mount: fetch `GET /api/{slug}/courts/{courtId}` for latest status
- localStorage key: `courtm8-checkin-{courtId}` stores `{ checkinId, checkerName, checkinTime }`
- API calls: POST checkin/checkout routes

---

## Phase 6 — API Routes

All routes under [`app/api/[schoolSlug]/courts/[courtId]/`](app/api/[schoolSlug]/courts/[courtId]/):

| Route | Method | Behavior |
|-------|--------|----------|
| [`route.ts`](app/api/[schoolSlug]/courts/[courtId]/route.ts) | GET | Return court JSON or 404 |
| [`checkin/route.ts`](app/api/[schoolSlug]/courts/[courtId]/checkin/route.ts) | POST | Body: `{ checkerName }`. If status !== `free` → 409. Transaction: create Checkin + set court `occupied`. Return 201 |
| [`checkout/route.ts`](app/api/[schoolSlug]/courts/[courtId]/checkout/route.ts) | POST | Body: `{ checkinId }`. Transaction: set checkoutTime, court → `free` |
| [`override/route.ts`](app/api/[schoolSlug]/courts/[courtId]/override/route.ts) | POST | Body: `{ status }`. Admin-only status override (free/occupied/reserved) |

Shared pattern in every route:

```typescript
try {
  const school = await resolveTenant(params.schoolSlug);
  const court = await getCourtForSchool(school.id, params.courtId);
  if (!court) return NextResponse.json({ error: "Not found" }, { status: 404 });
  // ... route logic
} catch (e) {
  if (e.message === "TENANT_NOT_FOUND") return NextResponse.json(..., { status: 404 });
}
```

---

## Phase 7 — Inngest Auto-Expiry

### [`inngest/client.ts`](inngest/client.ts)

Export configured Inngest client.

### [`inngest/functions.ts`](inngest/functions.ts)

Cron function `*/15 * * * *` (every 15 minutes):

1. Query checkins where `checkoutTime IS NULL` AND `checkinTime < now() - 90 minutes`
2. For each: transaction → set `checkoutTime`, `autoExpired = true`, court status → `free`
3. Log count of auto-released courts

### [`app/api/inngest/route.ts`](app/api/inngest/route.ts)

Serve Inngest functions via `serve()` from `inngest/next` (GET + POST).

---

## Phase 8 — Admin Panel

### Auth flow

- [`app/admin/[schoolSlug]/login/page.tsx`](app/admin/[schoolSlug]/login/page.tsx) — password form (shadcn Input + Button)
- Server action or route handler sets `admin_session` cookie = `ADMIN_PASSWORD` value on success
- [`app/admin/[schoolSlug]/page.tsx`](app/admin/[schoolSlug]/page.tsx) — check cookie matches `process.env.ADMIN_PASSWORD`, else redirect to login
- Logout: clear cookie via server action in [`app/admin/[schoolSlug]/actions.ts`](app/admin/[schoolSlug]/actions.ts)

### Admin panel UI

- Header: school name + Logout button
- Court list: name, status badge, Force Free / Force Occupied buttons → POST override API
- QR section: for each court, generate QR of `{NEXT_PUBLIC_APP_URL}/{slug}/court/{id}/checkin` using `qrcode.toDataURL()`, render as `<img>`, court name below, download button

---

## Phase 9 — README

Create [`README.md`](README.md) with:

1. **Overview** — multi-tenant court check-in MVP
2. **Local setup** — clone, `npm install`, create Supabase project, fill `.env.local`, migrate, seed, `npm run dev`
3. **Seed** — `npm run seed`
4. **Supabase Realtime** — manual step to enable UPDATE on `courts`
5. **Demo URLs** — `/demo-north-high` (4 courts), `/demo-south-high` (8 courts)
6. **Admin** — `/admin/demo-north-high`, password from `ADMIN_PASSWORD`
7. **Definition of Done checklist** — copy verbatim from spec

---

## Implementation Order

Execute in this sequence to avoid blocked steps:

1. Scaffold config + `package.json` + shadcn + globals/layout
2. Prisma schema → migrate (requires Supabase `DATABASE_URL`)
3. Seed data
4. `lib/` utilities (prisma, tenant, supabase, courts helper)
5. API routes (testable via curl)
6. CourtGrid + CourtCard + live map page
7. CheckinFlow + checkin page
8. Inngest auto-expiry
9. Admin login + panel + override API + QR codes
10. README + `.env.example` + `.gitignore` audit
11. Enable Supabase Realtime (manual) → verify cross-device updates

---

## Key Risks and Mitigations

| Risk | Mitigation |
|------|------------|
| Realtime not firing on Prisma writes | Use Supabase Postgres as `DATABASE_URL`; enable Replication on `courts`; verify snake_case column names match filter |
| Realtime filter mismatch | Filter on `school_id=eq.{uuid}` using mapped column name |
| QR codes with wrong host | Use `NEXT_PUBLIC_APP_URL` env var (user chose this) |
| Inngest not running locally | Document `npx inngest-cli dev` for local testing; production uses Inngest cloud |
| Admin cookie stores plaintext password | Acceptable for MVP per spec; note in README as dev-only pattern |

---

## Files Created (summary)

~35 files total across:

- Config: `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `components.json`, `.env.example`, `.gitignore`
- Prisma: `schema.prisma`, `seed.ts`, migration folder
- Lib: `prisma.ts`, `tenant.ts`, `supabase.ts`, `utils.ts`, `courts.ts`
- Components: `CourtGrid.tsx`, `CourtCard.tsx`, `CheckinFlow.tsx`, `ui/button.tsx`, `ui/input.tsx`
- Pages: 4 page routes + root layout/globals
- API: 5 court routes + inngest route
- Inngest: `client.ts`, `functions.ts`
- Admin: `page.tsx`, `login/page.tsx`, `actions.ts`
- Docs: `README.md`
