import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  formatExportFilename,
  sanitizeFilenamePrefix,
} from "@/app/_lib/canvas/batchExporter";
import {
  BLUR_BACKDROP_WIDTH,
  checkFrameOpaqueCenter,
  computeTargetDimensions,
  MAX_ZOOM,
  MIN_ZOOM,
  renderFramedCanvas,
  SMART_COVER_Y_ANCHOR,
} from "@/app/_lib/canvas/compositor";
import {
  detectOrientation,
  getRoutingMode,
  resolveFrameForPhoto,
} from "@/app/_lib/canvas/orientation";
import {
  DEFAULT_PHOTO_ADJUSTMENT,
  type FrameAsset,
  type FrameSlotKey,
  type FrameSlotMap,
  type PhotoAdjustment,
} from "@/app/_types/framer";

interface DrawCall {
  source: unknown;
  dx: number;
  dy: number;
  dw: number;
  dh: number;
}

function makeMockBitmap(width: number, height: number): ImageBitmap {
  return {
    width,
    height,
    close: () => {},
  } as unknown as ImageBitmap;
}

function makeFrameAsset(
  slot: FrameSlotKey,
  width: number,
  height: number
): FrameAsset {
  return {
    slot,
    file: new File([], `${slot}.png`, { type: "image/png" }),
    objectUrl: `blob:${slot}`,
    bitmap: makeMockBitmap(width, height),
    width,
    height,
    isOpaqueWarning: false,
  };
}

function makeMockCanvasContext(): {
  ctx: CanvasRenderingContext2D;
  drawCalls: DrawCall[];
  fillRectCalls: Array<{ x: number; y: number; w: number; h: number }>;
  shadowBlurs: number[];
  filterAssigned: boolean;
} {
  const drawCalls: DrawCall[] = [];
  const fillRectCalls: Array<{ x: number; y: number; w: number; h: number }> =
    [];
  const shadowBlurs: number[] = [];
  let currentShadowBlur = 0;
  let filterAssigned = false;

  const mock = {
    imageSmoothingEnabled: false,
    imageSmoothingQuality: "low" as ImageSmoothingQuality,
    fillStyle: "",
    shadowColor: "",
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    get shadowBlur() {
      return currentShadowBlur;
    },
    set shadowBlur(value: number) {
      currentShadowBlur = value;
      if (value > 0) {
        shadowBlurs.push(value);
      }
    },
    get filter() {
      return "none";
    },
    set filter(value: string) {
      if (value !== undefined) {
        filterAssigned = true;
      }
    },
    clearRect: () => {},
    save: () => {},
    restore: () => {
      currentShadowBlur = 0;
    },
    drawImage: (
      source: unknown,
      dx: number,
      dy: number,
      dw: number,
      dh: number
    ) => {
      drawCalls.push({ source, dx, dy, dw, dh });
    },
    fillRect: (x: number, y: number, w: number, h: number) => {
      fillRectCalls.push({ x, y, w, h });
    },
  };

  return {
    ctx: mock as unknown as CanvasRenderingContext2D,
    drawCalls,
    fillRectCalls,
    shadowBlurs,
    get filterAssigned() {
      return filterAssigned;
    },
  };
}

