# Master Blueprint — FrameSet

> **App Name:** FrameSet
>
> **Type:** 100% Client-Side Bulk Photo Framer (Zero-Backend Web Utility)
>
> **Deployment:** Vercel (Static Client Bundle)
>
> **Primary Goal:** Eliminate the slow, repetitive manual workflow of framing 50–200+ mixed-orientation event photos for Facebook albums, while serving as a high-craft portfolio centerpiece to attract web development commissions.

## 1. Product Context & Target Audience

### The Problem

After school events, intramurals, church gatherings, or corporate functions, creative teams end up with 50–200+ raw photos shot across DSLRs and smartphones in mixed orientations (landscape, portrait, square) that all need an official transparent PNG event frame before uploading to Facebook.

* **Manual Canva workflow is slow:** Dragging, dropping, resizing, and repositioning photos one by one takes over an hour per album. Canva Bulk Create requires a paid plan and clunky spreadsheet mapping.

* **Free browser batch tools break on mixed orientations:** Existing tools force every photo into a single frame aspect ratio, stretching overlays or cropping off people's heads when vertical photos meet horizontal frames.

* **Desktop apps create friction:** OS-specific installs block student creatives and social media managers working across Windows, Mac, Chromebooks, and mobile browsers.

### Target Audience

Student organizations, university councils, company marketing teams, church media teams, and local event photographers who publish high-volume Facebook photo albums on tight deadlines.

## 2. Architecture & Finalized Tech Stack

### Hard Architectural Constraints

* **100% Client-Side Processing:** No backend, no database, no server-side uploads, no image storage, and zero recurring hosting/bandwidth costs.

* **Privacy by Design:** Photos never leave the user's device.

* **Memory-Safe Execution:** Must handle 200+ high-resolution DSLR/smartphone photos without crashing mobile Safari or low-RAM Chromebooks.

### Finalized Dependencies

| Category | Package / API | Role & Rationale |
| ----- | ----- | ----- |
| **Framework** | `next` (Next.js 16.4 App Router), `react` / `react-dom` (React 19.3 + React Compiler via `babel-plugin-react-compiler`, `reactCompiler: true`), `typescript` (Strict) | Modern portfolio-grade stack; served as a fast static client bundle on Vercel. |
| **Styling & UI** | `tailwindcss` (v4.3), `class-variance-authority` (`cva`), `shadcn/ui` (`base-nova` on `@base-ui/react`), `lucide-react`, `sonner`, `next-themes` | CSS-first `@theme` tokens, clean variant abstractions, accessible Base UI primitives, themed toasts, and system/manual light-dark switching. |
| **State Management** | `zustand` | Atomic selectors prevent full-grid re-renders when nudging 1 photo out of 200. |
| **ZIP Packaging** | `fflate` | Lightweight (~8KB), Web Worker friendly, supports `STORE` mode (level `0` compression—skips pointless DEFLATE on already-compressed JPEGs). |
| **File Ingestion** | `react-dropzone` | Clean drag-and-drop zones, multi-file selection, and MIME validation. |
| **Image Pipeline** | Native `HTML5 Canvas`, `createImageBitmap()`, `URL.createObjectURL` | Zero-dependency rendering with automatic smartphone EXIF orientation handling. |
| **Grid Perf (Optional)** | CSS `content-visibility: auto` *(upgrade to `@tanstack/react-virtual` only if 200+ items lag)* | Keeps DOM scrolling smooth without premature complexity. |

* **Bundle-Splitting Rule:** Lazy-load `NudgeModal` and `ExportDialog` via `next/dynamic`, and dynamically `import("fflate")` only inside the export handler when exporting.

## 3. Coding & Architecture Rules (Next.js 16 + React 19 + Tailwind v4)

*Copy this section directly into `AGENTS.md` to enforce consistent code generation across the repo.*

* **Colocation & Private Folders:** Never use a monolithic dumping-ground `components/` folder. Group feature files next to their route using `_`-prefixed private folders (`app/_components/`, `app/_lib/`, `app/_store/`, `app/_types/`). Keep `components/ui/` strictly for `shadcn/ui` primitives.
* **Server/Client Boundary:** Default to React Server Components for `layout.tsx`, `page.tsx`, metadata, and static chrome. Place `"use client"` strictly at the interactive workspace boundary and keep browser-only APIs (`HTML5 Canvas`, `createImageBitmap`, `Blob`, `fflate`, `Zustand`) inside client modules.
* **Zero Backend Discipline:** Do not introduce API routes, Server Actions, databases, or external file storage. All image processing and ZIP packaging run 100% in the browser.
* **Clean Code & Strict TypeScript:** Follow SRP (Single Responsibility Principle), KISS, and DRY. Never use `any`. Define explicit interfaces and discriminated unions for photo items, frame slots, fit modes, export states, and canvas transforms.
* **Styling & Variants:** Use Tailwind CSS v4 (`@theme` CSS-first tokens) and `cva` (`class-variance-authority`) for reusable component variants. Avoid massive inline utility class strings in JSX—extract repeated interactive controls into focused wrapper components.

