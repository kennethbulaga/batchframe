"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  LayersIcon,
  RotateCcwIcon,
} from "lucide-react";
import {
  MAX_ZOOM,
  MIN_ZOOM,
  renderFramedCanvas,
} from "@/app/_lib/canvas/compositor";
import { resolveFrameForPhoto } from "@/app/_lib/canvas/orientation";
import { renderSingleThumbnail } from "@/app/_lib/canvas/thumbnailQueue";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import {
  DEFAULT_PHOTO_ADJUSTMENT,
  type FitMode,
  type FrameSlotKey,
  type PhotoAdjustment,
} from "@/app/_types/framer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface DragRefState {
  dragging: boolean;
  pointerId: number | null;
  startX: number;
  startY: number;
  startPanX: number;
  startPanY: number;
  draftAdjustment: PhotoAdjustment;
  rafId: number | null;
}

const MAX_STAGE_CSS_W = 680;
const MAX_STAGE_CSS_H = 520;
const SAFE_ZONE_TINT_MAX = 512;

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function rubberBand(value: number): number {
  if (value >= -1 && value <= 1) return value;
  const sign = value < 0 ? -1 : 1;
  return sign * (1 + (Math.abs(value) - 1) * 0.2);
}

function flushThumbnailIfDirty(photoId: string | null): void {
  if (!photoId) return;
  const photo = useFrameSetStore.getState().photos[photoId];
  if (photo?.isDirty) {
    void renderSingleThumbnail(photoId);
  }
}

