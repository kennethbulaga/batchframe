"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { Footer } from "@/app/_components/Footer";
import { FrameSlotsDock } from "@/app/_components/FrameSlotsDock";
import { PhotoGrid } from "@/app/_components/PhotoGrid";
import { TopBar } from "@/app/_components/TopBar";
import { cancelBatchExport } from "@/app/_lib/canvas/batchExporter";
import { enqueueDirtyThumbnails } from "@/app/_lib/canvas/thumbnailQueue";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import { TooltipProvider } from "@/components/ui/tooltip";

const NudgeModal = dynamic(() => import("./NudgeModal"), { ssr: false });
const ExportDialog = dynamic(() => import("./ExportDialog"), { ssr: false });
const HowToDialog = dynamic(() => import("./HowToDialog"), { ssr: false });

export function FrameSetWorkspace() {
  const frames = useFrameSetStore((s) => s.frames);
  const globalFitMode = useFrameSetStore((s) => s.globalFitMode);
  const activePhotoId = useFrameSetStore((s) => s.activePhotoId);
  const [exportDialogOpen, setExportDialogOpen] = useState(false);
  const [howToOpen, setHowToOpen] = useState(false);

  useEffect(() => {
    const state = useFrameSetStore.getState();
    const hasDirty = state.photoOrder.some((id) => state.photos[id]?.isDirty);
    if (hasDirty) {
      enqueueDirtyThumbnails();
    }
  }, [frames, globalFitMode]);

  useEffect(() => {
    const handlePageHide = () => {
      cancelBatchExport();
      useFrameSetStore.getState().clearAll();
    };
    window.addEventListener("pagehide", handlePageHide);
    return () => window.removeEventListener("pagehide", handlePageHide);
  }, []);

  const handleExportClick = () => {
    setExportDialogOpen(true);
  };

  return (
    <TooltipProvider>
      <div className="flex min-h-dvh flex-col">
        <TopBar
          onExportClick={handleExportClick}
          onHelpClick={() => setHowToOpen(true)}
        />
        <FrameSlotsDock />
        <PhotoGrid />
        <Footer />
        {activePhotoId !== null && <NudgeModal />}
        {exportDialogOpen && (
          <ExportDialog
            open={exportDialogOpen}
            onOpenChange={setExportDialogOpen}
          />
        )}
        {howToOpen && (
          <HowToDialog open={howToOpen} onOpenChange={setHowToOpen} />
        )}
      </div>
    </TooltipProvider>
  );
}
