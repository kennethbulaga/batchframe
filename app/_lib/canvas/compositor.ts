import type { FitMode, PhotoAdjustment } from "@/app/_types/framer";

export const SMART_COVER_Y_ANCHOR = 0.25;
export const BLUR_BACKDROP_WIDTH = 64;
export const BLUR_SCRIM_ALPHA = 0.12;
export const MIN_ZOOM = 1;
export const MAX_ZOOM = 2.5;

const ALPHA_CHECK_SIZE = 32;
const ALPHA_SAMPLE_FRACTIONS = [0.35, 0.5, 0.65] as const;

let sharedBlurCanvas: HTMLCanvasElement | null = null;
let sharedAlphaCanvas: HTMLCanvasElement | null = null;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function getSharedBlurCanvas(): HTMLCanvasElement {
  if (!sharedBlurCanvas) {
    sharedBlurCanvas = document.createElement("canvas");
  }
  return sharedBlurCanvas;
}

function getSharedAlphaCanvas(): HTMLCanvasElement {
  if (!sharedAlphaCanvas) {
    sharedAlphaCanvas = document.createElement("canvas");
    sharedAlphaCanvas.width = ALPHA_CHECK_SIZE;
    sharedAlphaCanvas.height = ALPHA_CHECK_SIZE;
  }
  return sharedAlphaCanvas;
}

/** Scale frame dimensions so the longest edge matches longestEdge, or preserve original dimensions. */
export function computeTargetDimensions(
  frameWidth: number,
  frameHeight: number,
  longestEdge: number | "original"
): { width: number; height: number } {
  if (frameWidth <= 0 || frameHeight <= 0) {
    return { width: 1, height: 1 };
  }
  const currentMax = Math.max(frameWidth, frameHeight);
  if (longestEdge === "original" || currentMax <= longestEdge) {
    return {
      width: Math.max(1, Math.round(frameWidth)),
      height: Math.max(1, Math.round(frameHeight)),
    };
  }
  const scale = longestEdge / currentMax;
  return {
    width: Math.max(1, Math.round(frameWidth * scale)),
    height: Math.max(1, Math.round(frameHeight * scale)),
  };
}

