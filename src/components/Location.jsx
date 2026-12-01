import React, { useState, useMemo, useRef, useLayoutEffect } from 'react'
import { imgUrl } from '../constants'
import { MAPS, VEHICLE_FILTER, baseId, rowMatches } from '../zoneMap'
import SevBadge from './SevBadge'

// Precise per-part outlines + matching drawings live in src/layout/assets/diagrams
import truckSidesSvg from '../layout/assets/diagrams/truck-unified.svg?raw'
import truckTopSvg from '../layout/assets/diagrams/truck-top-bottom.svg?raw'
import trailerSidesSvg from '../layout/assets/diagrams/unified-trailer.svg?raw'
import trailerTopSvg from '../layout/assets/diagrams/trailer-top-bottom.svg?raw'
import truckSidesPng from '../layout/assets/diagrams/truck-sides.png'
import truckTopPng from '../layout/assets/diagrams/truck-top-bottom.png'
import trailerSidesPng from '../layout/assets/diagrams/unified-trailer.png'
import trailerTopPng from '../layout/assets/diagrams/trailer-top-bottom.png'

const DRAWINGS = {
  tractor: { sides: { svg: truckSidesSvg, png: truckSidesPng }, topbottom: { svg: truckTopSvg, png: truckTopPng } },
  trailer: { sides: { svg: trailerSidesSvg, png: trailerSidesPng }, topbottom: { svg: trailerTopSvg, png: trailerTopPng } },
}

// Parse <path>/<circle> shapes (id + geometry) and the viewBox out of an SVG string
function parseSvg(svg) {
  const vb = (svg.match(/viewBox="([\d.\s-]+)"/)?.[1] || '0 0 100 100').split(/\s+/).map(Number)
  const shapes = []
  for (const m of svg.matchAll(/<(path|circle)\b([^>]*?)\/?>/g)) {
    const attrs = m[2]
    const id = attrs.match(/\bid="([^"]+)"/)?.[1]
    if (!id) continue
    if (m[1] === 'path') shapes.push({ id, tag: 'path', d: attrs.match(/\bd="([^"]+)"/)?.[1] })
    else shapes.push({ id, tag: 'circle', cx: +attrs.match(/\bcx="([\d.]+)"/)?.[1], cy: +attrs.match(/\bcy="([\d.]+)"/)?.[1], r: +attrs.match(/\br="([\d.]+)"/)?.[1] })
  }
  return { viewBox: vb, shapes }
}

const SEV_ORDER = ['SEV 1', 'SEV 2', 'SEV 3']
const worstOf = (rows) => SEV_ORDER.find((s) => rows.some((r) => r.sev === s)) || 'SEV 3'
const SEV_FILL = { 'SEV 1': '233,107,86', 'SEV 2': '247,201,72', 'SEV 3': '112,112,113' }

