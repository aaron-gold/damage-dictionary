import type { DamageLine } from "./types";
import { tierNumber } from "./model";
export const exportColumns = [
  "Car Part",
  "Detection",
  "SEV",
  "Category",
  "Vehicle",
  "DOT Tier",
  "Fleet Impact",
] as const;
export function tierLabel(tier?: string) {
  return (
    (
      { "1": "DOT OOS", "2": "DOT Violation", "3": "State DOT", "4": "Non-DOT" } as Record<
        string,
        string
      >
    )[tierNumber(tier)] ?? ""
  );
}
export function exportRecords(rows: DamageLine[]) {
  return rows.map((r) =>
    Object.fromEntries(
      exportColumns.map((c, i) => [
        c,
        [
          r.carPart,
          r.detection,
          r.sev,
          r.category,
          r.vehicle,
          tierLabel(r.dot.regTier),
          r.dot.fleetImpact ?? "",
        ][i] ?? "",
      ]),
    ),
  );
}
export function catalogCsv(rows: DamageLine[]) {
  const quote = (value: string) =>
    '"' + (/^[=+@\-\t\r]/.test(value) ? "'" + value : value).replaceAll('"', '""') + '"';
  return [
    exportColumns.map(quote).join(","),
    ...exportRecords(rows).map((r) => exportColumns.map((c) => quote(r[c] ?? "")).join(",")),
  ].join("\r\n");
}
export function downloadFile(content: string, filename: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
