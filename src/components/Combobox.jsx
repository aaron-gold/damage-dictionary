import React, { useState, useMemo, useRef } from 'react'

// Search-as-you-type dropdown. Pick an existing option, or add what you typed
// as a new one when it isn't in the list.
export default function Combobox({ value, onChange, options, placeholder, newLabel = 'Add' }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const ref = useRef(null)

  const q = value.trim().toLowerCase()
  const matches = useMemo(() => {
    const m = q ? options.filter((o) => o.toLowerCase().includes(q)) : options
    return m.slice(0, 60)
  }, [options, q])
  const exact = options.some((o) => o.toLowerCase() === q)
  const canAdd = q && !exact
  const total = matches.length + (canAdd ? 1 : 0)

  const choose = (v) => { onChange(v); setOpen(false) }
  const onKey = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setActive((a) => Math.min(a + 1, total - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    else if (e.key === 'Enter' && open) {
      e.preventDefault()
      if (active < matches.length) choose(matches[active]); else if (canAdd) choose(value.trim())
    } else if (e.key === 'Escape') setOpen(false)
  }

  return (
    <div className="dd-combo" ref={ref}>
      <input className="form-control form-control-sm" value={value} placeholder={placeholder} autoComplete="off"
        onChange={(e) => { onChange(e.target.value); setOpen(true); setActive(0) }}
        onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 120)} onKeyDown={onKey} />
      <i className="mdi mdi-chevron-down dd-combo-caret" />
      {open && total > 0 && (
        <div className="dd-combo-list">
          {matches.map((o, i) => (
            <div key={o} className={'dd-combo-item' + (i === active ? ' active' : '')} onMouseDown={() => choose(o)} onMouseEnter={() => setActive(i)}>{o}</div>
          ))}
          {canAdd && (
            <div className={'dd-combo-item dd-combo-new' + (active === matches.length ? ' active' : '')}
              onMouseDown={() => choose(value.trim())} onMouseEnter={() => setActive(matches.length)}>
              <i className="mdi mdi-plus me-1" />{newLabel} “{value.trim()}” as new
            </div>
          )}
        </div>
      )}
    </div>
  )
}