export default function Location({ data, fleet, onSelectPart }) {
  const [vehicle, setVehicle] = useState('tractor')
  const [view, setView] = useState('sides') // 'sides' | 'topbottom'
  const [selShape, setSelShape] = useState(null)
  const [selPart, setSelPart] = useState(null)
  const [hover, setHover] = useState(null)
  const [boxes, setBoxes] = useState({})
  const svgRef = useRef(null)

  const { svg, png } = DRAWINGS[vehicle][view]
  const map = MAPS[vehicle][view]
  const parsed = useMemo(() => parseSvg(svg), [svg])
  const vehicleRows = useMemo(() => data.filter((r) => VEHICLE_FILTER[vehicle](r.vehicle)), [data, vehicle])

  // rows that belong to each shape id
  const shapeRows = useMemo(() => {
    const out = {}
    for (const sh of parsed.shapes) {
      const cfg = map[baseId(sh.id)]
      out[sh.id] = cfg ? vehicleRows.filter((r) => rowMatches(cfg, sh.id, r)) : []
    }
    return out
  }, [parsed, map, vehicleRows])

  // measure every live shape: centre for the count badge, area for stacking order
  const liveKey = parsed.shapes.filter((s) => shapeRows[s.id].length).map((s) => s.id).join('|')
  useLayoutEffect(() => {
    const root = svgRef.current
    if (!root) return
    const next = {}
    for (const sh of parsed.shapes) {
      const el = root.querySelector(`[data-sid="${CSS.escape(sh.id)}"]`)
      if (!el) continue
      const b = el.getBBox()
      next[sh.id] = { cx: b.x + b.width / 2, cy: b.y + b.height / 2, area: b.width * b.height }
    }
    setBoxes(next)
  }, [parsed, liveKey])

  // bigger shapes first so small parts (mirrors, handles) sit on top and stay clickable
  const ordered = useMemo(
    () => [...parsed.shapes].sort((a, b) => (boxes[b.id]?.area || 0) - (boxes[a.id]?.area || 0)),
    [parsed, boxes]
  )

  // part groups for the selected shape
  const selRows = selShape ? shapeRows[selShape] || [] : []
  const partGroups = useMemo(() => {
    const g = {}
    for (const r of selRows) (g[r.carPart] = g[r.carPart] || []).push(r)
    return Object.entries(g)
      .map(([name, rows]) => ({ name, rows, worst: worstOf(rows), photos: rows.reduce((s, r) => s + r.images.damaged.length, 0) }))
      .sort((a, b) => SEV_ORDER.indexOf(a.worst) - SEV_ORDER.indexOf(b.worst) || a.name.localeCompare(b.name))
  }, [selRows])

  // catalog parts for this vehicle that no outline on either view covers
  const unmapped = useMemo(() => {
    const maps = [MAPS[vehicle].sides, MAPS[vehicle].topbottom]
    // a part counts as covered if any shape on either view would light up for it
    const rows = vehicleRows.filter((r) => !maps.some((m) => Object.entries(m).some(([id, c]) => rowMatches(c, id, r))))
    const g = {}
    for (const r of rows) (g[r.carPart] = g[r.carPart] || []).push(r)
    return Object.entries(g).sort(([a], [b]) => a.localeCompare(b))
  }, [vehicleRows, vehicle])

  const selPartRows = selPart ? selRows.filter((r) => r.carPart === selPart) : []
  const selLabel = selShape ? map[baseId(selShape)]?.label : null
  const liveShapes = parsed.shapes.filter((s) => shapeRows[s.id].length)

  const reset = () => { setSelShape(null); setSelPart(null) }
  const pickShape = (id) => { if (selShape === id) reset(); else { setSelShape(id); setSelPart(null) } }

  return (
    <div className="dashboard-container">
      <div className="d-flex align-items-center gap-3 mb-3 mt-2 flex-wrap">
        <div className="d-flex gap-2">
          {['tractor', 'trailer'].map((v) => (
            <button key={v} className={'btn btn-sm ' + (vehicle === v ? 'btn-primary' : 'btn-outline-secondary')}
              onClick={() => { setVehicle(v); reset() }}>
              <i className={'mdi ' + (v === 'tractor' ? 'mdi-truck-fast-outline' : 'mdi-truck-trailer') + ' me-1'} />
              {v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
        <div className="vr" />
        <div className="btn-group btn-group-sm">
          <button className={'btn ' + (view === 'sides' ? 'btn-secondary' : 'btn-outline-secondary')} onClick={() => { setView('sides'); reset() }}>
            <i className="mdi mdi-axis-arrow me-1" />Sides
          </button>
          <button className={'btn ' + (view === 'topbottom' ? 'btn-secondary' : 'btn-outline-secondary')} onClick={() => { setView('topbottom'); reset() }}>
            <i className="mdi mdi-layers-triple me-1" />Top &amp; Under
          </button>
        </div>
        {view === 'topbottom' && (
          <div className="small text-muted d-flex align-items-center gap-1">
            <i className="mdi mdi-information-outline" />Top half = roof view · Bottom half = underbody
          </div>
        )}
        <div className="ms-auto small text-muted d-flex align-items-center gap-2">
          <span className="d-inline-block rounded" style={{ width: 12, height: 12, background: 'rgba(233,107,86,.5)' }} />SEV 1
          <span className="d-inline-block rounded" style={{ width: 12, height: 12, background: 'rgba(247,201,72,.6)' }} />SEV 2
          <span className="d-inline-block rounded" style={{ width: 12, height: 12, background: 'rgba(112,112,113,.4)' }} />SEV 3
        </div>
      </div>

      <div className="row g-3">
        <div className="col-12 col-xl-8">
          <div className="card shadow-sm">
            <div className="card-body p-3">
              <div style={{ position: 'relative', width: view === 'topbottom' ? '60%' : '100%', margin: '0 auto', lineHeight: 0 }}>
                <img src={png} alt={vehicle + ' diagram'} className="truck-diagram" style={{ width: '100%', display: 'block' }} />
                <svg ref={svgRef} viewBox={parsed.viewBox.join(' ')} className="part-map"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
                  {ordered.map((sh) => {
                    const rows = shapeRows[sh.id]
                    const live = rows.length > 0
                    const sel = selShape === sh.id
                    const rgb = SEV_FILL[worstOf(rows)]
                    const hot = hover === sh.id
                    // invisible until hovered; the selected part stays highlighted
                    const props = {
                      'data-sid': sh.id,
                      fill: sel ? 'rgba(92,100,238,.4)' : hot ? `rgba(${rgb},.4)` : 'transparent',
                      stroke: sel ? '#5c64ee' : hot ? `rgba(${rgb},.95)` : 'none',
                      strokeWidth: sel ? 2.5 : 1.5,
                      vectorEffect: 'non-scaling-stroke',
                      style: { pointerEvents: live ? 'all' : 'none', cursor: live ? 'pointer' : 'default', transition: 'fill .12s' },
                      onClick: live ? () => pickShape(sh.id) : undefined,
                      onMouseEnter: live ? () => setHover(sh.id) : undefined,
                      onMouseLeave: live ? () => setHover(null) : undefined,
                    }
                    const title = live ? <title>{map[baseId(sh.id)].label} · {rows.length} detection{rows.length !== 1 ? 's' : ''}</title> : null
                    return sh.tag === 'circle'
                      ? <circle key={sh.id} cx={sh.cx} cy={sh.cy} r={sh.r} {...props}>{title}</circle>
                      : <path key={sh.id} d={sh.d} {...props}>{title}</path>
                  })}
                </svg>
              </div>
              <div className="small text-muted mt-2">
                {liveShapes.length} outlined part{liveShapes.length !== 1 ? 's' : ''} with detections · click an outline to see its parts
              </div>
            </div>
          </div>
        </div>

        <div className="col-12 col-xl-4">
          <div className="card shadow-sm h-100">
            <div className="card-body p-0" style={{ minHeight: 300 }}>
              <div className="d-flex align-items-center px-3 py-2 border-bottom">
                {selPart && (
                  <button className="btn btn-sm btn-link p-0 me-2" onClick={() => setSelPart(null)}><i className="mdi mdi-arrow-left" /></button>
                )}
                <div className="fw-semibold small flex-fill">{selPart || selLabel || 'Select a part on the diagram'}</div>
                {selShape && !selPart && (
                  <button className="btn btn-sm btn-link text-muted p-0" onClick={reset}><i className="mdi mdi-close" /></button>
                )}
              </div>
              <div style={{ maxHeight: 520, overflowY: 'auto' }}>
                {selPart && selPartRows.length > 0 ? selPartRows.map((row, i) => {
                  const thumb = row.images.damaged[0] || row.images.healthy[0]
                  const t1 = row.dot?.regTier?.includes('1')
                  const t2 = row.dot?.regTier?.includes('2')
                  return (
                    <div key={i} className="d-flex align-items-center gap-2 px-3 py-2 border-bottom" style={{ cursor: 'pointer' }}
                      onClick={() => onSelectPart(row.carPart, row.detection)}>
                      <div style={{ width: 44, height: 30, borderRadius: 3, overflow: 'hidden', background: 'var(--bs-gray-200)', flexShrink: 0 }}>
                        {thumb && <img className="dd-photo" src={imgUrl(thumb.path)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />}
                      </div>
                      <div className="flex-fill small">
                        <div className="fw-semibold text-truncate">{row.detection}</div>
                        {row.images.damaged.length > 0 && <div className="text-primary" style={{ fontSize: 10 }}>{row.images.damaged.length} photo{row.images.damaged.length !== 1 ? 's' : ''}</div>}
                      </div>
                      {(t1 || t2) && <span className={'badge border small bg-' + (t1 ? 'danger' : 'warning') + '-subtle text-' + (t1 ? 'danger' : 'warning') + '-emphasis'}>{t1 ? 'OOS' : 'Viol'}</span>}
                      <SevBadge sev={row.sev} fleet={fleet} />
                      <i className="mdi mdi-open-in-new text-muted ms-1" />
                    </div>
                  )
                })
                : selShape ? partGroups.map((p) => {
                  const sc = p.worst === 'SEV 1' ? 'danger' : p.worst === 'SEV 2' ? 'warning' : 'secondary'
                  return (
                    <div key={p.name} className="d-flex align-items-center gap-2 px-3 py-2 border-bottom" style={{ cursor: 'pointer' }} onClick={() => setSelPart(p.name)}>
                      <div className={'rounded-circle flex-shrink-0 d-flex align-items-center justify-content-center border bg-' + sc + '-subtle border-' + sc + '-subtle'} style={{ width: 28, height: 28 }}>
                        <i className={'mdi mdi-wrench text-' + sc} style={{ fontSize: 13 }} />
                      </div>
                      <div className="flex-fill small">
                        <div className="fw-semibold text-truncate">{p.name}</div>
                        <div className="text-muted" style={{ fontSize: 10 }}>{p.rows.length} detection{p.rows.length !== 1 ? 's' : ''}{p.photos ? ' · ' + p.photos + ' photo' + (p.photos !== 1 ? 's' : '') : ''}</div>
                      </div>
                      <span className={'badge border small bg-' + sc + '-subtle text-' + sc + '-emphasis'}>{p.worst}</span>
                      <i className="mdi mdi-chevron-right text-muted" />
                    </div>
                  )
                })
                : (
                  <>
                    <div className="px-3 py-3 small text-muted">Click any outlined part on the diagram to see its damage types.</div>
                    {unmapped.length > 0 && (
                      <>
                        <div className="px-3 py-2 small fw-semibold text-muted border-top border-bottom bg-body-tertiary" style={{ letterSpacing: '.5px' }}>
                          NOT ON THE DIAGRAM ({unmapped.length})
                        </div>
                        {unmapped.map(([name, rows]) => (
                          <div key={name} className="d-flex align-items-center gap-2 px-3 py-2 border-bottom small" style={{ cursor: 'pointer' }} onClick={() => onSelectPart(name)}>
                            <span className="flex-fill text-truncate">{name}</span>
                            <span className="text-muted">{rows.length}</span>
                            <i className="mdi mdi-open-in-new text-muted" />
                          </div>
                        ))}
                      </>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
