# Wedding Card Wholesale Management System

Next.js + Supabase internal wholesale operations system designed to scale to multi-tenant SaaS.

## Tech Stack

- Next.js (App Router)
- Supabase (PostgreSQL + Auth)
- Deployment target: Vercel

## Deliverables in this repository

- Database schema: `supabase/schema.sql`
- Architecture and module breakdown: `docs/architecture.md`
- Next.js app scaffold with module pages and server actions

## Quick Start

```bash
npm install
npm run dev
```

Create `.env.local`:

```bash
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
```
