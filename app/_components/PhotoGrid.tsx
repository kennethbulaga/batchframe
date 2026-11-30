"use client";

import { useCallback, useState } from "react";
import { useDropzone, type FileRejection } from "react-dropzone";
import {
  ImagesIcon,
  PlusIcon,
  SparklesIcon,
  UploadCloudIcon,
} from "lucide-react";
import { toast } from "sonner";
import { PhotoCard } from "@/app/_components/PhotoCard";
import { loadSampleAlbum } from "@/app/_lib/canvas/sampleAlbum";
import { ingestPhotoFiles } from "@/app/_lib/canvas/thumbnailQueue";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import { Button } from "@/components/ui/button";

const EMPTY_STEPS = [
  { num: "01", label: "Drop Photos" },
  { num: "02", label: "Add 1–3 PNG Frames" },
  { num: "03", label: "Nudge & Export ZIP" },
] as const;

export function PhotoGrid() {
  const photoOrder = useFrameSetStore((s) => s.photoOrder);
  const hasPhotos = photoOrder.length > 0;
  const [isLoadingSample, setIsLoadingSample] = useState(false);

  const handleLoadSample = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    if (isLoadingSample) return;
    setIsLoadingSample(true);
    try {
      await loadSampleAlbum();
      toast.success("Loaded 3 sample frames and 6 mixed-orientation photos.");
    } catch {
      toast.error("Could not generate sample album.");
    } finally {
      setIsLoadingSample(false);
    }
  };

  const onDrop = useCallback(
    async (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      let skipped = fileRejections.length;

      if (acceptedFiles.length > 0) {
        const result = await ingestPhotoFiles(acceptedFiles);
        skipped += result.skippedCount;
      }

      if (skipped > 0) {
        toast.warning(
          `Skipped ${skipped} unsupported file${skipped === 1 ? "" : "s"}. Use JPG, PNG, or WebP (HEIC is not supported).`
        );
      }
    },
    []
  );

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    multiple: true,
    noClick: hasPhotos,
  });

  return (
    <main
      {...getRootProps()}
      className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col px-3 py-4 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:px-5 sm:py-6"
    >
      <input {...getInputProps()} aria-label="Upload event photos" />

      {!hasPhotos ? (
        <div
          className={`flex flex-1 cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center transition-[border-color,background-color] duration-150 ease-[var(--ease-out)] ${
            isDragActive
              ? "border-primary bg-primary/5 ring-2 ring-primary/20"
              : "border-border bg-card/60 hover:border-foreground/25 hover:bg-card"
          }`}
        >
          <div className="surface-elevated mb-4 flex size-12 items-center justify-center rounded-xl border border-border bg-card text-foreground">
            <ImagesIcon strokeWidth={1.5} className="size-6" />
          </div>

          <h1 className="font-heading text-lg font-semibold tracking-[-0.02em] text-foreground text-balance">
            Drop your event photos here
          </h1>

          <p className="mt-1.5 max-w-md text-sm text-muted-foreground text-pretty">
            Frame mixed-orientation event albums locally in your browser.
          </p>

          <p className="mt-2 font-mono text-xs text-muted-foreground/80">
            JPG, PNG, WebP · Zero uploads
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="touch-target"
            >
              <UploadCloudIcon strokeWidth={1.5} data-icon="inline-start" />
              Browse Photos
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={isLoadingSample}
              onClick={handleLoadSample}
              className="touch-target"
            >
              <SparklesIcon strokeWidth={1.5} data-icon="inline-start" />
              {isLoadingSample ? "Loading Sample…" : "Try Sample Album"}
            </Button>
          </div>

          <div className="mt-8 grid w-full max-w-xl grid-cols-1 gap-2 rounded-xl border border-border/70 bg-muted/45 p-2.5 sm:grid-cols-3">
            {EMPTY_STEPS.map((step) => (
              <div
                key={step.num}
                className="flex items-center justify-center gap-2 rounded-lg bg-card/70 px-3 py-2 text-xs font-medium text-foreground ring-1 ring-border/50"
              >
                <span className="font-mono text-[11px] font-semibold text-primary tabular-nums">
                  {step.num}
                </span>
                <span>{step.label}</span>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-xs text-muted-foreground text-pretty">
              Click any photo to inspect, pan, zoom, or override its frame slot.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={open}
              className="touch-target shrink-0"
            >
              <PlusIcon strokeWidth={1.5} data-icon="inline-start" />
              Add Photos
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {photoOrder.map((id, index) => (
              <PhotoCard key={id} photoId={id} index={index} />
            ))}
          </div>
        </>
      )}

      {hasPhotos && isDragActive && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-background/75 backdrop-blur-xs">
          <div className="surface-elevated flex items-center gap-2.5 rounded-xl border border-primary/50 bg-card px-5 py-3.5 text-sm font-medium text-foreground">
            <UploadCloudIcon
              strokeWidth={1.75}
              className="size-5 text-primary"
            />
            <span>Drop photos to add to album</span>
          </div>
        </div>
      )}
    </main>
  );
}
