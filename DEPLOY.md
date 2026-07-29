# Pathwise — Deployment Guide

## Prerequisites

- Node.js 20+
- A [Supabase](https://supabase.com) project with a PostgreSQL database
- An [OpenAI](https://platform.openai.com) API key with access to `gpt-4o-mini`
- A [Vercel](https://vercel.com) account connected to your Git repository

---

## 1. Local setup

Clone the repo and install dependencies:

```bash
npm install
```

Copy the example environment file and fill in your values:

```bash
cp .env.example .env.local
```

`.env.local` requires two variables:

```
DATABASE_URL="postgresql://postgres:<password>@db.<project-ref>.supabase.co:5432/postgres"
OPENAI_API_KEY="sk-..."
```

You can find the `DATABASE_URL` in your Supabase project under **Settings → Database → Connection string → URI**.

---

## 2. Database migration

Generate the Prisma client:

```bash
npx prisma generate
```

Apply the migration to your Supabase database:

```bash
npx prisma migrate deploy
```

This applies `prisma/migrations/20260728000000_init/migration.sql`, which creates the `AssessmentSession` and `AssessmentResponse` tables.

Verify the tables exist by checking **Supabase → Table Editor**.

---

## 3. Seed a test session (optional but recommended)

Insert one test session so you can verify the results page end-to-end before going live:

```bash
npx prisma db seed
```

This creates a session with ID `test-session-00000000-0000-0000-0000-000000000001` assigned to the `starting-out` persona. Once the app is running, navigate to:

```
/results/test-session-00000000-0000-0000-0000-000000000001
```

---

## 4. Verify locally

Start the dev server:

```bash
npm run dev
```

Walk through the full flow:

1. `/` — homepage loads, Finley mascot appears, CTA links to `/assessment`
2. `/assessment` — 10 questions render with card transitions and progress bar
3. After question 10 — loading overlay appears, `submitAssessment` fires (requires `DATABASE_URL` and `OPENAI_API_KEY`)
4. `/results/[sessionId]` — persona name, traits, and AI summary appear with staggered animation

Run the test suite:

```bash
npm test
```

---

## 5. Deploy to Vercel

### 5a. Connect your repository

1. Go to [vercel.com/new](https://vercel.com/new)
2. Import your Git repository
3. Vercel will auto-detect Next.js — leave the build settings at their defaults

### 5b. Set environment variables

In **Vercel → Project → Settings → Environment Variables**, add:

| Name | Value | Environments |
|---|---|---|
| `DATABASE_URL` | Your Supabase connection string | Production, Preview, Development |
| `OPENAI_API_KEY` | Your OpenAI API key | Production, Preview, Development |

### 5c. Deploy

Trigger a deployment by pushing to your main branch, or click **Redeploy** in the Vercel dashboard.

Vercel runs `npm run build` automatically. The build includes `prisma generate` via the Prisma client's postinstall hook.

---

## 6. Post-deployment checks

After the deployment succeeds:

- [ ] Visit the production URL — homepage loads
- [ ] Complete the assessment end-to-end — verify a results page is generated
- [ ] Check Supabase **Table Editor → AssessmentSession** — confirm a new row was inserted
- [ ] Check Supabase **Table Editor → AssessmentResponse** — confirm 10 rows for that session
- [ ] Visit `/results/test-session-00000000-0000-0000-0000-000000000001` — test seed session renders

---

## Environment variable reference

| Variable | Description | Required |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string for Supabase | Yes |
| `OPENAI_API_KEY` | OpenAI API key for `gpt-4o-mini` summarisation | Yes |

---

## Useful commands

| Command | Description |
|---|---|
| `npm run dev` | Start local development server |
| `npm test` | Run the full test suite |
| `npx prisma generate` | Regenerate Prisma client after schema changes |
| `npx prisma migrate deploy` | Apply pending migrations to the database |
| `npx prisma migrate dev` | Create and apply a new migration (local dev only) |
| `npx prisma db seed` | Insert the test session into the database |
| `npx prisma studio` | Open Prisma Studio to browse the database |
| `npm run build` | Build for production |
