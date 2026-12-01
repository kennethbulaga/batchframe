import { renderOgCard } from "./_lib/ogCard";

export const alt =
  "BatchFrame — Batch-Frame Event Photos in Seconds with auto-sorted 16:9, 4:5, and 1:1 PNG frames";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  return await renderOgCard();
}
