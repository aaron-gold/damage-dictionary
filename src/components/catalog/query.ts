import { queryOptions } from "@tanstack/react-query";
import type { DamageLine } from "./types";

const assets = import.meta.glob<{ url: string }>(
  "/src/assets/catalog/{snapshot.json,truck-sides.png,truck-top-bottom.png,unified-trailer.png,trailer-top-bottom.png}.asset.json",
  { eager: true, import: "default" },
);
function assetUrl(name: string) {
  const asset = assets[`/src/assets/catalog/${name}.asset.json`];
  if (!asset) throw new Error("The catalog asset is unavailable. Please try again.");
  return asset.url;
}
export function diagramUrls() {
  return {
    "tractor-sides": assetUrl("truck-sides.png"),
    "tractor-topbottom": assetUrl("truck-top-bottom.png"),
    "trailer-sides": assetUrl("unified-trailer.png"),
    "trailer-topbottom": assetUrl("trailer-top-bottom.png"),
  };
}
export const catalogQuery = queryOptions({
  queryKey: ["catalog-snapshot"],
  staleTime: Infinity,
  queryFn: async (): Promise<DamageLine[]> => {
    const response = await fetch(assetUrl("snapshot.json"));
    if (!response.ok)
      throw new Error("The damage dictionary could not be loaded. Please try again.");
    const value: unknown = await response.json();
    if (
      !Array.isArray(value) ||
      !value.every(
        (row) =>
          typeof row.id === "string" &&
          typeof row.carPart === "string" &&
          row.images &&
          Array.isArray(row.images.damaged) &&
          Array.isArray(row.images.healthy),
      )
    ) {
      throw new Error("The catalog could not be read. Please try again.");
    }
    return value as DamageLine[];
  },
});
