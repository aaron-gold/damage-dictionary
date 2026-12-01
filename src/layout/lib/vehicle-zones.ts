import type { Defect, Severity } from "./fleet-score";

const worst = (m: Defect[]): Severity | null => m.some(d => d.severity === "high") ? "high" : m.some(d => d.severity === "medium") ? "medium" : m.length ? "low" : null;

export function drawingSeverity(defects: Defect[], vehicle: "truck" | "trailer", id: string): Severity | null {
  return worst(drawingMatches(defects, vehicle, id));
}

export function drawingMatches(defects: Defect[], vehicle: "truck" | "trailer", id: string): Defect[] {
  const location = id === "roof" ? "top" : id === "underbody" ? "undercarriage" : id.includes("rear-door") ? "rear" : id === "front-trailer" ? "front" : id.endsWith("trailer") || id.includes("aerokit") ? id.split("-")[0] : id.includes("tire") || id.includes("rim") ? id.replace("raer", "rear").split("-").slice(0, 2).join("").toLowerCase() : "";
  const matches = defects.filter(d => {
    if ((/trailer/i.test(d.vehicleType) ? "trailer" : "truck") !== vehicle || !location || d.location.toLowerCase() !== location) return false;
    if (id === "roof") return !/mud.?flap|kit|skirt|tire|rim/i.test(d.partName);
    if (id.includes("aerokit")) return /kit|skirt|fairing/i.test(d.partName);
    if (id === "left-trailer" || id === "right-trailer") return !/kit|skirt|fairing/i.test(d.partName);
    if (id.includes("rim")) return /rim/i.test(d.partName);
    if (id.includes("tire")) return d.module === "Artemis" && !/rim/i.test(d.partName);
    return true;
  });
  return matches;
}

const SIDE_PARTS = ["fairing", "mirror", "extender", "hood", "bumper", "grille", "windshield", "headlight", "tire", "door", "mudflap", "roof", "sunviser"];
const partKey = (s: string) => SIDE_PARTS.find(p => s.toLowerCase().replace(/[\s_-]/g, "").includes(p === "mudflap" ? "mudflap" : p === "fairing" ? "fairing" : p)) ?? (/skirt|step|kit/i.test(s) ? "fairing" : /wheel|rim/i.test(s) ? "tire" : null);

/** Truck side drawing: view is picked by where the shape sits (left | front | rear | right). */
export function truckViewAt(x: number, y: number): string {
  if (x < 300) return "left";
  if (x > 600) return "right";
  return y < 200 ? "rear" : "front";
}

export function truckSideSeverity(defects: Defect[], id: string, x: number, y: number): Severity | null {
  return worst(truckSideMatches(defects, id, x, y));
}

export function truckSideMatches(defects: Defect[], id: string, x: number, y: number): Defect[] {
  const view = truckViewAt(x, y);
  const shapeKey = partKey(id);
  const matches = defects.filter(d => {
    if (/trailer/i.test(d.vehicleType)) return false;
    const loc = d.location.toLowerCase();
    // Mudflap shapes sit in the "rear" SVG zone but UVeye often reports them as location "left"/"right".
    // Accept either "rear" or the matching side so the hotspot lights up either way.
    if (shapeKey === "mudflap") {
      if (partKey(d.partName) !== "mudflap") return false;
      const side = id.startsWith("left") ? "left" : "right";
      return loc === "rear" || loc === side;
    }
    if (loc !== view) return false;
    const key = partKey(d.partName);
    return key ? key === shapeKey : /cab$/.test(id);
  });
  return matches;
}

/** Each finding is counted once: on the first drawing shape it matches. */
export function assignMarkers<T>(shapes: T[], matchesFor: (shape: T) => Defect[]): Map<T, Defect[]> {
  const used = new Set<Defect>();
  const out = new Map<T, Defect[]>();
  for (const s of shapes) {
    const mine = matchesFor(s).filter(d => !used.has(d));
    mine.forEach(d => used.add(d));
    if (mine.length) out.set(s, mine);
  }
  return out;
}
