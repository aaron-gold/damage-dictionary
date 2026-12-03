import type { CatalogImage, DamageLine, Severity } from "./types";
export interface ReviewChange {
  id: string;
  severity?: Severity;
  reason?: string;
  links?: string[];
  healthy?: CatalogImage[];
  damaged?: CatalogImage[];
}
export interface ReviewDraft {
  changes: ReviewChange[];
  additions: DamageLine[];
}
export const emptyReview: ReviewDraft = { changes: [], additions: [] };
export function safeInspectionUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" &&
      (url.hostname === "uveye.app" || url.hostname.endsWith(".uveye.app")) &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}
export function applyReview(rows: DamageLine[], draft: ReviewDraft): DamageLine[] {
  return [...rows, ...draft.additions].map((row) => {
    const change = draft.changes.find((c) => c.id === row.id);
    if (!change) return row;
    return {
      ...row,
      sev: change.severity ?? row.sev,
      scanLinks: [
        ...row.scanLinks,
        ...(change.links ?? []).map((url) => ({ url, scanner: "Review" })),
      ],
      images: {
        healthy: [...row.images.healthy, ...(change.healthy ?? [])],
        damaged: [...row.images.damaged, ...(change.damaged ?? [])],
      },
    };
  });
}
