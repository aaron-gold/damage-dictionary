import React from 'react'

// ── Three separate questions about a defect ─────────────────────────────────
//  SEV    UVeye's urgency rating      (round pill, red/amber/grey)
//  DOT    the regulatory standing     (square-cornered navy "stamp" with a gavel)
//  IMPACT what it costs the fleet     (soft tag: MPG, PM, high-cost repair…)
// They deliberately look different so they are never read as one scale.

export const DOT_TIERS = {
  1: {
    key: 'oos', label: 'DOT Out-of-Service', short: 'DOT OOS',
    help: "Out-of-service defect (CVSA OOS criteria). If an inspector finds it at roadside, the truck or trailer can't move until it's repaired. Hold at the gate and repair before dispatch.",
  },
  2: {
    key: 'viol', label: 'DOT Violation', short: 'DOT Violation',
    help: 'Citable FMCSR defect (49 CFR 393/396) but not an OOS item. Adds CSA Vehicle Maintenance points to your carrier score and shows up on DVIRs and annual inspections. Fix before dispatch.',
  },
  3: {
    key: 'state', label: 'State DOT', short: 'State DOT',
    help: 'Enforced by some states only (plates, IFTA decals, mud flaps). Shows up at scales and ports of entry, and the rules vary by state, so check your lanes.',
  },
  4: {
    key: 'non', label: 'Non-DOT', short: 'Non-DOT',
    help: 'No federal or state rule. It still costs you: PM, MPG, lease-return chargebacks or driver score. Handle it in your own PM program.',
  },
}

export const tierNum = (regTier) => +(String(regTier || '').match(/Tier\s*(\d)/i)?.[1] || 0)

export default function DotBadge({ tier, long = false }) {
  const t = DOT_TIERS[tierNum(tier)]
  if (!t) return null
  return (
    <span className={`dot-badge dot-${t.key}`} title={`${t.label}: ${t.help}`}>
      <i className="mdi mdi-gavel" />{long ? t.label : t.short}
    </span>
  )
}

// ── Impact tags (what it costs) ─────────────────────────────────────────────
const IMPACTS = [
  { re: /mpg|fuel/i,        key: 'mpg',   label: 'MPG',            icon: 'mdi-gas-station',       help: 'Hurts fuel economy (aerodynamics, tire pressure, drag).' },
  { re: /pm|early/i,        key: 'pm',    label: 'PM / Early repair', icon: 'mdi-wrench-clock',   help: 'Cheap to fix now, much more expensive if it is left.' },
  { re: /high.?cost/i,      key: 'cost',  label: 'High-cost repair', icon: 'mdi-cash-multiple',   help: 'A large repair bill if it fails or is missed.' },
  { re: /driver/i,          key: 'score', label: 'Driver score',   icon: 'mdi-steering',          help: 'Affects driver scorecards and coaching.' },
  { re: /lease/i,           key: 'lease', label: 'Lease return',   icon: 'mdi-file-document-outline', help: 'Chargeback risk when a unit is returned.' },
]
// DOT/safety impacts are already shown by the DOT badge, so they get no tag here.
export function impactOf(row) {
  const raw = row?.dot?.recImpact || row?.impact || ''
  if (/dot|safty|safety|state/i.test(raw) && !/mpg/i.test(raw)) return null
  return IMPACTS.find((i) => i.re.test(raw)) || null
}
export const IMPACT_LIST = IMPACTS

export function ImpactBadge({ row }) {
  const i = impactOf(row)
  if (!i) return null
  return (
    <span className={`impact-badge impact-${i.key}`} title={`${i.label}: ${i.help}`}>
      <i className={`mdi ${i.icon}`} />{i.label}
    </span>
  )
}