/** Composite a photo and optional transparent PNG frame onto a 2D canvas context. */
export function renderFramedCanvas(
  ctx: CanvasRenderingContext2D,
  photoBitmap: ImageBitmap,
  frameBitmap: ImageBitmap | null,
  targetWidth: number,
  targetHeight: number,
  fitMode: FitMode,
  adjustment: PhotoAdjustment,
  blurCanvas?: HTMLCanvasElement
): void {
  const w = photoBitmap.width;
  const h = photoBitmap.height;
  if (w <= 0 || h <= 0 || targetWidth <= 0 || targetHeight <= 0) {
    return;
  }

  const zoom = clamp(adjustment.zoom, MIN_ZOOM, MAX_ZOOM);
  const panX = clamp(adjustment.panX, -1, 1);
  const panY = clamp(adjustment.panY, -1, 1);

  ctx.clearRect(0, 0, targetWidth, targetHeight);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  if (fitMode === "smart-cover") {
    const scale = Math.max(targetWidth / w, targetHeight / h) * zoom;
    const drawW = w * scale;
    const drawH = h * scale;
    const overflowX = Math.max(0, drawW - targetWidth);
    const overflowY = Math.max(0, drawH - targetHeight);

    const baseX = -overflowX * 0.5;
    const baseY = -overflowY * SMART_COVER_Y_ANCHOR;
    const offsetX = clamp(baseX + panX * overflowX * 0.5, -overflowX, 0);
    const offsetY = clamp(baseY + panY * overflowY * 0.5, -overflowY, 0);

    ctx.drawImage(photoBitmap, offsetX, offsetY, drawW, drawH);
  } else {
    // Downscale-blur backdrop: avoids ctx.filter which is silently ignored on older iOS Safari.
    const offscreen = blurCanvas ?? getSharedBlurCanvas();
    const blurW = BLUR_BACKDROP_WIDTH;
    const blurH = Math.max(
      1,
      Math.round(BLUR_BACKDROP_WIDTH * (targetHeight / targetWidth))
    );
    if (offscreen.width !== blurW) offscreen.width = blurW;
    if (offscreen.height !== blurH) offscreen.height = blurH;

    const blurCtx = offscreen.getContext("2d");
    if (blurCtx) {
      blurCtx.clearRect(0, 0, blurW, blurH);
      blurCtx.imageSmoothingEnabled = true;
      blurCtx.imageSmoothingQuality = "high";
      const bgScale = Math.max(blurW / w, blurH / h);
      const bgW = w * bgScale;
      const bgH = h * bgScale;
      blurCtx.drawImage(
        photoBitmap,
        (blurW - bgW) * 0.5,
        (blurH - bgH) * 0.5,
        bgW,
        bgH
      );
      ctx.drawImage(offscreen, 0, 0, targetWidth, targetHeight);
    }

    ctx.fillStyle = `rgba(0, 0, 0, ${BLUR_SCRIM_ALPHA})`;
    ctx.fillRect(0, 0, targetWidth, targetHeight);

    const scale = Math.min(targetWidth / w, targetHeight / h) * zoom;
    const drawW = w * scale;
    const drawH = h * scale;
    const overflowX = Math.max(0, drawW - targetWidth);
    const overflowY = Math.max(0, drawH - targetHeight);

    const offsetX =
      overflowX > 0
        ? clamp(-overflowX * 0.5 + panX * overflowX * 0.5, -overflowX, 0)
        : (targetWidth - drawW) * 0.5;
    const offsetY =
      overflowY > 0
        ? clamp(-overflowY * 0.5 + panY * overflowY * 0.5, -overflowY, 0)
        : (targetHeight - drawH) * 0.5;

    const hasVisibleBackdrop =
      drawW < targetWidth - 1 || drawH < targetHeight - 1;
    if (hasVisibleBackdrop) {
      ctx.save();
      ctx.shadowColor = "rgba(0, 0, 0, 0.28)";
      ctx.shadowBlur = Math.max(
        12,
        Math.round(Math.min(targetWidth, targetHeight) * 0.025)
      );
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      ctx.drawImage(photoBitmap, offsetX, offsetY, drawW, drawH);
      ctx.restore();
    } else {
      ctx.drawImage(photoBitmap, offsetX, offsetY, drawW, drawH);
    }
  }

  if (frameBitmap) {
    ctx.drawImage(frameBitmap, 0, 0, targetWidth, targetHeight);
  }
}

/** Sample a 3x3 center grid of a PNG frame to warn when no transparent window is detected. */
export function checkFrameOpaqueCenter(frameBitmap: ImageBitmap): boolean {
  const canvas = getSharedAlphaCanvas();
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return false;

  ctx.clearRect(0, 0, ALPHA_CHECK_SIZE, ALPHA_CHECK_SIZE);
  ctx.drawImage(frameBitmap, 0, 0, ALPHA_CHECK_SIZE, ALPHA_CHECK_SIZE);

  const imageData = ctx.getImageData(
    0,
    0,
    ALPHA_CHECK_SIZE,
    ALPHA_CHECK_SIZE
  ).data;

  for (const fy of ALPHA_SAMPLE_FRACTIONS) {
    const py = Math.floor(fy * ALPHA_CHECK_SIZE);
    for (const fx of ALPHA_SAMPLE_FRACTIONS) {
      const px = Math.floor(fx * ALPHA_CHECK_SIZE);
      const alphaIndex = (py * ALPHA_CHECK_SIZE + px) * 4 + 3;
      if (imageData[alphaIndex] < 255) {
        return false;
      }
    }
  }

  return true;
}