## 4. Design Direction & Design System Contract

This section defines the exact visual and behavioral contract to feed into `impeccable init` and guide all UI implementation.

### Skill Roles & Mode

* **Mode:** Impeccable **Operate** mode (precision creative utility; photos are the focal point).
1. **`apple-design`** — Owns visual restraint, surface hierarchy, neutral canvas framing, crisp 1px borders, typography clarity, and native desktop-utility feel.
2. **`emil-design-eng`** — Owns tactile micro-interactions, drag-and-drop feedback, modal open/close spring curves, slider responsiveness, and zero-jank state transitions.
3. **`impeccable`** — Owns systematic design tokens, spacing consistency, accessibility contrast, and final anti-slop UI audits (`polish` / `audit`).

### Palette & Surfaces

* **Color Strategy:** Neutral OKLCH surfaces (`defaultTheme="system"` via `next-themes` + compact manual toggle in `TopBar`, backed by `color-scheme: light dark`). No gratuitous gradients, glowing neon cards, or decorative marketing bloat.
* **Primary Accent:** **Precision Studio Blue** (`oklch(0.55 0.21 255)` light / `oklch(0.66 0.19 255)` dark) for primary Export ZIP CTA, active toggles, and focus rings.
* **Translucent Chrome:** Sticky `TopBar` uses `.surface-chrome` (`backdrop-filter: blur(20px) saturate(180%)`) with a solid opaque fallback under `@media (prefers-reduced-transparency: reduce)` and a high-contrast border under `@media (prefers-contrast: more)`.
* **Photo Outlines:** Pure-neutral `1px` photo thumbnail outlines (`--photo-outline`: `oklch(0 0 0 / 0.1)` light, `oklch(1 0 0 / 0.1)` dark) via `.photo-frame-outline`.

### Typography

* **Fonts:** **Geist + Geist Mono** (`--font-geist-sans` / `--font-geist-mono`).
* **Numerals & Wrapping:** `tabular-nums` for photo counts, dimensions, zoom percentages, and batch export progress; `text-wrap: balance` on headings; `text-wrap: pretty` on helper copy; `-0.02em` tracking on headings, `0` on body.

### Geometry & Icons

* **Radii & Targets:** Concentric radii (`outerRadius = innerRadius + padding`), `44×44px` touch / `40×40px` dense desktop minimum hit targets.
* **Icons:** Lucide icons via `currentColor` (`1.5px` stroke beside 400 text, `2px` beside 600).
* **Layout Density:** Utility-first. Drop users directly into the functional workspace—no long marketing landing page blocking the tool. A compact, dismissible 1-line helper bar or clean empty-state dropzone explains the 3-step workflow in seconds.

### Motion & Interaction

* **Custom Easings:** `--ease-out: cubic-bezier(0.23, 1, 0.32, 1)`, `--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1)`, `--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`.
* **Tactile Feedback:** `active:scale-[0.96]` (`120ms var(--ease-out)`) press feedback; hover gated by `@media (hover: hover) and (pointer: fine)`.
* **Instant Photo QA:** Zero animation on `←`/`→` keyboard photo QA navigation in `NudgeModal`.
* **Popovers, Tooltips & Modals:** Base UI popovers/tooltips use `transform-origin: var(--transform-origin)` and `[data-instant]` instant subsequent tooltips; modals enter from `scale(0.95)` + `opacity: 0` (never `scale(0)`), exit faster than enter.
* **Canvas Drag:** `NudgeModal` canvas drag uses Pointer Events + `setPointerCapture`, `touch-action: none`, rubber-band boundary damping, and transient `useRef` drag state (commit to Zustand on `pointerup`).
* **Reduced Motion:** `@media (prefers-reduced-motion: reduce)` replaces transforms with `200ms` opacity cross-fade.

### Mobile-Native Baseline

