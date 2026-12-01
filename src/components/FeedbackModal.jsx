import React, { useState, useMemo } from 'react'
import { SEV, FEEDBACK_EMAIL } from '../constants'

const KINDS = [
  { id: 'sev',    label: 'Propose a severity change', icon: 'mdi-scale-balance' },
  { id: 'detail', label: 'Report a wrong or missing detail', icon: 'mdi-pencil-outline' },
  { id: 'new',    label: 'Suggest a new damage type', icon: 'mdi-plus-circle-outline' },
]
const SEV_BTN = { 'SEV 1': 'danger', 'SEV 2': 'warning', 'SEV 3': 'secondary' }

const read = () => { try { return JSON.parse(localStorage.getItem('dd_feedback') || '[]') } catch { return [] } }

function summaryText(e) {
  const lines = [
    `Damage Dictionary feedback: ${KINDS.find((k) => k.id === e.kind)?.label}`,
    `Customer: ${e.customer}${e.company && e.company !== e.customer ? ` (${e.company})` : ''}`,
    e.name ? `From: ${e.name}` : null,
    `Part: ${e.carPart || '(not given)'}`,
    `Damage type: ${e.detection || '(not given)'}`,
  ]
  if (e.kind === 'sev') lines.push(`Current severity: ${e.currentSev || '?'}`, `Proposed severity: ${e.proposedSev}`)
  lines.push('', e.reason ? `Why: ${e.reason}` : 'Why: (no reason given)', '', `Sent ${e.ts}`)
  return lines.filter((l) => l !== null).join('\n')
}

