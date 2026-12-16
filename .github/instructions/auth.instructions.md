---
description: Auth conventions — all authentication and authorization in this app is handled exclusively by Clerk
applyTo: "app/**/*.{ts,tsx},components/**/*.{ts,tsx},lib/**/*.ts,db/**/*.ts,proxy.ts"
---

# Auth Guidelines (Clerk only)

All authentication and authorization in this app is handled via **Clerk** (`@clerk/nextjs`). Auth MUST NOT be handled any other way.

## Hard rules

- Do NOT use or add any other auth solution: no NextAuth/Auth.js, Better Auth, Lucia, Supabase Auth, Firebase Auth, Passport, etc.
- Do NOT hand-roll auth: no custom login/signup forms or pages that collect credentials, no password handling or hashing, no custom session cookies, no hand-rolled JWT issuing or verification, no `users`/`sessions`/`passwords` tables for authentication.
- Identify users only by the Clerk `userId` (e.g. store it as a text column such as `userId` on rows a user owns). Never trust a user id sent from the client (body, query, params, headers); always derive it from Clerk on the server.
- Never expose or log `CLERK_SECRET_KEY`. Only `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` may reach the client. Keep keys in `.env` and never commit them.

## Required workflow

Before writing ANY Clerk-related code (provider, middleware/proxy, route protection, Server Actions, API routes, sign-in/up UI, caching of user data), load the `clerk-nextjs-patterns` skill (`.agents/skills/clerk-nextjs-patterns/SKILL.md`) and follow it, including the relevant file in its `references/` folder. It is the source of truth; do not rely on memory of older Clerk APIs.

Also read the relevant guide in `node_modules/next/dist/docs/` before using Next.js APIs (see `AGENTS.md`).

## Project conventions

- SDK: `@clerk/nextjs` v7 (Core 3). Use current APIs (`<Show>`, `isAuthenticated`), not the Core 2 `<SignedIn>` / `<SignedOut>` / `<Protect>` equivalents.
- `<ClerkProvider>` wraps the app in `app/layout.tsx`. Do not add a second provider.
- `proxy.ts` (Next.js 16 replacement for `middleware.ts`) contains a bare `clerkMiddleware()`. Keep it bare and do not add `createRouteMatcher` (deprecated in `@clerk/nextjs` 7). Do not create `middleware.ts`.
- Do NOT rely on the proxy alone for protection. Protect each resource individually:
  - Pages: `await auth.protect()` (add a sibling `loading.tsx` when the whole page is gated).
  - Route Handlers: check `await auth()` and return `401` if not signed in, `403` if signed in without permission.
  - Server Actions / Server Functions: check `await auth()` at the start of every action.
- Server code uses `await auth()` / `currentUser()` from `@clerk/nextjs/server` (always `await`). Client Components use hooks (`useAuth`, `useUser`) from `@clerk/nextjs`. Never mix them.
- Scope every database query for user-owned data by the Clerk `userId` so users can only read or modify their own records.
- Conditional UI by auth state uses `<Show when="signed-in" | "signed-out">`; use feature/permission/role props for authorization checks (prefer permission over role).
- Sign-in / sign-up use Clerk's `<SignInButton>`, `<SignUpButton>`, `<SignIn />`, `<SignUp />`, and `<UserButton />`; account management uses `<UserProfile />`. Never build credential forms by hand.

## Cache Components / Suspense

- Server Components that call `auth()` / `currentUser()`, and any server-rendered `<Show>`, must be wrapped in `<Suspense>` as close to the auth-dependent UI as possible. Keep `<ClerkProvider>` and static layout outside the boundary.
- Wrap catch-all `<SignIn />`, `<SignUp />`, `<UserProfile />` pages in `<Suspense>`.
- Never call `auth()` inside a `'use cache'` function: read `userId` outside and pass it in as an argument so it becomes part of the cache key.

## UI

Clerk UI triggers should be composed with shadcn/ui components (e.g. a shadcn `Button` as the child of `SignInButton` / `SignUpButton`), per `ui.instructions.md`. Do not use raw colors or custom-styled `<button>` elements.
