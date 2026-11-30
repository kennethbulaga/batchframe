import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function collectSourceFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(fullPath));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(fullPath);
    }
  }
  return results;
}

describe("design system & architecture guardrails", () => {
  it("contains required Apple/Impeccable CSS tokens and utilities in app/globals.css", () => {
    const css = fs.readFileSync(path.join(ROOT, "app/globals.css"), "utf8");
    const requiredTokens = [
      "--stage:",
      "--primary:",
      "--photo-outline:",
      "--ease-out:",
      "--ease-in-out:",
      "--ease-drawer:",
      ".surface-chrome",
      ".surface-elevated",
      ".bg-checkerboard",
      ".photo-frame-outline",
      ".touch-target",
      "prefers-reduced-transparency: reduce",
      "prefers-reduced-motion: reduce",
    ];
    for (const token of requiredTokens) {
      assert.ok(css.includes(token), `Missing required token/rule: ${token}`);
    }

    assert.ok(
      /@layer\s+components\s*\{[\s\S]*\.touch-target\s*\{/.test(css),
      ".touch-target must be wrapped in @layer components so Tailwind v4 position utilities are not overridden"
    );
  });

  it("keeps DESIGN.md and .impeccable/design.json sidecar valid", () => {
    const designMd = fs.readFileSync(path.join(ROOT, "DESIGN.md"), "utf8");
    assert.ok(designMd.startsWith("---"), "DESIGN.md must start with YAML frontmatter");
    assert.ok(designMd.includes("## Overview"));

    const sidecarRaw = fs.readFileSync(
      path.join(ROOT, ".impeccable/design.json"),
      "utf8"
    );
    const sidecar = JSON.parse(sidecarRaw) as { schemaVersion?: number };
    assert.equal(sidecar.schemaVersion, 2);
  });

  it("enforces zero-backend, Base UI, iOS Safari, and bundle-splitting guardrails", () => {
    assert.equal(
      fs.existsSync(path.join(ROOT, "app/api")),
      false,
      "Zero-backend rule violated: app/api should not exist"
    );

    const appFiles = collectSourceFiles(path.join(ROOT, "app"));
    const uiFiles = collectSourceFiles(path.join(ROOT, "components/ui"));

    for (const file of [...appFiles, ...uiFiles]) {
      const content = fs.readFileSync(file, "utf8");
      const rel = path.relative(ROOT, file);

      assert.equal(
        /\basChild\b/.test(content),
        false,
        `Radix asChild found in ${rel}; use @base-ui/react render prop`
      );
      assert.equal(
        /\.filter\s*=/.test(content),
        false,
        `ctx.filter assignment found in ${rel}; use 64px offscreen downscale blur`
      );
      assert.equal(
        /^\s*import\s+.*from\s+["']fflate["']/m.test(content),
        false,
        `Static fflate import found in ${rel}; use dynamic import("fflate")`
      );
    }

    const workspace = fs.readFileSync(
      path.join(ROOT, "app/_components/FrameSetWorkspace.tsx"),
      "utf8"
    );
    assert.ok(
      workspace.includes('dynamic(() => import("./NudgeModal")'),
      "NudgeModal must be lazy-loaded via next/dynamic"
    );
    assert.ok(
      workspace.includes('dynamic(() => import("./ExportDialog")'),
      "ExportDialog must be lazy-loaded via next/dynamic"
    );
    assert.ok(
      workspace.includes('dynamic(() => import("./HowToDialog")'),
      "HowToDialog must be lazy-loaded via next/dynamic"
    );

    const photoCard = fs.readFileSync(
      path.join(ROOT, "app/_components/PhotoCard.tsx"),
      "utf8"
    );
    assert.ok(
      photoCard.includes('contentVisibility: "auto"') &&
        photoCard.includes("containIntrinsicSize") &&
        photoCard.includes("index >= 12"),
      "PhotoCard must pair contentVisibility: auto with containIntrinsicSize and gate to index >= 12"
    );

    const layout = fs.readFileSync(path.join(ROOT, "app/layout.tsx"), "utf8");
    assert.ok(layout.includes("openGraph:"), "app/layout.tsx must define openGraph metadata");
    assert.ok(layout.includes("twitter:"), "app/layout.tsx must define twitter metadata");
    assert.ok(layout.includes("canonical:"), "app/layout.tsx must define alternates.canonical");
    assert.ok(layout.includes("robots:"), "app/layout.tsx must define robots metadata");
    assert.equal(
      /[—–]/.test(layout),
      false,
      "app/layout.tsx metadata should avoid em/en dashes"
    );
  });
});
