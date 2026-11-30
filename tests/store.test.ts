import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";
import { useFrameSetStore } from "@/app/_store/useFrameSetStore";
import {
  DEFAULT_PHOTO_ADJUSTMENT,
  type FrameAsset,
  type FrameSlotKey,
  type PhotoItem,
} from "@/app/_types/framer";

const originalRevokeObjectURL = URL.revokeObjectURL;

function makePhoto(id: string, thumbnailUrl: string | null = null): PhotoItem {
  return {
    id,
    file: new File([], `${id}.jpg`, { type: "image/jpeg" }),
    name: `${id}.jpg`,
    naturalWidth: 1600,
    naturalHeight: 1200,
    detectedOrientation: "landscape",
    thumbnailUrl,
    adjustment: { ...DEFAULT_PHOTO_ADJUSTMENT },
    isDirty: true,
  };
}

function makeTrackedFrame(slot: FrameSlotKey): {
  asset: FrameAsset;
  getClosedCount: () => number;
} {
  let closed = 0;
  const bitmap = {
    width: 2048,
    height: 1365,
    close: () => {
      closed += 1;
    },
  } as unknown as ImageBitmap;

  return {
    asset: {
      slot,
      file: new File([], `${slot}.png`, { type: "image/png" }),
      objectUrl: `blob:frame-${slot}`,
      bitmap,
      width: 2048,
      height: 1365,
      isOpaqueWarning: false,
    },
    getClosedCount: () => closed,
  };
}

describe("useFrameSetStore normalized state & resource cleanup", () => {
  let revokedUrls: string[] = [];

  beforeEach(() => {
    revokedUrls = [];
    URL.revokeObjectURL = (url: string) => {
      revokedUrls.push(url);
    };
    useFrameSetStore.getState().clearAll();
    revokedUrls = [];
  });

  afterEach(() => {
    useFrameSetStore.getState().clearAll();
    URL.revokeObjectURL = originalRevokeObjectURL;
  });

  it("updates single photo adjustment and revokes old thumbnail URL on replacement", () => {
    const store = useFrameSetStore.getState();
    store.addPhotos([makePhoto("p1", "blob:old-1"), makePhoto("p2", "blob:old-2")]);

    store.setPhotoThumbnail("p1", "blob:new-1");
    assert.deepEqual(revokedUrls, ["blob:old-1"]);
    assert.equal(useFrameSetStore.getState().photos.p1.isDirty, false);

    store.updatePhotoAdjustment("p1", { panX: 0.4, zoom: 1.5 });
    const updated = useFrameSetStore.getState().photos.p1;
    assert.equal(updated.adjustment.panX, 0.4);
    assert.equal(updated.adjustment.zoom, 1.5);
    assert.equal(updated.isDirty, true);

    store.resetPhotoAdjustment("p1");
    assert.deepEqual(
      useFrameSetStore.getState().photos.p1.adjustment,
      DEFAULT_PHOTO_ADJUSTMENT
    );
  });

  it("revokes URL and clears activePhotoId when removing a photo", () => {
    const store = useFrameSetStore.getState();
    store.addPhotos([makePhoto("p1", "blob:thumb-1")]);
    store.setActivePhotoId("p1");

    store.removePhoto("p1");

    const next = useFrameSetStore.getState();
    assert.equal(next.photos.p1, undefined);
    assert.deepEqual(next.photoOrder, []);
    assert.equal(next.activePhotoId, null);
    assert.deepEqual(revokedUrls, ["blob:thumb-1"]);
  });

  it("closes old ImageBitmap and revokes objectUrl on setFrame, clearFrame, and clearAll", () => {
    const store = useFrameSetStore.getState();
    store.addPhotos([makePhoto("p1", "blob:thumb-1")]);
    store.setPhotoThumbnail("p1", "blob:thumb-1");

    const first = makeTrackedFrame("landscape");
    const second = makeTrackedFrame("landscape");

    store.setFrame("landscape", first.asset);
    assert.equal(useFrameSetStore.getState().photos.p1.isDirty, true);

    store.setFrame("landscape", second.asset);
    assert.equal(first.getClosedCount(), 1);
    assert.ok(revokedUrls.includes("blob:frame-landscape"));

    store.clearAll();
    assert.equal(second.getClosedCount(), 1);
    assert.ok(revokedUrls.includes("blob:thumb-1"));
    assert.deepEqual(useFrameSetStore.getState().photoOrder, []);
    assert.equal(useFrameSetStore.getState().frames.landscape, null);
  });

  it("releases frame resources on clearFrame and marks photos dirty on globalFitMode change", () => {
    const store = useFrameSetStore.getState();
    store.addPhotos([makePhoto("p1", null)]);
    store.setPhotoThumbnail("p1", "blob:thumb-1");
    assert.equal(useFrameSetStore.getState().photos.p1.isDirty, false);

    const portrait = makeTrackedFrame("portrait");
    store.setFrame("portrait", portrait.asset);
    store.setPhotoThumbnail("p1", "blob:thumb-2");
    assert.equal(useFrameSetStore.getState().photos.p1.isDirty, false);

    store.clearFrame("portrait");
    assert.equal(portrait.getClosedCount(), 1);
    assert.ok(revokedUrls.includes("blob:frame-portrait"));
    assert.equal(useFrameSetStore.getState().frames.portrait, null);
    assert.equal(useFrameSetStore.getState().photos.p1.isDirty, true);

    store.setPhotoThumbnail("p1", "blob:thumb-3");
    store.setGlobalFitMode("blur-backdrop");
    assert.equal(useFrameSetStore.getState().globalFitMode, "blur-backdrop");
    assert.equal(useFrameSetStore.getState().photos.p1.isDirty, true);
  });

  it("revokes incoming thumbnail URL if photo was removed mid-render and updates export options/state", () => {
    const store = useFrameSetStore.getState();
    store.setPhotoThumbnail("missing-photo", "blob:orphan-thumb");
    assert.deepEqual(revokedUrls, ["blob:orphan-thumb"]);

    store.setExportOptions({ longestEdge: "original", quality: 0.85, filenamePrefix: "gala" });
    store.setExportState({ status: "rendering", processed: 3, total: 10 });

    const next = useFrameSetStore.getState();
    assert.deepEqual(next.exportOptions, {
      longestEdge: "original",
      quality: 0.85,
      filenamePrefix: "gala",
    });
    assert.equal(next.exportState.status, "rendering");
    assert.equal(next.exportState.processed, 3);
    assert.equal(next.exportState.total, 10);
  });
});
