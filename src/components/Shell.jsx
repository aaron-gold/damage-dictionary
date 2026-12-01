import React, { useState, useMemo } from 'react'
import { useFleet, useData } from '../App'
import { SEV } from '../constants'
import FilterBar from './FilterBar'
import Overview from './Overview'
import Location from './Location'
import DamageLines from './DamageLines'
import CarParts from './CarParts'
import Browse from './Browse'
import Coverage from './Coverage'
import PDV from './PDV'
import Lightbox from './Lightbox'
import FeedbackModal from './FeedbackModal'
import ExportModal from './ExportModal'
import TabErrorBoundary from './TabErrorBoundary'

const NAV = [
  { id: 'overview',  label: 'Overview',      icon: 'mdi-view-grid-outline' },
  { id: 'location',  label: 'Location',       icon: 'mdi-map-marker-outline' },
  { id: 'lines',     label: 'Damage Lines',   icon: 'mdi-format-list-bulleted' },
  { id: 'parts',     label: 'Car Parts',      icon: 'mdi-car-wrench' },
  { id: 'browse',    label: 'Browse',         icon: 'mdi-image-multiple-outline' },
  { id: 'coverage',  label: 'Coverage',       icon: 'mdi-clipboard-alert-outline' },
]

const TAB_TITLES = {
  overview: 'Overview', location: 'Location', lines: 'Damage Lines',
  parts: 'Car Parts', browse: 'Browse Catalog', coverage: 'Coverage & Links',
}

