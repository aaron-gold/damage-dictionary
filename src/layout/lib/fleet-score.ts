export type Severity = "high" | "medium" | "low";
export type Module = "Atlas" | "Helios" | "Artemis";

export interface Defect {
  id: string;
  checkName: string;
  partName: string;
  module: Module;
  location: string;
  vehicleType: string;
  severity: Severity;
  status: string;
  imageUrl: string | null;
  rect: { top: number; left: number; width: number; height: number } | null;
  cameraId: string;
  frame: number | null;
  /** Sev 1 — UVeye isAlert flag. */
  isAlert?: boolean;
  /** Direct UVeye app URL for this detection (BQ-sourced; overrides scanUrl). */
  detectionUrl?: string;
}

export interface AssetResult {
  assetId: string;
  inspectionId: string;
  scanDate: string;
  scanTime?: string;
  uniqueId: string;
  licensePlate: string;
  organizationId: string;
  siteId: string;
  tires?: TireReading[];
  defects: Defect[];
}

export interface InputRow {
  assetId: string;
  inspectionId: string;
  scanDate: string;
}

/** Cell → text. Excel time cells become a readable clock time, date cells a calendar date. */
export function cellText(c: unknown): string {
  if (c instanceof Date) {
    return c.getHours() || c.getMinutes()
      ? c.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" })
      : c.toISOString().slice(0, 10);
  }
  return String(c ?? "").trim();
}

/** Spreadsheet rows (asset, inspection, date) → paste-box text; header and blank rows are skipped. */
export function sheetRowsToText(rows: unknown[][]): string {
  return rows
    .map((r) => r.map((c) => (c instanceof Date ? c.toISOString().slice(0, 10) : String(c ?? "").trim())))
    .filter((r) => r[1] && !/inspection/i.test(r[1]))
    .map((r) => r.slice(0, 3).join(" | "))
    .join("\n");
}

export interface DailyFinding {
  unit: string;
  type: string;
  time: string;
  system: string;
  location: string;
  issue: string;
  link: string;
}

/** True when the sheet header looks like the daily findings report (Unit/Type/Time/System/Location/Issue). */
export function isDailyReport(rows: unknown[][]): boolean {
  return rows.some((r) => {
    const c = r.map((x) => String(x ?? "").trim().toLowerCase());
    return c.includes("unit") && c.includes("issue");
  });
}

/** Daily findings sheet rows → findings; header and blank rows are skipped. */
export function parseDailyReport(rows: unknown[][]): DailyFinding[] {
  const cells = rows.map((r) => r.map(cellText));
  const h = cells.findIndex((r) => {
    const c = r.map((x) => x.toLowerCase());
    return c.includes("unit") && c.includes("issue");
  });
  if (h < 0) return [];
  const head = cells[h]!.map((c) => c.toLowerCase());
  const col = (name: string) => head.indexOf(name);
  const at = (r: string[], i: number) => (i >= 0 ? (r[i] ?? "") : "");
  const out: DailyFinding[] = [];
  for (const r of cells.slice(h + 1)) {
    const unit = at(r, col("unit"));
    const issue = at(r, col("issue"));
    if (!unit || !issue) continue;
    out.push({ unit, type: at(r, col("type")), time: at(r, col("time")), system: at(r, col("system")), location: at(r, col("location")), issue, link: at(r, col("link")) });
  }
  return out;
}

/** Inspection id out of a UVeye app link: …/inspections/<site>/<inspectionId>/<module>/… */
export function inspectionIdFromLink(link: string): string {
  return link.match(/\/inspections\/[^/]+\/([0-9a-f-]{20,})/i)?.[1] ?? "";
}

/** Report title from the first text cell above the header (e.g. "MVT Fleet Condition Report, Oct 12 2026"). */
export function reportTitle(rows: unknown[][]): string {
  for (const r of rows) {
    for (const c of r) {
      const t = cellText(c);
      if (t && !/^(unit|type|time|system|location|issue|link)$/i.test(t)) return t;
    }
  }
  return "";
}

export function parseInput(text: string): InputRow[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split(/\s*[|\t,]\s*/))
    .filter((p) => p.length >= 2 && (p[1] ?? "").length > 8)
    .map((p) => ({ assetId: p[0] ?? "", inspectionId: p[1] ?? "", scanDate: p[2] ?? "" }));
}

export function countSeverity(defects: Defect[]) {
  const c = { high: 0, medium: 0, low: 0 };
  for (const d of defects) c[d.severity]++;
  return c;
}

/** score = high×3 + medium×2 + low(warnings)×1 */
export function scoreDefects(defects: Defect[]): number {
  const c = countSeverity(defects);
  return c.high * 3 + c.medium * 2 + c.low;
}

export function topAssets(assets: AssetResult[], n = 10): AssetResult[] {
  return [...assets]
    .sort((a, b) => scoreDefects(b.defects) - scoreDefects(a.defects) || b.defects.length - a.defects.length)
    .slice(0, n);
}

