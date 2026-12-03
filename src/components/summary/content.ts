// Copy carried over from the original app's welcome popup (Intro.jsx, constants.js, DotBadge.jsx).
export const STATUS = [
  {
    key: "ground",
    sev: "SEV 1",
    label: "Ground it",
    short: "Safety or compliance risk",
    desc: "DOT out-of-service and violation items, fluid and fire hazards, wheel-end failures.",
    action: "Hold for repair before dispatch.",
  },
  {
    key: "soon",
    sev: "SEV 2",
    label: "Fix soon",
    short: "Costs you money",
    desc: "Fuel (MPG) from aero and fairing damage, bigger repair bills if left, PM items due, and DOT violations that aren't out-of-service.",
    action: "Schedule the repair soon.",
  },
  {
    key: "later",
    sev: "SEV 3",
    label: "Can wait",
    short: "Cosmetic and condition",
    desc: "Panel dents, scratches and wear. Mostly affects driver score and lease-return chargebacks.",
    action: "Fix at the next regular service.",
  },
] as const;

export const DOT_TIERS = [
  { n: "1", label: "Out-of-Service", help: "If an inspector finds it at roadside, the unit can't move until it's repaired. Hold at the gate." },
  { n: "2", label: "Violation", help: "Citable FMCSR defect (49 CFR 393/396), not OOS. Adds CSA points and shows on DVIRs. Fix before dispatch." },
  { n: "3", label: "State DOT", help: "Enforced by some states only (plates, IFTA decals, mud flaps). Rules vary, so check your lanes." },
  { n: "4", label: "Non-DOT", help: "No federal or state rule. Still costs you in PM, MPG, lease return or driver score." },
] as const;

export const IMPACTS = [
  { key: "pm", label: "PM / Early repair", help: "Cheap to fix now, much more expensive if left." },
  { key: "score", label: "Driver score", help: "Affects driver scorecards and coaching." },
  { key: "cost", label: "High-cost repair", help: "A large repair bill if it fails or is missed." },
  { key: "mpg", label: "MPG", help: "Hurts fuel economy through drag and tire pressure." },
  { key: "lease", label: "Lease return", help: "Chargeback risk when a unit is returned." },
] as const;
