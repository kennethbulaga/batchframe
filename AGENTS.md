<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Agent Workflow

### When Planning (`/plan` or asked to plan)

- Do NOT edit application code.
- Check `## Gotchas` below and `.agent/lessons.md` before designing.
- Write or append a token-lean blueprint to `./PLAN.md` with only:
  1. Goal (1-2 sentences)
  2. Files to Modify / Create (exact paths)
  3. Step-by-Step Changes (numbered, concrete, key types/signatures)
  4. Edge Cases (manual checks only — do NOT include test, lint, typecheck, or build commands for the implementing agent to run; the user tests manually to save tokens)

### When Implementing (`@PLAN.md`)

- Follow `./PLAN.md` strictly; do not refactor unrelated code.
- Do NOT run test, lint, typecheck, or build tool calls unless explicitly requested; the user tests manually to save tokens.
- If a fix fails twice, STOP and report the exact error instead of looping.

### When Asked to Log "Aha" Moments (`log aha`)

- Only capture non-obvious, repeatable traps (RLS quirks, silent failures, build traps). Skip routine fixes. If none, reply "None" and edit nothing.
- **Short repo-wide rule (max 25 words):** Propose a 1-line imperative bullet for `## Gotchas` below.
- **Complex root cause:** Propose a compact entry (`Title / Symptom / Root Cause / Fix`) for `.agent/lessons.md`, plus a 1-line pointer under `## Gotchas` if needed.
- Always show the proposed edit for approval before writing.

## Source of Truth Map

- `PRODUCT.md` — product scope, users, and v1 guardrails.
- `DESIGN.md` — visual tokens, surfaces, motion, and component rules.
- `master_blueprint.md` — data model, canvas pipeline, and phase roadmap.

## Coding & Architecture Rules (Next.js 16 + React 19 + Tailwind v4)

- **Colocation & Private Folders:** Never use a monolithic dumping-ground `components/` folder. Group feature files next to their route using `_`-prefixed private folders (`app/_components/`, `app/_lib/`, `app/_store/`, `app/_types/`). Keep `components/ui/` strictly for `shadcn/ui` primitives.
- **Server/Client Boundary:** Default to React Server Components for `layout.tsx`, `page.tsx`, metadata, and static chrome. Place `"use client"` strictly at the interactive workspace boundary and keep browser-only APIs (`HTML5 Canvas`, `createImageBitmap`, `Blob`, `fflate`, `Zustand`) inside client modules.
- **Zero Backend Discipline:** Do not introduce API routes, Server Actions, databases, or external file storage. All image processing and ZIP packaging run 100% in the browser.
- **Clean Code & Strict TypeScript:** Follow SRP (Single Responsibility Principle), KISS, and DRY. Never use `any`. Define explicit interfaces and discriminated unions for photo items, frame slots, fit modes, export states, and canvas transforms.
- **Styling & Variants:** Use Tailwind CSS v4 (`@theme` CSS-first tokens) and `cva` (`class-variance-authority`) for reusable component variants. Avoid massive inline utility class strings in JSX—extract repeated interactive controls into focused wrapper components.

## Skill Routing (Global Skills)

- **Design System & Audits:** `impeccable` (`PRODUCT.md`, `DESIGN.md`, `.impeccable/design.json`, Operate-mode discipline, `audit`/`polish`).
- **UI Primitives:** `shadcn` (`base-nova` / `@base-ui/react`: `render` prop not `asChild`, `gap-*` not `space-y-*`, `data-icon` on button icons with no manual sizing, semantic tokens with no manual `dark:` color overrides, `ToggleGroup` for 2–7 choices, required `DialogTitle`).
- **Visual & Spatial Craft:** `apple-design` (restraint, tonal depth, `.surface-chrome` translucency, Pointer Events + `setPointerCapture` + rubber-banding, `prefers-reduced-transparency` / `prefers-contrast`).
- **Motion & Micro-Interactions:** `emil-design-eng` (`--ease-out`/`--ease-in-out`/`--ease-drawer`, `0ms` on `←`/`→` QA keys, `var(--transform-origin)` popovers, `[data-instant]` tooltips, CSS transitions over keyframes).
- **Interface Polish:** `make-interfaces-feel-better` (concentric radii `outer = inner + padding`, `.photo-frame-outline`, `active:scale-[0.96]`, `tabular-nums`, sleek `28–36px` visible controls with `44×44px` invisible `.touch-target` `::after` hit area on `@media (pointer: coarse)`, icon stroke weight).
- **Mobile Platform Layer:** `mobile-native` (`100dvh`, `env(safe-area-inset-*)`, `touch-action`, `overscroll-behavior`, `16px` coarse-pointer inputs, real-hardware checks).
- **Web Platform & React Perf:** `modern-web-guidance` (consult first for HTML/CSS/client-JS), `vercel-react-best-practices` (dynamic imports, atomic Zustand selectors, `useRef` drag state, hoisted static JSX), `ponytail` (YAGNI / smallest clean diff).
- **On-Demand Only:** `git-commit`, `create-readme`, `humanizer`, `caveman`.
- **Skip for FrameSet:** `supabase`, `supabase-postgres-best-practices` (zero-backend), `design-taste-frontend`, `stageshow` (marketing/landing-page skills; FrameSet is Operate-mode utility).

## Gotchas

<!-- 1-line imperative rules only. Max 25 words each. -->
- Use `@base-ui/react` (`shadcn` `base-nova`) primitives in `components/ui/`; never assume Radix `asChild` APIs.
- Always pair `content-visibility: auto` with `contain-intrinsic-size` and apply only to below-the-fold grid items.
- Dynamically `import("fflate")` only inside the export handler; lazy-load `NudgeModal` and `ExportDialog` with `next/dynamic`.
- Keep 60fps canvas pan/zoom drag state in `useRef` and commit to Zustand on `pointerup`.
- Keep `cn` package in `package.json`; shadcn `base-nova` primitives import `{ cn } from "cn"`.
- Always call `bitmap.close()` and `URL.revokeObjectURL()` after thumbnail/export rendering and on Clear All or unload.
- Never use `ctx.filter = 'blur(...)'` for Blur Backdrop; downscale to a 64px offscreen canvas and upscale instead (iOS Safari).
- Wrap custom CSS classes like `.touch-target` in `@layer components` so Tailwind v4 utilities (`absolute`, `fixed`, `sticky`) are never silently overridden.
- Pass a single render function (e.g., `{() => `${n}%`}`) or no children to Base UI `ProgressValue`.
- Mirror controlled Base UI `Slider` values in local state during `onValueChange` when deferring Zustand commits to `onValueCommitted`.
- Never call `setState` synchronously in `useEffect` (`react-hooks/set-state-in-effect`); derive `draft ?? storeValue` during drag instead.
- In `next/og` `ImageResponse`, use single-line strings, standard `<img>` with `eslint-disable`, and tracked assets (never gitignored folders).
