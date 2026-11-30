---
name: "FrameSet"
description: "Apple-grade Operate-mode design system for FrameSet, a 100% client-side bulk photo framer."
colors:
  studio-blue: "oklch(0.55 0.21 255)"
  studio-blue-dark: "oklch(0.66 0.19 255)"
  canvas-light: "oklch(0.98 0 0)"
  canvas-dark: "oklch(0.13 0 0)"
  surface-card-light: "oklch(1 0 0)"
  surface-card-dark: "oklch(0.185 0 0)"
  stage-light: "oklch(0.955 0 0)"
  stage-dark: "oklch(0.105 0 0)"
  surface-recessed-light: "oklch(0.97 0 0)"
  surface-recessed-dark: "oklch(0.269 0 0)"
  ink-primary-light: "oklch(0.145 0 0)"
  ink-primary-dark: "oklch(0.985 0 0)"
  ink-muted-light: "oklch(0.556 0 0)"
  ink-muted-dark: "oklch(0.708 0 0)"
  hairline-light: "oklch(0.922 0 0)"
  hairline-dark: "oklch(1 0 0 / 10%)"
  photo-outline-light: "oklch(0 0 0 / 0.1)"
  photo-outline-dark: "oklch(1 0 0 / 0.1)"
  signal-destructive: "oklch(0.577 0.245 27.325)"
typography:
  headline:
    font: "Geist, system-ui, sans-serif"
    size: "1.125rem"
    weight: 600
    tracking: "-0.02em"
    leading: 1.25
  title:
    font: "Geist, system-ui, sans-serif"
    size: "0.9375rem"
    weight: 600
    tracking: "-0.02em"
    leading: 1.3
  body:
    font: "Geist, system-ui, sans-serif"
    size: "0.875rem"
    weight: 400
    tracking: "0em"
    leading: 1.5
  label:
    font: "Geist, system-ui, sans-serif"
    size: "0.75rem"
    weight: 500
    tracking: "0em"
    leading: 1.35
  mono-metric:
    font: "Geist Mono, ui-monospace, monospace"
    size: "0.75rem"
    weight: 500
    tracking: "0em"
    leading: 1.2
rounded:
  sm: "6px"
  md: "8px"
  lg: "10px"
  xl: "14px"
  2xl: "18px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
components:
  button-primary:
    bg: "studio-blue"
    text: "#fafafa"
    rounded: "md"
    padding: "8px 12px"
    font: "label"
    gap: "6px"
  button-secondary:
    bg: "surface-recessed-light"
    text: "ink-primary-light"
    border: "hairline-light"
    rounded: "md"
    padding: "8px 12px"
    font: "label"
    gap: "6px"
  button-ghost:
    bg: "transparent"
    text: "ink-primary-light"
    rounded: "md"
    padding: "8px 10px"
    font: "label"
    gap: "6px"
  segmented-track:
    bg: "surface-recessed-light"
    border: "hairline-light"
    rounded: "lg"
    padding: "2px"
    gap: "2px"
  segmented-active:
    bg: "surface-card-light"
    text: "ink-primary-light"
    rounded: "md"
    padding: "6px 10px"
    font: "label"
  surface-chrome:
    bg: "canvas-light"
    border: "hairline-light"
    padding: "10px 16px"
    gap: "12px"
  photo-card:
    bg: "surface-card-light"
    border: "photo-outline-light"
    rounded: "xl"
    padding: "0px"
  frame-slot:
    bg: "surface-card-light"
    border: "hairline-light"
    rounded: "xl"
    padding: "10px"
    gap: "10px"
  dialog-shell:
    bg: "surface-card-light"
    text: "ink-primary-light"
    border: "hairline-light"
    rounded: "xl"
    padding: "16px"
    gap: "16px"
  tooltip-popup:
    bg: "ink-primary-light"
    text: "surface-card-light"
    rounded: "sm"
    padding: "6px 10px"
    font: "label"
---

## Overview

**Creative North Star: "The Optical Loupe"**

FrameSet operates in **Operate** mode—a precision creative utility inspired by macOS Preview and Apple Photos. Every surface, hairline, and control is sculpted from neutral OKLCH tones so that the workspace recedes completely and the user's event photography leads. No decorative gradients, marketing hero sections, or visual noise compete with the photos.

## Colors

### Primary

- **Precision Studio Blue:** `oklch(0.55 0.21 255)` in light mode (`--primary` / `--ring`) and `oklch(0.66 0.19 255)` in dark mode. Reserved exclusively for the primary **Export ZIP** CTA, active selection states, and keyboard focus rings.

### Neutral

- **Recessed Canvas:** `oklch(0.98 0 0)` light / `oklch(0.13 0 0)` dark (`--background`) provides a whisper-recessed ground beneath elevated cards.
- **Elevated Card & Popover:** `oklch(1 0 0)` light / `oklch(0.185 0 0)` dark (`--card` / `--popover`).
- **Darkroom Stage:** `oklch(0.955 0 0)` light / `oklch(0.105 0 0)` dark (`--stage`) grounds the `NudgeModal` canvas inspection viewport.
- **Ink & Hairlines:** Primary ink `oklch(0.145 0 0)` / `oklch(0.985 0 0)`, muted ink `oklch(0.556 0 0)` / `oklch(0.708 0 0)`, structural hairlines `oklch(0.922 0 0)` / `oklch(1 0 0 / 10%)`, and destructive signal `oklch(0.577 0.245 27.325)`.

### Rules

