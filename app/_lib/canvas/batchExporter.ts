"use client";

import {
  computeTargetDimensions,
  renderFramedCanvas,
} from "@/app/_lib/canvas/compositor";
import { resolveFrameForPhoto } from "@/app/_lib/canvas/orientation";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import {
  DEFAULT_EXPORT_STATE,
  type ExportOptions,
  type PhotoItem,
} from "@/app/_types/framer";

let activeExportController: AbortController | null = null;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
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

/** Strip filesystem-unsafe characters and fall back to "batchframe". */
export function sanitizeFilenamePrefix(prefix: string): string {
  const cleaned = prefix.replace(/[\\/:*?"<>|]/g, "").trim();
  return cleaned.length > 0 ? cleaned : "batchframe";
}

/** Format a zero-padded export filename (e.g., batchframe-001.jpg). */
export function formatExportFilename(
  prefix: string,
  index1Based: number,
  total: number
): string {
  const padLength = Math.max(3, String(total).length);
  const padded = String(index1Based).padStart(padLength, "0");
  return `${prefix}-${padded}.jpg`;
}

/** Abort any in-flight batch export and reset export progress state. */
export function cancelBatchExport(): void {
  if (activeExportController) {
    activeExportController.abort();
    activeExportController = null;
  }
  useFrameSetStore.getState().setExportState({ ...DEFAULT_EXPORT_STATE });
}

function triggerZipDownload(blob: Blob, filename: string): void {
  const downloadUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = downloadUrl;
  link.download = filename;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => {
    URL.revokeObjectURL(downloadUrl);
  }, 10_000);
}

/** Sequentially render all photos at full export resolution and package with fflate STORE mode. */
export async function runBatchExport(
  overrideOptions?: Partial<ExportOptions>
): Promise<{ ok: boolean; cancelled: boolean; exportedCount: number }> {
  if (activeExportController) {
    return { ok: false, cancelled: false, exportedCount: 0 };
  }

  const state = useFrameSetStore.getState();
  const orderedPhotos = state.photoOrder
    .map((id) => state.photos[id])
    .filter((item): item is PhotoItem => Boolean(item));

  if (orderedPhotos.length === 0) {
    return { ok: false, cancelled: false, exportedCount: 0 };
  }

  const options: ExportOptions = {
    ...state.exportOptions,
    ...overrideOptions,
  };
  const prefix = sanitizeFilenamePrefix(options.filenamePrefix);
  const quality = clamp(options.quality, 0.5, 1);
  const total = orderedPhotos.length;

  const controller = new AbortController();
  activeExportController = controller;
  const { signal } = controller;

  state.setExportState({
    status: "rendering",
    processed: 0,
    total,
    errorMessage: null,
  });

  const exportCanvas = document.createElement("canvas");
  const blurCanvas = document.createElement("canvas");
  const entries: Record<string, Uint8Array> = {};

  try {
    const ctx = exportCanvas.getContext("2d");
    if (!ctx) {
      throw new Error("Could not initialize 2D export canvas.");
    }

    for (let i = 0; i < orderedPhotos.length; i++) {
      if (signal.aborted) {
        useFrameSetStore
          .getState()
          .setExportState({ ...DEFAULT_EXPORT_STATE });
        return { ok: false, cancelled: true, exportedCount: i };
      }

      const photo = orderedPhotos[i];
      const frame = resolveFrameForPhoto(photo, state.frames);
      const fitMode = photo.adjustment.fitModeOverride ?? state.globalFitMode;

      const bitmap = await createImageBitmap(photo.file);
      try {
        const sourceW = frame ? frame.width : bitmap.width;
        const sourceH = frame ? frame.height : bitmap.height;
        const { width, height } = computeTargetDimensions(
          sourceW,
          sourceH,
          options.longestEdge
        );

        if (exportCanvas.width !== width) exportCanvas.width = width;
        if (exportCanvas.height !== height) exportCanvas.height = height;

        renderFramedCanvas(
          ctx,
          bitmap,
          frame?.bitmap ?? null,
          width,
          height,
          fitMode,
          photo.adjustment,
          blurCanvas
        );
      } finally {
        bitmap.close();
      }

      const blob = await canvasToJpegBlob(exportCanvas, quality);
      if (!blob) {
        throw new Error(`Failed to encode ${photo.name} as JPEG.`);
      }

      const bytes = new Uint8Array(await blob.arrayBuffer());
      const filename = formatExportFilename(prefix, i + 1, total);
      entries[filename] = bytes;

      useFrameSetStore.getState().setExportState({ processed: i + 1 });
      await yieldToMainThread();
    }

    if (signal.aborted) {
      useFrameSetStore.getState().setExportState({ ...DEFAULT_EXPORT_STATE });
      return { ok: false, cancelled: true, exportedCount: total };
    }

    useFrameSetStore.getState().setExportState({ status: "zipping" });

    const { zip } = await import("fflate");
    const zippedBytes = await new Promise<Uint8Array>((resolve, reject) => {
      zip(entries, { level: 0 }, (err, data) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(data);
      });
    });

    if (signal.aborted) {
      useFrameSetStore.getState().setExportState({ ...DEFAULT_EXPORT_STATE });
      return { ok: false, cancelled: true, exportedCount: total };
    }

    const zipBlob = new Blob([new Uint8Array(zippedBytes)], {
      type: "application/zip",
    });
    triggerZipDownload(zipBlob, `${prefix}.zip`);

    useFrameSetStore.getState().setExportState({
      status: "done",
      processed: total,
      total,
      errorMessage: null,
    });

    return { ok: true, cancelled: false, exportedCount: total };
  } catch (error) {
    if (signal.aborted) {
      useFrameSetStore.getState().setExportState({ ...DEFAULT_EXPORT_STATE });
      return { ok: false, cancelled: true, exportedCount: 0 };
    }

    const message =
      error instanceof Error ? error.message : "Unexpected export error.";
    useFrameSetStore.getState().setExportState({
      status: "error",
      errorMessage: message,
    });
    return { ok: false, cancelled: false, exportedCount: 0 };
  } finally {
    if (activeExportController === controller) {
      activeExportController = null;
    }
    exportCanvas.width = 0;
    exportCanvas.height = 0;
    blurCanvas.width = 0;
    blurCanvas.height = 0;
  }
}
