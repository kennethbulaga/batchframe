/* eslint-disable @next/next/no-img-element -- Satori ImageResponse requires standard <img> tags */
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const OG_ALT =
  "BatchFrame preview showing 16:9, 4:5, and 1:1 event photos with Dev Summit 2026 PNG frame overlays";

export const OG_SIZE = {
  width: 1200,
  height: 630,
} as const;

const ASSETS_DIR = join(process.cwd(), "app", "_lib", "og-assets");

async function loadJpegDataUri(filename: string): Promise<string> {
  const buffer = await readFile(join(ASSETS_DIR, filename));
  return `data:image/jpeg;base64,${buffer.toString("base64")}`;
}

export async function renderOgCard(): Promise<ImageResponse> {
  const [landscapeSrc, portraitSrc, squareSrc] = await Promise.all([
    loadJpegDataUri("exported-landscape.jpg"),
    loadJpegDataUri("exported-portrait.jpg"),
    loadJpegDataUri("exported-square.jpg"),
  ]);

  const dotPoints: Array<{ cx: number; cy: number }> = [];
  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 15; col++) {
      dotPoints.push({ cx: 16 + col * 32, cy: 16 + row * 32 });
    }
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#fafafa",
          padding: "56px 72px",
          color: "#171717",
          fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, sans-serif",
          position: "relative",
        }}
      >
        {/* Left column: Brand, headline, subline, local pill */}
        <div
          style={{
            width: "540px",
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              gap: "14px",
              marginBottom: "28px",
            }}
          >
            <svg width="44" height="44" viewBox="0 0 64 64" fill="none">
              <defs>
                <linearGradient
                  id="fs-bg"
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
              <rect width="64" height="64" rx="16" fill="url(#fs-bg)" />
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
              <circle
                cx="24"
                cy="30"
                r="3"
                fill="#FFFFFF"
                fillOpacity="0.85"
              />
            </svg>
            <span
              style={{
                fontSize: "28px",
                fontWeight: 700,
                letterSpacing: "-0.01em",
                color: "#171717",
              }}
            >
              {"BatchFrame"}
            </span>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "50px",
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.01em",
              color: "#171717",
              marginBottom: "20px",
            }}
          >
            {"Batch-Frame Event Photos in Seconds"}
          </div>

          <div
            style={{
              display: "flex",
              fontSize: "21px",
              lineHeight: 1.45,
              letterSpacing: "0em",
              color: "#525252",
              marginBottom: "32px",
            }}
          >
            {"Drop PNG frames + raw shots. Auto-sorts 16:9, 4:5, and 1:1 locally and exports a ZIP."}
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "center",
              alignSelf: "flex-start",
              backgroundColor: "#ffffff",
              border: "1px solid #e5e5e5",
              borderRadius: "9999px",
              padding: "10px 18px",
              gap: "10px",
            }}
          >
            <div
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "9999px",
                backgroundColor: "#2563eb",
              }}
            />
            <span
              style={{
                fontSize: "16px",
                fontWeight: 600,
                color: "#171717",
              }}
            >
              {"100% Local · Zero Uploads"}
            </span>
          </div>
        </div>

        {/* Right column: Soft gradient + radial dot grid backdrop + 3 real framed orientation cards */}
        <div
          style={{
            width: "480px",
            height: "510px",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: "18px",
            position: "relative",
          }}
        >
          {/* Subtle radial dot grid & soft gradient backdrop */}
          <svg
            width="480"
            height="510"
            viewBox="0 0 480 510"
            fill="none"
            style={{
              position: "absolute",
              top: "0px",
              left: "0px",
            }}
          >
            <defs>
              <radialGradient id="backdrop-glow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.65" />
                <stop offset="65%" stopColor="#eff6ff" stopOpacity="0.3" />
                <stop offset="100%" stopColor="#fafafa" stopOpacity="0" />
              </radialGradient>
            </defs>
            <rect width="480" height="510" rx="28" fill="url(#backdrop-glow)" />
            {dotPoints.map((pt, i) => (
              <circle
                key={i}
                cx={pt.cx}
                cy={pt.cy}
                r="1.5"
                fill="#cbd5e1"
                fillOpacity="0.7"
              />
            ))}
          </svg>

          {/* 16:9 Landscape card */}
          <div
            style={{
              width: "372px",
              display: "flex",
              flexDirection: "column",
              backgroundColor: "#ffffff",
              border: "1px solid #d4d4d8",
              borderRadius: "16px",
              padding: "10px",
              boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
              position: "relative",
            }}
          >
            <div
              style={{
                width: "350px",
                height: "196px",
                display: "flex",
                borderRadius: "10px",
                overflow: "hidden",
                position: "relative",
                backgroundColor: "#0f172a",
              }}
            >
              <img
                src={landscapeSrc}
                alt=""
                width={350}
                height={196}
                style={{
                  width: "350px",
                  height: "196px",
                  objectFit: "cover",
                }}
              />
              <div
                style={{
                  display: "flex",
                  position: "absolute",
                  top: "10px",
                  right: "10px",
                  backgroundColor: "rgba(15, 23, 42, 0.78)",
                  border: "1px solid rgba(255, 255, 255, 0.24)",
                  borderRadius: "9999px",
                  padding: "3px 10px",
                  fontSize: "12px",
                  fontWeight: 700,
                  color: "#f8fafc",
                }}
              >
                {"16:9"}
              </div>
            </div>
          </div>

          {/* 4:5 Portrait + 1:1 Square cards */}
          <div
            style={{
              display: "flex",
              flexDirection: "row",
              alignItems: "flex-start",
              justifyContent: "center",
              gap: "18px",
              position: "relative",
            }}
          >
            {/* 4:5 Portrait */}
            <div
              style={{
                width: "176px",
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#ffffff",
                border: "1px solid #d4d4d8",
                borderRadius: "16px",
                padding: "9px",
                boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
              }}
            >
              <div
                style={{
                  width: "156px",
                  height: "195px",
                  display: "flex",
                  borderRadius: "10px",
                  overflow: "hidden",
                  position: "relative",
                  backgroundColor: "#0f172a",
                }}
              >
                <img
                  src={portraitSrc}
                  alt=""
                  width={156}
                  height={195}
                  style={{
                    width: "156px",
                    height: "195px",
                    objectFit: "cover",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    backgroundColor: "rgba(15, 23, 42, 0.78)",
                    border: "1px solid rgba(255, 255, 255, 0.24)",
                    borderRadius: "9999px",
                    padding: "2px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#f8fafc",
                  }}
                >
                  {"4:5"}
                </div>
              </div>
            </div>

            {/* 1:1 Square */}
            <div
              style={{
                width: "176px",
                display: "flex",
                flexDirection: "column",
                backgroundColor: "#ffffff",
                border: "1px solid #d4d4d8",
                borderRadius: "16px",
                padding: "9px",
                boxShadow: "0 14px 34px rgba(15, 23, 42, 0.08)",
              }}
            >
              <div
                style={{
                  width: "156px",
                  height: "156px",
                  display: "flex",
                  borderRadius: "10px",
                  overflow: "hidden",
                  position: "relative",
                  backgroundColor: "#0f172a",
                }}
              >
                <img
                  src={squareSrc}
                  alt=""
                  width={156}
                  height={156}
                  style={{
                    width: "156px",
                    height: "156px",
                    objectFit: "cover",
                  }}
                />
                <div
                  style={{
                    display: "flex",
                    position: "absolute",
                    top: "8px",
                    right: "8px",
                    backgroundColor: "rgba(15, 23, 42, 0.78)",
                    border: "1px solid rgba(255, 255, 255, 0.24)",
                    borderRadius: "9999px",
                    padding: "2px 8px",
                    fontSize: "11px",
                    fontWeight: 700,
                    color: "#f8fafc",
                  }}
                >
                  {"1:1"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
    }
  );
}
