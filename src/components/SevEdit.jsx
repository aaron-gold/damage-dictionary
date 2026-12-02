import React from 'react'
import SevBadge from './SevBadge'
import { SEV } from '../constants'
import { useEdit } from '../edit'

const CLS = { 'SEV 1': 'danger', 'SEV 2': 'warning', 'SEV 3': 'secondary' }

// Severity as shown in a list. Read-only badge normally; in edit mode it becomes a
// 1 / 2 / 3 selector the user clicks to propose a change.
export default function SevEdit({ row, fleet, showNote = true }) {
  const edit = useEdit()
  const stop = (e) => e.stopPropagation()

  if (!edit?.editMode) {
    return (
      <span className="d-inline-flex align-items-center gap-1 flex-wrap">
        <SevBadge sev={row.sev} fleet={fleet} />
        {row._proposed && <span className="badge bg-primary-subtle text-primary-emphasis" title={`Proposed by you. Catalog says ${row._origSev}.`}><i className="mdi mdi-pencil me-1" />Proposed</span>}
        {row._new && <span className="badge bg-primary-subtle text-primary-emphasis"><i className="mdi mdi-plus me-1" />New</span>}
      </span>
    )
  }

  const changed = row._proposed || row._new
  return (
    <span className="d-inline-flex flex-column align-items-start gap-1" onClick={stop}>
      <span className="d-inline-flex align-items-center gap-1 flex-wrap">
        <span className="btn-group btn-group-sm" role="group" aria-label="Severity">
          {['SEV 1', 'SEV 2', 'SEV 3'].map((s) => {
            const on = row.sev === s
            return (
              <button key={s} type="button" title={`${s} · ${fleet ? SEV[s].cust : SEV[s].int}`}
                className={'btn sev-seg ' + (on ? `btn-${CLS[s]}` : `btn-outline-${CLS[s]}`)}
                onClick={() => edit.changeSev(row, s)}>{s.replace('SEV ', '')}</button>
            )
          })}
        </span>
        {row._proposed && (
          <>
            <span className="small text-muted">was {row._origSev.replace('SEV ', '')}</span>
            <button type="button" className="btn btn-sm btn-link p-0" title="Undo this change" onClick={() => edit.revertSev(row.id)}><i className="mdi mdi-undo" /></button>
          </>
        )}
        {row._new && (
          <>
            <span className="badge bg-primary-subtle text-primary-emphasis">New</span>
            <button type="button" className="btn btn-sm btn-link text-danger p-0" title="Remove this line" onClick={() => edit.removeLine(row.id)}><i className="mdi mdi-delete-outline" /></button>
          </>
        )}
      </span>
      {changed && showNote && (
        <input type="text" className="form-control form-control-sm" style={{ minWidth: 220 }}
          placeholder={row._new ? 'Note (optional)' : 'Why, for your operation? (optional)'}
          value={row._note || ''} onChange={(e) => edit.setNote(row, e.target.value)} />
      )}
    </span>
  )
}
