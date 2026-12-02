import React, { useState, useMemo } from 'react'
import { useEdit } from '../edit'
import Combobox from './Combobox'

const CLS = { 'SEV 1': 'danger', 'SEV 2': 'warning', 'SEV 3': 'secondary' }

export const isUrl = (v) => { try { const u = new URL(v); return u.protocol === 'https:' || u.protocol === 'http:' } catch { return false } }

// Inline "add a damage line" form. Only shown in edit mode. No dialog: it opens in place.
export default function AddLine({ data = [], defaultPart = '', onDone }) {
  const edit = useEdit()
  const [carPart, setCarPart] = useState(defaultPart)
  const [detection, setDetection] = useState('')
  const [vehicle, setVehicle] = useState('Both')
  const [sev, setSev] = useState('SEV 2')
  const [link, setLink] = useState('')
  const [note, setNote] = useState('')

  const parts = useMemo(() => [...new Set(data.map((r) => r.carPart))].sort(), [data])
  // damage types for the chosen part come first, then every other known type
  const detections = useMemo(() => {
    const mine = [...new Set(data.filter((r) => r.carPart.toLowerCase() === carPart.trim().toLowerCase()).map((r) => r.detection))].sort()
    const rest = [...new Set(data.map((r) => r.detection))].filter((d) => !mine.includes(d)).sort()
    return [...mine, ...rest]
  }, [data, carPart])

  const dup = data.some((r) => r.carPart.toLowerCase() === carPart.trim().toLowerCase() && r.detection.toLowerCase() === detection.trim().toLowerCase())
  const badLink = link.trim() && !isUrl(link.trim())
  const ok = carPart.trim() && detection.trim() && !badLink && !dup

  function add() {
    if (!ok) return
    edit.addLine({ carPart: carPart.trim(), detection: detection.trim(), vehicle, sev, link: link.trim(), note: note.trim() })
    setDetection(''); setNote(''); setLink('')
    onDone && onDone()
  }

  return (
    <div className="card border-primary mb-2" onClick={(e) => e.stopPropagation()}>
      <div className="card-body py-2 px-3">
        <div className="d-flex align-items-center justify-content-between mb-2 flex-wrap gap-1">
          <div className="small fw-semibold text-primary"><i className="mdi mdi-plus-circle-outline me-1" />Add a damage line</div>
          <span className="badge bg-primary-subtle text-primary-emphasis"><i className="mdi mdi-account-group-outline me-1" />Applies to: {edit.scopeLabel}</span>
        </div>
        <div className="row g-2 align-items-end">
          <div className="col-12 col-md-4">
            <label className="form-label small text-muted mb-1">Part</label>
            <Combobox value={carPart} onChange={setCarPart} options={parts} placeholder="Search or add a part…" newLabel="Add part" />
          </div>
          <div className="col-12 col-md-4">
            <label className="form-label small text-muted mb-1">Damage type</label>
            <Combobox value={detection} onChange={setDetection} options={detections} placeholder="Search or add a damage type…" newLabel="Add damage type" />
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small text-muted mb-1">Vehicle</label>
            <select className="form-select form-select-sm" value={vehicle} onChange={(e) => setVehicle(e.target.value)}>
              <option>Truck</option><option>Trailer</option><option>Both</option>
            </select>
          </div>
          <div className="col-6 col-md-2">
            <label className="form-label small text-muted mb-1">Severity</label>
            <div className="btn-group btn-group-sm w-100">
              {['SEV 1', 'SEV 2', 'SEV 3'].map((s) => (
                <button key={s} type="button" className={'btn sev-seg ' + (sev === s ? `btn-${CLS[s]}` : `btn-outline-${CLS[s]}`)} onClick={() => setSev(s)}>{s.replace('SEV ', '')}</button>
              ))}
            </div>
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small text-muted mb-1"><i className="mdi mdi-link-variant me-1" />UVeye link (optional)</label>
            <input className={'form-control form-control-sm' + (badLink ? ' is-invalid' : '')} value={link} onChange={(e) => setLink(e.target.value)} placeholder="Paste the UVeye scan URL, https://…" />
            {badLink && <div className="invalid-feedback">Enter a full link starting with https://</div>}
          </div>
          <div className="col-12 col-md-6">
            <label className="form-label small text-muted mb-1">Note (optional)</label>
            <input className="form-control form-control-sm" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Why does this belong in the dictionary?" />
          </div>
          <div className="col-12 d-flex align-items-center gap-2 flex-wrap">
            {dup && <span className="small text-danger me-auto">That part and damage type already exist. Use the severity selector on the existing line.</span>}
            <span className="ms-auto d-flex gap-1">
              <button className="btn btn-primary btn-sm" disabled={!ok} onClick={add}>Add line</button>
              <button className="btn btn-outline-secondary btn-sm" onClick={onDone}>Cancel</button>
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
