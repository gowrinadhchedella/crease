# Crease

**Find Players. Fill Teams. Play Cricket.**

Crease is a cricket-only social matchmaking platform. Players build a cricket profile, then find nearby players and matches, create matches with a two-team slot system, send and receive join requests and invitations, connect with other players, and optionally subscribe to **Crease Pro** for priority placement.

## Stack

- **Next.js 16** (App Router) + **TypeScript** + **Tailwind CSS 4**
- **Supabase** (Postgres + Auth + Storage) — real SQL migrations, Row Level Security on every table, `SECURITY DEFINER` Postgres functions for the concurrency-sensitive join/waitlist flow
- **Razorpay** for Crease Pro subscription payments

## Prerequisites

- Node.js 20+
- [Docker](https://www.docker.com/) (for running Supabase locally)
- npm

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Start Supabase locally** (spins up Postgres, Auth, Storage, and Studio in Docker)

   ```bash
   npx supabase start
   ```

   This prints your local `API_URL`, `ANON_KEY`, and `SERVICE_ROLE_KEY` — copy them into `.env.local` (see step 3). The first run downloads several Docker images and can take a few minutes.

3. **Configure environment variables**

   ```bash
   cp .env.example .env.local
   ```

   Fill in the values from `supabase start`'s output. Google OAuth and Razorpay are optional for local development — the app runs fully without them (Google sign-in and Pro checkout will simply be unavailable until configured).

4. **Apply migrations and seed demo data**

   ```bash
   npx supabase db reset
   ```

   This runs every migration in `supabase/migrations/` in order and then `supabase/seed.sql`, which creates 12 demo accounts, four demo matches (including one with a full team and an active waitlist), connections, and notifications so the app is testable immediately.

5. **Generate database types** (already committed, but regenerate after changing the schema)

   ```bash
   npx supabase gen types typescript --local > lib/types/database.types.ts
   ```

6. **Run the app**

   ```bash
   npm run dev
   ```

   Visit [http://localhost:3000](http://localhost:3000).

### Demo accounts

Every seeded account uses the password `password123`. A few to try:

| Email | Notes |
|---|---|
| `arjun@crease.dev` | Organizer of "Sunday Morning Cricket" and "Evening Knockout" |
| `sai@crease.dev` | Organizer of "Weekend Derby Match" (Team A full, active waitlist) |
| `priya@crease.dev` | Active Crease Pro subscriber |
| `rahul@crease.dev`, `karthik@crease.dev` | Connected to Arjun; good for testing the connections/invitations flow |

## Environment Variables

See `.env.example` for the full list. Never commit real secrets — `.env.local` is gitignored.

- `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` — from `supabase start` (local) or your hosted project's API settings
- `SUPABASE_SERVICE_ROLE_KEY` — **server-only**, used for the Razorpay webhook and a few trusted server actions that must bypass RLS
- `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` / `..._SECRET` — optional, enables the "Continue with Google" button
- `RAZORPAY_KEY_ID` / `RAZORPAY_KEY_SECRET` / `RAZORPAY_WEBHOOK_SECRET` / `NEXT_PUBLIC_RAZORPAY_KEY_ID` — optional, enables Crease Pro checkout. Without these, the checkout button surfaces a clear "not configured" message rather than failing silently.

## Database Schema

18+ migrations in `supabase/migrations/`, applied in order. Highlights:

- `profiles`, `cricket_details` — user + cricket-specific data, one-to-one
- `matches`, `match_teams`, `match_participants` — a match always has exactly two teams (`team_a`, `team_b`), auto-created by a trigger
- `join_requests`, `match_invitations`, `waitlist_entries` — the request/invite/waitlist lifecycle
- `connections`, `notifications`, `subscriptions`, `payments`, `removal_records`

Row Level Security is enabled on every table. Notably, `match_participants` and `join_requests` have **no client-facing INSERT-to-accepted policy** — acceptance only happens through `SECURITY DEFINER` functions (`accept_join_request`, `accept_invitation`, `remove_participant`, `cancel_match`), which is what actually guarantees "the organizer always has final say" at the database level, not just in the UI. Those same functions use an atomic conditional `UPDATE` on `match_teams.slots_filled` to prevent overbooking when two accept actions race.

## Deployment

1. Create a hosted Supabase project and push the migrations: `npx supabase link --project-ref <ref>` then `npx supabase db push`.
2. Run `supabase/seed.sql` against the hosted project only if you want demo data in production (not recommended — it inserts directly into `auth.users`).
3. Set the environment variables above in your hosting provider (e.g. Vercel), pointing at the hosted Supabase project and real Razorpay keys.
4. Configure the Razorpay webhook (Settings → Webhooks) to point at `https://<your-domain>/api/razorpay/webhook`, subscribed to `payment.captured`.
5. `npm run build && npm run start`, or deploy to Vercel directly.

## Project Structure

```
app/
├── (auth)/              Login, sign-up, forgot/reset password
├── (app)/                Authenticated app shell — dashboard, matches, players, etc.
├── profile-setup/        Post-signup onboarding wizard
├── auth/callback/        OAuth/magic-link code exchange
└── api/razorpay/         Order creation + webhook routes
components/                Organized by feature (matches, players, connections, profile, pro, ...)
lib/
├── actions/               Server Actions (mutations)
├── supabase/               Browser/server/middleware Supabase client factories
├── validations/            Zod schemas
└── data.ts                Server-only read helpers
supabase/
├── migrations/            SQL migrations, applied in order
└── seed.sql               Demo data
```
