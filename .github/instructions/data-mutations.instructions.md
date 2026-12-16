---
description: Data mutation conventions — Server Actions called from Client Components, validated with Zod, delegating to helper functions in /data that wrap Drizzle queries
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},data/**/*.ts,lib/**/*.ts,actions/**/*.ts"
---

# Data Mutation Guidelines

All data mutations (insert, update, delete) in this app MUST be done via **Server Actions**, which call **helper functions in the `/data` directory**. No other approach is allowed.

## Hard rules

- Mutate data ONLY through Server Actions (`"use server"`). Do NOT mutate via Route Handlers (`app/api/**/route.ts`), client-side `fetch`, or directly from Server/Client Components.
- Server Actions are invoked from **Client Components** (`"use client"`), e.g. from event handlers, `useTransition`, or form submit handlers.
- Server Actions MUST NOT run raw SQL and MUST NOT interact with Drizzle directly. Do NOT import `db`, `drizzle-orm`, or `@/db/schema` in an action file.
- All database writes go through helper functions in `/data` (e.g. `data/links.ts`) that wrap Drizzle ORM queries. Server Actions call these helpers and nothing else for persistence.
- Reads for rendering follow `data-fetching.instructions.md`; Server Actions are for mutations only.

## Server Action conventions

- Place actions in colocated `actions.ts` files next to the route (e.g. `app/dashboard/actions.ts`), each starting with the `"use server"` directive. Export small, single-purpose, named `async` functions (e.g. `createLink`, `deleteLink`).
- Arguments MUST have strict, explicit TypeScript types (an object type or a type inferred from a Zod schema). Do NOT use the `FormData` type (or `any`/`unknown` without validation) as an action parameter. Client Components extract values and pass typed objects.
- Return a typed result for expected failures instead of throwing, e.g. `{ success: true; data: T } | { success: false; error: string }`.
- Call `revalidatePath`/`revalidateTag` after a successful mutation when rendered data changes. Read the relevant guide in `node_modules/next/dist/docs/` first (see `AGENTS.md`).

## Validation (Zod)

- ALL data passed to a Server Action MUST be validated with **Zod** inside the action, before any other work. Server Actions are public endpoints; TypeScript types alone do not protect at runtime.
- Define a schema per action, derive the argument type from it with `z.infer`, and use `safeParse`. Return a failure result when validation fails; never pass unvalidated input to a `/data` helper.
- Use strict schemas (`z.strictObject(...)` or `.strict()`) and constrain values (e.g. `z.url()`, `.min()`/`.max()`, enums).
- Share the schema with the Client Component for client-side form validation if desired, but the server-side parse is mandatory.

## Auth and user-owned data

- Derive `userId` from Clerk inside the action (`await auth()` from `@clerk/nextjs/server`). If there is no user, return an unauthorized failure result. Never accept a user id as an action argument or from any client input. Follow `auth.instructions.md` (and load the `clerk-nextjs-patterns` skill before writing Clerk code).
- Pass `userId` to `/data` helpers, which MUST scope updates/deletes by it (e.g. `and(eq(links.id, id), eq(links.userId, userId))`) so users can only modify their own records.

## `/data` helper conventions

- One file per domain/entity; export single-purpose, named `async` functions (e.g. `insertLink`, `updateLink`, `deleteLink`) using the shared `db` from `@/db` and tables from `@/db/schema`.
- Prefer Drizzle's query builder. Avoid `sql` raw fragments; never interpolate user input into raw SQL.
- Give helpers explicit parameter types and typed return values (infer from the schema, e.g. `typeof links.$inferInsert`).
- Helpers contain data access only: no validation of request input, no auth calls, no `revalidatePath`, no reading of cookies/headers.

## Example

```ts
// data/links.ts
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function insertLink(data: typeof links.$inferInsert) {
  const [link] = await db.insert(links).values(data).returning();
  return link;
}

export async function deleteLinkById(id: number, userId: string) {
  await db.delete(links).where(and(eq(links.id, id), eq(links.userId, userId)));
}
```

```ts
// app/dashboard/actions.ts
'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { insertLink } from '@/data/links';

const createLinkSchema = z.strictObject({
  url: z.url(),
  slug: z.string().min(3).max(32),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const { userId } = await auth();
  if (!userId) return { success: false, error: 'Unauthorized' } as const;

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: 'Invalid input' } as const;

  const link = await insertLink({ ...parsed.data, userId });
  revalidatePath('/dashboard');
  return { success: true, data: link } as const;
}
```

```tsx
// components/create-link-form.tsx
'use client';

import { createLink } from '@/app/dashboard/actions';
// collect values (shadcn/ui form components, see ui.instructions.md),
// then call: await createLink({ url, slug })
```
