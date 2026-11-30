# BatchFrame

Client-side bulk photo framer for mixed-orientation event albums.

Drop 1 to 3 transparent PNG event frames (`Landscape`, `Portrait`, `Square`) and 50 to 200+ raw photos (`JPG`, `PNG`, `WebP`) into your browser. BatchFrame matches each photo to the right frame by orientation, biases crops upward to keep faces clear, lets you adjust individual photos with `←` and `→`, and exports a `2048px` Facebook HD ZIP archive locally without uploading files.

`100% Local · Private` · `Next.js 16` · `React 19` · `TypeScript` · `Tailwind CSS v4`

[Quickstart](#quickstart) · [How it works](#how-it-works) · [Architecture](#architecture) · [Development](#development) · [Contributing](#contributing)

<!-- Add a workspace screenshot once captured:
![BatchFrame workspace](docs/screenshot-workspace.png)
-->

## Why BatchFrame

Event media teams at student orgs, churches, and companies often have to frame 50 to 200+ mixed-orientation photos on a tight deadline. Doing it by hand in a design editor is slow, and most batch tools stretch overlays, crop off heads, or require uploading raw photos to a server.

BatchFrame handles that workflow in the browser:

- Load up to 3 transparent PNG frames (`Landscape`, `Portrait`, `Square`). Each photo routes to its matching slot automatically, or falls back to the closest aspect ratio when you only load 1 or 2 frames.
- `Smart Cover` fills the frame using a top-weighted (`0.25`) anchor so subjects' heads stay clear. `Blur Backdrop` fits the whole photo over a blurred copy of itself (rendered via a 64px offscreen downscale and upscale so it works on iOS Safari).
- Click any photo card to open `NudgeModal`, step through the album with `←` and `→`, pan or zoom, override the fit mode or frame slot per photo, and toggle the Safe-Zone overlay to check opaque banner areas.
- Click `Try Sample Album` on the empty workspace to generate 3 synthetic PNG frames and 6 mixed-orientation photos locally so you can test the flow without preparing files.
- Export runs through a single-canvas thumbnail queue, closes `ImageBitmap` instances and revokes Blob URLs as it goes, and packages the `2048px` JPEGs with dynamically imported `fflate` in `STORE` mode so large batches stay stable on mobile Safari and low-RAM Chromebooks.

## Quickstart

You need Node.js `20+` and `npm`.

```bash
git clone https://github.com/kennethbulaga/batchframe.git
cd batchframe
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. To try the workflow right away without preparing your own files, click `Try Sample Album` on the empty workspace.

## How it works

1. Drop raw photos (`JPG`, `PNG`, `WebP`) and 1 to 3 transparent PNG frames into the workspace in any order.
2. Click any photo card to open the inspection modal. Use `←` and `→` to step through the album, drag to pan, adjust zoom, switch between `Smart Cover` and `Blur Backdrop`, or toggle `Safe Zone`.
3. Click `Export ZIP` to render the framed photos at `2048px` HD and download a single `.zip` file from your browser.

Click the `?` button in the top bar at any time for an in-app quick reference.

## Architecture

BatchFrame has no backend, API routes, Server Actions, database, or external file storage. Every image stays on your device.

| Layer | Technology |
| :--- | :--- |
| Framework | Next.js 16 (App Router) + React 19 |
| Language | TypeScript (strict) |
| Styling & UI | Tailwind CSS v4, `shadcn/ui` (`@base-ui/react`), `lucide-react`, `sonner` |
| State | Zustand |
| File input & packaging | `react-dropzone`, `fflate` (lazy-loaded on export) |
| Rendering | HTML5 Canvas, `createImageBitmap` |

### Project structure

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

## Scope and limits

- Supported formats are `image/jpeg`, `image/png`, and `image/webp`. `.heic` and `.heif` files are skipped in v1 with a non-blocking toast.
- Uploading a fully opaque PNG frame triggers a warning so you do not accidentally cover your photos.
- Nothing is uploaded or persisted on a server. Closing or refreshing the tab clears all loaded photos from memory.

## Contributing

Contributions are welcome. Fork the repository, create a branch for your change, and run `npm run suite` (`typecheck`, `lint`, `test`, and `build`) before opening a pull request on [GitHub](https://github.com/kennethbulaga/batchframe).

Built by [Kenneth Bulaga](https://kennethbulaga.dev/)