describe("orientation detection & frame routing", () => {
  it("classifies square (0.9–1.1), landscape (>1.1), portrait (<0.9), and zero dimensions", () => {
    assert.equal(detectOrientation(1000, 1000), "square");
    assert.equal(detectOrientation(900, 1000), "square");
    assert.equal(detectOrientation(1100, 1000), "square");
    assert.equal(detectOrientation(1920, 1080), "landscape");
    assert.equal(detectOrientation(1080, 1920), "portrait");
    assert.equal(detectOrientation(0, 1000), "square");
    assert.equal(detectOrientation(1000, 0), "square");
  });

  it("reports none, single, and auto routing modes accurately", () => {
    const empty: FrameSlotMap = {
      landscape: null,
      portrait: null,
      square: null,
    };
    const single: FrameSlotMap = {
      ...empty,
      square: makeFrameAsset("square", 2048, 2048),
    };
    const multi: FrameSlotMap = {
      ...single,
      landscape: makeFrameAsset("landscape", 2048, 1365),
    };

    assert.equal(getRoutingMode(empty), "none");
    assert.equal(getRoutingMode(single), "single");
    assert.equal(getRoutingMode(multi), "auto");
  });

  it("routes single-frame, exact match, closest ratio fallback, and per-photo override", () => {
    const landscapeFrame = makeFrameAsset("landscape", 1920, 1080);
    const portraitFrame = makeFrameAsset("portrait", 1080, 1350);
    const squareFrame = makeFrameAsset("square", 1080, 1080);

    const portraitPhoto = {
      naturalWidth: 1080,
      naturalHeight: 1920,
      detectedOrientation: "portrait" as const,
      adjustment: { ...DEFAULT_PHOTO_ADJUSTMENT },
    };

    // Single-frame mode routes portrait photo to sole landscape frame
    const singleFrames: FrameSlotMap = {
      landscape: landscapeFrame,
      portrait: null,
      square: null,
    };
    assert.equal(
      resolveFrameForPhoto(portraitPhoto, singleFrames),
      landscapeFrame
    );

    // Closest-ratio fallback: portrait photo with landscape + square populated picks square
    const twoFrames: FrameSlotMap = {
      landscape: landscapeFrame,
      portrait: null,
      square: squareFrame,
    };
    assert.equal(resolveFrameForPhoto(portraitPhoto, twoFrames), squareFrame);

    // Exact match when portrait frame is populated
    const allFrames: FrameSlotMap = {
      landscape: landscapeFrame,
      portrait: portraitFrame,
      square: squareFrame,
    };
    assert.equal(resolveFrameForPhoto(portraitPhoto, allFrames), portraitFrame);

    // Explicit per-photo override takes priority over exact match
    const overriddenPhoto = {
      ...portraitPhoto,
      adjustment: {
        ...DEFAULT_PHOTO_ADJUSTMENT,
        frameSlotOverride: "landscape" as const,
      },
    };
    assert.equal(
      resolveFrameForPhoto(overriddenPhoto, allFrames),
      landscapeFrame
    );
  });
});

