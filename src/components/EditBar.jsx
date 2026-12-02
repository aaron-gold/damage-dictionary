import React, { useState } from 'react'
import { FEEDBACK_EMAIL } from '../constants'
import { useEdit } from '../edit'

// Sticky bar shown while edit mode is on: what has changed, and how to send it.
export default function EditBar() {
  const edit = useEdit()
  const [open, setOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  if (!edit?.editMode) return null

  const nSev = edit.sevList.length
  const nNew = edit.store.lines.length

  const copy = async () => {
    try { await navigator.clipboard.writeText(edit.summary()); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch {}
  }
  const download = () => {
    const blob = new Blob([JSON.stringify({ appliesTo: edit.scopeLabel, customer: edit.customer, ...edit.store, ts: new Date().toISOString() }, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `damage-dictionary-proposals-${edit.scope}.json`
    a.click()
  }
  const mailto = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent('Damage Dictionary proposals: ' + edit.customer)}&body=${encodeURIComponent(edit.summary())}`

  return (
    <div className="edit-bar">
      {open && edit.count > 0 && (
        <div className="edit-bar-list">
          {edit.sevList.map((p) => (
            <div key={p.id} className="d-flex align-items-start gap-2 py-1 small">
              <span className="badge bg-primary-subtle text-primary-emphasis">{p.from.replace('SEV ', '')} → {p.to.replace('SEV ', '')}</span>
              <span className="flex-fill"><b>{p.carPart}</b> · {p.detection}{p.note && <span className="text-muted"> — {p.note}</span>}</span>
              <button className="btn btn-sm btn-link p-0" title="Undo" onClick={() => edit.revertSev(p.id)}><i className="mdi mdi-undo" /></button>
            </div>
          ))}
          {edit.store.lines.map((l) => (
            <div key={l.id} className="d-flex align-items-start gap-2 py-1 small">
              <span className="badge bg-primary-subtle text-primary-emphasis">New · {l.sev.replace('SEV ', '')}</span>
              <span className="flex-fill"><b>{l.carPart}</b> · {l.detection}{l.note && <span className="text-muted"> — {l.note}</span>}</span>
              <button className="btn btn-sm btn-link text-danger p-0" title="Remove" onClick={() => edit.removeLine(l.id)}><i className="mdi mdi-delete-outline" /></button>
            </div>
          ))}
        </div>
      )}
      <div className="d-flex align-items-center gap-2 flex-wrap">
        <i className="mdi mdi-pencil-circle text-primary fs-5" />
        <div className="flex-fill" style={{ minWidth: 200 }}>
          <div className="fw-semibold small">Edit mode <span className="badge bg-primary-subtle text-primary-emphasis ms-1 fw-semibold"><i className="mdi mdi-account-group-outline me-1" />Applies to: {edit.scopeLabel}</span></div>
          <div className="small text-muted">
            {edit.count === 0 ? 'Click a severity to propose a change, add a line, a link or a ground truth image.' : `${nSev} severity · ${nNew} new line${nNew !== 1 ? 's' : ''} · ${edit.nLinks} link${edit.nLinks !== 1 ? 's' : ''} · ${edit.nImages} image${edit.nImages !== 1 ? 's' : ''}`}
          </div>
        </div>
        {edit.count > 0 && (
          <>
            <button className="btn btn-sm btn-outline-secondary" onClick={() => setOpen((o) => !o)}>{open ? 'Hide' : 'Review'}</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={copy}><i className="mdi mdi-content-copy me-1" />{copied ? 'Copied' : 'Copy'}</button>
            <button className="btn btn-sm btn-outline-secondary" onClick={download}><i className="mdi mdi-download me-1" />Download</button>
            {FEEDBACK_EMAIL && <a className="btn btn-sm btn-primary" href={mailto}><i className="mdi mdi-email-outline me-1" />Send to UVeye</a>}
            <button className="btn btn-sm btn-link text-danger" onClick={() => { if (window.confirm('Discard all proposed changes?')) edit.clear() }}>Discard</button>
          </>
        )}
        <button className="btn btn-sm btn-primary" onClick={() => edit.setEditMode(false)}>Done</button>
      </div>
    </div>
  )
}
