import { renderOgCard } from "./_lib/ogCard";

export const alt =
  "BatchFrame preview showing 16:9, 4:5, and 1:1 event photos with Dev Summit 2026 PNG frame overlays";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  return await renderOgCard();
}
