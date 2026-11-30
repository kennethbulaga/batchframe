"use client";

import {
  KeyboardIcon,
  LayersIcon,
  LayoutGridIcon,
  SlidersHorizontalIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface HowToDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const GUIDE_SECTIONS = [
  {
    title: "1. Three-step flow",
    body: "Drop JPG, PNG, or WebP photos, add 1 to 3 transparent PNG frames above, then click any card to adjust its crop before exporting.",
    Icon: LayoutGridIcon,
  },
  {
    title: "2. One frame vs. three frames",
    body: "1 frame applies to every photo. 2 or 3 frames match each photo's orientation automatically, falling back to the closest aspect ratio.",
    Icon: LayersIcon,
  },
  {
    title: "3. Smart Cover vs. Blur Backdrop",
    body: "Smart Cover fills the frame and biases the crop upward to keep faces clear. Blur Backdrop fits the full photo over a blurred copy of itself.",
    Icon: SlidersHorizontalIcon,
  },
  {
    title: "4. Fast QA shortcuts",
    body: "Click any thumbnail to pan and zoom. Use ← and → to step through photos, and toggle Safe Zone to see where frame graphics cover the image.",
    Icon: KeyboardIcon,
  },
] as const;

export default function HowToDialog({ open, onOpenChange }: HowToDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85dvh] w-[calc(100%-1.5rem)] overflow-y-auto overscroll-contain sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading tracking-[-0.02em]">
            How BatchFrame Works
          </DialogTitle>
          <DialogDescription className="text-pretty">
            Everything runs locally in your browser. Your photos and frames
            never leave your device.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-3">
          {GUIDE_SECTIONS.map(({ title, body, Icon }) => (
            <div
              key={title}
              className="flex items-start gap-3 rounded-lg border border-border/80 bg-muted/40 p-3"
            >
              <div className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border border-border bg-card text-foreground">
                <Icon strokeWidth={1.5} className="size-3.5" />
              </div>
              <div className="flex flex-col gap-0.5">
                <h3 className="font-heading text-xs font-semibold tracking-[-0.01em] text-foreground">
                  {title}
                </h3>
                <p className="text-xs leading-relaxed text-muted-foreground text-pretty">
                  {body}
                </p>
              </div>
            </div>
          ))}
        </div>

        <DialogFooter>
          <Button
            type="button"
            variant="default"
            onClick={() => onOpenChange(false)}
            className="touch-target"
          >
            Got it
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
