# Courtm8

Multi-tenant live court availability and QR check-in for high schools. Each school has its own slug, theme, courts, and isolated data.

## Project Overview

- **Live court map** — Real-time status updates via Supabase Realtime on the `courts` table
- **QR check-in** — Players scan a court QR code, check in/out, with 90-minute auto-expiry via Inngest
- **Admin panel** — Password-protected overrides and downloadable QR codes per court

## Local Setup

### 1. Install dependencies

```bash
npm install
```

Install [Gitleaks](https://github.com/gitleaks/gitleaks) for secret scanning in git hooks (required for commit/push):

```bash
brew install gitleaks
gitleaks version
```

`npm install` runs the `prepare` script and installs Husky git hooks automatically.

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. From **Project Settings → API**, copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public** key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role** key → `SUPABASE_SERVICE_ROLE_KEY` (server-only; never expose to the client)
3. From **Project Settings → Database**, copy both connection strings:
   - **Transaction pooler** (port 6543) → `DATABASE_URL`
   - **Direct** or **Session** (port 5432) → `DIRECT_URL` (used for migrations)

### 3. Configure environment

Copy `.env.example` to `.env.local` and fill in all values:

```bash
cp .env.example .env.local
```

| Variable                        | Description                                             |
| ------------------------------- | ------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL                                    |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key                                       |
| `SUPABASE_SERVICE_ROLE_KEY`     | Supabase service role key                               |
| `DATABASE_URL`                  | Supabase transaction pooler URL (app runtime)           |
| `DIRECT_URL`                    | Supabase direct URL (Prisma migrations)                 |
| `INNGEST_EVENT_KEY`             | From [Inngest dashboard](https://app.inngest.com)       |
| `INNGEST_SIGNING_KEY`           | From Inngest dashboard                                  |
| `ADMIN_PASSWORD`                | Admin panel password (default: `courtm8admin`)          |
| `NEXT_PUBLIC_APP_URL`           | Base URL for QR codes (`http://localhost:3000` locally) |

### 4. Run database migration and seed

Prisma reads env from `.env.local` via the npm scripts below (not from `source .env.local` in the shell).

```bash
npm install
npm run db:migrate -- --name init
npx prisma generate
npm run db:seed
```

**Both `DATABASE_URL` and `DIRECT_URL` must be set** in `.env.local`. If you only have a direct connection for now, set `DATABASE_URL` to the same value as `DIRECT_URL` until you add the pooler URL.

### 5. Enable Supabase Realtime (manual)

After migrations create the `courts` table:

1. Open Supabase Dashboard → **Database** → **Replication**
2. Enable the **`courts`** table for Realtime
3. Restrict to **UPDATE** events only (status changes)

Without this step, the live court map will not update across devices without a refresh.

### 6. Start the dev server

```bash
npm run dev
```

For Inngest auto-expiry locally:

```bash
npx inngest-cli@latest dev
```

## Seed Data

Re-run seed anytime (wipes and recreates demo data):

```bash
npm run seed
```

Creates:

- **Demo North High School** (`demo-north-high`) — 4 courts
- **Demo South High School** (`demo-south-high`) — 8 courts

## Demo URLs

| School           | Court map          | Admin                    |
| ---------------- | ------------------ | ------------------------ |
| North (4 courts) | `/demo-north-high` | `/admin/demo-north-high` |
| South (8 courts) | `/demo-south-high` | `/admin/demo-south-high` |

Production examples:

- `https://courtm8.app/demo-north-high`
- `https://courtm8.app/demo-south-high`

## Git hooks

Hooks run automatically after `npm install` (via Husky).

| Hook           | What runs                                                                                                                 |
| -------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **pre-commit** | Block sensitive paths (`.env.local`, keys, etc.) → Gitleaks on staged changes → Prettier + ESLint `--fix` on staged files |
| **pre-push**   | Block tracked/pushed sensitive paths → Gitleaks on commits being pushed → `tsc --noEmit`                                  |

Manual checks (same as CI would use):

```bash
npm run lint
npm run typecheck
npm run format:check
```

**Do not bypass hooks** for env or secret files. In emergencies only: `git commit --no-verify` / `git push --no-verify`.

### Recovery: stop tracking a secret file

If a sensitive file was committed before hooks were added:

```bash
git rm --cached .env.local   # example
git commit -m "Stop tracking local env file"
```

Confirm only the template is tracked: `git ls-files | grep env` should show `.env.example` only.

## Admin Panel

1. Visit `/admin/demo-north-high` (or south slug).
2. Log in with the password from `ADMIN_PASSWORD` (default: `courtm8admin`).
3. Use **Force Free** / **Force Occupied** to override court status.
4. Download QR codes for each court’s check-in URL.

## Definition of Done

- [ ] `courtm8.app/demo-north-high` shows 4 courts with live status
- [ ] `courtm8.app/demo-south-high` shows 8 courts with completely separate data
- [ ] Checking into a court on one device updates the map on another device in real time without refreshing
- [ ] Checking out releases the court and updates all connected devices
- [ ] Auto-expiry releases occupied courts after 90 minutes
- [ ] Admin panel at `/admin/demo-north-high` allows manual status override
- [ ] QR codes are downloadable from the admin panel
- [ ] No court data from one school ever appears on another school's page
