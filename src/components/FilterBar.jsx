import React, { useMemo } from 'react'
import { DOT_TIERS, tierNum } from './DotBadge'

export default function FilterBar({ data, filters, setFilters, totalVisible }) {
  const sevCounts = useMemo(() => {
    if (!data) return {}
    return data.reduce((acc, r) => { acc[r.sev] = (acc[r.sev] || 0) + 1; return acc }, {})
  }, [data])

  const categories = useMemo(() => {
    if (!data) return []
    return [...new Set(data.map(r => r.category))].filter(Boolean).sort()
  }, [data])

  const dotCounts = useMemo(() => {
    if (!data) return {}
    return data.reduce((acc, r) => { const t = tierNum(r.dot?.regTier); if (t) acc[t] = (acc[t] || 0) + 1; return acc }, {})
  }, [data])

  const withExCount = useMemo(() => data?.filter(r => r.images.damaged.length > 0).length || 0, [data])

  function toggleSev(sev) {
    setFilters(f => {
      const s = new Set(f.sevs)
      s.has(sev) ? s.delete(sev) : s.add(sev)
      return { ...f, sevs: s }
    })
  }

  const sevDefs = [
    { sev: 'SEV 1', cls: 'danger' },
    { sev: 'SEV 2', cls: 'warning' },
    { sev: 'SEV 3', cls: 'secondary' },
  ]

  return (
    <div className="d-flex align-items-center gap-2 px-4 py-2 bg-body border-bottom flex-wrap">
      <input
        type="text"
        className="form-control form-control-sm"
        style={{ width: 180 }}
        placeholder="Search damage lines…"
        value={filters.search}
        onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
      />

      {sevDefs.map(({ sev, cls }) => (
        <button
          key={sev}
          onClick={() => toggleSev(sev)}
          className="btn btn-sm"
          style={{
            border: `1px solid var(--bs-${cls})`,
            color: filters.sevs.has(sev) ? '#fff' : `var(--bs-${cls})`,
            background: filters.sevs.has(sev) ? `var(--bs-${cls})` : `var(--bs-${cls}-bg-subtle, #fff)`,
            fontWeight: 600,
          }}
        >
          {sev} &nbsp;{sevCounts[sev] || 0}
        </button>
      ))}

      <select
        className="form-select form-select-sm"
        style={{ width: 170 }}
        value={filters.dot}
        onChange={e => setFilters(f => ({ ...f, dot: e.target.value }))}
        title="Filter by DOT status (the regulation), separate from severity"
      >
        <option value="">DOT status: all</option>
        {Object.entries(DOT_TIERS).map(([n, t]) => <option key={n} value={n}>{t.short} ({dotCounts[n] || 0})</option>)}
      </select>

      <select
        className="form-select form-select-sm"
        style={{ width: 140 }}
        value={filters.category}
        onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}
      >
        <option value="">Category</option>
        {categories.map(c => <option key={c} value={c}>{c}</option>)}
      </select>

      <button
        className={`btn btn-sm ms-auto ${filters.withExamples ? 'btn-primary' : 'btn-outline-secondary'}`}
        onClick={() => setFilters(f => ({ ...f, withExamples: !f.withExamples }))}
      >
        <i className="mdi mdi-image-outline me-1" />
        With examples &nbsp;
        <span className="badge bg-secondary-subtle text-secondary">{withExCount}</span>
      </button>
    </div>
  )
}
