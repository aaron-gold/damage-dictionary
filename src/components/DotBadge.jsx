import React from 'react'

// DOT tier = what the REGULATIONS say about a defect. It is a separate scale from
// UVeye's SEV 1/2/3 (how urgently to act), so it gets its own outlined + gavel style.
export const DOT_TIERS = {
  1: { label: 'DOT Out-of-Service', short: 'DOT OOS',       cls: 'danger',    help: 'An inspector can pull the vehicle out of service on the spot.' },
  2: { label: 'DOT Violation',      short: 'DOT Violation', cls: 'warning',   help: 'A citable federal violation, but not an automatic out-of-service.' },
  3: { label: 'State DOT',          short: 'State DOT',     cls: 'info',      help: 'Enforced by some states only; rules vary by state.' },
  4: { label: 'Non-DOT',            short: 'Non-DOT',       cls: 'secondary', help: 'Not a DOT item. Fleet or commercial standards only.' },
}

export const tierNum = (regTier) => +(String(regTier || '').match(/Tier\s*(\d)/i)?.[1] || 0)

export default function DotBadge({ tier, long = false }) {
  const t = DOT_TIERS[tierNum(tier)]
  if (!t) return null
  return (
    <span className={`badge dot-badge border border-${t.cls} text-${t.cls}-emphasis`} title={`${t.label}: ${t.help}`}>
      <i className="mdi mdi-gavel" />{long ? t.label : t.short}
    </span>
  )
}
