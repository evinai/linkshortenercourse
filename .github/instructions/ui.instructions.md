---
description: UI conventions — all UI must be built with shadcn/ui components
applyTo: "app/**/*.tsx,components/**/*.tsx,app/globals.css"
---

# UI Guidelines (shadcn/ui)

All UI in this app MUST be built with shadcn/ui components. Do NOT create custom components unless absolutely necessary (i.e. no shadcn component, registry item, or composition of existing ones can do the job). Before writing any UI, load the `shadcn` skill (`.agents/skills/shadcn/SKILL.md`) and follow it; it is the source of truth for up-to-date usage.

## Project setup

Verify with `npx shadcn@latest info` — do not assume.

- Style `base-nova`, base **`base`** (Base UI, not Radix), Tailwind v4, RSC enabled.
- UI components live in `components/ui` (alias `@/components/ui`); utilities in `@/lib/utils` (`cn`).
- Icons: `lucide-react` only.
- Theme tokens are defined in `app/globals.css`; edit that file, never create another global stylesheet.
- Base UI means custom triggers use the **`render`** prop, not `asChild`. See `.agents/skills/shadcn/rules/base-vs-radix.md`.
- Toasts use the shadcn `toast` component (Base UI project), not `sonner` — check the docs before use.

## Workflow

1. Check `components/ui` for an already-installed component before adding anything.
2. If missing, search then install with the CLI: `npx shadcn@latest search @shadcn -q "<term>"`, then `npx shadcn@latest add <component>`.
3. Before using a component, run `npx shadcn@latest docs <component>` and fetch the URLs to confirm the current API.
4. After adding a component, read the generated file and verify imports, composition and icon library.
5. Never hand-write or copy a component into `components/ui` — always install via the CLI. Never use `--overwrite` without explicit user approval.
6. Do not edit installed `components/ui/*` files to restyle one usage; use variants and `className` at the call site.

## Composition rules

- Compose from shadcn primitives (e.g. settings page = `Tabs` + `Card` + form controls; dashboard = `Sidebar` + `Card` + `Table`).
- Use existing components instead of styled markup:
  - Callouts → `Alert`; empty states → `Empty`; loading → `Skeleton` / `Spinner`
  - Status/labels → `Badge`; dividers → `Separator` (not `<hr>` or `border-t` divs)
  - Tabular data → `Table`; confirmations → `AlertDialog`; modals → `Dialog`; side panels → `Sheet`
- Use full `Card` composition: `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- `Dialog`, `Sheet`, `Drawer` always need a title (`DialogTitle`, etc.; `className="sr-only"` if hidden).
- Items go inside their group (`SelectItem` in `SelectGroup`, `DropdownMenuItem` in `DropdownMenuGroup`, …).
- `TabsTrigger` must be inside `TabsList`; `Avatar` always has `AvatarFallback`.
- `Button` has no loading prop: compose `Spinner` + `data-icon` + `disabled`.

## Forms

- Layout with `FieldGroup` + `Field` (`FieldLabel`, `FieldDescription`, `FieldError`); never `div` + `space-y-*`.
- Validation: `data-invalid` on `Field`, `aria-invalid` on the control.
- Inputs with addons/buttons use `InputGroup` + `InputGroupInput` / `InputGroupAddon`.
- Group related checkboxes/radios with `FieldSet` + `FieldLegend`; 2–7 option sets use `ToggleGroup`.

## Styling

- Use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`); never raw colors like `bg-blue-500` and no manual `dark:` color overrides.
- Prefer built-in `variant` / `size` props before custom classes.
- `className` is for layout (margin, width, flex, grid) only — don't override component colors or typography.
- Use `flex` + `gap-*` instead of `space-x-*` / `space-y-*`; `size-*` instead of equal `w-* h-*`; `truncate` shorthand.
- Use `cn()` for conditional classes. No manual `z-index` on overlay components.

## Icons

- Import from `lucide-react`, passed as components (`icon={CheckIcon}`).
- Inside `Button`, use `data-icon="inline-start"` / `"inline-end"`; no sizing classes (`size-4`) on icons inside shadcn components.

## Next.js / auth specifics

- Components using hooks, state, or event handlers need `"use client"`; keep pages as Server Components where possible and push interactivity into the smallest shadcn-composed client leaf.
- Clerk auth UI (`SignInButton`, `UserButton`, etc.) should be rendered with shadcn components (e.g. a shadcn `Button` as the child/trigger) rather than custom-styled elements. See the `clerk-nextjs-patterns` skill.
- Read the relevant guide in `node_modules/next/dist/docs/` before using Next.js APIs (see `AGENTS.md`).

## When a custom component is allowed

Only if no shadcn component, registry item (`npx shadcn@latest search`), or composition covers the need. If so:

- Build it from shadcn primitives, using the rules above.
- Place it in `components/` (not `components/ui/`), keep it small and single-purpose.
- Explain in the PR/response why no shadcn option sufficed.
