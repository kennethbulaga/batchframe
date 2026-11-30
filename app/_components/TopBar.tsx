"use client";

import {
  CircleHelpIcon,
  DownloadIcon,
  LayersIcon,
  MoonIcon,
  ShieldCheckIcon,
  SunIcon,
  Trash2Icon,
} from "lucide-react";
import { useTheme } from "next-themes";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import type { FitMode } from "@/app/_types/framer";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Toggle } from "@/components/ui/toggle";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface TopBarProps {
  onExportClick: () => void;
  onHelpClick: () => void;
}

export function TopBar({ onExportClick, onHelpClick }: TopBarProps) {
  const { resolvedTheme, setTheme } = useTheme();

  const photoCount = useFrameSetStore((s) => s.photoOrder.length);
  const hasAnyFrame = useFrameSetStore(
    (s) =>
      s.frames.landscape !== null ||
      s.frames.portrait !== null ||
      s.frames.square !== null
  );
  const globalFitMode = useFrameSetStore((s) => s.globalFitMode);
  const safeZoneVisible = useFrameSetStore((s) => s.safeZoneVisible);
  const setGlobalFitMode = useFrameSetStore((s) => s.setGlobalFitMode);
  const setSafeZoneVisible = useFrameSetStore((s) => s.setSafeZoneVisible);
  const clearAll = useFrameSetStore((s) => s.clearAll);

  const toggleTheme = () => {
    setTheme(resolvedTheme === "dark" ? "light" : "dark");
  };

  return (
    <header className="surface-chrome sticky top-0 z-30 border-b border-border/80 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        {/* Left: Brand Mark + Wordmark + Privacy Badge */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2">
            <svg
              viewBox="0 0 64 64"
              fill="none"
              aria-hidden="true"
              className="size-6 shrink-0 rounded-[6px] shadow-xs"
            >
              <defs>
                <linearGradient
                  id="frameset-mark-bg"
                  x1="32"
                  y1="0"
                  x2="32"
                  y2="64"
                  gradientUnits="userSpaceOnUse"
                >
                  <stop offset="0%" stopColor="#3B82F6" />
                  <stop offset="100%" stopColor="#1D4ED8" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="16" fill="url(#frameset-mark-bg)" />
              <rect
                x="0.75"
                y="0.75"
                width="62.5"
                height="62.5"
                rx="15.25"
                stroke="#FFFFFF"
                strokeOpacity="0.22"
                strokeWidth="1.5"
              />
              <rect
                x="20"
                y="11"
                width="32"
                height="32"
                rx="7"
                fill="#FFFFFF"
                fillOpacity="0.28"
              />
              <rect
                x="12"
                y="19"
                width="36"
                height="34"
                rx="7"
                fill="#1E40AF"
                fillOpacity="0.35"
                stroke="#FFFFFF"
                strokeWidth="4"
              />
              <path
                d="M12 43H48V46C48 49.866 44.866 53 41 53H19C15.134 53 12 49.866 12 46V43Z"
                fill="#FFFFFF"
              />
              <circle cx="24" cy="30" r="3" fill="#FFFFFF" fillOpacity="0.85" />
            </svg>
            <span className="font-heading text-base font-semibold tracking-[-0.02em] text-foreground">
              BatchFrame
            </span>
          </div>
          <Badge
            variant="secondary"
            className="hidden gap-1 border border-border/70 text-[11px] font-medium text-muted-foreground sm:inline-flex"
          >
            <ShieldCheckIcon strokeWidth={1.5} data-icon="inline-start" />
            100% Local · Private
          </Badge>
        </div>

        {/* Center: Global Fit Mode + Safe-Zone Overlay */}
        <div className="order-3 flex w-full items-center justify-between gap-2 sm:order-2 sm:w-auto sm:justify-center">
          <ToggleGroup
            variant="segmented"
            size="sm"
            value={[globalFitMode]}
            onValueChange={(value) => {
              const next = value[0];
              if (next === "smart-cover" || next === "blur-backdrop") {
                setGlobalFitMode(next as FitMode);
              }
            }}
            aria-label="Global Fit Mode"
          >
            <ToggleGroupItem value="smart-cover" className="touch-target">
              Smart Cover
            </ToggleGroupItem>
            <ToggleGroupItem value="blur-backdrop" className="touch-target">
              Blur Backdrop
            </ToggleGroupItem>
          </ToggleGroup>

          <Tooltip>
            <TooltipTrigger
              render={
                <Toggle
                  variant="outline"
                  size="sm"
                  pressed={safeZoneVisible}
                  onPressedChange={setSafeZoneVisible}
                  aria-label="Toggle Safe-Zone Overlay"
                  className="touch-target gap-1.5 data-[pressed]:border-primary/40 data-[pressed]:bg-primary/10 data-[pressed]:text-primary"
                >
                  <LayersIcon strokeWidth={1.5} data-icon="inline-start" />
                  <span className="hidden md:inline">Safe Zone</span>
                </Toggle>
              }
            />
            <TooltipContent>
              Highlight opaque frame areas to keep faces clear
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Right: Help, Theme Toggle, Count, Clear All, Export ZIP */}
        <div className="order-2 flex items-center gap-1.5 sm:order-3 sm:gap-2">
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={onHelpClick}
                  aria-label="How BatchFrame works"
                  className="touch-target"
                >
                  <CircleHelpIcon strokeWidth={1.5} />
                </Button>
              }
            />
            <TooltipContent>How BatchFrame works</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={toggleTheme}
                  aria-label="Toggle color theme"
                  className="touch-target relative"
                >
                  <SunIcon
                    strokeWidth={1.5}
                    className="scale-100 rotate-0 transition-transform duration-150 dark:scale-0 dark:-rotate-90"
                  />
                  <MoonIcon
                    strokeWidth={1.5}
                    className="absolute scale-0 rotate-90 transition-transform duration-150 dark:scale-100 dark:rotate-0"
                  />
                </Button>
              }
            />
            <TooltipContent>Switch light / dark theme</TooltipContent>
          </Tooltip>

          <span className="hidden rounded-md bg-muted px-2 py-1 font-mono text-xs font-medium text-muted-foreground tabular-nums md:inline-block">
            {photoCount} {photoCount === 1 ? "photo" : "photos"}
          </span>

          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={photoCount === 0 && !hasAnyFrame}
            onClick={clearAll}
            className="touch-target text-muted-foreground hover:text-destructive"
          >
            <Trash2Icon strokeWidth={1.5} data-icon="inline-start" />
            <span className="hidden sm:inline">Clear All</span>
          </Button>

          <Button
            type="button"
            variant="default"
            size="sm"
            disabled={photoCount === 0 || !hasAnyFrame}
            onClick={onExportClick}
            className="touch-target font-semibold"
          >
            <DownloadIcon strokeWidth={2} data-icon="inline-start" />
            <span>Export ZIP</span>
            {photoCount > 0 && (
              <span className="font-mono text-xs opacity-85 tabular-nums">
                {photoCount}
              </span>
            )}
          </Button>
        </div>
      </div>
    </header>
  );
}