export default function NudgeModal() {
  const activePhotoId = useFrameSetStore((s) => s.activePhotoId);
  const photoOrder = useFrameSetStore((s) => s.photoOrder);
  const photo = useFrameSetStore((s) =>
    s.activePhotoId ? s.photos[s.activePhotoId] : undefined
  );
  const frames = useFrameSetStore((s) => s.frames);
  const globalFitMode = useFrameSetStore((s) => s.globalFitMode);
  const safeZoneVisible = useFrameSetStore((s) => s.safeZoneVisible);

  const setActivePhotoId = useFrameSetStore((s) => s.setActivePhotoId);
  const updatePhotoAdjustment = useFrameSetStore(
    (s) => s.updatePhotoAdjustment
  );
  const resetPhotoAdjustment = useFrameSetStore((s) => s.resetPhotoAdjustment);
  const setSafeZoneVisible = useFrameSetStore((s) => s.setSafeZoneVisible);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const blurCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const safeZoneCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const photoBitmapRef = useRef<ImageBitmap | null>(null);
  const [bitmapReadyVersion, setBitmapReadyVersion] = useState(0);
  const [dragZoom, setDragZoom] = useState<number | null>(null);

  const dragRef = useRef<DragRefState>({
    dragging: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startPanX: 0,
    startPanY: 0,
    draftAdjustment: { ...DEFAULT_PHOTO_ADJUSTMENT },
    rafId: null,
  });

  const activeIndex = activePhotoId ? photoOrder.indexOf(activePhotoId) : -1;
  const resolvedFrame = photo ? resolveFrameForPhoto(photo, frames) : null;
  const effectiveFitMode: FitMode =
    photo?.adjustment.fitModeOverride ?? globalFitMode;

  const drawStage = useCallback(
    (adjOverride?: PhotoAdjustment) => {
      const canvas = canvasRef.current;
      const bitmap = photoBitmapRef.current;
      const currentPhoto = useFrameSetStore.getState().activePhotoId
        ? useFrameSetStore.getState().photos[
            useFrameSetStore.getState().activePhotoId!
          ]
        : undefined;
      if (!canvas || !bitmap || !currentPhoto) return;

      const state = useFrameSetStore.getState();
      const frame = resolveFrameForPhoto(currentPhoto, state.frames);
      const fitMode =
        (adjOverride ?? currentPhoto.adjustment).fitModeOverride ??
        state.globalFitMode;
      const adj = adjOverride ?? currentPhoto.adjustment;

      const aspectW = frame ? frame.width : bitmap.width;
      const aspectH = frame ? frame.height : bitmap.height;
      const fitScale = Math.min(
        MAX_STAGE_CSS_W / aspectW,
        MAX_STAGE_CSS_H / aspectH
      );
      const cssW = Math.max(120, Math.round(aspectW * fitScale));
      const cssH = Math.max(120, Math.round(aspectH * fitScale));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.round(cssW * dpr);
      const targetH = Math.round(cssH * dpr);

      if (canvas.width !== targetW) canvas.width = targetW;
      if (canvas.height !== targetH) canvas.height = targetH;
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;

      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      if (!blurCanvasRef.current) {
        blurCanvasRef.current = document.createElement("canvas");
      }

      renderFramedCanvas(
        ctx,
        bitmap,
        frame?.bitmap ?? null,
        targetW,
        targetH,
        fitMode,
        adj,
        blurCanvasRef.current
      );

      if (state.safeZoneVisible && frame?.bitmap) {
        if (!safeZoneCanvasRef.current) {
          safeZoneCanvasRef.current = document.createElement("canvas");
        }
        const szCanvas = safeZoneCanvasRef.current;
        const szScale = Math.min(
          1,
          SAFE_ZONE_TINT_MAX / Math.max(targetW, targetH)
        );
        const szW = Math.max(1, Math.round(targetW * szScale));
        const szH = Math.max(1, Math.round(targetH * szScale));
        if (szCanvas.width !== szW) szCanvas.width = szW;
        if (szCanvas.height !== szH) szCanvas.height = szH;

        const szCtx = szCanvas.getContext("2d");
        if (szCtx) {
          szCtx.clearRect(0, 0, szW, szH);
          szCtx.globalCompositeOperation = "source-over";
          szCtx.drawImage(frame.bitmap, 0, 0, szW, szH);
          szCtx.globalCompositeOperation = "source-in";
          szCtx.fillStyle = "rgba(59, 130, 246, 0.28)";
          szCtx.fillRect(0, 0, szW, szH);
          szCtx.globalCompositeOperation = "source-over";
          ctx.drawImage(szCanvas, 0, 0, targetW, targetH);
        }
      }
    },
    []
  );

  const photoId = photo?.id;
  const photoFile = photo?.file;

  // Sync draft adjustment when photo changes or store updates externally (reset/overrides).
  useEffect(() => {
    if (photo) {
      dragRef.current.draftAdjustment = { ...photo.adjustment };
    }
  }, [photo]);

  // Decode ImageBitmap when activePhotoId changes and close deterministically on cleanup.
  useEffect(() => {
    if (!photoId || !photoFile) return;
    let cancelled = false;
    const drag = dragRef.current;

    void createImageBitmap(photoFile).then((bitmap) => {
      if (cancelled) {
        bitmap.close();
        return;
      }
      if (photoBitmapRef.current) {
        photoBitmapRef.current.close();
      }
      photoBitmapRef.current = bitmap;
      setBitmapReadyVersion((v) => v + 1);
    });

    return () => {
      cancelled = true;
      if (drag.rafId !== null) {
        cancelAnimationFrame(drag.rafId);
        drag.rafId = null;
      }
      if (photoBitmapRef.current) {
        photoBitmapRef.current.close();
        photoBitmapRef.current = null;
      }
    };
  }, [photoId, photoFile]);

  // Redraw stage whenever bitmap is ready or store-driven visual state changes.
  useEffect(() => {
    if (!dragRef.current.dragging) {
      drawStage();
    }
  }, [
    bitmapReadyVersion,
    photo?.adjustment,
    frames,
    globalFitMode,
    safeZoneVisible,
    drawStage,
  ]);

  const handleClose = useCallback(() => {
    const outgoingId = useFrameSetStore.getState().activePhotoId;
    setActivePhotoId(null);
    flushThumbnailIfDirty(outgoingId);
  }, [setActivePhotoId]);

  const navigateBy = useCallback(
    (delta: -1 | 1) => {
      const state = useFrameSetStore.getState();
      if (!state.activePhotoId || state.photoOrder.length <= 1) return;
      const idx = state.photoOrder.indexOf(state.activePhotoId);
      if (idx === -1) return;
      const nextIdx =
        (idx + delta + state.photoOrder.length) % state.photoOrder.length;
      const nextId = state.photoOrder[nextIdx];
      if (!nextId || nextId === state.activePhotoId) return;

      const outgoingId = state.activePhotoId;
      setActivePhotoId(nextId);
      flushThumbnailIfDirty(outgoingId);
    },
    [setActivePhotoId]
  );

  // Instant 0ms ArrowLeft / ArrowRight keyboard QA navigation.
  useEffect(() => {
    if (!activePhotoId) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.getAttribute("role") === "slider")
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        navigateBy(-1);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        navigateBy(1);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activePhotoId, navigateBy]);

  const scheduleRedraw = useCallback(
    (adj: PhotoAdjustment) => {
      dragRef.current.draftAdjustment = adj;
      if (dragRef.current.rafId !== null) return;
      dragRef.current.rafId = requestAnimationFrame(() => {
        dragRef.current.rafId = null;
        drawStage(dragRef.current.draftAdjustment);
      });
    },
    [drawStage]
  );

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!photo) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current.dragging = true;
    dragRef.current.pointerId = e.pointerId;
    dragRef.current.startX = e.clientX;
    dragRef.current.startY = e.clientY;
    dragRef.current.startPanX = photo.adjustment.panX;
    dragRef.current.startPanY = photo.adjustment.panY;
    dragRef.current.draftAdjustment = { ...photo.adjustment };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
    const canvas = canvasRef.current;
    const bitmap = photoBitmapRef.current;
    if (!canvas || !bitmap || !photo) return;

    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = canvas.width;
    const targetH = canvas.height;
    const zoom = clamp(dragRef.current.draftAdjustment.zoom, MIN_ZOOM, MAX_ZOOM);

    const scale =
      effectiveFitMode === "smart-cover"
        ? Math.max(targetW / bitmap.width, targetH / bitmap.height) * zoom
        : Math.min(targetW / bitmap.width, targetH / bitmap.height) * zoom;

    const overflowX = Math.max(0, bitmap.width * scale - targetW);
    const overflowY = Math.max(0, bitmap.height * scale - targetH);

    const rawPanX =
      overflowX > 0
        ? dragRef.current.startPanX + (dx * dpr) / (overflowX * 0.5)
        : dragRef.current.startPanX;
    const rawPanY =
      overflowY > 0
        ? dragRef.current.startPanY + (dy * dpr) / (overflowY * 0.5)
        : dragRef.current.startPanY;

    scheduleRedraw({
      ...dragRef.current.draftAdjustment,
      panX: rubberBand(rawPanX),
      panY: rubberBand(rawPanY),
    });
  };

  const finishPointerDrag = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!dragRef.current.dragging || dragRef.current.pointerId !== e.pointerId) {
      return;
    }
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragRef.current.dragging = false;
    dragRef.current.pointerId = null;

    const clampedPanX = clamp(dragRef.current.draftAdjustment.panX, -1, 1);
    const clampedPanY = clamp(dragRef.current.draftAdjustment.panY, -1, 1);
    const snapped: PhotoAdjustment = {
      ...dragRef.current.draftAdjustment,
      panX: clampedPanX,
      panY: clampedPanY,
    };
    dragRef.current.draftAdjustment = snapped;
    drawStage(snapped);

    if (activePhotoId) {
      updatePhotoAdjustment(activePhotoId, {
        panX: clampedPanX,
        panY: clampedPanY,
      });
    }
  };

  const fitOverrideValue = photo?.adjustment.fitModeOverride ?? "inherit";
  const slotOverrideValue = photo?.adjustment.frameSlotOverride ?? "auto";
  const displayedZoom = dragZoom ?? photo?.adjustment.zoom ?? 1;

  return (
    <Dialog
      open={activePhotoId !== null}
      onOpenChange={(open) => {
        if (!open) handleClose();
      }}
    >
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] gap-0 overflow-y-auto overscroll-contain p-0 sm:max-w-5xl">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-3 border-b border-border px-4 py-3 pr-11">
          <div className="flex min-w-0 items-center gap-2.5">
            <DialogTitle className="truncate font-heading text-sm font-semibold tracking-[-0.02em]">
              {photo?.name ?? "Inspect Photo"}
            </DialogTitle>
            {activeIndex >= 0 && (
              <span className="shrink-0 rounded-md bg-muted px-2 py-0.5 font-mono text-xs text-muted-foreground tabular-nums">
                {activeIndex + 1} / {photoOrder.length}
              </span>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              disabled={photoOrder.length <= 1}
              onClick={() => navigateBy(-1)}
              aria-label="Previous photo"
              className="touch-target"
            >
              <ChevronLeftIcon strokeWidth={1.5} />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="icon-xs"
              disabled={photoOrder.length <= 1}
              onClick={() => navigateBy(1)}
              aria-label="Next photo"
              className="touch-target"
            >
              <ChevronRightIcon strokeWidth={1.5} />
            </Button>
          </div>
        </div>

        {/* Darkroom Stage + Inspector */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px]">
          <div className="bg-stage flex min-h-[300px] items-center justify-center p-4 sm:min-h-[440px] sm:p-6">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={finishPointerDrag}
              onPointerCancel={finishPointerDrag}
              className="photo-frame-outline max-h-[60dvh] max-w-full cursor-grab touch-none rounded-md shadow-sm active:cursor-grabbing"
            />
          </div>

          <aside className="flex flex-col gap-4 border-t border-border bg-card p-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:border-t-0 lg:border-l">
            {/* Fit Mode Override */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Fit Mode
              </span>
              <ToggleGroup
                variant="segmented"
                size="sm"
                className="w-full"
                value={[fitOverrideValue]}
                onValueChange={(val) => {
                  if (!activePhotoId) return;
                  const next = val[0];
                  if (!next) return;
                  updatePhotoAdjustment(activePhotoId, {
                    fitModeOverride:
                      next === "inherit" ? null : (next as FitMode),
                  });
                }}
                aria-label="Per-photo fit mode"
              >
                <ToggleGroupItem value="inherit" className="flex-1 text-xs">
                  Inherit
                </ToggleGroupItem>
                <ToggleGroupItem value="smart-cover" className="flex-1 text-xs">
                  Cover
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="blur-backdrop"
                  className="flex-1 text-xs"
                >
                  Blur
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            {/* Frame Slot Override */}
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-muted-foreground">
                Frame Slot
              </span>
              <ToggleGroup
                variant="segmented"
                size="sm"
                className="w-full"
                value={[slotOverrideValue]}
                onValueChange={(val) => {
                  if (!activePhotoId) return;
                  const next = val[0];
                  if (!next) return;
                  updatePhotoAdjustment(activePhotoId, {
                    frameSlotOverride:
                      next === "auto" ? null : (next as FrameSlotKey),
                  });
                }}
                aria-label="Per-photo frame slot"
              >
                <ToggleGroupItem value="auto" className="flex-1 text-xs">
                  Auto
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="landscape"
                  disabled={frames.landscape === null}
                  className="flex-1 text-xs"
                >
                  Land
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="portrait"
                  disabled={frames.portrait === null}
                  className="flex-1 text-xs"
                >
                  Port
                </ToggleGroupItem>
                <ToggleGroupItem
                  value="square"
                  disabled={frames.square === null}
                  className="flex-1 text-xs"
                >
                  Sq
                </ToggleGroupItem>
              </ToggleGroup>
            </div>

            {/* Zoom Slider */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">
                  Zoom
                </span>
                <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                  {displayedZoom.toFixed(2)}×
                </span>
              </div>
              <Slider
                min={MIN_ZOOM}
                max={MAX_ZOOM}
                step={0.01}
                value={[displayedZoom]}
                onValueChange={(val) => {
                  const nextZoom = Array.isArray(val) ? val[0] : val;
                  if (typeof nextZoom !== "number" || !photo) return;
                  setDragZoom(nextZoom);
                  scheduleRedraw({
                    ...dragRef.current.draftAdjustment,
                    zoom: nextZoom,
                  });
                }}
                onValueCommitted={(val) => {
                  setDragZoom(null);
                  if (!activePhotoId) return;
                  const nextZoom = Array.isArray(val) ? val[0] : val;
                  if (typeof nextZoom !== "number") return;
                  updatePhotoAdjustment(activePhotoId, { zoom: nextZoom });
                }}
                aria-label="Photo zoom"
              />
            </div>

            {/* Safe-Zone Toggle & Reset */}
            <div className="mt-auto flex flex-col gap-2 pt-2">
              <Toggle
                variant="outline"
                size="sm"
                pressed={safeZoneVisible}
                onPressedChange={setSafeZoneVisible}
                className="touch-target w-full justify-start gap-2 data-[pressed]:border-primary/40 data-[pressed]:bg-primary/10 data-[pressed]:text-primary"
              >
                <LayersIcon strokeWidth={1.5} data-icon="inline-start" />
                <span>Safe-Zone Overlay</span>
              </Toggle>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  if (activePhotoId) resetPhotoAdjustment(activePhotoId);
                }}
                className="touch-target w-full justify-start"
              >
                <RotateCcwIcon strokeWidth={1.5} data-icon="inline-start" />
                <span>Reset Position</span>
              </Button>

              {resolvedFrame && (
                <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
                  Active frame: {resolvedFrame.slot} ({resolvedFrame.width}×
                  {resolvedFrame.height})
                </p>
              )}
            </div>
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
}
