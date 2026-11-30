# FrameSet

**100% client-side, zero-backend bulk photo framer for mixed-orientation event albums.**

Drop 1–3 transparent PNG event frames (`Landscape`, `Portrait`, `Square`) and 50–200+ raw photos (`JPG`, `PNG`, `WebP`) directly in your browser. FrameSet auto-routes each photo by orientation, protects faces with top-weighted framing, lets you QA and nudge individual crops with `←` / `→`, and exports a `2048px` Facebook HD ZIP archive locally—with zero uploads, accounts, or server costs.

`100% Local · Private` · `Next.js 16` · `React 19` · `TypeScript` · `Tailwind CSS v4`

[Quickstart](#quickstart) · [How It Works](#how-it-works) · [Architecture](#architecture) · [Development](#development)

<!-- Add a workspace screenshot once captured:
![FrameSet workspace](docs/screenshot-workspace.png)
-->

---

## Why FrameSet

Event creative teams—student orgs, university councils, church media teams, marketing teams, and event photographers—often need to frame 50–200+ mixed-orientation photos on tight deadlines. Doing this manually in design tools is slow, and most batch tools either stretch overlays, crop heads, or require uploading raw photos to a server.

### Core Capabilities

- **Mixed-Orientation Auto-Routing:** Load up to 3 transparent PNG frames (`Landscape`, `Portrait`, `Square`). Photos route automatically to their matching slot, with closest-ratio fallback when only 1 or 2 frames are loaded.
- **Smart Cover & Blur Backdrop:**
  - `Smart Cover` fills the frame cleanly with a top-weighted (`0.25`) anchor so subjects' heads aren't sliced off.
  - `Blur Backdrop` keeps mismatched-ratio photos uncropped over a cross-browser blurred background (rendered via 64px offscreen downscale/upscale for iOS Safari compatibility).
- **Fast Keyboard QA & Nudging:** Click any photo card to open `NudgeModal`, step through the album with `←` / `→`, pan/zoom, override fit mode or frame slot per photo, and toggle the Safe-Zone overlay to inspect opaque banner areas.
- **1-Click Sample Album:** Click **Try Sample Album** in the workspace to generate 3 synthetic transparent PNG frames and 6 mixed-orientation photos locally in the browser—no files required to test the full flow.
- **Memory-Safe 2048px HD ZIP Export:** Processes large batches without crashing mobile Safari or low-RAM Chromebooks using a single-canvas thumbnail queue, explicit `ImageBitmap.close()` and Blob URL revocation, and dynamically imported `fflate` (`STORE`-mode ZIP packaging).

---

## Quickstart

### Prerequisites

- **Node.js** `20+`
- **npm** (included with Node.js)

### Run Locally

```bash
git clone <your-repo-url>
cd frameset
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

To see the full workflow in 10 seconds without preparing files, click **Try Sample Album** on the empty workspace.

---

## How It Works

1. **Load Photos & Frames:** Drop raw photos (`JPG`, `PNG`, `WebP`) and 1–3 transparent PNG frames into the workspace (in any order).
2. **Inspect & Nudge:** Click any photo card to open the inspection modal. Use `←` / `→` to step through photos, drag to pan, adjust zoom, switch between `Smart Cover` and `Blur Backdrop`, or toggle `Safe Zone`.
3. **Export ZIP:** Click **Export ZIP** to render all framed photos at `2048px` HD and download a single `.zip` archive directly from your browser.

> Click the `?` button in the top bar at any time for an in-app quick reference.

---

## Architecture

FrameSet has **no backend, API routes, Server Actions, database, or external file storage**. Every pixel stays on the user's device.

### Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling & UI | Tailwind CSS v4, `shadcn/ui` (`@base-ui/react`), `lucide-react`, `sonner` |
| State | Zustand |
| File Input & Packaging | `react-dropzone`, `fflate` (lazy-loaded on export) |
| Rendering | HTML5 Canvas, `createImageBitmap` |

### Project Structure

```text
app/
├── _components/        # Workspace UI (TopBar, FrameSlotsDock, PhotoGrid, PhotoCard, NudgeModal, ExportDialog, HowToDialog)
├── _lib/canvas/        # Client-side compositor, orientation routing, thumbnail queue, batch ZIP exporter, sample album generator
├── _store/             # Zustand state store (useFrameSetStore)
├── _types/             # Strict TypeScript models (framer.ts)
├── layout.tsx          # Root layout & metadata
└── page.tsx            # Single-route workspace entry
components/ui/          # shadcn/ui primitives (@base-ui/react)
tests/                  # Unit tests for orientation, compositor, and export helpers
```

For product scope and visual design tokens, see [PRODUCT.md](PRODUCT.md) and [DESIGN.md](DESIGN.md).

---

## Development

| Script | Description |
| :--- | :--- |
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Serve the production build locally |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint |
| `npm run test` | Run unit tests (`tests/*.test.ts`) |
| `npm run suite` | Run `typecheck`, `lint`, `test`, and `build` in sequence |

---

## v1 Scope & Constraints

- **Supported Formats:** `image/jpeg`, `image/png`, and `image/webp` only (`.heic`/`.heif` files are skipped in v1 with a non-blocking toast).
- **Frame Transparency Check:** Uploading a fully opaque PNG frame triggers a warning so you don't accidentally cover your photos.
- **Privacy Guarantee:** Zero network uploads or server-side processing—closing or refreshing the tab clears all loaded photos from memory.

---

Built by [Kenneth Bulaga](https://kennethbulaga.dev/)
