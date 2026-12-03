import thumbnailMap from "./thumbnail-map.json";

const pointers = import.meta.glob<{ url: string }>("/src/assets/catalog-thumbnails/*.asset.json", {
  eager: true,
  import: "default",
});
const names: Record<string, string> = thumbnailMap;

// Unknown photos (including new review attachments) retain their original URL.
export function catalogThumbnail(original: string): string {
  const name = names[original];
  return name ? (pointers[`/src/assets/catalog-thumbnails/${name}`]?.url ?? original) : original;
}
