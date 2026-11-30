# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Student organizations, university councils, company marketing teams, church media teams, and local event photographers who publish high-volume (50–200+) Facebook event photo albums on tight deadlines across Windows, Mac, Chromebooks, and mobile browsers.

## Product Purpose

BatchFrame eliminates the slow, repetitive manual workflow of applying official transparent PNG event frames to large batches of mixed-orientation photos before uploading to Facebook, while serving as a high-craft portfolio centerpiece for web development commissions. Success means framing 50–200+ mixed-orientation photos in seconds with zero distortion, cropped heads, or server uploads.

## Positioning

100% client-side, zero-backend bulk photo framer that automatically routes landscape, portrait, and square photos to matching transparent PNG frame slots with Smart Cover (top-weighted) and cross-browser Downscale-Blur Backdrop fit modes—no paid Canva plans, spreadsheet mapping, desktop installs, or server uploads.

## Operating Context

Event creative teams capture raw DSLR and smartphone photos in mixed orientations and already possess their official transparent PNG event frames. They open BatchFrame directly in a desktop or mobile browser, drop up to 3 orientation-specific PNG frames and 50–200+ raw photos (`JPG`, `PNG`, `WebP`), inspect or nudge individual crops (`←`/`→` keyboard QA, pan/zoom, fit/slot overrides, safe-zone check), and export a `2048px` Facebook HD ZIP archive locally.

## Capabilities and Constraints

- **100% Client-Side & Zero-Backend:** No API routes, Server Actions, database, user accounts, cloud storage, or external file uploads; photos never leave the user's device.
- **Memory-Safe Batching:** Must handle 200+ high-resolution photos without crashing mobile Safari or low-RAM Chromebooks using single-canvas thumbnail generation, Blob URL revocation, `ImageBitmap.close()`, and `fflate` `STORE`-mode ZIP packaging.
- **v1 Input & Scope Guardrails:** Accepts `image/jpeg`, `image/png`, and `image/webp` only (`.heic`/`.heif` excluded in v1 with a non-blocking toast); warns on fully opaque PNG frames; allows dropping photos before frames; excludes multi-layer text/sticker editors and shareable links.
- **Open / Undecided:** Optional built-in sample event photos and frames for portfolio demos are not yet included.

## Brand Commitments

- **Name:** BatchFrame
- **Privacy Promise:** `100% Local · Private` — zero uploads, zero tracking of user photos.
- **Utility-First Entry:** Drop users directly into the functional workspace without a marketing landing page blocking the tool.

## Evidence on Hand

- Product specification and technical architecture documented in `master_blueprint.md`.
- No sample event photos, testimonial quotes, or customer case studies exist in the repository yet; future work must not fabricate them.

## Product Principles

1. **Privacy by Architecture:** Keep every pixel in the browser—zero server round-trips, zero storage, zero cost.
2. **Mixed-Orientation Intelligence:** Never stretch overlays or crop faces blindly; auto-route by aspect ratio and bias Smart Cover upward.
3. **Speed at Album Scale:** Stay responsive at 200+ photos through isolated per-photo state, offscreen canvas reuse, and zero-compression ZIP packaging.
4. **Immediate Utility:** Let users start framing in seconds with no accounts, onboarding walls, or desktop installs.

## Accessibility & Inclusion

- Standard WCAG AA contrast across light and dark modes.
- Full keyboard navigation, including `←`/`→` photo QA traversal in the inspection modal and visible focus rings.