* **Viewport & Shell:** `viewport-fit=cover`, `interactive-widget=resizes-content`, dual `theme-color` meta tags (`#ffffff` light / `#0a0a0a` dark), `100dvh` app shell, `env(safe-area-inset-*)` padding on fixed bars/sheets.
* **Touch & Input:** `16px` minimum input font size under `@media (pointer: coarse)`, `-webkit-tap-highlight-color: transparent`, `touch-action: manipulation` on controls, `overscroll-behavior: none` on `html, body` (`contain` on inner scrollables), `user-select: none` on controls only.

## 5. Workspace Anatomy & User Flow

### 1. Top Utility Bar (Sticky Header)

* **Left:** **FrameSet** wordmark + subtle privacy badge (`100% Local · Private`).

* **Center:** Global Fit Mode segmented control (`Smart Cover` | `Blur Backdrop`) + Safe-Zone Overlay toggle.

* **Right:** Photo count badge (e.g., `142 photos`), Clear All action, and primary **Export ZIP** button (shows estimated batch count).

### 2. Frame Slots Dock (Collapsible Top Strip or Left Sidebar)

* Three dedicated transparent PNG drop slots:

  * **Landscape Frame** (e.g., 16:9 / 3:2)

  * **Portrait Frame** (e.g., 4:5 / 9:16)

  * **Square Frame** (e.g., 1:1)

* Displays a mini checkerboard preview of each uploaded PNG, its detected dimensions, and a quick clear/replace button.

* **Routing Rule Indicator:** Clearly shows whether single-frame mode (1 frame applied to all) or auto-routing mode (2–3 frames matched by photo orientation) is active.

### 3. Main Photo Preview Grid

* **Empty State:** Large, inviting dropzone accepting raw event photos (`JPG`, `PNG`, `WebP`) with a quick "Try with sample photos" option (optional for portfolio demos).

* **Populated State:** Responsive grid of `~400px`-wide pre-rendered JPEG `<img>` thumbnails showing the live framed result.

* **Card Metadata (Minimal):** Subtle hover overlay showing assigned frame orientation icon, custom-override indicator dot (if nudged), and quick delete button. Clicking any card opens the Inspection Modal.

### 4. Per-Photo Inspection & Nudge Modal

* Triggered by clicking any thumbnail in the grid.

* **Interactive Canvas Stage:** Renders the selected photo + frame with pointer-drag panning (`x`/`y` offset) and pinch/slider zoom (`1.0x` to `2.5x`).

* **Safe-Zone Guide:** Toggleable translucent overlay highlighting opaque regions of the PNG frame so users can align faces cleanly away from logos and text banners.

* **Per-Photo Controls:**

  * Fit mode override (`Inherit Global` | `Smart Cover` | `Blur Backdrop`)

  * Frame slot override (`Auto` | `Landscape` | `Portrait` | `Square`)

  * Zoom slider + `Reset Position` button

  * Previous / Next keyboard arrows (`←` / `→`) to rapidly QA photos without closing the modal.

* **Save Behavior:** Closing or navigating re-renders *only* that single photo's thumbnail Blob URL.

### 5. Batch Export Progress Modal / Sheet

* Non-blocking modal displaying:

  * Determinate progress bar (`Processing 48 / 150...` -> `Packaging ZIP...`)

  * Cancel button (aborts batch loop cleanly and frees memory)

  * Export settings toggle (pre-export): Longest edge (`2048px` Facebook HD default, or `Original`), JPEG quality (`0.92` default), filename prefix (e.g., `frameset-001.jpg`).

## 6. Data Model & State Architecture (Zustand)

```ts
export type FrameSlotKey = 'landscape' | 'portrait' | 'square';
export type FitMode = 'smart-cover' | 'blur-backdrop';

export interface FrameAsset {
  slot: FrameSlotKey;
  file: File;
  objectUrl: string;
  bitmap: ImageBitmap;
  width: number;
  height: number;
}

export interface PhotoAdjustment {
  panX: number; // Normalized offset (-1 to 1)
  panY: number; // Normalized offset (-1 to 1)
  zoom: number; // 1.0 to 2.5
  fitModeOverride: FitMode | null; // null = inherit global
  frameSlotOverride: FrameSlotKey | null; // null = auto-route
}

export interface PhotoItem {
  id: string;
  file: File;
  name: string;
  naturalWidth: number;
  naturalHeight: number;
  detectedOrientation: FrameSlotKey;
  thumbnailUrl: string | null; // ~400px Blob URL (revoked on update/remove)
  adjustment: PhotoAdjustment;
  isDirty: boolean; // Flags single-thumbnail re-render
}

export interface ExportState {
  status: 'idle' | 'rendering' | 'zipping' | 'done' | 'error';
  processed: number;
  total: number;
  errorMessage: string | null;
}
```