export default function Shell() {
  const { brand, fleet } = useFleet()
  const { data, error, loading } = useData()

  const [tab, setTab]           = useState('overview')
  const [activePart, setActivePart] = useState(null)
  const [lightbox, setLightbox] = useState(null)
  const [showFeedback, setShowFeedback] = useState(false)
  const [showExport, setShowExport]     = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('dd_dark') === 'true' } catch { return false }
  })
  const [filters, setFilters] = useState({
    search: '', sevs: new Set(), withExamples: false, category: '', detection: '',
  })

  // Apply dark mode
  React.useEffect(() => {
    document.documentElement.setAttribute('data-bs-theme', darkMode ? 'dark' : 'light')
    document.body.classList.toggle('dark-mode', darkMode)
    try { localStorage.setItem('dd_dark', darkMode) } catch {}
  }, [darkMode])

  // Filter data
  const filtered = useMemo(() => {
    if (!data) return []
    let r = data
    if (filters.sevs.size)      r = r.filter(d => filters.sevs.has(d.sev))
    if (filters.withExamples)   r = r.filter(d => d.images.damaged.length > 0)
    if (filters.category)       r = r.filter(d => d.category === filters.category)
    if (filters.search) {
      const q = filters.search.toLowerCase()
      r = r.filter(d =>
        d.carPart.toLowerCase().includes(q) ||
        d.detection.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q)
      )
    }
    return r
  }, [data, filters])

  function openLightbox(images, startIdx, label) {
    setLightbox({ images, startIdx, label })
  }

  // Opens the PDV slide-in panel over the current tab (no tab switch)
  function onSelectPart(partName, detection = null) {
    setActivePart({ part: partName, det: detection })
  }

  const pdvRows = useMemo(
    () => (activePart && data ? data.filter(d => d.carPart === activePart.part) : []),
    [data, activePart]
  )

  function onSetSevFilter(sev) {
    setFilters(f => ({ ...f, sevs: new Set([sev]) }))
    setTab('lines')
  }

  // Sidebar color from brand
  const sidebarStyle = { background: brand.sidebarColor }

  const totalVisible = filtered.length

  return (
    <div className="d-flex dd-shell">

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <div className="dd-sidebar" style={sidebarStyle}>
        {/* Logo */}
        <div className="p-3 pb-2 border-bottom dd-sidebar-section">
          {brand.logoSvg
            ? <div dangerouslySetInnerHTML={{ __html: brand.logoSvg }} />
            : <svg width="80" height="18" viewBox="0 0 120 24"><text y="18" fontFamily="sans-serif" fontWeight="800" fontSize="18" fill="white" letterSpacing="4">UVEYE</text></svg>
          }
          <div style={{ color: '#fff', fontSize: 10, opacity: .45, marginTop: 3, letterSpacing: '.8px', textTransform: 'uppercase' }}>
            Damage Dictionary
          </div>
        </div>

        {/* Nav */}
        <ul className="list-unstyled flex-fill py-2 mb-0">
          {NAV.map(n => (
            <li key={n.id}>
              <button
                onClick={() => setTab(n.id)}
                className={'dd-nav-btn' + (tab === n.id ? ' active' : '')}
              >
                <i className={`mdi ${n.icon}`} />
                {n.label}
              </button>
            </li>
          ))}
        </ul>

        {/* Footer */}
        <div className="border-top py-2 dd-sidebar-section">
          <button onClick={() => setDarkMode(d => !d)}
            className="dd-nav-btn sm">
            <i className={`mdi ${darkMode ? 'mdi-weather-sunny' : 'mdi-moon-waning-crescent'}`} />
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
          <button onClick={() => setShowFeedback(true)}
            className="dd-nav-btn sm">
            <i className="mdi mdi-message-plus-outline" />
            Submit feedback
          </button>
          <div style={{ borderTop: '1px solid rgba(255,255,255,.08)', margin: '6px 12px 4px' }} />
          <div style={{ padding: '4px 12px 4px', fontSize: 10, color: 'rgba(255,255,255,.35)', textTransform: 'uppercase', letterSpacing: '.8px' }}>Fleet links</div>
          {[['mvt','MVT'],['walmart','Walmart'],['amazon','Amazon']].map(([id,name]) =>
            <button key={id}
              onClick={() => { navigator.clipboard.writeText(window.location.origin + window.location.pathname + '#/fleet/' + id); alert('Link copied: #/fleet/' + id) }}
              className="dd-nav-btn xs">
              <i className="mdi mdi-link-variant" />
              {name}
            </button>
          )}
        </div>
      </div>

      {/* ── Main ────────────────────────────────────────────────── */}
      <div className="d-flex flex-column flex-fill" style={{ minHeight: '100vh', overflow: 'hidden' }}>

        {/* Topbar */}
        <div className="d-flex align-items-center justify-content-between dd-topbar">
          <div>
            <div className="dd-topbar-title">{TAB_TITLES[tab]}</div>
            <div className="dd-topbar-sub">{totalVisible} damage types</div>
          </div>
          <button onClick={() => setShowExport(true)}
            className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
            <i className="mdi mdi-download" />
            Export
          </button>
        </div>

        {/* Filter bar */}
        <FilterBar data={data} filters={filters} setFilters={setFilters} totalVisible={totalVisible} />

        {/* Content */}
        <div className="flex-fill overflow-auto px-4 py-3">
          {loading && (
            <div className="d-flex align-items-center justify-content-center" style={{ height: 300 }}>
              <div className="spinner-border text-primary me-3" />
              <span className="text-muted">Loading damage catalog…</span>
            </div>
          )}
          {error && (
            <div className="alert alert-danger mt-3">
              <i className="mdi mdi-alert-circle me-2" />
              Failed to load catalog: {error}
            </div>
          )}
          {data && (
            <TabErrorBoundary key={tab}>
              {tab === 'overview'  && <Overview  data={filtered} fleet={fleet} onSetSevFilter={onSetSevFilter} />}
              {tab === 'location'  && <Location  data={filtered} fleet={fleet} onSelectPart={onSelectPart} />}
              {tab === 'lines'     && <DamageLines data={filtered} fleet={fleet} onSelectPart={onSelectPart} />}
              {tab === 'parts'     && <CarParts  data={filtered} fleet={fleet} onSelectPart={onSelectPart} />}
              {tab === 'browse'    && <Browse    data={filtered} fleet={fleet} onSelectPart={onSelectPart} onOpenLightbox={openLightbox} />}
              {tab === 'coverage'  && <Coverage  data={data} />}
            </TabErrorBoundary>
          )}
        </div>
      </div>

      {/* ── PDV slide-in panel ──────────────────────────────────── */}
      {activePart && pdvRows.length > 0 && (
        <>
          <div className="pdv-backdrop" onClick={() => setActivePart(null)} />
          <aside className="pdv-panel" role="dialog" aria-label={activePart.part}>
            <PDV
              key={activePart.part + '|' + (activePart.det || '')}
              rows={pdvRows}
              partName={activePart.part}
              initialDet={activePart.det}
              fleet={fleet}
              onClose={() => setActivePart(null)}
              onOpenLightbox={openLightbox}
            />
          </aside>
        </>
      )}

      {/* ── Overlays ────────────────────────────────────────────── */}
      {showExport  && <ExportModal  data={filtered} onClose={() => setShowExport(false)} />}
      {lightbox    && <Lightbox {...lightbox} onClose={() => setLightbox(null)} />}
      {showFeedback && <FeedbackModal data={data} onClose={() => setShowFeedback(false)} onLineAdded={line => {
        try {
          const existing = JSON.parse(localStorage.getItem('dd_local_entries') || '[]')
          localStorage.setItem('dd_local_entries', JSON.stringify([...existing, line]))
        } catch {}
        setShowFeedback(false)
      }} />}
    </div>
  )
}
// shareable links added via sidebar — no changes needed, links are /#/fleet/mvt etc
