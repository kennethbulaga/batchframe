"use client";

import { create } from "zustand";
import {
  DEFAULT_EXPORT_OPTIONS,
  DEFAULT_EXPORT_STATE,
  DEFAULT_PHOTO_ADJUSTMENT,
  type ExportOptions,
  type ExportState,
  type FitMode,
  type FrameAsset,
  type FrameSlotKey,
  type FrameSlotMap,
  type PhotoAdjustment,
  type PhotoItem,
} from "@/app/_types/framer";

export interface FrameSetState {
  photos: Record<string, PhotoItem>;
  photoOrder: string[];
  frames: FrameSlotMap;
  globalFitMode: FitMode;
  safeZoneVisible: boolean;
  activePhotoId: string | null;
  exportState: ExportState;
  exportOptions: ExportOptions;
}

export interface FrameSetActions {
  addPhotos: (items: PhotoItem[]) => void;
  removePhoto: (id: string) => void;
  updatePhotoAdjustment: (id: string, patch: Partial<PhotoAdjustment>) => void;
  resetPhotoAdjustment: (id: string) => void;
  setPhotoThumbnail: (id: string, thumbnailUrl: string | null) => void;
  markAllDirty: () => void;
  setFrame: (slot: FrameSlotKey, asset: FrameAsset) => void;
  clearFrame: (slot: FrameSlotKey) => void;
  setGlobalFitMode: (mode: FitMode) => void;
  setSafeZoneVisible: (visible: boolean) => void;
  setActivePhotoId: (id: string | null) => void;
  setExportState: (patch: Partial<ExportState>) => void;
  setExportOptions: (patch: Partial<ExportOptions>) => void;
  clearAll: () => void;
}

export type FrameSetStore = FrameSetState & FrameSetActions;

const INITIAL_FRAMES: FrameSlotMap = {
  landscape: null,
  portrait: null,
  square: null,
};

function revokeThumbnailUrl(url: string | null | undefined): void {
  if (url) {
    URL.revokeObjectURL(url);
  }
}

function releaseFrameResources(asset: FrameAsset | null | undefined): void {
  if (!asset) return;
  asset.bitmap.close();
  URL.revokeObjectURL(asset.objectUrl);
}

function markPhotosDirty(
  photos: Record<string, PhotoItem>
): Record<string, PhotoItem> {
  const next: Record<string, PhotoItem> = {};
  for (const [id, photo] of Object.entries(photos)) {
    next[id] = photo.isDirty ? photo : { ...photo, isDirty: true };
  }
  return next;
}

export const useFrameSetStore = create<FrameSetStore>((set) => ({
  photos: {},
  photoOrder: [],
  frames: { ...INITIAL_FRAMES },
  globalFitMode: "smart-cover",
  safeZoneVisible: false,
  activePhotoId: null,
  exportState: { ...DEFAULT_EXPORT_STATE },
  exportOptions: { ...DEFAULT_EXPORT_OPTIONS },

  addPhotos: (items) =>
    set((state) => {
      if (items.length === 0) return state;
      const nextPhotos = { ...state.photos };
      const nextOrder = [...state.photoOrder];
      for (const item of items) {
        if (!nextPhotos[item.id]) {
          nextOrder.push(item.id);
        } else {
          revokeThumbnailUrl(nextPhotos[item.id].thumbnailUrl);
        }
        nextPhotos[item.id] = item;
      }
      return { photos: nextPhotos, photoOrder: nextOrder };
    }),

  removePhoto: (id) =>
    set((state) => {
      const target = state.photos[id];
      if (!target) return state;
      revokeThumbnailUrl(target.thumbnailUrl);
      const nextPhotos = { ...state.photos };
      delete nextPhotos[id];
      return {
        photos: nextPhotos,
        photoOrder: state.photoOrder.filter((photoId) => photoId !== id),
        activePhotoId: state.activePhotoId === id ? null : state.activePhotoId,
      };
    }),

  updatePhotoAdjustment: (id, patch) =>
    set((state) => {
      const target = state.photos[id];
      if (!target) return state;
      return {
        photos: {
          ...state.photos,
          [id]: {
            ...target,
            adjustment: { ...target.adjustment, ...patch },
            isDirty: true,
          },
        },
      };
    }),

  resetPhotoAdjustment: (id) =>
    set((state) => {
      const target = state.photos[id];
      if (!target) return state;
      return {
        photos: {
          ...state.photos,
          [id]: {
            ...target,
            adjustment: { ...DEFAULT_PHOTO_ADJUSTMENT },
            isDirty: true,
          },
        },
      };
    }),

  setPhotoThumbnail: (id, thumbnailUrl) =>
    set((state) => {
      const target = state.photos[id];
      if (!target) {
        revokeThumbnailUrl(thumbnailUrl);
        return state;
      }
      if (target.thumbnailUrl && target.thumbnailUrl !== thumbnailUrl) {
        revokeThumbnailUrl(target.thumbnailUrl);
      }
      return {
        photos: {
          ...state.photos,
          [id]: {
            ...target,
            thumbnailUrl,
            isDirty: false,
          },
        },
      };
    }),

  markAllDirty: () =>
    set((state) => ({
      photos: markPhotosDirty(state.photos),
    })),

  setFrame: (slot, asset) =>
    set((state) => {
      releaseFrameResources(state.frames[slot]);
      return {
        frames: { ...state.frames, [slot]: asset },
        photos: markPhotosDirty(state.photos),
      };
    }),

  clearFrame: (slot) =>
    set((state) => {
      const existing = state.frames[slot];
      if (!existing) return state;
      releaseFrameResources(existing);
      return {
        frames: { ...state.frames, [slot]: null },
        photos: markPhotosDirty(state.photos),
      };
    }),

  setGlobalFitMode: (mode) =>
    set((state) => ({
      globalFitMode: mode,
      photos: markPhotosDirty(state.photos),
    })),

  setSafeZoneVisible: (visible) => set({ safeZoneVisible: visible }),

  setActivePhotoId: (id) => set({ activePhotoId: id }),

  setExportState: (patch) =>
    set((state) => ({
      exportState: { ...state.exportState, ...patch },
    })),

  setExportOptions: (patch) =>
    set((state) => ({
      exportOptions: { ...state.exportOptions, ...patch },
    })),

  clearAll: () =>
    set((state) => {
      for (const photo of Object.values(state.photos)) {
        revokeThumbnailUrl(photo.thumbnailUrl);
      }
      releaseFrameResources(state.frames.landscape);
      releaseFrameResources(state.frames.portrait);
      releaseFrameResources(state.frames.square);

      return {
        photos: {},
        photoOrder: [],
        frames: { ...INITIAL_FRAMES },
        activePhotoId: null,
        exportState: { ...DEFAULT_EXPORT_STATE },
      };
    }),
}));
