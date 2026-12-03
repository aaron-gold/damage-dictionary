import type { DamageLine } from "./types";
export interface ZoneConfig {
  label?: string;
  re?: RegExp;
  ori?: RegExp;
  not?: RegExp;
  fn?: (row: DamageLine) => boolean;
}
// ══ Diagram shape → catalog part mapping ═════════════════════════════════════
// Each key is a shape id from src/layout/assets/diagrams/*.svg with any `_2`/`_3`
// suffix removed (the same part drawn in a second view shares one mapping).
//
// A catalog row lights a shape when ALL of these hold:
//   re    regex on row.carPart                               (required, unless fn)
//   ori   regex on row.orientation must match                (optional)
//   not   regex on row.orientation must NOT match            (optional)
//   fn    custom (row) => boolean, replaces re/ori/not       (optional)
// On top of that, shapes whose id starts with `left-` / `right-` drop rows whose
// orientation is only the opposite side (e.g. "Hood Mirror" is Right-only, so it
// never lights a left-mirror outline).
//
// EDIT THIS FILE to refine the mapping (e.g. the fleet-specific MVT mapping).
// Shapes with no entry are not interactive.

const R = (s: string) => new RegExp(s, "i");
// steer-ONLY rows ("Steer", "Steer tires") must not light drive / trailer wheels;
// combined ones like "Steer / Drive / Trailer" apply to every wheel
const NOT_STEER = R("^steer( tires)?$");

const WHEEL_END = "tires|rim|wheel cover|hub|valve|lug|atis|brake|push rod|slack";
const tractorWheel = (extra: Partial<ZoneConfig> = {}) => ({ re: R(WHEEL_END), ...extra });

// ── Tractor: left / front / rear / right views (truck-unified.svg) ──────────
const MIRROR = { label: "Mirror", re: R("mirror") };
const EXTENDER = { label: "Cab Extender", re: R("extender") };
const CAB = {
  label: "Cab / Doors",
  re: R(
    "cab door|side door|cab (upper|lower) window|^windows$|door striker|window molding|d\\.o\\.t sticker|ifta",
  ),
};
export const TRUCK_SIDES_MAP = {
  hood: { label: "Hood", re: R("^hood$") },
  "left-front-fairing": {
    label: "Step / Front Fairing",
    re: R("side steps?|side step fairing|quarter fender|rubber skirt"),
  },
  "left-rear-fairing": {
    label: "Fuel Tank Fairing",
    re: R("fuel tank fairing|fuel tank cover|fuel cap|flowbelow"),
  },
  "left-mirror": MIRROR,
  "right-mirror": MIRROR,
  "left-cab-bottom-extender": EXTENDER,
  "right-cab-bottom-extender": EXTENDER,
  "left-cab-top-extender": EXTENDER,
  "right-cab-top-extender": EXTENDER,
  sunviser: { label: "Sun Visor", re: R("sun visor") },
  bumper: { label: "Bumper", re: R("^bumper$|license plate|grille guard") },
  grille: { label: "Grille", re: R("^grille$|grille molding|front emblem") },
  windshield: { label: "Windshield", re: R("windshield|netrodyne") },
  "left-headlight": { label: "Headlight", re: R("headlights|cowl turn") },
  "right-headlight": { label: "Headlight", re: R("headlights|cowl turn") },
  roof: { label: "Roof / Dome", re: R("dome|clearance lights|sleeper cab|front dome extender") },
  "left-steer-tire": { label: "Steer Wheel", ...tractorWheel() },
  "right-steer-tire": { label: "Steer Wheel", ...tractorWheel() },
  "left-drive-tire": { label: "Drive Wheels", ...tractorWheel({ not: NOT_STEER }) },
  "right-drive-tire": { label: "Drive Wheels", ...tractorWheel({ not: NOT_STEER }) },
  "left-rear-tire": { label: "Rear Wheels", ...tractorWheel({ not: NOT_STEER }) },
  "right-rear-tire": { label: "Rear Wheels", ...tractorWheel({ not: NOT_STEER }) },
  "Vector 7": { label: "Cab Door", re: R("cab door|side door|door striker") },
  "Vector 8": { label: "Cab Window", re: R("cab (upper|lower) window|^windows$|window molding") },
  "left-cab": CAB,
  "right-cab": CAB,
  "left-mudflap": { label: "Mudflap", re: R("mudflap") },
  "right-mudflap": { label: "Mudflap", re: R("mudflap") },
  "left-mudflap-bracket": { label: "Mudflap Bracket", re: R("mud flap bracket") },
  "right-mudflap-bracket": { label: "Mudflap Bracket", re: R("mud flap bracket") },
};