// Feedback dialog. In a customer view the customer name is filled in automatically,
// so proposals can be calibrated per customer use case.
export default function FeedbackModal({ data, brand, fleet, seed, onClose }) {
  const customer = fleet ? brand.name : 'General'
  const [kind, setKind] = useState('sev')
  const [carPart, setCarPart] = useState(seed?.carPart || '')
  const [detection, setDetection] = useState(seed?.detection || '')
  const [proposed, setProposed] = useState('')
  const [reason, setReason] = useState('')
  const [name, setName] = useState(() => { try { return localStorage.getItem('dd_user_name') || '' } catch { return '' } })
  const [company, setCompany] = useState(customer === 'General' ? '' : customer)
  const [done, setDone] = useState(null)
  const [copied, setCopied] = useState(false)

  const parts = useMemo(() => [...new Set(data.map((r) => r.carPart))].sort(), [data])
  const detections = useMemo(() => data.filter((r) => r.carPart === carPart), [data, carPart])
  const current = detections.find((r) => r.detection === detection)?.sev || ''
  const needsPart = kind !== 'new'
  const canSubmit =
    (kind === 'new' ? detection.trim() : carPart && detection) &&
    (kind !== 'sev' || (proposed && proposed !== current)) &&
    (kind === 'sev' ? true : reason.trim())

  function submit() {
    try { localStorage.setItem('dd_user_name', name) } catch {}
    const entry = {
      id: Date.now().toString(36), kind, customer, company: company.trim(), name: name.trim(),
      carPart: carPart.trim(), detection: detection.trim(),
      currentSev: current, proposedSev: kind === 'sev' ? proposed : '', reason: reason.trim(),
      ts: new Date().toISOString(),
    }
    try { localStorage.setItem('dd_feedback', JSON.stringify([...read(), entry])) } catch {}
    setDone(entry)
  }

  const mailto = (e) =>
    `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Damage Dictionary feedback: ' + e.customer)}&body=${encodeURIComponent(summaryText(e))}`
  const copy = async (e) => {
    try { await navigator.clipboard.writeText(summaryText(e)); setCopied(true) } catch {}
  }
  const download = () => {
    const blob = new Blob([JSON.stringify(read(), null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'damage-dictionary-feedback.json'
    a.click()
  }

  return (
    <div className="dd-modal-backdrop" onClick={onClose}>
      <div className="card dd-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Submit feedback">
        <div className="d-flex align-items-center justify-content-between p-3 border-bottom">
          <h5 className="m-0 d-flex align-items-center gap-2"><i className="mdi mdi-message-text-outline text-primary" />Submit Feedback</h5>
          <button className="btn-close" onClick={onClose} aria-label="Close" />
        </div>

        {done ? (
          <div className="p-4">
            <div className="text-center mb-3">
              <i className="mdi mdi-check-circle fs-1 text-success d-block mb-1" />
              <div className="fw-semibold">Thanks, your feedback is saved</div>
              <div className="small text-muted">
                It is stored in this browser. {FEEDBACK_EMAIL ? 'Send it to UVeye so the team can review it.' : 'Copy it or download it and send it to your UVeye contact.'}
              </div>
            </div>
            <pre className="small p-2 rounded bg-body-tertiary border" style={{ whiteSpace: 'pre-wrap' }}>{summaryText(done)}</pre>
            <div className="d-flex gap-2 justify-content-end flex-wrap">
              <button className="btn btn-outline-secondary btn-sm" onClick={download}><i className="mdi mdi-download me-1" />Download all</button>
              <button className="btn btn-outline-secondary btn-sm" onClick={() => copy(done)}><i className="mdi mdi-content-copy me-1" />{copied ? 'Copied' : 'Copy summary'}</button>
              {FEEDBACK_EMAIL && <a className="btn btn-primary btn-sm" href={mailto(done)}><i className="mdi mdi-email-outline me-1" />Send to UVeye</a>}
              <button className="btn btn-primary btn-sm" onClick={onClose}>Close</button>
            </div>
          </div>
        ) : (
          <div className="p-3" style={{ overflowY: 'auto' }}>
            <div className="mb-3 d-flex flex-wrap gap-1">
              {KINDS.map((k) => (
                <button key={k.id} className={'btn btn-sm ' + (kind === k.id ? 'btn-primary' : 'btn-outline-secondary')} onClick={() => setKind(k.id)}>
                  <i className={'mdi ' + k.icon + ' me-1'} />{k.label}
                </button>
              ))}
            </div>

            {kind === 'sev' && (
              <div className="alert alert-info py-2 small">
                Severities are our starting point. If a rating doesn't fit your operation (duty cycle, routes, equipment, state rules), tell us what you'd change and why. We use these to calibrate by customer use case.
              </div>
            )}

            {needsPart ? (
              <>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-muted">PART</label>
                  <input className="form-control form-control-sm" list="fb-parts" placeholder="Type or pick a part…" value={carPart}
                    onChange={(e) => { setCarPart(e.target.value); setDetection('') }} />
                  <datalist id="fb-parts">{parts.map((p) => <option key={p} value={p} />)}</datalist>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-muted">DAMAGE TYPE</label>
                  <select className="form-select form-select-sm" value={detection} onChange={(e) => setDetection(e.target.value)} disabled={!detections.length}>
                    <option value="">{detections.length ? 'Select…' : 'Pick a part first'}</option>
                    {detections.map((r) => <option key={r.detection} value={r.detection}>{r.detection} ({r.sev})</option>)}
                  </select>
                </div>
              </>
            ) : (
              <>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-muted">PART (OPTIONAL)</label>
                  <input className="form-control form-control-sm" list="fb-parts" placeholder="Which part?" value={carPart} onChange={(e) => setCarPart(e.target.value)} />
                  <datalist id="fb-parts">{parts.map((p) => <option key={p} value={p} />)}</datalist>
                </div>
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-muted">DAMAGE TYPE *</label>
                  <input className="form-control form-control-sm" placeholder="e.g. Cracked, Missing, Loose…" value={detection} onChange={(e) => setDetection(e.target.value)} />
                </div>
              </>
            )}

            {kind === 'sev' && (
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">SEVERITY</label>
                <div className="d-flex align-items-center gap-2 flex-wrap">
                  <span className="small text-muted">Now:</span>
                  <span className="badge bg-secondary-subtle text-secondary-emphasis">{current || '—'}</span>
                  <i className="mdi mdi-arrow-right text-muted" />
                  <span className="small text-muted">Propose:</span>
                  {['SEV 1', 'SEV 2', 'SEV 3'].map((s) => (
                    <button key={s} disabled={s === current} className={'btn btn-sm ' + (proposed === s ? 'btn-' : 'btn-outline-') + SEV_BTN[s]} onClick={() => setProposed(s)}
                      title={SEV[s].desc}>{s}</button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-3">
              <label className="form-label small fw-semibold text-muted">{kind === 'sev' ? 'WHY, FOR YOUR OPERATION?' : 'DETAILS *'}</label>
              <textarea className="form-control form-control-sm" rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
                placeholder={kind === 'sev'
                  ? 'e.g. Short-haul, drop-and-hook. We fix this at the next PM, and our state does not enforce it.'
                  : 'What should change?'} />
            </div>

            <div className="row g-2 mb-3">
              <div className="col-6">
                <label className="form-label small fw-semibold text-muted">YOUR NAME</label>
                <input className="form-control form-control-sm" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="col-6">
                <label className="form-label small fw-semibold text-muted">COMPANY</label>
                <input className="form-control form-control-sm" value={company} onChange={(e) => setCompany(e.target.value)} readOnly={!!fleet} />
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-center">
              <span className="small text-muted"><i className="mdi mdi-lock-outline me-1" />Saved in this browser until you send it</span>
              <div className="d-flex gap-2">
                <button className="btn btn-light btn-sm" onClick={onClose}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={submit} disabled={!canSubmit}><i className="mdi mdi-send me-1" />Submit</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
