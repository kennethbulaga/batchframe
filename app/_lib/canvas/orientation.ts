import type {
  FrameAsset,
  FrameSlotKey,
  FrameSlotMap,
  PhotoItem,
  RoutingMode,
} from "@/app/_types/framer";

export const SQUARE_MIN_RATIO = 0.9;
export const SQUARE_MAX_RATIO = 1.1;

const SLOT_KEYS: readonly FrameSlotKey[] = ["landscape", "portrait", "square"];

/** Classify an image's orientation from its natural pixel dimensions. */
export function detectOrientation(width: number, height: number): FrameSlotKey {
  if (width <= 0 || height <= 0) {
    return "square";
  }
  const ratio = width / height;
  if (ratio > SQUARE_MAX_RATIO) {
    return "landscape";
  }
  if (ratio < SQUARE_MIN_RATIO) {
    return "portrait";
  }
  return "square";
}

function getPopulatedFrames(frames: FrameSlotMap): FrameAsset[] {
  const populated: FrameAsset[] = [];
  for (const key of SLOT_KEYS) {
    const asset = frames[key];
    if (asset !== null) {
      populated.push(asset);
    }
  }
  return populated;
}

/** Determine whether no frames, single-frame override, or multi-slot auto-routing is active. */
export function getRoutingMode(frames: FrameSlotMap): RoutingMode {
  const count = getPopulatedFrames(frames).length;
  if (count === 0) return "none";
  if (count === 1) return "single";
  return "auto";
}

/** Resolve the best frame asset for a photo, honoring per-photo override, single-frame mode, and closest aspect ratio fallback. */
export function resolveFrameForPhoto(
  photo: Pick<
    PhotoItem,
    "naturalWidth" | "naturalHeight" | "detectedOrientation" | "adjustment"
  >,
  frames: FrameSlotMap
): FrameAsset | null {
  const overrideSlot = photo.adjustment.frameSlotOverride;
  if (overrideSlot !== null && frames[overrideSlot] !== null) {
    return frames[overrideSlot];
  }

  const populated = getPopulatedFrames(frames);
  if (populated.length === 0) {
    return null;
  }
  if (populated.length === 1) {
    return populated[0];
  }

  const exactMatch = frames[photo.detectedOrientation];
  if (exactMatch !== null) {
    return exactMatch;
  }

  const photoRatio =
    photo.naturalWidth > 0 && photo.naturalHeight > 0
      ? photo.naturalWidth / photo.naturalHeight
      : 1;

  let bestFrame = populated[0];
  let bestDistance = Infinity;

  for (const frame of populated) {
    const frameRatio =
      frame.width > 0 && frame.height > 0 ? frame.width / frame.height : 1;
    const distance = Math.abs(Math.log(frameRatio / photoRatio));
    if (distance < bestDistance) {
      bestDistance = distance;
      bestFrame = frame;
    }
  }

  return bestFrame;
}