export function deriveSeverity(opts: {
  isHigh?: boolean | undefined;
  isMedium?: boolean | undefined;
  isAlert?: boolean | undefined;
  isWarning?: boolean | undefined;
}): Severity {
  if (opts.isHigh) return "high";
  if (opts.isMedium) return "medium";
  if (opts.isWarning || !opts.isAlert) return "low";
  return "medium";
}

export type FindingLevel = "multiple" | "one" | "none";
/** Counts only sev-1 alerts; sev-2 warnings alone → "none". */
export function findingLevel(a: AssetResult): FindingLevel {
  const alerts = a.defects.filter((d) => d.isAlert).length;
  return alerts > 1 ? "multiple" : alerts === 1 ? "one" : "none";
}
export function assetGroup(a: AssetResult): "Tractors" | "Trailers" {
  return a.defects.some((d) => /trailer/i.test(d.vehicleType)) ? "Trailers" : "Tractors";
}

/** Per-tire telemetry read by UVeye Artemis (brand, size, DOT age…). */
export interface TireReading {
  position: string;
  values: Record<string, string>;
  alert: boolean;
}

const MODULE_ORDER: Record<string, number> = { Atlas: 0, Helios: 1, Artemis: 2 };
const LOCATION_ORDER = ["front", "left", "top", "right", "rear", "undercarriage"];

/** All visible findings, ordered Body → Undercarriage → Tires, then sev-1 before sev-2, then front → left → top → right → rear. */
export function drillDownDefects(defects: Defect[]): Defect[] {
  const loc = (l: string) => { const i = LOCATION_ORDER.indexOf(l.toLowerCase()); return i < 0 ? 99 : i; };
  return defects
    .sort((a, b) =>
      (MODULE_ORDER[a.module] ?? 9) - (MODULE_ORDER[b.module] ?? 9) ||
      (a.isAlert ? 0 : 1) - (b.isAlert ? 0 : 1) ||
      loc(a.location) - loc(b.location) ||
      a.partName.localeCompare(b.partName));
}

export type PullCategory = "tire" | "body" | "fault" | "leak";

/** Bucket a daily finding by its System/Issue text. */
export function pullCategory(f: Pick<DailyFinding, "system" | "issue">): PullCategory {
  const t = `${f.system} ${f.issue}`.toLowerCase();
  if (/leak/.test(t)) return "leak";
  if (/fault|dtc|code|telemat|engine|sensor/.test(t)) return "fault";
  if (/tire|tyre|rim|wheel|lug/.test(t)) return "tire";
  return "body";
}

export interface PullRow {
  unit: string;
  type: string;
  tire: number;
  body: number;
  fault: number;
  leak: number;
  visits: number;
  total: number;
  actions: string[];
  /** One-line shop instruction generated from the unit's findings. */
  prompt: string;
  link: string;
}

/** Top units to pull in: ranked by findings, then visits (distinct scan times/links). */
export function topToPullIn(daily: DailyFinding[], n = 10): PullRow[] {
  const m = new Map<string, PullRow & { v: Set<string>; issues: string[] }>();
  for (const f of daily) {
    const k = f.unit.trim().toUpperCase();
    if (!k) continue;
    const r = m.get(k) ?? { unit: f.unit.trim(), type: f.type, tire: 0, body: 0, fault: 0, leak: 0, visits: 0, total: 0, actions: [], prompt: "", link: f.link, v: new Set<string>(), issues: [] };
    r[pullCategory(f)]++;
    r.total++;
    r.v.add(f.link || f.time);
    if (!r.link) r.link = f.link;
    const issue = f.issue.trim();
    if (issue && !r.issues.includes(issue)) r.issues.push(issue);
    m.set(k, r);
  }
  return [...m.values()]
    .map(({ v, issues, ...r }) => ({
      ...r,
      visits: v.size,
      actions: [r.tire && "Replace tire", (r.body || r.leak) && "Schedule PM", r.fault && "Diagnostic"].filter(Boolean) as string[],
      prompt: issues.slice(0, 3).join("; "),
    }))
    .sort((a, b) => b.total - a.total || b.visits - a.visits || a.unit.localeCompare(b.unit))
    .slice(0, n);
}

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
/** Report day (YYYY-MM-DD) from a title like "MVT Fleet Condition Report, Oct 12 2026"; falls back to `fallback`. */
export function reportDate(title: string, fallback: string): string {
  const iso = title.match(/(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return iso[0];
  const m = title.match(/\b([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})\b/);
  const mi = m ? MONTHS.indexOf(m[1]!.toLowerCase()) : -1;
  if (m && mi >= 0) return `${m[3]}-${String(mi + 1).padStart(2, "0")}-${m[2]!.padStart(2, "0")}`;
  return fallback;
}
