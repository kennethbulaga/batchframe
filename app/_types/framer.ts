export type FrameSlotKey = "landscape" | "portrait" | "square";

export type FitMode = "smart-cover" | "blur-backdrop";

export type RoutingMode = "none" | "single" | "auto";

export interface FrameAsset {
  slot: FrameSlotKey;
  file: File;
  objectUrl: string;
  bitmap: ImageBitmap;
  width: number;
  height: number;
  isOpaqueWarning: boolean;
}

export type FrameSlotMap = Record<FrameSlotKey, FrameAsset | null>;

export interface PhotoAdjustment {
  /** Normalized horizontal pan offset (-1 to 1). */
  panX: number;
  /** Normalized vertical pan offset (-1 to 1). */
  panY: number;
  /** Zoom multiplier (1.0 to 2.5). */
  zoom: number;
  /** Per-photo fit mode override; null inherits globalFitMode. */
  fitModeOverride: FitMode | null;
  /** Per-photo frame slot override; null uses orientation auto-routing. */
  frameSlotOverride: FrameSlotKey | null;
}

export interface PhotoItem {
  id: string;
  file: File;
  name: string;
  naturalWidth: number;
  naturalHeight: number;
  detectedOrientation: FrameSlotKey;
  /** ~400px pre-rendered JPEG Blob URL; revoked on update/remove/clear. */
  thumbnailUrl: string | null;
  adjustment: PhotoAdjustment;
  /** Flags that this photo's thumbnail Blob URL needs re-rendering. */
  isDirty: boolean;
}

export type ExportStatus = "idle" | "rendering" | "zipping" | "done" | "error";

export interface ExportState {
  status: ExportStatus;
  processed: number;
  total: number;
  errorMessage: string | null;
}

export interface ExportOptions {
  longestEdge: 2048 | "original";
  quality: number;
  filenamePrefix: string;
}

export const DEFAULT_PHOTO_ADJUSTMENT: Readonly<PhotoAdjustment> = {
  panX: 0,
  panY: 0,
  zoom: 1,
  fitModeOverride: null,
  frameSlotOverride: null,
};

export const DEFAULT_EXPORT_STATE: Readonly<ExportState> = {
  status: "idle",
  processed: 0,
  total: 0,
  errorMessage: null,
};

export const DEFAULT_EXPORT_OPTIONS: Readonly<ExportOptions> = {
  longestEdge: 2048,
  quality: 0.92,
  filenamePrefix: "batchframe",
};