// ── Trailer: left / front / right / rear views (unified-trailer.svg) ────────
const RAIL = { label: "Rail", re: R("trailer rails|rail rivets") };
const AERO = { label: "Side Aero Kit / Skirt", re: R("side aero kit|side skirt") };
const SIDEWALL = { label: "Side Wall", re: R("wall panel|side marker|reflective tape") };
const GEAR = { label: "Landing Gear", re: R("landing legs|clevis") };
const TTIRE = {
  label: "Tire",
  re: R("^tires$|valve stem|atis|brake|push rod|slack"),
  not: NOT_STEER,
};
const TRIM = { label: "Rim", re: R("rim|wheel cover|hub cap|hub bolts|lug") };
const DOOR = {
  label: "Rear Door",
  re: R("cargo door|locking|rear cargo door|rear door frame|load security|header board"),
};
const FLAP = { label: "Mudflap Bracket", re: R("mud flap bracket|mudflap") };
export const TRAILER_SIDES_MAP = {
  "top-left-rail": RAIL,
  "top-right-rail": RAIL,
  "top-rail": RAIL,
  "bottom-left-rail": RAIL,
  "bottom-right-rail": RAIL,
  "fron-bottom-rail": RAIL,
  "front-vertical-left-rail": RAIL,
  "front-vertical-right-rail": RAIL,
  "rear-vertical-left-rail": RAIL,
  "rear-vertical-right-rail": RAIL,
  "left-aerokit": AERO,
  "right-aerokit": AERO,
  "left-trailer": SIDEWALL,
  "right-trailer": SIDEWALL,
  "front-trailer": {
    label: "Front / Header",
    re: R("7 way box|glad hands|abs light|ctis|document holder|vent"),
  },
  landingear: GEAR,
  landinggear: GEAR,
  "left-front-tire": TTIRE,
  "left-rear-tire": TTIRE,
  "right-front-tire": TTIRE,
  "right-raer-tire": TTIRE,
  "left-front-rim": TRIM,
  "left-rear-rim": TRIM,
  "right-front-rim": TRIM,
  "right-rear-rim": TRIM,
  "left-rear-door": DOOR,
  "right-rear-door": DOOR,
  "dot-bumper": {
    label: "D.O.T. Bumper / Rear Lights",
    re: R("d\\.o\\.t\\. bumper|license plate|tail lights|marker lights"),
  },
  "left-mudflap-bracket": FLAP,
  "right-mudflap-bracket": FLAP,
};

// ── Top & underbody views ───────────────────────────────────────────────────
// Underbody = everything the catalog files under orientation "Bottom", plus a few
// parts that live there but are filed under another orientation.
const isBottom = (row: DamageLine) => /bottom/i.test(row.orientation);
export const TRUCK_TOP_MAP = {
  roof: {
    label: "Roof / Top",
    re: R("clearance lights|dome|sleeper cab|sun visor|netrodyne|extender"),
  },
  underbody: {
    label: "Underbody",
    fn: (r: DamageLine) =>
      isBottom(r) || /5th wheel|electrical line|glad hands|catwalk/i.test(r.carPart),
  },
};
export const TRAILER_TOP_MAP = {
  roof: { label: "Roof / Top", re: R("roof panel|vent|rail rivets|trailer rails") },
  underbody: {
    label: "Underbody",
    fn: (r: DamageLine) => isBottom(r) || /belly light|landing legs/i.test(r.carPart),
  },
};

export const MAPS: Record<
  "tractor" | "trailer",
  Record<"sides" | "topbottom", Record<string, ZoneConfig>>
> = {
  tractor: { sides: TRUCK_SIDES_MAP, topbottom: TRUCK_TOP_MAP },
  trailer: { sides: TRAILER_SIDES_MAP, topbottom: TRAILER_TOP_MAP },
};

// Which catalog `vehicle` values belong to each drawing
export const VEHICLE_FILTER = {
  tractor: (v: string) => v === "Truck" || v === "Both" || v === "Truck w/o Trailer",
  trailer: (v: string) => v === "Trailer" || v === "Both",
};

export const baseId = (id: string) => id.replace(/_\d+$/, "");

/** Does catalog row `row` belong on shape `id` (whose mapping is `cfg`)? */
export function rowMatches(cfg: ZoneConfig | undefined, id: string, row: DamageLine) {
  if (!cfg) return false;
  const ori = (row.orientation || "").trim();
  // side-specific rows only light the matching side's outlines
  if (/^left-/.test(id) && /^right$/i.test(ori)) return false;
  if (/^right-/.test(id) && /^left$/i.test(ori)) return false;
  if (cfg.fn) return cfg.fn(row);
  if (!cfg.re?.test(row.carPart)) return false;
  if (cfg.ori && !cfg.ori.test(ori)) return false;
  if (cfg.not && cfg.not.test(ori)) return false;
  return true;
}
