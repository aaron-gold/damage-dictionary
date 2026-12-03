import type { CatalogFilters, DamageLine, PartGroup, Severity } from "./types";
export const severityOrder: Record<Severity, number> = { "SEV 1": 1, "SEV 2": 2, "SEV 3": 3 };
export const severityTone = {
  "SEV 1": "bg-ground-soft text-ground",
  "SEV 2": "bg-soon-soft text-soon",
  "SEV 3": "bg-later-soft text-later",
};
export const severityLabel = { "SEV 1": "Ground it", "SEV 2": "Fix soon", "SEV 3": "Can wait" };
export function filterCatalog(rows: DamageLine[], filters: CatalogFilters) {
  const words = filters.search.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return rows.filter((row) => {
    const text = [row.carPart, row.detection, row.category, row.orientation, row.area]
      .join(" ")
      .toLowerCase();
    return (
      words.every((word) => text.includes(word)) &&
      (!filters.vehicle ||
        row.vehicle === filters.vehicle ||
        row.vehicle === "Both" ||
        (filters.vehicle === "Truck" && row.vehicle === "Truck w/o Trailer")) &&
      (!filters.severity || filters.severity.split(",").includes(row.sev)) &&
      (!filters.category || row.category === filters.category) &&
      (!filters.photosOnly || row.images.damaged.some((i) => !i.gt)) &&
      (!filters.dot || tierNumber(row.dot.regTier) === filters.dot) &&
      (!filters.area || row.area === filters.area) &&
      (!filters.detection || row.detection === filters.detection) &&
      (!filters.coverage ||
        (filters.coverage === "has-photos" && row.images.damaged.some((i) => !i.gt)) ||
        (filters.coverage === "no-photos" && !row.images.damaged.some((i) => !i.gt)) ||
        (filters.coverage === "no-link" && row.scanLinks.length === 0))
    );
  });
}
export function groupParts(rows: DamageLine[]): PartGroup[] {
  const groups = new Map<string, DamageLine[]>();
  for (const row of rows) groups.set(row.carPart, [...(groups.get(row.carPart) ?? []), row]);
  return [...groups.entries()]
    .map(([name, lines]) => {
      const sorted = [...lines].sort(
        (a, b) =>
          severityOrder[a.sev] - severityOrder[b.sev] || a.detection.localeCompare(b.detection),
      );
      const worst = sorted[0]?.sev ?? "SEV 3";
      const photo =
        lines.flatMap((row) => row.images.damaged)[0] ??
        lines.flatMap((row) => row.images.healthy)[0];
      return {
        name,
        rows: sorted,
        worst,
        photoCount: lines.reduce((n, row) => n + row.images.damaged.length, 0),
        ...(photo ? { photo } : {}),
      };
    })
    .sort(
      (a, b) =>
        severityOrder[a.worst] - severityOrder[b.worst] ||
        b.photoCount - a.photoCount ||
        a.name.localeCompare(b.name),
    );
}
export const tierNumber = (tier?: string) => String(tier ?? "").match(/Tier\s*(\d)/i)?.[1] ?? "";

export function sortCatalog(rows: DamageLine[], column: string, descending: boolean) {
  const value = (row: DamageLine): string | number => {
    if (column === "sev") return severityOrder[row.sev];
    if (column === "dot") return Number(tierNumber(row.dot.regTier) || 9);
    if (column === "photos") return row.images.damaged.filter((i) => !i.gt).length;
    if (column === "detection") return row.detection;
    if (column === "category") return row.category;
    if (column === "vehicle") return row.vehicle;
    return row.carPart;
  };
  return [...rows].sort((a, b) => {
    const av = value(a),
      bv = value(b);
    return (
      (typeof av === "number" && typeof bv === "number"
        ? av - bv
        : String(av).localeCompare(String(bv))) * (descending ? -1 : 1) || a.id.localeCompare(b.id)
    );
  });
}