### Store Design Rules

* Store `photos` in a normalized map (`Record<string, PhotoItem>`) + `photoOrder: string[]` so updating one photo's `adjustment` or `thumbnailUrl` never triggers re-renders on the other 199 cards.

* Keep `AbortController` or cancellation flag in a ref/module variable for instant export cancellation.

## 7. Core Rendering & Memory Pipeline

### A. Orientation Auto-Routing

Given a photo with dimensions $w$ (`naturalWidth`) and $h$ (`naturalHeight`), compute aspect ratio $r = \frac{w}{h}$:

* **Square:** $0.9 \le r \le 1.1$

* **Landscape:** $r > 1.1$

* **Portrait:** $r < 0.9$

**Fallback Logic:**

1. If only 1 frame is uploaded, route all photos to that frame.

2. If the exact matching slot is populated, use it.

3. If the exact slot is empty, fall back to the uploaded frame whose aspect ratio is closest to $r$.

### B. Fit Mode Compositing Algorithm

All rendering happens through a pure function `renderFramedCanvas(ctx, photoBitmap, frameBitmap, targetWidth, targetHeight, fitMode, adjustment)`:

1. **Smart Cover (Top-Weighted):**

   * Compute cover scale $s = \max\left(\frac{W_t}{w}, \frac{H_t}{h}\right) \times \text{zoom}$.

   * Default vertical anchor biases upward ($y_{\text{anchor}} = 0.25$ instead of $0.5$) so heads and faces remain below top event banners.

   * Apply user `panX` and `panY` clamped to image bounds so no empty gaps appear.

   * Draw photo, then draw transparent PNG frame stretched cleanly to $(W_t, H_t)$.

2. **Full Photo + Blur Backdrop (Cross-Browser Safe):**

   * *Do not* rely solely on `ctx.filter = 'blur(24px)'` (silently ignored on older iOS Safari).

   * **Step 1 (Blur Backdrop):** Draw the photo onto a tiny reusable offscreen canvas (`64px` wide, proportional height), then draw that tiny canvas scaled up to fill $(W_t, H_t)$ on the main canvas with `ctx.imageSmoothingEnabled = true` and `ctx.imageSmoothingQuality = 'high'`. Optionally apply a subtle 10–15% dark scrim for contrast.

   * **Step 2 (Foreground Photo):** Compute contain scale $s = \min\left(\frac{W_t}{w}, \frac{H_t}{h}\right) \times \text{zoom}$, center the uncropped original photo on top (respecting `panX` / `panY`).

   * **Step 3 (Frame Overlay):** Draw the transparent PNG frame over both layers.

### C. Thumbnail Grid Strategy (Zero Live Canvases)

* Never mount 200 `<canvas>` nodes to the DOM.

* Maintain a single reusable offscreen `<canvas>` sized to ~400px longest edge.

* Queue newly dropped photos in chunks of 5–8: decode with `createImageBitmap(file)` -> render framed thumbnail -> `canvas.toBlob('image/jpeg', 0.82)` -> `URL.createObjectURL(blob)` -> `bitmap.close()` immediately.

* Render thumbnails as standard `<img>` tags with `decoding="async"` and `loading="lazy"`. Apply `content-visibility: auto` paired strictly with `contain-intrinsic-size: auto none auto 280px` **only** to below-the-fold grid cards (e.g., `index >= 12`). Use atomic Zustand selectors, `getState()` inside callbacks, hoisted static JSX, and `useRef` for 60fps canvas pan/zoom.

* Always call `URL.revokeObjectURL(oldUrl)` when a thumbnail is re-rendered, removed, or cleared.

### D. Memory-Safe Batch Export (`fflate` STORE Mode)

1. Determine target dimensions from the assigned frame's aspect ratio scaled so the longest edge equals `2048px` (Facebook HD standard).

2. Process photos sequentially in small batches (3–5 at a time) using a single reusable offscreen `<canvas>`:

   * `const bitmap = await createImageBitmap(photo.file)` (auto-applies EXIF rotation).

   * Render full-resolution composite.

   * `const blob = await new Promise(res => canvas.toBlob(res, 'image/jpeg', 0.92))`.

   * `const bytes = new Uint8Array(await blob.arrayBuffer())`.

   * Store `bytes` in the zip entry map under a zero-padded filename (e.g., `frameset-001.jpg`).

   * Call `bitmap.close()` immediately and yield to the main thread (`await new Promise(r => setTimeout(r, 0))`) so the progress bar stays fluid.

