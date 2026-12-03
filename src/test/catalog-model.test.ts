import { describe, expect, it } from "vitest";
import { filterCatalog, groupParts } from "@/components/catalog/model";
import { rowMatches, MAPS } from "@/components/catalog/zones";
import type { CatalogFilters, DamageLine } from "@/components/catalog/types";

const makeRow = (overrides: Partial<DamageLine>): DamageLine => ({
  id: "test",
  carPart: "Bumper",
  detection: "Broken",
  sev: "SEV 1",
  category: "Panels",
  area: "Body",
  vehicle: "Truck",
  orientation: "Front",
  impact: "",
  scanLinks: [],
  images: { healthy: [], damaged: [] },
  dot: {},
  ...overrides,
});
const filters: CatalogFilters = {
  search: "",
  vehicle: "",
  severity: "",
  category: "",
  photosOnly: false,
};
describe("Catalog browsing", () => {
  it("matches both part and damage words, without losing severity filtering", () => {
    const rows = [
      makeRow({ id: "a" }),
      makeRow({ id: "b", detection: "Scratched", sev: "SEV 3" }),
      makeRow({ id: "c", carPart: "Hood" }),
    ];
    expect(
      filterCatalog(rows, { ...filters, search: "bumper broken", severity: "SEV 1" }).map(
        (r) => r.id,
      ),
    ).toEqual(["a"]);
  });
  it("includes shared and uncoupled tractor rows in truck filtering", () => {
    const rows = [
      makeRow({ id: "truck" }),
      makeRow({ id: "both", vehicle: "Both" }),
      makeRow({ id: "uncoupled", vehicle: "Truck w/o Trailer" }),
      makeRow({ id: "trailer", vehicle: "Trailer" }),
    ];
    expect(filterCatalog(rows, { ...filters, vehicle: "Truck" }).map((r) => r.id)).toEqual([
      "truck",
      "both",
      "uncoupled",
    ]);
  });
  it("shows only rows with damaged examples when the photo filter is enabled", () => {
    const rows = [
      makeRow({ id: "healthy", images: { healthy: [{ path: "healthy.jpg" }], damaged: [] } }),
      makeRow({ id: "damaged", images: { healthy: [], damaged: [{ path: "damaged.jpg" }] } }),
    ];
    expect(filterCatalog(rows, { ...filters, photosOnly: true }).map((r) => r.id)).toEqual([
      "damaged",
    ]);
  });
  it("groups each part once and uses its most urgent finding", () => {
    const parts = groupParts([
      makeRow({ id: "low", sev: "SEV 3" }),
      makeRow({ id: "high", sev: "SEV 1" }),
    ]);
    expect(parts).toHaveLength(1);
    expect(parts[0]?.worst).toBe("SEV 1");
    expect(parts[0]?.rows.map((r) => r.id)).toEqual(["high", "low"]);
  });
  it("does not map right-only mirrors to the left side", () => {
    const row = makeRow({ carPart: "Hood Mirror", orientation: "Right" });
    expect(rowMatches(MAPS.tractor.sides["left-mirror"], "left-mirror", row)).toBe(false);
    expect(rowMatches(MAPS.tractor.sides["right-mirror"], "right-mirror", row)).toBe(true);
  });
  it("does not map steer-only tires to drive wheels", () => {
    const row = makeRow({ carPart: "Tires", orientation: "Steer" });
    expect(rowMatches(MAPS.tractor.sides["left-drive-tire"], "left-drive-tire", row)).toBe(false);
    expect(rowMatches(MAPS.tractor.sides["left-steer-tire"], "left-steer-tire", row)).toBe(true);
  });
});
