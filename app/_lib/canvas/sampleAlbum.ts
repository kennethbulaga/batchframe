"use client";

import { checkFrameOpaqueCenter } from "@/app/_lib/canvas/compositor";
import { ingestPhotoFiles } from "@/app/_lib/canvas/thumbnailQueue";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import type { FrameSlotKey } from "@/app/_types/framer";

interface SampleFrameSpec {
  slot: FrameSlotKey;
  width: number;
  height: number;
}

type SceneTheme =
  | "keynote-spotlight"
  | "crowd-bokeh"
  | "speaker-warm"
  | "award-emerald"
  | "team-golden"
  | "expo-architectural";

interface SamplePhotoSpec {
  name: string;
  width: number;
  height: number;
  theme: SceneTheme;
  palette: [string, string, string];
  subjectLabel: string;
}

const SAMPLE_FRAMES: readonly SampleFrameSpec[] = [
  { slot: "landscape", width: 1600, height: 1067 },
  { slot: "portrait", width: 1080, height: 1350 },
  { slot: "square", width: 1200, height: 1200 },
];

const SAMPLE_PHOTOS: readonly SamplePhotoSpec[] = [
  {
    name: "sample-keynote-wide.jpg",
    width: 1920,
    height: 1080,
    theme: "keynote-spotlight",
    palette: ["#0f172a", "#1e3a8a", "#60a5fa"],
    subjectLabel: "MAIN STAGE · KEYNOTE",
  },
  {
    name: "sample-crowd-wide.jpg",
    width: 1600,
    height: 1200,
    theme: "crowd-bokeh",
    palette: ["#18181b", "#4c1d95", "#f472b6"],
    subjectLabel: "EVENING SESSION",
  },
  {
    name: "sample-speaker-tall.jpg",
    width: 1080,
    height: 1920,
    theme: "speaker-warm",
    palette: ["#1c1917", "#7c2d12", "#fb923c"],
    subjectLabel: "FIRESIDE CHAT",
  },
  {
    name: "sample-award-tall.jpg",
    width: 1200,
    height: 1600,
    theme: "award-emerald",
    palette: ["#06281e", "#0f766e", "#5eead4"],
    subjectLabel: "AWARDS NIGHT",
  },
  {
    name: "sample-team-square.jpg",
    width: 1320,
    height: 1200,
    theme: "team-golden",
    palette: ["#1f1610", "#854d0e", "#fde047"],
    subjectLabel: "ORGANIZING TEAM",
  },
  {
    name: "sample-expo-square.jpg",
    width: 1200,
    height: 1320,
    theme: "expo-architectural",
    palette: ["#0c192c", "#1d4ed8", "#38bdf8"],
    subjectLabel: "DESIGN SHOWCASE",
  },
];

function canvasToFile(
  canvas: HTMLCanvasElement,
  filename: string,
  mime: "image/png" | "image/jpeg",
  quality?: number
): Promise<File> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error(`Failed to synthesize ${filename}`));
          return;
        }
        resolve(new File([blob], filename, { type: mime }));
      },
      mime,
      quality
    );
  });
}

