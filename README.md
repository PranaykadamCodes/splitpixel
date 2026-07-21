# SplitPixel 🟩

A simple, playful expense-splitting app for friends, roommates, and trips —
built with a retro pixel-art dashboard aesthetic. Track shared expenses,
split equally or by exact amounts, and let SplitPixel work out who owes whom.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript**
- **Tailwind CSS v4** with a custom pixel-art design system (chunky hard
  shadows, notched "pixel-cut" corners, `Press Start 2P` + `VT323` fonts
  bundled locally via `@fontsource`, no external font CDN)
- **Zod** for validation, **React Hook Form**-free native Server Actions
  with `useActionState` for forms
- **TanStack Query** provider wired up for future client-side data needs
- **Framer Motion** for dialog/modal transitions
- **SQLite via Node's built-in `node:sqlite`** as the database driver (see
  note below on why, and how to move to Prisma + Postgres)

## Getting started

Requires **Node.js 22.5+** (for the built-in `node:sqlite` module).

```bash
npm install
npm run dev
```

Open http://localhost:3000. A SQLite file is created automatically at
`data/splitpixel.db` on first run — no database setup needed.

For a production build:

```bash
npm run build
npm run start
```

## A note on the database driver

The original spec called for **Prisma + PostgreSQL**. This project ships
with `prisma/schema.prisma` documenting that exact data model, ready to use.
However, the runtime code (`lib/db.ts`, `lib/queries.ts`, `actions/*.ts`)
talks directly to **SQLite via Node's built-in `node:sqlite` module**
instead of a generated Prisma Client, for one practical reason: this
project was built in a sandboxed environment whose network egress didn't
allow downloading Prisma's compiled query-engine binaries. Node's built-in
SQLite driver needs no binary download at all, so the app runs and builds
with zero external dependencies beyond `npm install`.

**In your own environment (with normal internet access), switching to
Prisma + Postgres is straightforward:**

1. `npm install prisma @prisma/client` (already a dependency) and set
   `DATABASE_URL` in `.env` to your Postgres connection string.
2. `npx prisma migrate dev` using the provided `prisma/schema.prisma`
   (the model names/fields match the SQLite schema in `lib/db.ts` 1:1).
3. Replace the raw `db.prepare(...).get()/.all()/.run()` calls in
   `lib/queries.ts` and `actions/*.ts` with the equivalent
   `prisma.model.findMany()/findUnique()/create()` calls. The query logic
   itself (joins, filters) is simple enough that this is a mechanical,
   file-by-file swap — there's no ORM-specific business logic to unwind.

Everything else (auth, validation, UI, balance-calculation engine) is
independent of the database layer and won't need to change.

## What's implemented

- **Auth**: email + password only (no OTP/2FA, per spec), httpOnly JWT
  session cookies, middleware-protected routes. Google login was scoped
  out (marked optional in the brief) — see below if you want to add it.
- **Groups**: create with type/emoji/description, invite members by email
  (they need an existing account), remove members, delete group (owner
  only).
- **Expenses**: title, amount, date, category, notes, paid-by, and
  **equal** or **exact-amount** splitting. Full edit/delete.
- **Balances**: automatic per-member net balance and a simplified
  "who owes whom" debt list (greedy min-transaction algorithm), plus
  manual "mark as settled" (no payment gateway, per spec).
- **Dashboard**: total expenses, you owe / you're owed, active groups,
  recent expenses, activity feed.
- **Search**: across groups, expenses, and members.
- **Profile & Settings**: name/avatar editing, dark/light theme toggle
  (dark by default), logout.
- **Design**: pixel borders/shadows, notched corners, hover/press
  animations, responsive sidebar (desktop) + bottom nav (mobile), empty
  states, loading skeletons, confirm dialogs.

## What's intentionally out of scope (per the brief)

No AI features, no banking/payment integration, no percentage/weighted/
itemized splits, no OTP/2FA/email verification, no real-time
collaboration. Google login is stubbed out but not wired up — the brief
marked it optional, and adding it just means installing `next-auth` (or
similar) and pointing it at Google's OAuth endpoints once you have API
credentials.

## Project structure

```
app/
├── (auth)/login, register        — auth pages
├── (app)/dashboard, groups,       — main app (shared sidebar/nav layout)
│         expenses, profile,
│         settings, search
├── page.tsx                       — landing page
└── not-found.tsx                  — 404

components/
├── ui/        — pixel-art primitives (button, card, dialog, tabs, ...)
├── layout/    — sidebar, topbar, bottom nav, app shell
├── group/     — group card, member list, balances panel, settle dialog
├── expense/   — expense form, expense list
└── shared/    — auth forms, submit button, theme toggle

lib/            — db, auth, validators, balance engine, utils
actions/        — Next.js Server Actions (mutations)
types/          — shared TypeScript types + constants
prisma/         — reference schema for a future Postgres migration
```