describe("compositor & target dimensions", () => {
  it("scales frame dimensions to longest edge and preserves original when requested", () => {
    assert.deepEqual(computeTargetDimensions(4000, 2000, 2048), {
      width: 2048,
      height: 1024,
    });
    assert.deepEqual(computeTargetDimensions(2000, 4000, 2048), {
      width: 1024,
      height: 2048,
    });
    assert.deepEqual(computeTargetDimensions(1200, 800, 2048), {
      width: 1200,
      height: 800,
    });
    assert.deepEqual(computeTargetDimensions(4000, 3000, "original"), {
      width: 4000,
      height: 3000,
    });
  });

  it("renders Smart Cover with top-weighted y_anchor=0.25 and clamped pan bounds", () => {
    const main = makeMockCanvasContext();
    const photo = makeMockBitmap(1000, 2000);
    const frame = makeMockBitmap(1000, 1000);

    renderFramedCanvas(
      main.ctx,
      photo,
      frame,
      1000,
      1000,
      "smart-cover",
      DEFAULT_PHOTO_ADJUSTMENT
    );

    assert.equal(main.drawCalls.length, 2);
    const [photoDraw, frameDraw] = main.drawCalls;
    // Scale = 1.0 -> drawW = 1000, drawH = 2000, overflowY = 1000 -> baseY = -1000 * 0.25 = -250
    assert.equal(photoDraw.dx, 0);
    assert.equal(photoDraw.dy, -1000 * SMART_COVER_Y_ANCHOR);
    assert.equal(photoDraw.dw, 1000);
    assert.equal(photoDraw.dh, 2000);
    assert.deepEqual(
      { dx: frameDraw.dx, dy: frameDraw.dy, dw: frameDraw.dw, dh: frameDraw.dh },
      { dx: 0, dy: 0, dw: 1000, dh: 1000 }
    );

    // Extreme pan values stay clamped inside [-overflowY, 0] with zero empty gaps
    const extremePan: PhotoAdjustment = {
      ...DEFAULT_PHOTO_ADJUSTMENT,
      panY: 5,
    };
    const clamped = makeMockCanvasContext();
    renderFramedCanvas(
      clamped.ctx,
      photo,
      null,
      1000,
      1000,
      "smart-cover",
      extremePan
    );
    assert.ok(clamped.drawCalls[0].dy <= 0);
    assert.ok(clamped.drawCalls[0].dy >= -1000);
  });

  it("renders Blur Backdrop via 64px offscreen canvas upscale without ctx.filter", () => {
    const main = makeMockCanvasContext();
    const blur = makeMockCanvasContext();
    const blurCanvas = {
      width: 0,
      height: 0,
      getContext: () => blur.ctx,
    } as unknown as HTMLCanvasElement;

    const photo = makeMockBitmap(1000, 2000);
    const frame = makeMockBitmap(2000, 1000);

    renderFramedCanvas(
      main.ctx,
      photo,
      frame,
      2000,
      1000,
      "blur-backdrop",
      DEFAULT_PHOTO_ADJUSTMENT,
      blurCanvas
    );

    assert.equal(main.filterAssigned, false);
    assert.equal(blur.filterAssigned, false);
    assert.equal(blurCanvas.width, BLUR_BACKDROP_WIDTH);
    assert.equal(blurCanvas.height, 32);
    // Main draws: 1) upscaled blur canvas, 2) contained foreground photo, 3) frame overlay
    assert.equal(main.drawCalls.length, 3);
    assert.equal(main.fillRectCalls.length, 1);
    assert.equal(main.drawCalls[0].source, blurCanvas);
    assert.equal(main.drawCalls[1].dw, 500);
    assert.equal(main.drawCalls[1].dh, 1000);
    assert.equal(main.drawCalls[1].dx, 750);
    assert.ok(main.shadowBlurs.length === 1 && main.shadowBlurs[0] >= 12);
    assert.equal(main.drawCalls[2].source, frame);
  });

  it("clamps zoom to [MIN_ZOOM, MAX_ZOOM] and centers horizontal Smart Cover crop", () => {
    const main = makeMockCanvasContext();
    const landscapePhoto = makeMockBitmap(2000, 1000);

    // Zoom below MIN_ZOOM clamps to 1.0 -> drawW = 2000, drawH = 1000, overflowX = 1000 -> dx = -500
    renderFramedCanvas(
      main.ctx,
      landscapePhoto,
      null,
      1000,
      1000,
      "smart-cover",
      { ...DEFAULT_PHOTO_ADJUSTMENT, zoom: 0.2 }
    );
    assert.equal(main.drawCalls[0].dw, 2000 * MIN_ZOOM);
    assert.equal(main.drawCalls[0].dx, -500);

    // Zoom above MAX_ZOOM clamps to 2.5 -> drawW = 5000
    const zoomed = makeMockCanvasContext();
    renderFramedCanvas(
      zoomed.ctx,
      landscapePhoto,
      null,
      1000,
      1000,
      "smart-cover",
      { ...DEFAULT_PHOTO_ADJUSTMENT, zoom: 10 }
    );
    assert.equal(zoomed.drawCalls[0].dw, 2000 * MAX_ZOOM);
  });

  it("detects opaque vs transparent frame centers via checkFrameOpaqueCenter", () => {
    const originalDocument = globalThis.document;
    let fillAlpha = 255;

    const mockCanvas = {
      width: 32,
      height: 32,
      getContext: () => ({
        clearRect: () => {},
        drawImage: () => {},
        getImageData: (...args: [number, number, number, number]) => {
          const w = args[2];
          const h = args[3];
          const data = new Uint8ClampedArray(w * h * 4);
          for (let i = 3; i < data.length; i += 4) {
            data[i] = fillAlpha;
          }
          return { data };
        },
      }),
    };

    globalThis.document = {
      createElement: () => mockCanvas,
    } as unknown as Document;

    try {
      const dummyFrame = makeMockBitmap(1000, 1000);
      fillAlpha = 255;
      assert.equal(checkFrameOpaqueCenter(dummyFrame), true);

      fillAlpha = 0;
      assert.equal(checkFrameOpaqueCenter(dummyFrame), false);
    } finally {
      globalThis.document = originalDocument;
    }
  });
});

describe("batch exporter filename helpers", () => {
  it("sanitizes unsafe filename characters and zero-pads indices", () => {
    assert.equal(sanitizeFilenamePrefix("event/2026:day*1"), "event2026day1");
    assert.equal(sanitizeFilenamePrefix("   ///   "), "batchframe");
    assert.equal(formatExportFilename("batchframe", 1, 50), "batchframe-001.jpg");
    assert.equal(formatExportFilename("gala", 12, 1200), "gala-0012.jpg");
  });
});
