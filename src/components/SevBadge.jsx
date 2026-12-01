import React from 'react'
import { SEV } from '../constants'

export default function SevBadge({ sev, fleet }) {
  const cfg = SEV[sev]
  if (!cfg) return <span className="badge bg-secondary-subtle text-secondary">?</span>
  return (
    <span className={`badge bg-${cfg.cls}-subtle text-${cfg.cls}-emphasis border border-${cfg.cls}-subtle`}>
      {fleet ? cfg.cust : `${sev} · ${cfg.int}`}
    </span>
  )
}