3. Package using `fflate.zip(entries, { level: 0 }, callback)` (runs in `STORE` mode—zero wasted CPU on already-compressed JPEGs) and trigger a single `.zip` download, then revoke the download Blob URL.

## 8. Project Folder Structure (Colocated)

```text
frameset/
├── AGENTS.md                       # Coding rules & skill orchestration reference
├── MASTER_BLUEPRINT.md             # Single source of truth
├── app/
│   ├── layout.tsx                  # Server Component: fonts, metadata, Toaster
│   ├── page.tsx                    # Server Component: mounts <FrameSetWorkspace />
│   ├── globals.css                 # Tailwind v4 @theme tokens (managed with impeccable)
│   ├── _components/
│   │   ├── FrameSetWorkspace.tsx   # "use client" root workspace shell
│   │   ├── TopBar.tsx              # Header, global fit toggle, export CTA
│   │   ├── FrameSlotsDock.tsx      # 3 PNG frame drop slots + routing indicator
│   │   ├── PhotoGrid.tsx           # Responsive thumbnail grid + empty dropzone
│   │   ├── PhotoCard.tsx           # <img> card with status badges
│   │   ├── NudgeModal.tsx          # Interactive pan/zoom/override modal
│   │   └── ExportDialog.tsx        # Export settings + live progress/cancel
│   ├── _lib/
│   │   └── canvas/
│   │       ├── compositor.ts       # Pure Smart Cover & Downscale-Blur renderer
│   │       ├── orientation.ts      # Aspect ratio detection & frame routing
│   │       ├── thumbnailQueue.ts   # Reusable offscreen canvas thumbnail generator
│   │       └── batchExporter.ts    # Sequential full-res export + fflate STORE zip
│   ├── _store/
│   │   └── useFrameSetStore.ts     # Zustand normalized store
│   └── _types/
│       └── framer.ts               # Strict TypeScript domain interfaces
├── components/
│   └── ui/                         # shadcn/ui primitives ONLY
└── lib/
    └── utils.ts                    # shadcn cn() helper
```

## 9. Edge Cases, Guardrails & v1 Non-Goals

### Guardrails (Must Handle in v1)

* **`.heic` / `.heif` Files:** Chrome/Firefox on Windows/Android cannot natively decode HEIC via `createImageBitmap`. Explicitly filter accepted MIME types to `image/jpeg`, `image/png`, `image/webp` and display a clear, non-blocking toast if unsupported files are skipped.

* **Non-Transparent Frame Warning:** Inspect a few center pixels of an uploaded frame PNG; if alpha is `255` (fully opaque), show a subtle warning toast that the frame may cover the photo.

* **No Frame Uploaded Yet:** Allow users to drop photos *before* uploading frames—display raw thumbnails immediately and auto-render frames as soon as a PNG slot is filled.

* **Memory Cleanup:** Revoke all Blob URLs and call `.close()` on all `ImageBitmap` objects on Clear All or page unload.

### v1 Non-Goals (Keep Scope Tight)

* No user accounts, cloud storage, or shareable links.

* No multi-layer text editor or Canva-style sticker builder (users already have their official event PNG frame).

* No server-side HEIC conversion (defer client-side `heic2any` lazy-loading to v1.1 if requested).

## 10. Phased Build Roadmap

* **Step 0 — Design System Init:** `app/globals.css` + `app/layout.tsx` carry the Design System baseline (tokens, theme provider, mobile-native platform setup); run `/impeccable init` to create `PRODUCT.md` (product truth) before Phase 1.

* **Phase 1 — Core Canvas Engine:** Build `app/_types/framer.ts`, `orientation.ts`, `compositor.ts` (Smart Cover + Downscale-Blur), and `useFrameSetStore.ts`. Verify EXIF orientation handling on vertical smartphone photos.

* **Phase 2 — Workspace & Thumbnail Queue:** Build `FrameSetWorkspace`, `TopBar`, `FrameSlotsDock`, `PhotoGrid`, and `thumbnailQueue.ts` with single-canvas Blob URL rendering.

* **Phase 3 — Interactive Nudge Modal:** Build `NudgeModal.tsx` with pointer pan, zoom slider, safe-zone overlay, per-photo overrides, and keyboard navigation (`←` / `→`).

* **Phase 4 — Batch Exporter & Polish:** Build `batchExporter.ts` (`fflate` STORE mode, 2048px default, cancel support), test with 150+ mixed-orientation photos, then run `impeccable` `audit` / `polish` and deploy to Vercel.