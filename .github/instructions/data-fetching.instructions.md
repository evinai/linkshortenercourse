---
description: Data fetching conventions — server components calling helper functions in /data that wrap Drizzle queries
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,lib/**/*.ts"
---

# Data Fetching Guidelines

All data fetching in this app MUST be done in **Server Components**, via **helper functions in the `/data` directory**. No other approach is allowed.

## Hard rules

- Fetch data ONLY in Server Components. Do NOT fetch data in Client Components (`"use client"`), `useEffect`, SWR/React Query, or client-side `fetch`.
- Do NOT create Route Handlers (`app/api/**/route.ts`) or Server Actions whose purpose is to read data for rendering. (Mutations are out of scope for this file.)
- All database reads go through helper functions in `/data` (e.g. `data/links.ts`). Server Components call these helpers and nothing else for data.
- Helper functions wrap Drizzle ORM queries using the shared `db` from `@/db` and tables from `@/db/schema`.
- Do NOT use Drizzle (`db`, `drizzle-orm` operators, schema tables) or raw SQL directly in Server Components, pages, layouts, or any file outside `/data`.
- Do NOT import `db` or `@/db/schema` anywhere except `/data` (and `db/` itself).
- Never call helper functions from Client Components. Pass the fetched data down as props instead.

## Helper function conventions

- One file per domain/entity in `/data` (e.g. `data/links.ts`); export small, single-purpose, named `async` functions (e.g. `getLinksByUserId`, `getLinkBySlug`).
- Prefer Drizzle's query builder (`select`, `eq`, `and`, …). Avoid `sql` raw fragments unless the query builder cannot express it; never interpolate user input into raw SQL.
- Give functions explicit parameter types and return typed results (infer from the schema, e.g. `typeof links.$inferSelect`).
- Helpers contain data access only: no JSX, no UI logic, no reading of request/cookies/headers.

## Auth and user-owned data

- Helpers that return user-owned data MUST take a `userId` argument and filter by it in the query, so users can only read their own records.
- Derive `userId` from Clerk on the server (`await auth()` from `@clerk/nextjs/server`) in the Server Component, then pass it to the helper. Never accept a user id from the client (params, query, body, headers). Follow `auth.instructions.md`.
- Do NOT call `auth()` inside a `'use cache'` function; read `userId` outside and pass it as an argument.

## Example

```ts
// data/links.ts
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function getLinksByUserId(userId: string) {
  return db.select().from(links).where(eq(links.userId, userId));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from '@clerk/nextjs/server';
import { getLinksByUserId } from '@/data/links';

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  // render with shadcn/ui components (see ui.instructions.md)
}
```

Read the relevant guide in `node_modules/next/dist/docs/` before using Next.js data-fetching/caching APIs (see `AGENTS.md`).
