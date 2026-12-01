import React from 'react'
import { DOT_TIERS } from './DotBadge'

const SEV_ROWS = [
  { sev: 'SEV 1', cls: 'danger',    name: 'Grounding',            text: 'A safety, compliance or out-of-service risk. The vehicle should not go back on the road until it is fixed.' },
  { sev: 'SEV 2', cls: 'warning',   name: 'High impact',          text: 'A significant problem that is not immediately dangerous. Schedule the repair soon, before it gets worse or costs more.' },
  { sev: 'SEV 3', cls: 'secondary', name: 'Cosmetic & condition', text: 'Minor wear or appearance issues. Track them and fix them at the next regular service.' },
]

// Customer-facing "what is this?" — shown on first visit and from "About this tool".
export default function Intro({ onClose, onStart }) {
  return (
    <div className="lb-overlay" style={{ background: 'rgba(16,24,40,.6)', alignItems: 'center', justifyContent: 'center', overflowY: 'auto', padding: 16 }} onClick={onClose}>
      <div className="card" style={{ maxWidth: 760, width: '100%', maxHeight: '100%', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="About the Damage Dictionary">
        <div className="card-body p-4">
          <div className="d-flex align-items-start justify-content-between mb-2">
            <div>
              <div className="small fw-semibold text-primary" style={{ letterSpacing: '.6px' }}>WELCOME</div>
              <h4 className="mb-1">The Damage Dictionary</h4>
            </div>
            <button className="btn btn-sm btn-light" onClick={onClose} aria-label="Close"><i className="mdi mdi-close" /></button>
          </div>

          <p className="mb-4">
            A visual guide to every kind of damage our scanners can find on a tractor or trailer. For each one you can see
            what it looks like, why it matters, and what to do about it, so your yard and maintenance teams all read a scan result the same way.
          </p>

          <h6 className="text-uppercase text-muted mb-2" style={{ letterSpacing: '.6px' }}>How to use it</h6>
          <div className="row g-3 mb-4">
            {[
              ['mdi-map-marker-outline', '1. Find the part', 'Click a spot on the truck or trailer diagram, or search by part name, damage type or severity.'],
              ['mdi-view-split-vertical', '2. Open its detail panel', 'Click any part or damage line. A panel slides in from the right. This is where the answers are.'],
              ['mdi-image-multiple-outline', '3. Compare and act', 'See healthy and damaged photos side by side, why it matters, and the recommended yard action.'],
            ].map(([icon, t, d]) => (
              <div className="col-12 col-md-4" key={t}>
                <div className="p-3 h-100 rounded border">
                  <i className={`mdi ${icon} text-primary fs-4`} />
                  <div className="fw-semibold mt-1">{t}</div>
                  <div className="small text-muted">{d}</div>
                </div>
              </div>
            ))}
          </div>

          <h6 className="text-uppercase text-muted mb-2" style={{ letterSpacing: '.6px' }}>Two labels, two different questions</h6>
          <p className="small text-muted mb-3">
            <b>Severity</b> says how urgently to act. <b>DOT category</b> says what the regulations say about it.
            They are separate: a SEV 1 problem is not always a DOT item, and a DOT item is not always SEV 1.
          </p>

          <div className="row g-3 mb-4">
            <div className="col-12 col-md-6">
              <div className="fw-semibold mb-2">Severity <span className="text-muted fw-normal">· UVeye's urgency rating</span></div>
              {SEV_ROWS.map((r) => (
                <div key={r.sev} className="d-flex gap-2 mb-2">
                  <span className={`badge bg-${r.cls}-subtle text-${r.cls}-emphasis border border-${r.cls}-subtle align-self-start text-nowrap`}>{r.sev} · {r.name}</span>
                  <span className="small text-muted">{r.text}</span>
                </div>
              ))}
            </div>
            <div className="col-12 col-md-6">
              <div className="fw-semibold mb-2">DOT category <span className="text-muted fw-normal">· the regulation</span></div>
              {Object.values(DOT_TIERS).map((t) => (
                <div key={t.label} className="d-flex gap-2 mb-2">
                  <span className={`badge dot-badge border border-${t.cls} text-${t.cls}-emphasis align-self-start text-nowrap`}><i className="mdi mdi-gavel" />{t.short}</span>
                  <span className="small text-muted">{t.help}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2">
            <span className="small text-muted">You can reopen this any time from <b>About this tool</b> in the sidebar.</span>
            <button className="btn btn-primary" onClick={onStart}>Start exploring</button>
          </div>
        </div>
      </div>
    </div>
  )
}
