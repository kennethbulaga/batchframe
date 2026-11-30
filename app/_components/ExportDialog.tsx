"use client";

import {
  AlertCircleIcon,
  CheckCircle2Icon,
  DownloadIcon,
} from "lucide-react";
import {
  cancelBatchExport,
  formatExportFilename,
  runBatchExport,
  sanitizeFilenamePrefix,
} from "@/app/_lib/canvas/batchExporter";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import { DEFAULT_EXPORT_STATE } from "@/app/_types/framer";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

interface ExportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function ExportDialog({
  open,
  onOpenChange,
}: ExportDialogProps) {
  const photoCount = useFrameSetStore((s) => s.photoOrder.length);
  const exportState = useFrameSetStore((s) => s.exportState);
  const exportOptions = useFrameSetStore((s) => s.exportOptions);
  const setExportOptions = useFrameSetStore((s) => s.setExportOptions);
  const setExportState = useFrameSetStore((s) => s.setExportState);

  const isExporting =
    exportState.status === "rendering" || exportState.status === "zipping";

  const sanitizedPrefix = sanitizeFilenamePrefix(exportOptions.filenamePrefix);
  const previewFilename = formatExportFilename(
    sanitizedPrefix,
    1,
    Math.max(1, photoCount)
  );

  const progressPercent =
    exportState.status === "zipping"
      ? 100
      : exportState.total > 0
        ? Math.round((exportState.processed / exportState.total) * 100)
        : 0;

  const handleOpenChange = (nextOpen: boolean) => {
    if (!nextOpen) {
      if (isExporting) {
        return;
      }
      setExportState({ ...DEFAULT_EXPORT_STATE });
    }
    onOpenChange(nextOpen);
  };

  const handleStartExport = () => {
    void runBatchExport();
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        showCloseButton={!isExporting}
        className="w-[calc(100%-1.5rem)] sm:max-w-md"
      >
        <DialogHeader>
          <DialogTitle className="font-heading tracking-[-0.02em]">
            Export Framed Album
          </DialogTitle>
          <DialogDescription className="text-pretty">
            Renders {photoCount} {photoCount === 1 ? "photo" : "photos"} into{" "}
            <span className="font-mono text-foreground">
              {sanitizedPrefix}.zip
            </span>{" "}
            locally in your browser.
          </DialogDescription>
        </DialogHeader>

        {/* Export Configuration */}
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-muted-foreground">
              Longest Edge
            </span>
            <ToggleGroup
              variant="segmented"
              size="sm"
              className="w-full"
              disabled={isExporting}
              value={[String(exportOptions.longestEdge)]}
              onValueChange={(val) => {
                const next = val[0];
                if (next === "2048") {
                  setExportOptions({ longestEdge: 2048 });
                } else if (next === "original") {
                  setExportOptions({ longestEdge: "original" });
                }
              }}
              aria-label="Export longest edge"
            >
              <ToggleGroupItem value="2048" className="flex-1 text-xs">
                2048px HD
              </ToggleGroupItem>
              <ToggleGroupItem value="original" className="flex-1 text-xs">
                Original
              </ToggleGroupItem>
            </ToggleGroup>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">
                JPEG Quality
              </span>
              <span className="font-mono text-xs font-medium text-foreground tabular-nums">
                {Math.round(exportOptions.quality * 100)}%
              </span>
            </div>
            <Slider
              min={0.7}
              max={1}
              step={0.01}
              disabled={isExporting}
              value={[exportOptions.quality]}
              onValueChange={(val) => {
                const next = Array.isArray(val) ? val[0] : val;
                if (typeof next === "number") {
                  setExportOptions({ quality: next });
                }
              }}
              aria-label="JPEG quality"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="frameset-export-prefix"
                className="text-xs font-medium text-muted-foreground"
              >
                Filename Prefix
              </label>
              <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
                {previewFilename}
              </span>
            </div>
            <input
              id="frameset-export-prefix"
              type="text"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              enterKeyHint="done"
              disabled={isExporting}
              value={exportOptions.filenamePrefix}
              onChange={(e) =>
                setExportOptions({ filenamePrefix: e.target.value })
              }
              placeholder="frameset"
              className="h-9 w-full rounded-lg border border-input bg-background px-3 text-base text-foreground outline-none transition-[border-color,box-shadow] duration-150 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 sm:text-sm"
            />
          </div>

          {/* Live Progress */}
          {isExporting && (
            <div className="rounded-lg border border-border bg-muted/40 p-3">
              <Progress value={progressPercent}>
                <ProgressLabel className="text-xs font-medium tabular-nums">
                  {exportState.status === "zipping"
                    ? "Packaging ZIP…"
                    : `Processing ${exportState.processed} / ${exportState.total}…`}
                </ProgressLabel>
                <ProgressValue className="font-mono text-xs tabular-nums">
                  {() => `${progressPercent}%`}
                </ProgressValue>
              </Progress>
            </div>
          )}

          {/* Done Feedback */}
          {exportState.status === "done" && (
            <div className="flex items-center gap-2 rounded-lg border border-primary/25 bg-primary/8 px-3 py-2.5 text-xs text-foreground">
              <CheckCircle2Icon
                strokeWidth={1.75}
                className="size-4 shrink-0 text-primary"
              />
              <span className="tabular-nums">
                Exported {exportState.total}{" "}
                {exportState.total === 1 ? "photo" : "photos"} to{" "}
                <strong className="font-mono font-medium">
                  {sanitizedPrefix}.zip
                </strong>
                .
              </span>
            </div>
          )}

          {/* Error Feedback */}
          {exportState.status === "error" && (
            <div className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-xs text-destructive">
              <AlertCircleIcon strokeWidth={1.75} className="size-4 shrink-0" />
              <span>
                {exportState.errorMessage ?? "Export failed. Please try again."}
              </span>
            </div>
          )}
        </div>

        <DialogFooter>
          {isExporting ? (
            <Button
              type="button"
              variant="outline"
              onClick={cancelBatchExport}
              className="touch-target"
            >
              Cancel
            </Button>
          ) : exportState.status === "done" ? (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={handleStartExport}
                className="touch-target"
              >
                Export Again
              </Button>
              <Button
                type="button"
                variant="default"
                onClick={() => handleOpenChange(false)}
                className="touch-target"
              >
                Done
              </Button>
            </>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                className="touch-target"
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="default"
                disabled={photoCount === 0}
                onClick={handleStartExport}
                className="touch-target font-semibold"
              >
                <DownloadIcon strokeWidth={2} data-icon="inline-start" />
                <span>
                  {exportState.status === "error" ? "Retry" : "Start Export"}
                </span>
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
