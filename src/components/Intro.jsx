import React from 'react'
import SevBadge from './SevBadge'
import DotBadge, { ImpactBadge, DOT_TIERS, IMPACT_LIST } from './DotBadge'

// Customer-facing "what is this?". Short on purpose: the essentials on one screen,
// the full definitions one click away.
const SAMPLE = { dot: { recImpact: 'MPG' } }

const Step = ({ n, icon, title, text }) => (
  <div className="d-flex gap-2 align-items-start">
    <span className="intro-step"><i className={`mdi ${icon}`} /></span>
    <div>
      <div className="fw-semibold lh-sm">{n}. {title}</div>
      <div className="small text-muted">{text}</div>
    </div>
  </div>
)

const Tag = ({ badge, q, a }) => (
  <div className="text-center">
    <div className="mb-2">{badge}</div>
    <div className="fw-semibold small">{q}</div>
    <div className="small text-muted">{a}</div>
  </div>
)

export default function Intro({ onClose, onStart }) {
  return (
    <div className="dd-modal-backdrop" onClick={onClose} style={{ overflowY: 'auto' }}>
      <div className="card" style={{ maxWidth: 560, width: '100%', margin: 'auto' }} onClick={(e) => e.stopPropagation()} role="dialog" aria-label="About the Damage Dictionary">
        <div className="card-body p-4">
          <button className="btn-close float-end" onClick={onClose} aria-label="Close" />
          <h4 className="mb-1">Welcome to the Damage Dictionary</h4>
          <p className="text-muted mb-4">
            Every kind of damage our scanners can find on a tractor or trailer: what it looks like, why it matters and what to do about it.
          </p>

          <div className="d-flex flex-column gap-3 mb-4">
            <Step n="1" icon="mdi-map-marker-outline" title="Find a part" text="Pick it on the diagram, or search and filter." />
            <Step n="2" icon="mdi-view-split-vertical" title="Open its detail panel" text="Click any part or damage line. The panel on the right has the photos and the answers." />
            <Step n="3" icon="mdi-check-circle-outline" title="Take action" text="Why it matters, the regulation and the recommended yard action." />
          </div>

          <div className="intro-tags rounded p-3 mb-3">
            <div className="small fw-semibold text-muted mb-2">EACH DAMAGE TYPE HAS THREE TAGS</div>
            <div className="d-flex justify-content-around flex-wrap gap-3">
              <Tag badge={<SevBadge sev="SEV 1" fleet />} q="How urgent?" a="UVeye severity" />
              <Tag badge={<DotBadge tier="Tier 1" />} q="What do the rules say?" a="DOT status" />
              <Tag badge={<ImpactBadge row={SAMPLE} />} q="What does it cost?" a="Impact" />
            </div>
            <div className="small text-muted text-center mt-3">
              They are separate: a SEV 1 is not always a DOT item, and a DOT item is not always SEV 1.
            </div>
          </div>

          <details className="intro-more">
            <summary>Severity levels</summary>
            <ul className="small text-muted ps-3 mb-0">
              <li><b>SEV 1 · Grounding.</b> Safety, compliance or out-of-service risk. Keep the unit off the road until fixed.</li>
              <li><b>SEV 2 · High impact.</b> Significant but not immediately dangerous. Schedule the repair soon.</li>
              <li><b>SEV 3 · Cosmetic &amp; condition.</b> Minor wear. Fix at the next regular service.</li>
            </ul>
          </details>

          <details className="intro-more">
            <summary>DOT status, in regulator terms</summary>
            <ul className="small text-muted ps-3 mb-2">
              {Object.entries(DOT_TIERS).map(([n, t]) => (
                <li key={n}><b>Tier {n} · {t.label.replace('DOT ', '')}.</b> {t.help}</li>
              ))}
            </ul>
            <div className="small text-muted">
              <b>SEV 1 but not a federal DOT item:</b> a missing Hood Mirror or Grille, an ATIS hose, broken landing legs (Non-DOT),
              or a missing license plate, IFTA decal or mud flap (State DOT).
            </div>
          </details>

          <details className="intro-more mb-4">
            <summary>Impact tags, including MPG</summary>
            <ul className="small text-muted ps-3 mb-0">
              {IMPACT_LIST.map((i) => <li key={i.key}><b>{i.label}.</b> {i.help}</li>)}
            </ul>
          </details>

          <div className="d-flex align-items-center justify-content-between gap-3">
            <span className="small text-muted">Reopen anytime from <b>About this tool</b>.</span>
            <button className="btn btn-primary" onClick={onStart}>Start exploring</button>
          </div>
        </div>
      </div>
    </div>
  )
}