- **The One Accent Rule:** Precision Studio Blue is the sole chromatic accent in the workspace; never introduce secondary brand hues or colored card backgrounds that skew photo color perception.
- **The Pure Edge Rule:** Every photo thumbnail and canvas preview uses a pure-neutral 1px outline (`--photo-outline`: `oklch(0 0 0 / 0.1)` light, `oklch(1 0 0 / 0.1)` dark) via `.photo-frame-outline` so edges stay crisp on both bright skies and dark backdrops.
- **The Darkroom Mat Rule:** The `NudgeModal` inspection canvas sits on `--stage` (`0.955` light / `0.105` dark) rather than `--card`, framing the photo like a physical darkroom mat.

## Typography

- **Typefaces:** **Geist** (`--font-geist-sans`) for UI labels, headings, and helper copy; **Geist Mono** (`--font-geist-mono`) for dimensions, pixel counts, and batch progress metrics.
- **Hierarchy & Wrapping:** Headings use `-0.02em` tracking and `text-wrap: balance`; body copy uses `0em` tracking and `text-wrap: pretty`.
- **The Zero-Shift Numerals Rule:** Apply `tabular-nums` to all photo counts, frame dimensions, zoom percentages, and export progress counters so numbers never jitter horizontally as values update.

## Layout

- **Utility-First App Shell:** `100dvh` (`min-h-dvh`) vertical flow: sticky `TopBar` → collapsible `FrameSlotsDock` → responsive `PhotoGrid` (or empty-state dropzone).
- **Safe Areas & Hit Targets:** Pad fixed bars and sheets with `env(safe-area-inset-*)`; keep visible controls sleek (`28–36px`) and expand touch hit areas to `44×44px` on `@media (pointer: coarse)` via the invisible `.touch-target` `::after` pseudo-element.
- **Below-the-Fold Grid Performance:** Apply `content-visibility: auto` paired strictly with `contain-intrinsic-size: auto none auto 280px` only to below-the-fold grid cards (`index >= 12`).

## Elevation & Depth

- **Tonal Separation:** Recessed workspace ground (`--background`) separates cleanly from elevated cards (`--card`) without heavy borders.
- **Layered Shadow + Specular Hairline:** `.surface-elevated` combines `--shadow-elevated` with a subtle top inner highlight (`--specular-top`: `inset 0 1px 0 oklch(1 0 0 / 0.6)` light, `oklch(1 0 0 / 0.08)` dark).
- **Translucent Chrome:** Sticky `TopBar` uses `.surface-chrome` (`backdrop-filter: blur(20px) saturate(180%)`), falling back to a solid opaque background under `@media (prefers-reduced-transparency: reduce)` and a crisp high-contrast bottom border under `@media (prefers-contrast: more)`.
- **Modal Scrim:** `DialogOverlay` dims the workspace (`bg-black/30 dark:bg-black/50`) with subtle backdrop blur.

## Shapes

- **The Concentric Radius Rule:** Nested elements obey `outerRadius = innerRadius + padding` (for example, a `10px` `rounded-lg` segmented track with `2px` padding houses `8px` `rounded-[calc(var(--radius-lg)-2px)]` items).
- **Scale:** `sm` (`6px`), `md` (`8px`), `lg` (`10px`), `xl` (`14px`), `2xl` (`18px`).
- **Structural Hairlines:** Use 1px `--border` hairlines for chrome and slots, and `.photo-frame-outline` (`outline-offset: -1px`) for photo bounds.

## Components

- **Primary Export CTA (`Button`):** Precision Studio Blue fill with top specular catch (`inset 0 1px 0 oklch(1 0 0 / 0.22)`), crisp drop shadow, and `active:scale-[0.96]` press feedback (`150ms var(--ease-out)`).
- **macOS Segmented Control (`ToggleGroup variant="segmented"`):** Recessed `muted/90` track with `p-0.5`, hairline border, and lifted `card` active thumb with `ring-1` edge definition.
- **Frame Slots (`FrameSlotsDock`):** Three orientation slots (`Landscape`, `Portrait`, `Square`) backed by `.bg-checkerboard` (12px neutral transparency grid) to preview alpha cutouts accurately.
- **Photo Cards (`PhotoGrid` / `PhotoCard`):** `<img>` thumbnails with `.photo-frame-outline`, hover-gated metadata (`@media (hover: hover) and (pointer: fine)`), and custom-override indicator dot.
- **Tooltips (`Tooltip`):** `350ms` initial delay (`TooltipProvider delay={350}`), `var(--transform-origin)` positioning, and `[data-instant]` (`0ms`) transitions when scrubbing adjacent toolbar buttons.
- **Inspection Darkroom (`NudgeModal`):** Pointer Events + `setPointerCapture` drag with `touch-action: none`, rubber-band clamping, transient `useRef` drag state, and **`0ms` instant switching** on `←`/`→` keyboard QA navigation.

## Do's and Don'ts

- **Do** keep surfaces neutral OKLCH so event photos never suffer color cast.
- **Do** use `transition-[transform,background-color,color,border-color,box-shadow]` instead of `transition-all`.
- **Do** disable non-essential transforms under `@media (prefers-reduced-motion: reduce)` while keeping short `200ms` opacity cross-fades.
- **Don't** use `asChild` on `@base-ui/react` primitives—use the `render` prop.
- **Don't** animate `←`/`→` keyboard photo QA transitions in `NudgeModal`.
- **Don't** mount live `<canvas>` elements inside the 200-item `PhotoGrid`; render pre-composed JPEG Blob URLs in `<img>` tags.
