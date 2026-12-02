import React, { useState } from 'react'
import { useEdit } from '../edit'
import { isUrl } from './AddLine'

const short = (u) => u.replace(/^https?:\/\//, '').slice(0, 34) + (u.length > 40 ? '…' : '')

// "Scan link" cell: the UVeye links on a line. In edit mode the user can add their own.
export default function LinkCell({ row }) {
  const edit = useEdit()
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState('')
  const links = row.scanLinks || []
  const mine = links.filter((l) => l._own)
  const bad = url.trim() && !isUrl(url.trim())

  const add = () => {
    if (!url.trim() || bad) return
    edit.addLink(row.id, url.trim())
    setUrl(''); setOpen(false)
  }

  return (
    <div>
      {links.length > 0 ? (
        <span className="d-inline-flex gap-1 align-items-center">
          <a href={links[0].url} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-primary py-0">
            <i className="mdi mdi-open-in-new me-1" />View
          </a>
          {links.length > 1 && <span className="small text-muted">+{links.length - 1}</span>}
        </span>
      ) : <span className="text-muted small">—</span>}

      {edit?.editMode && (
        <div className="mt-1">
          {mine.map((l) => (
            <div key={l.url} className="d-flex align-items-center gap-1 small">
              <i className="mdi mdi-link-variant text-primary" />
              <a href={l.url} target="_blank" rel="noreferrer" className="text-truncate" style={{ maxWidth: 170 }}>{short(l.url)}</a>
              <button className="btn btn-sm btn-link text-danger p-0" title="Remove link" onClick={() => edit.removeLink(row.id, l.url)}><i className="mdi mdi-close" /></button>
            </div>
          ))}
          {open ? (
            <div className="d-flex gap-1 mt-1">
              <input autoFocus className={'form-control form-control-sm' + (bad ? ' is-invalid' : '')} style={{ minWidth: 200 }} placeholder="Paste UVeye URL, https://…"
                value={url} onChange={(e) => setUrl(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
              <button className="btn btn-sm btn-primary" disabled={!url.trim() || bad} onClick={add}>Add</button>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => { setOpen(false); setUrl('') }}><i className="mdi mdi-close" /></button>
            </div>
          ) : (
            <button className="btn btn-sm btn-link p-0 small" onClick={() => setOpen(true)}><i className="mdi mdi-plus me-1" />Add UVeye link</button>
          )}
        </div>
      )}
    </div>
  )
}
