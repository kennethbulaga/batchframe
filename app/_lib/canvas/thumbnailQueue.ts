"use client";

import {
  computeTargetDimensions,
  renderFramedCanvas,
} from "@/app/_lib/canvas/compositor";
import {
  detectOrientation,
  resolveFrameForPhoto,
} from "@/app/_lib/canvas/orientation";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import {
  DEFAULT_PHOTO_ADJUSTMENT,
  type PhotoItem,
} from "@/app/_types/framer";

export const THUMBNAIL_LONGEST_EDGE = 400;
export const THUMBNAIL_JPEG_QUALITY = 0.82;
export const THUMBNAIL_CHUNK_SIZE = 6;

export const ACCEPTED_PHOTO_MIMES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

let sharedThumbnailCanvas: HTMLCanvasElement | null = null;
let drainVersion = 0;

function getThumbnailCanvas(): HTMLCanvasElement {
  if (!sharedThumbnailCanvas) {
    sharedThumbnailCanvas = document.createElement("canvas");
  }
  return sharedThumbnailCanvas;
}

function yieldToMainThread(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function canvasToJpegBlob(
  canvas: HTMLCanvasElement,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), "image/jpeg", quality);
  });
}

/** Render or re-render a single photo's ~400px framed JPEG thumbnail Blob URL. */
export async function renderSingleThumbnail(photoId: string): Promise<void> {
  const state = useFrameSetStore.getState();
  const photo = state.photos[photoId];
  if (!photo) return;

  const frame = resolveFrameForPhoto(photo, state.frames);
  const fitMode = photo.adjustment.fitModeOverride ?? state.globalFitMode;

  const bitmap = await createImageBitmap(photo.file);
  try {
    const sourceW = frame ? frame.width : bitmap.width;
    const sourceH = frame ? frame.height : bitmap.height;
    const { width, height } = computeTargetDimensions(
      sourceW,
      sourceH,
      THUMBNAIL_LONGEST_EDGE
    );

    const canvas = getThumbnailCanvas();
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    renderFramedCanvas(
      ctx,
      bitmap,
      frame?.bitmap ?? null,
      width,
      height,
      fitMode,
      photo.adjustment
    );

    const blob = await canvasToJpegBlob(canvas, THUMBNAIL_JPEG_QUALITY);
    if (!blob) return;

    const url = URL.createObjectURL(blob);
    useFrameSetStore.getState().setPhotoThumbnail(photoId, url);
  } finally {
    bitmap.close();
  }
}

/** Drain all dirty thumbnails in small chunks, superseding any earlier in-flight pass. */
export function enqueueDirtyThumbnails(): void {
  drainVersion += 1;
  const currentVersion = drainVersion;

  void (async () => {
    const { photoOrder, photos } = useFrameSetStore.getState();
    const dirtyIds = photoOrder.filter((id) => photos[id]?.isDirty);

    for (let i = 0; i < dirtyIds.length; i += THUMBNAIL_CHUNK_SIZE) {
      if (currentVersion !== drainVersion) return;

      const chunk = dirtyIds.slice(i, i + THUMBNAIL_CHUNK_SIZE);
      for (const id of chunk) {
        if (currentVersion !== drainVersion) return;
        const latest = useFrameSetStore.getState().photos[id];
        if (!latest || !latest.isDirty) continue;
        try {
          await renderSingleThumbnail(id);
        } catch {
          // Skip unreadable files without halting the rest of the batch.
        }
      }

      if (i + THUMBNAIL_CHUNK_SIZE < dirtyIds.length) {
        await yieldToMainThread();
      }
    }
  })();
}

/** Validate, decode EXIF-corrected dimensions, and ingest dropped photo files. */
export async function ingestPhotoFiles(
  files: File[]
): Promise<{ addedCount: number; skippedCount: number }> {
  const validFiles: File[] = [];
  let skippedCount = 0;

  for (const file of files) {
    if (ACCEPTED_PHOTO_MIMES.has(file.type.toLowerCase())) {
      validFiles.push(file);
    } else {
      skippedCount += 1;
    }
  }

  if (validFiles.length === 0) {
    return { addedCount: 0, skippedCount };
  }

  const ingestedItems: PhotoItem[] = [];

  for (let i = 0; i < validFiles.length; i += THUMBNAIL_CHUNK_SIZE) {
    const chunk = validFiles.slice(i, i + THUMBNAIL_CHUNK_SIZE);
    for (const file of chunk) {
      try {
        const bitmap = await createImageBitmap(file);
        try {
          const naturalWidth = bitmap.width;
          const naturalHeight = bitmap.height;
          ingestedItems.push({
            id: crypto.randomUUID(),
            file,
            name: file.name,
            naturalWidth,
            naturalHeight,
            detectedOrientation: detectOrientation(naturalWidth, naturalHeight),
            thumbnailUrl: null,
            adjustment: { ...DEFAULT_PHOTO_ADJUSTMENT },
            isDirty: true,
          });
        } finally {
          bitmap.close();
        }
      } catch {
        skippedCount += 1;
      }
    }

    if (i + THUMBNAIL_CHUNK_SIZE < validFiles.length) {
      await yieldToMainThread();
    }
  }

  if (ingestedItems.length > 0) {
    useFrameSetStore.getState().addPhotos(ingestedItems);
    enqueueDirtyThumbnails();
  }

  return { addedCount: ingestedItems.length, skippedCount };
}
