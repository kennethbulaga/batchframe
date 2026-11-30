"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import {
  AlertTriangleIcon,
  ChevronDownIcon,
  ImagePlusIcon,
  RectangleHorizontalIcon,
  RectangleVerticalIcon,
  RefreshCwIcon,
  SquareIcon,
  XIcon,
} from "lucide-react";
import { toast } from "sonner";
import { checkFrameOpaqueCenter } from "@/app/_lib/canvas/compositor";
import { getRoutingMode } from "@/app/_lib/canvas/orientation";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import type { FrameSlotKey, RoutingMode } from "@/app/_types/framer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SlotMeta {
  slot: FrameSlotKey;
  label: string;
  hint: string;
  Icon: typeof RectangleHorizontalIcon;
}

const FRAME_SLOTS: readonly SlotMeta[] = [
  {
    slot: "landscape",
    label: "Landscape Frame",
    hint: "16:9 / 3:2 PNG",
    Icon: RectangleHorizontalIcon,
  },
  {
    slot: "portrait",
    label: "Portrait Frame",
    hint: "4:5 / 9:16 PNG",
    Icon: RectangleVerticalIcon,
  },
  {
    slot: "square",
    label: "Square Frame",
    hint: "1:1 PNG",
    Icon: SquareIcon,
  },
];

const ROUTING_LABELS: Record<RoutingMode, string> = {
  none: "No frames uploaded. Drop 1 to 3 transparent PNGs",
  single: "Single-frame mode: applied to all photos",
  auto: "Auto-routing: matched by photo orientation",
};

function FrameSlotCard({ meta }: { meta: SlotMeta }) {
  const asset = useFrameSetStore((s) => s.frames[meta.slot]);
  const setFrame = useFrameSetStore((s) => s.setFrame);
  const clearFrame = useFrameSetStore((s) => s.clearFrame);

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;

      try {
        const bitmap = await createImageBitmap(file);
        const isOpaqueWarning = checkFrameOpaqueCenter(bitmap);
        const objectUrl = URL.createObjectURL(file);

        setFrame(meta.slot, {
          slot: meta.slot,
          file,
          objectUrl,
          bitmap,
          width: bitmap.width,
          height: bitmap.height,
          isOpaqueWarning,
        });

        if (isOpaqueWarning) {
          toast.warning(
            "Frame center is opaque, so it may cover your photos."
          );
        }
      } catch {
        toast.error(`Could not decode ${file.name} as a PNG image.`);
      }
    },
    [meta.slot, setFrame]
  );

  const onDropRejected = useCallback(() => {
    toast.warning("Please upload a transparent PNG (.png) frame.");
  }, []);

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    onDropRejected,
    accept: { "image/png": [".png"] },
    multiple: false,
    noClick: asset !== null,
  });

  const { Icon } = meta;

  return (
    <div
      {...getRootProps()}
      className={`group relative flex items-center gap-3 rounded-xl border p-2.5 transition-[border-color,background-color,box-shadow] duration-150 ease-[var(--ease-out)] ${
        isDragActive
          ? "border-primary bg-primary/5 ring-2 ring-primary/20"
          : asset
            ? "surface-elevated border-border bg-card"
            : "cursor-pointer border-dashed border-border bg-card/60 hover:border-foreground/25 hover:bg-card"
      }`}
    >
      <input {...getInputProps()} aria-label={`Upload ${meta.label}`} />

      {asset ? (
        <>
          <div className="bg-checkerboard photo-frame-outline relative flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset.objectUrl}
              alt={meta.label}
              className="h-full w-full object-contain"
            />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <span className="truncate font-heading text-[13px] font-semibold tracking-[-0.02em] text-foreground">
                {meta.label}
              </span>
              {asset.isOpaqueWarning && (
                <Tooltip>
                  <TooltipTrigger
                    render={
                      <span
                        className="inline-flex shrink-0 text-amber-500"
                        aria-label="Opaque center warning"
                      >
                        <AlertTriangleIcon strokeWidth={1.75} className="size-3.5" />
                      </span>
                    }
                  />
                  <TooltipContent>
                    Center is opaque. Make sure this PNG has a transparent cutout.
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
            <p className="font-mono text-[11px] text-muted-foreground tabular-nums">
              {asset.width}×{asset.height}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      open();
                    }}
                    aria-label={`Replace ${meta.label}`}
                    className="touch-target text-muted-foreground hover:text-foreground"
                  >
                    <RefreshCwIcon strokeWidth={1.5} />
                  </Button>
                }
              />
              <TooltipContent>Replace frame PNG</TooltipContent>
            </Tooltip>

            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearFrame(meta.slot);
                    }}
                    aria-label={`Clear ${meta.label}`}
                    className="touch-target text-muted-foreground hover:text-destructive"
                  >
                    <XIcon strokeWidth={1.5} />
                  </Button>
                }
              />
              <TooltipContent>Remove frame</TooltipContent>
            </Tooltip>
          </div>
        </>
      ) : (
        <>
          <div className="bg-checkerboard photo-frame-outline flex h-12 w-16 shrink-0 items-center justify-center rounded-md text-muted-foreground">
            <Icon strokeWidth={1.5} className="size-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-[13px] font-semibold tracking-[-0.02em] text-foreground">
              {meta.label}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              Drop or click · {meta.hint}
            </p>
          </div>
          <ImagePlusIcon
            strokeWidth={1.5}
            className="size-4 shrink-0 text-muted-foreground/70 transition-colors group-hover:text-foreground"
          />
        </>
      )}
    </div>
  );
}

export function FrameSlotsDock() {
  const frames = useFrameSetStore((s) => s.frames);
  const [collapsed, setCollapsed] = useState(false);

  const routingMode = getRoutingMode(frames);
  const loadedCount = [frames.landscape, frames.portrait, frames.square].filter(
    Boolean
  ).length;

  return (
    <section
      aria-label="PNG Frame Slots"
      className="border-b border-border/70 bg-background/80"
    >
      <div className="mx-auto max-w-7xl px-3 py-2.5 sm:px-5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2 overflow-hidden">
            <span className="shrink-0 whitespace-nowrap font-heading text-xs font-semibold tracking-[-0.01em] text-foreground uppercase">
              Frame Slots
            </span>
            <Badge
              variant={routingMode === "none" ? "secondary" : "outline"}
              className="min-w-0 max-w-full shrink text-[11px] font-medium"
            >
              <span className="truncate">{ROUTING_LABELS[routingMode]}</span>
            </Badge>
          </div>

          <Button
            type="button"
            variant="ghost"
            size="xs"
            onClick={() => setCollapsed((prev) => !prev)}
            aria-expanded={!collapsed}
            className="touch-target shrink-0 text-muted-foreground"
          >
            <span className="font-mono text-[11px] tabular-nums">
              {loadedCount}/3
            </span>
            <ChevronDownIcon
              strokeWidth={1.5}
              data-icon="inline-end"
              className={`transition-transform duration-150 ease-[var(--ease-out)] ${
                collapsed ? "-rotate-90" : "rotate-0"
              }`}
            />
          </Button>
        </div>

        {!collapsed && (
          <div className="mt-2.5 grid grid-cols-1 gap-2.5 md:grid-cols-3">
            {FRAME_SLOTS.map((meta) => (
              <FrameSlotCard key={meta.slot} meta={meta} />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
