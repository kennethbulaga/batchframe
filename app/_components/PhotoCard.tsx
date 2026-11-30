"use client";

import { memo, type CSSProperties } from "react";
import {
  RectangleHorizontalIcon,
  RectangleVerticalIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import { resolveFrameForPhoto } from "@/app/_lib/canvas/orientation";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import {
  DEFAULT_PHOTO_ADJUSTMENT,
  type FrameSlotKey,
  type PhotoAdjustment,
} from "@/app/_types/framer";

interface PhotoCardProps {
  photoId: string;
  index: number;
}

const BELOW_FOLD_STYLE: CSSProperties = {
  contentVisibility: "auto",
  containIntrinsicSize: "auto none auto 280px",
};

const ORIENTATION_ICONS: Record<FrameSlotKey, typeof RectangleHorizontalIcon> = {
  landscape: RectangleHorizontalIcon,
  portrait: RectangleVerticalIcon,
  square: SquareIcon,
};

function hasCustomAdjustment(adj: PhotoAdjustment): boolean {
  return (
    adj.panX !== DEFAULT_PHOTO_ADJUSTMENT.panX ||
    adj.panY !== DEFAULT_PHOTO_ADJUSTMENT.panY ||
    adj.zoom !== DEFAULT_PHOTO_ADJUSTMENT.zoom ||
    adj.fitModeOverride !== DEFAULT_PHOTO_ADJUSTMENT.fitModeOverride ||
    adj.frameSlotOverride !== DEFAULT_PHOTO_ADJUSTMENT.frameSlotOverride
  );
}

export const PhotoCard = memo(function PhotoCard({
  photoId,
  index,
}: PhotoCardProps) {
  const photo = useFrameSetStore((s) => s.photos[photoId]);
  const frames = useFrameSetStore((s) => s.frames);
  const setActivePhotoId = useFrameSetStore((s) => s.setActivePhotoId);
  const removePhoto = useFrameSetStore((s) => s.removePhoto);

  if (!photo) return null;

  const resolvedFrame = resolveFrameForPhoto(photo, frames);
  const effectiveSlot: FrameSlotKey =
    resolvedFrame?.slot ?? photo.detectedOrientation;
  const OrientationIcon = ORIENTATION_ICONS[effectiveSlot];
  const isAdjusted = hasCustomAdjustment(photo.adjustment);

  return (
    <div
      style={index >= 12 ? BELOW_FOLD_STYLE : undefined}
      className="group relative aspect-square overflow-hidden rounded-xl bg-card"
    >
      <button
        type="button"
        onClick={() => setActivePhotoId(photoId)}
        aria-label={`Inspect and nudge ${photo.name}`}
        className="photo-frame-outline relative flex h-full w-full cursor-pointer items-center justify-center overflow-hidden rounded-xl bg-stage transition-transform duration-150 ease-[var(--ease-out)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:scale-[0.96]"
      >
        {photo.thumbnailUrl ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={photo.thumbnailUrl}
            alt={photo.name}
            decoding="async"
            loading="lazy"
            className="h-full w-full object-contain"
          />
        ) : (
          <div className="h-full w-full animate-pulse bg-muted" />
        )}
      </button>

      {/* Top-left orientation badge + custom-override dot */}
      <div className="pointer-events-none absolute top-2 left-2 flex items-center gap-1.5">
        <span
          className="inline-flex size-6 items-center justify-center rounded-md bg-background/85 text-foreground shadow-xs ring-1 ring-border/70 backdrop-blur-xs transition-opacity duration-150 [@media(hover:hover)_and_(pointer:fine)]:opacity-0 [@media(hover:hover)_and_(pointer:fine)]:group-hover:opacity-100"
          title={`Frame slot: ${effectiveSlot}`}
        >
          <OrientationIcon strokeWidth={1.5} className="size-3.5" />
        </span>
        {isAdjusted && (
          <span
            className="size-2.5 rounded-full bg-primary ring-2 ring-card"
            title="Custom crop / override applied"
            aria-label="Custom crop or override applied"
          />
        )}
      </div>

      {/* Top-right quick remove */}
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          removePhoto(photoId);
        }}
        title={`Remove ${photo.name}`}
        aria-label={`Remove ${photo.name}`}
        className="touch-target absolute top-2 right-2 inline-flex size-6 items-center justify-center rounded-full bg-background/85 text-foreground/75 shadow-xs ring-1 ring-border/80 backdrop-blur-xs transition-[opacity,background-color,color,transform] duration-150 ease-[var(--ease-out)] opacity-85 hover:bg-destructive hover:text-white hover:ring-destructive hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring active:scale-[0.94] group-hover:opacity-100"
      >
        <XIcon strokeWidth={2} className="size-3.5" />
      </button>
    </div>
  );
});