function drawBokehOrbs(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  accent: string,
  seedOffset: number
): void {
  const orbs = [
    { x: 0.16, y: 0.24, r: 0.09, a: 0.18 },
    { x: 0.82, y: 0.22, r: 0.12, a: 0.14 },
    { x: 0.74, y: 0.48, r: 0.065, a: 0.2 },
    { x: 0.24, y: 0.56, r: 0.055, a: 0.16 },
    { x: 0.52, y: 0.18, r: 0.045, a: 0.22 },
  ];

  for (let i = 0; i < orbs.length; i++) {
    const orb = orbs[i];
    const ox = ((orb.x + seedOffset * 0.07 * (i + 1)) % 0.9 + 0.05) * width;
    const oy = orb.y * height;
    const radius = orb.r * Math.min(width, height);

    const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, radius);
    g.addColorStop(0, accent);
    g.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.save();
    ctx.globalAlpha = orb.a;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(ox, oy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawSpotlightBeam(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  topX: number,
  spread: number,
  color: string
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, height * 0.88);
  grad.addColorStop(0, color);
  grad.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.save();
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(topX * width - width * 0.04, 0);
  ctx.lineTo(topX * width + width * 0.04, 0);
  ctx.lineTo((topX + spread) * width, height * 0.92);
  ctx.lineTo((topX - spread) * width, height * 0.92);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawStylizedSubject(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  centerX: number,
  headY: number,
  scaleFactor: number,
  rimColor: string
): void {
  const minDim = Math.min(width, height);
  const headR = minDim * 0.082 * scaleFactor;
  const cx = width * centerX;
  const cy = height * headY;

  // Rim glow behind subject
  const rimGrad = ctx.createRadialGradient(
    cx,
    cy + headR * 0.6,
    headR * 0.4,
    cx,
    cy + headR * 0.6,
    headR * 3.4
  );
  rimGrad.addColorStop(0, rimColor);
  rimGrad.addColorStop(1, "rgba(0, 0, 0, 0)");
  ctx.save();
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = rimGrad;
  ctx.beginPath();
  ctx.arc(cx, cy + headR * 0.6, headR * 3.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Crisp dark editorial silhouette with subtle top rim edge
  ctx.fillStyle = "rgba(10, 12, 18, 0.86)";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.28)";
  ctx.lineWidth = Math.max(1.5, minDim * 0.003);

  // Head
  ctx.beginPath();
  ctx.arc(cx, cy, headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Torso / Shoulders
  ctx.beginPath();
  ctx.ellipse(
    cx,
    cy + headR * 2.55,
    headR * 1.95,
    headR * 1.55,
    0,
    Math.PI,
    Math.PI * 2
  );
  ctx.lineTo(cx + headR * 1.95, height);
  ctx.lineTo(cx - headR * 1.95, height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

/** Synthesize a high-contrast, transparent-center PNG event frame for a given slot. */
export async function createSampleFrameFile(
  slot: FrameSlotKey,
  width: number,
  height: number
): Promise<File> {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable.");

    ctx.clearRect(0, 0, width, height);

    const minDim = Math.min(width, height);
    const bezel = Math.round(minDim * 0.022);
    const bannerH = Math.round(height * 0.115);

    // Crisp obsidian outer bezel (clearly visible on both light and dark UI)
    ctx.strokeStyle = "rgba(15, 23, 42, 0.92)";
    ctx.lineWidth = bezel;
    ctx.strokeRect(bezel / 2, bezel / 2, width - bezel, height - bezel);

    // Inner white specular hairline
    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)";
    ctx.lineWidth = Math.max(2, Math.round(bezel * 0.14));
    ctx.strokeRect(bezel, bezel, width - bezel * 2, height - bezel * 2);

    // Subtle top-left & top-right viewfinder brackets
    const bracketLen = Math.round(minDim * 0.045);
    const inset = bezel * 2.1;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.78)";
    ctx.lineWidth = Math.max(2, Math.round(bezel * 0.18));
    ctx.beginPath();
    // Top-left
    ctx.moveTo(inset, inset + bracketLen);
    ctx.lineTo(inset, inset);
    ctx.lineTo(inset + bracketLen, inset);
    // Top-right
    ctx.moveTo(width - inset - bracketLen, inset);
    ctx.lineTo(width - inset, inset);
    ctx.lineTo(width - inset, inset + bracketLen);
    ctx.stroke();

    // Bottom editorial event bar
    const barGrad = ctx.createLinearGradient(0, height - bannerH, width, height);
    barGrad.addColorStop(0, "rgba(9, 13, 22, 0.96)");
    barGrad.addColorStop(1, "rgba(17, 24, 39, 0.96)");
    ctx.fillStyle = barGrad;
    ctx.fillRect(0, height - bannerH, width, bannerH);

    // Studio Blue top accent rule
    ctx.fillStyle = "#3b82f6";
    ctx.fillRect(
      0,
      height - bannerH,
      width,
      Math.max(3, Math.round(bezel * 0.22))
    );

    // Left title + Studio Blue live dot
    const padX = Math.round(bezel * 2.1);
    const midY = height - bannerH / 2;
    const dotR = Math.max(4, Math.round(bannerH * 0.08));

    ctx.fillStyle = "#3b82f6";
    ctx.beginPath();
    ctx.arc(padX + dotR, midY, dotR, 0, Math.PI * 2);
    ctx.fill();

    const fontSize = Math.round(bannerH * 0.3);
    ctx.fillStyle = "#f8fafc";
    ctx.font = `600 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.textBaseline = "middle";
    ctx.textAlign = "left";
    ctx.fillText("BATCHFRAME LIVE · 2026", padX + dotR * 3.4, midY);

    // Right orientation pill
    const pillText = slot.toUpperCase();
    const pillFontSize = Math.round(fontSize * 0.68);
    ctx.font = `600 ${pillFontSize}px ui-monospace, monospace`;
    const textW = ctx.measureText(pillText).width;
    const pillPadX = Math.round(pillFontSize * 0.8);
    const pillH = Math.round(bannerH * 0.44);
    const pillW = textW + pillPadX * 2;
    const pillX = width - padX - pillW;
    const pillY = midY - pillH / 2;

    ctx.fillStyle = "rgba(255, 255, 255, 0.1)";
    ctx.beginPath();
    ctx.roundRect(pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();

    ctx.fillStyle = "rgba(248, 250, 252, 0.85)";
    ctx.textAlign = "center";
    ctx.fillText(pillText, pillX + pillW / 2, midY + 1);

    return await canvasToFile(canvas, `sample-frame-${slot}.png`, "image/png");
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/** Synthesize an atmospheric, studio-lit event photo scene. */
export async function createSamplePhotoFile(
  spec: SamplePhotoSpec
): Promise<File> {
  const { name, width, height, theme, palette, subjectLabel } = spec;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D context unavailable.");

    // Base atmospheric gradient
    const bgGrad = ctx.createLinearGradient(0, 0, width * 0.6, height);
    bgGrad.addColorStop(0, palette[0]);
    bgGrad.addColorStop(0.58, palette[1]);
    bgGrad.addColorStop(1, palette[0]);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    if (theme === "keynote-spotlight") {
      drawSpotlightBeam(ctx, width, height, 0.5, 0.34, palette[2]);
      drawBokehOrbs(ctx, width, height, palette[2], 1);
      drawStylizedSubject(ctx, width, height, 0.5, 0.34, 0.95, palette[2]);
    } else if (theme === "crowd-bokeh") {
      drawSpotlightBeam(ctx, width, height, 0.32, 0.28, palette[2]);
      drawSpotlightBeam(ctx, width, height, 0.72, 0.26, "#60a5fa");
      drawBokehOrbs(ctx, width, height, palette[2], 2);
      drawStylizedSubject(ctx, width, height, 0.36, 0.38, 0.82, palette[2]);
      drawStylizedSubject(ctx, width, height, 0.64, 0.42, 0.76, "#60a5fa");
    } else if (theme === "speaker-warm") {
      drawSpotlightBeam(ctx, width, height, 0.52, 0.36, palette[2]);
      drawBokehOrbs(ctx, width, height, palette[2], 3);
      drawStylizedSubject(ctx, width, height, 0.5, 0.31, 1.05, palette[2]);
    } else if (theme === "award-emerald") {
      drawSpotlightBeam(ctx, width, height, 0.48, 0.32, palette[2]);
      drawBokehOrbs(ctx, width, height, palette[2], 4);
      drawStylizedSubject(ctx, width, height, 0.48, 0.32, 1.0, palette[2]);
    } else if (theme === "team-golden") {
      drawBokehOrbs(ctx, width, height, palette[2], 5);
      drawStylizedSubject(ctx, width, height, 0.34, 0.37, 0.8, palette[2]);
      drawStylizedSubject(ctx, width, height, 0.5, 0.33, 0.88, palette[2]);
      drawStylizedSubject(ctx, width, height, 0.66, 0.38, 0.78, palette[2]);
    } else {
      // expo-architectural
      drawSpotlightBeam(ctx, width, height, 0.28, 0.3, palette[2]);
      drawBokehOrbs(ctx, width, height, palette[2], 6);
      // Clean architectural light panels
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(width * 0.14, height * 0.16, width * 0.22, height * 0.65);
      ctx.fillRect(width * 0.64, height * 0.2, width * 0.22, height * 0.6);
      drawStylizedSubject(ctx, width, height, 0.5, 0.35, 0.92, palette[2]);
    }

    // Subtle bottom vignette so frame banner integrates naturally
    const vignette = ctx.createLinearGradient(0, height * 0.6, 0, height);
    vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
    vignette.addColorStop(1, "rgba(0, 0, 0, 0.45)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, height * 0.6, width, height * 0.4);

    // Subtle editorial corner caption above banner safe zone
    const labelSize = Math.round(Math.min(width, height) * 0.026);
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    ctx.font = `500 ${labelSize}px ui-monospace, monospace`;
    ctx.textAlign = "left";
    ctx.textBaseline = "bottom";
    ctx.fillText(subjectLabel, width * 0.055, height * 0.84);

    return await canvasToFile(canvas, name, "image/jpeg", 0.92);
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

/** Generate 3 sample PNG frames + 6 mixed-orientation photos and load them locally. */
export async function loadSampleAlbum(): Promise<void> {
  const { setFrame } = useFrameSetStore.getState();

  for (const spec of SAMPLE_FRAMES) {
    const file = await createSampleFrameFile(spec.slot, spec.width, spec.height);
    const bitmap = await createImageBitmap(file);
    const isOpaqueWarning = checkFrameOpaqueCenter(bitmap);
    const objectUrl = URL.createObjectURL(file);
    setFrame(spec.slot, {
      slot: spec.slot,
      file,
      objectUrl,
      bitmap,
      width: bitmap.width,
      height: bitmap.height,
      isOpaqueWarning,
    });
  }

  const photoFiles: File[] = [];
  for (const spec of SAMPLE_PHOTOS) {
    photoFiles.push(await createSamplePhotoFile(spec));
  }

  await ingestPhotoFiles(photoFiles);
}
