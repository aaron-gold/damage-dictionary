import { describe, expect, it } from "vitest";
import { filterCatalog, sortCatalog } from "@/components/catalog/model";
import { catalogCsv, exportRecords } from "@/components/catalog/export";
import { applyReview, safeInspectionUrl } from "@/components/catalog/review-model";
import { validateDictionarySearch } from "@/components/catalog/search";
import type { DamageLine } from "@/components/catalog/types";
const row = (overrides: Partial<DamageLine> = {}): DamageLine => ({
  id: "a",
  carPart: "Bumper",
  detection: "Broken",
  sev: "SEV 1",
  category: "Panels",
  vehicle: "Truck",
  orientation: "Front",
  area: "Body",
  impact: "",
  scanLinks: [],
  images: { healthy: [], damaged: [] },
  dot: { regTier: "Tier 1: DOT-OOS", fleetImpact: "Repair costs" },
  ...overrides,
});
const filters = { search: "", vehicle: "", severity: "", category: "", photosOnly: false };
describe("Dictionary feature parity", () => {
  it("combines multiple severities with independent DOT filtering", () => {
    const rows = [
      row(),
      row({ id: "b", sev: "SEV 2" }),
      row({ id: "c", sev: "SEV 3" }),
      row({ id: "d", dot: { regTier: "Tier 4: Non-DOT" } }),
    ];
    expect(
      filterCatalog(rows, { ...filters, severity: "SEV 1,SEV 2", dot: "1" }).map((r) => r.id),
    ).toEqual(["a", "b"]);
  });
  it("counts scan examples separately from ground truth in coverage filtering", () => {
    const rows = [
      row({ id: "gt", images: { healthy: [], damaged: [{ path: "truth.jpg", gt: true }] } }),
      row({ id: "scan", images: { healthy: [], damaged: [{ path: "scan.jpg" }] } }),
    ];
    expect(filterCatalog(rows, { ...filters, coverage: "no-photos" }).map((r) => r.id)).toEqual([
      "gt",
    ]);
    expect(filterCatalog(rows, { ...filters, coverage: "has-photos" }).map((r) => r.id)).toEqual([
      "scan",
    ]);
  });
  it("finds missing inspection links and exact area and damage type", () => {
    const rows = [
      row(),
      row({ id: "b", scanLinks: [{ url: "https://us.uveye.app/example" }] }),
      row({ id: "c", area: "Tires" }),
    ];
    expect(
      filterCatalog(rows, {
        ...filters,
        coverage: "no-link",
        area: "Body",
        detection: "Broken",
      }).map((r) => r.id),
    ).toEqual(["a"]);
  });
  it("sorts severity in either direction and keeps source rows unchanged", () => {
    const rows = [row(), row({ id: "b", sev: "SEV 3" })];
    expect(sortCatalog(rows, "sev", true).map((r) => r.id)).toEqual(["b", "a"]);
    expect(sortCatalog(rows, "sev", false).map((r) => r.id)).toEqual(["a", "b"]);
    expect(rows[0]?.id).toBe("a");
  });
  it("exports all seven original columns with DOT label and fleet impact", () => {
    expect(exportRecords([row()])[0]).toEqual({
      "Car Part": "Bumper",
      Detection: "Broken",
      SEV: "SEV 1",
      Category: "Panels",
      Vehicle: "Truck",
      "DOT Tier": "DOT OOS",
      "Fleet Impact": "Repair costs",
    });
  });
  it("escapes quotes and spreadsheet formulas in CSV", () => {
    const csv = catalogCsv([row({ carPart: '=HYPERLINK("bad")', detection: 'Broken, "left"' })]);
    expect(csv).toContain('"\'=HYPERLINK(""bad"")"');
    expect(csv).toContain('"Broken, ""left"""');
  });
  it("layers severity, links, ground truth and new lines without mutating the catalog", () => {
    const original = row();
    const result = applyReview([original], {
      changes: [
        {
          id: "a",
          severity: "SEV 3",
          links: ["https://us.uveye.app/example"],
          damaged: [{ path: "truth.jpg", gt: true }],
        },
      ],
      additions: [row({ id: "new", carPart: "Hood" })],
    });
    expect(result.map((r) => r.id)).toEqual(["a", "new"]);
    expect(result[0]?.sev).toBe("SEV 3");
    expect(result[0]?.scanLinks).toHaveLength(1);
    expect(result[0]?.images.damaged[0]?.gt).toBe(true);
    expect(original.sev).toBe("SEV 1");
    expect(original.scanLinks).toHaveLength(0);
  });
  it("rejects unsafe and lookalike inspection URLs", () => {
    expect(safeInspectionUrl("https://us.uveye.app/inspections/1")).toBe(
      "https://us.uveye.app/inspections/1",
    );
    for (const url of [
      "javascript:alert(1)",
      "http://us.uveye.app/1",
      "https://uveye.app.evil.test/1",
      "https://person:password@us.uveye.app/1",
    ])
      expect(safeInspectionUrl(url)).toBeNull();
  });
  it("sanitizes invalid URL pagination and sort flags", () => {
    const search = validateDictionarySearch({ page: -4, desc: "bad", mode: "other" });
    expect(search.page).toBe(1);
    expect(search.desc).toBe(false);
    expect(search.mode).toBe("parts");
  });
});
