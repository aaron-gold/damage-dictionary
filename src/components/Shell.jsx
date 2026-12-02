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
import EditBar from './EditBar'
import { EditContext, useProposals } from '../edit'
import ExportModal from './ExportModal'
import TabErrorBoundary from './TabErrorBoundary'
import Intro from './Intro'
import { tierNum } from './DotBadge'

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
  const { data: rawData, error, loading } = useData()
  // edit mode: proposed severity changes + new lines, layered over the catalog
  const edit = useProposals(fleet, fleet ? brand.name : 'General')
  const data = useMemo(() => (rawData ? edit.apply(rawData) : rawData), [rawData, edit.apply])

  const [tab, setTab]           = useState('overview')
  const [activePart, setActivePart] = useState(null)
  const [lightbox, setLightbox] = useState(null)
  const [showExport, setShowExport]     = useState(false)
  const [showIntro, setShowIntro]       = useState(() => {
    try { return localStorage.getItem('dd_intro_seen') !== '1' } catch { return true }
  })
  const closeIntro = () => {
    setShowIntro(false)
    try { localStorage.setItem('dd_intro_seen', '1') } catch {}
  }
  const [darkMode, setDarkMode] = useState(() => {
    try { return localStorage.getItem('dd_dark') === 'true' } catch { return false }
  })
  const [filters, setFilters] = useState({
    search: '', sevs: new Set(), dot: '', withExamples: false, category: '', detection: '',
  })

  // Customer view: tint page + cards from the brand colour so they match the sidebar
  React.useEffect(() => {
    const r = document.documentElement
    if (fleet) { r.setAttribute('data-fleet', fleet); r.style.setProperty('--lb-brand', brand.sidebarColor) }
    else { r.removeAttribute('data-fleet'); r.style.removeProperty('--lb-brand') }
    return () => { r.removeAttribute('data-fleet'); r.style.removeProperty('--lb-brand') }
  }, [fleet, brand])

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
    if (filters.dot)            r = r.filter(d => tierNum(d.dot?.regTier) === +filters.dot)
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
    <EditContext.Provider value={edit}>
    <div className="d-flex dd-shell">

      {/* ── Sidebar ─────────────────────────────────────────────── */}
      <div className="dd-sidebar" style={sidebarStyle}>
        {/* Logo */}
        <div className="p-3 pb-2 border-bottom dd-sidebar-section">
          {brand.logoImg
            ? <img className="dd-brand-logo" src={import.meta.env.BASE_URL + brand.logoImg} alt="UVeye" />
            : <div dangerouslySetInnerHTML={{ __html: brand.logoSvg }} />
          }
          <div style={{ color: '#fff', fontSize: 10, opacity: .45, marginTop: 3, letterSpacing: '.8px', textTransform: 'uppercase' }}>
            Damage Dictionary
          </div>
          {brand.logoSvg && !brand.logoImg && (
            <div className="d-flex align-items-center gap-2" style={{ marginTop: 8, opacity: .9 }}>
              <span style={{ color: '#fff', fontSize: 9, letterSpacing: '.8px', textTransform: 'uppercase' }}>Powered by</span>
              <img className="dd-brand-logo" style={{ width: 62 }} src={import.meta.env.BASE_URL + 'brand/uveye-wordmark-light.svg'} alt="UVeye" />
            </div>
          )}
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

        <div className="px-0 pb-2">
          <button onClick={() => setShowIntro(true)} className="dd-nav-btn sm" style={{ color: 'rgba(255,255,255,.8)' }}>
            <i className="mdi mdi-help-circle-outline" />
            About this tool
          </button>
        </div>

        {/* Footer */}
        <div className="border-top py-2 dd-sidebar-section">
          <button onClick={() => setDarkMode(d => !d)}
            className="dd-nav-btn sm">
            <i className={`mdi ${darkMode ? 'mdi-weather-sunny' : 'mdi-moon-waning-crescent'}`} />
            {darkMode ? 'Light mode' : 'Dark mode'}
          </button>
          {/* share links are internal-only: a customer view must not show other customers */}
          {!fleet && (
            <>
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
            </>
          )}
        </div>
      </div>

      {/* ── Main ────────────────────────────────────────────────── */}
      <div className="d-flex flex-column flex-fill" style={{ minHeight: '100vh', overflow: 'hidden' }}>

        {/* Topbar */}
        <div className="d-flex align-items-center justify-content-between dd-topbar">
          <div>
            <div className="dd-topbar-title">{TAB_TITLES[tab]}</div>
            <div className="dd-topbar-sub">{totalVisible} damage types{tab !== 'overview' && <span className="dd-hint ms-2"><i className="mdi mdi-gesture-tap me-1" />Click any item to open its detail panel</span>}</div>
          </div>
          <div className="d-flex align-items-center gap-3">
            <div className="form-check form-switch m-0 d-flex align-items-center gap-2" title="Propose severity changes and add damage lines">
              <input className="form-check-input m-0" type="checkbox" role="switch" id="edit-mode-switch" checked={edit.editMode} onChange={e => edit.setEditMode(e.target.checked)} />
              <label className="form-check-label small fw-semibold text-nowrap" htmlFor="edit-mode-switch" style={{ cursor: 'pointer' }}>
                <i className="mdi mdi-pencil-outline me-1" />Edit mode
              </label>
            </div>
            <button onClick={() => setShowExport(true)}
              className="btn btn-sm btn-outline-secondary d-flex align-items-center gap-1">
              <i className="mdi mdi-download" />
              Export
            </button>
          </div>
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
          {data && edit.editMode && (
            <div className="alert alert-primary d-flex align-items-center gap-2 flex-wrap py-2 mb-3">
              <i className="mdi mdi-pencil-circle fs-5" />
              <div className="flex-fill small">
                <b>Edit mode is on.</b>{' '}<span className="badge bg-primary text-white me-1">{edit.isGeneral ? 'Changes apply to ALL customers' : `Changes apply to ${brand.name} only`}</span>
                {['lines', 'parts', 'coverage'].includes(tab)
                  ? 'Click a severity (1, 2, 3) to propose a change, or add a line.'
                  : 'Open one of these tabs to edit:'}
              </div>
              {!['lines', 'parts', 'coverage'].includes(tab) && (
                <>
                  <button className="btn btn-sm btn-primary" onClick={() => setTab('lines')}>Damage Lines</button>
                  <button className="btn btn-sm btn-outline-primary" onClick={() => setTab('parts')}>Car Parts</button>
                  <button className="btn btn-sm btn-outline-primary" onClick={() => setTab('coverage')}>Coverage</button>
                </>
              )}
            </div>
          )}
          {data && tab === 'overview' && (
            <div className="card mb-3 border-start border-primary border-4">
              <div className="card-body py-3 d-flex align-items-center gap-3 flex-wrap">
                <i className="mdi mdi-view-split-vertical text-primary fs-3" />
                <div className="flex-fill" style={{ minWidth: 240 }}>
                  <div className="fw-semibold">Open any part to see the full picture</div>
                  <div className="small text-muted">Click a part or damage line and a detail panel slides in with healthy vs damaged photos, why it matters and what to do at the yard.</div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={() => setTab('location')}><i className="mdi mdi-map-marker-outline me-1" />Pick from the diagram</button>
                <button className="btn btn-outline-secondary btn-sm" onClick={() => setTab('lines')}>Browse damage lines</button>
              </div>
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
          {edit.editMode && <div style={{ height: 96 }} />}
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
      {showIntro   && <Intro onClose={closeIntro} onStart={() => { closeIntro(); setTab('location') }} />}
      {showExport  && <ExportModal  data={filtered} fleet={fleet} onClose={() => setShowExport(false)} />}
      {lightbox    && <Lightbox {...lightbox} onClose={() => setLightbox(null)} />}
      <EditBar />
    </div>
    </EditContext.Provider>
  )
}
// shareable links added via sidebar — no changes needed, links are /#/fleet/mvt etc
