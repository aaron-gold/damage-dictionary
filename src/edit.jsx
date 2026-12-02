import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react'

// ══ Edit mode: proposed changes layered over the catalog ═════════════════════
// SCOPE
//   General view     edits are stored as "general" and apply to EVERY view.
//   Customer view    edits are stored for that customer only; they sit on top of
//                    the general edits and never leak into any other customer.
// Nothing changes the shared catalog. For now this lives in the browser (proper
// storage and user management come later); it leaves the browser only when the
// user copies / downloads / sends it.

export const EditContext = createContext(null)
export const useEdit = () => useContext(EditContext)

const EMPTY = { sev: {}, lines: [], links: {}, images: {} }
const keyFor = (scope) => 'dd_proposals:' + scope

function load(scope) {
  try {
    const v = JSON.parse(localStorage.getItem(keyFor(scope)) || 'null')
    return v ? { ...EMPTY, ...v } : EMPTY
  } catch { return EMPTY }
}

// a proposed line becomes a catalog-shaped row so every tab can render it
const toRow = (l, own) => ({
  id: l.id, carPart: l.carPart, detection: l.detection, sev: l.sev,
  category: l.category || '', vehicle: l.vehicle || 'Both', area: '', orientation: '', impact: '',
  images: { damaged: [], healthy: [] },
  scanLinks: l.link ? [{ url: l.link, scanner: '', isGoodExample: true, _own: own }] : [],
  dot: null, _new: own, _added: true, _note: l.note || '',
})

export function useProposals(fleetKey, customerName) {
  const scope = fleetKey || 'general'
  const [own, setOwn] = useState(() => load(scope))
  const [general, setGeneral] = useState(() => (fleetKey ? load('general') : EMPTY))
  const [editMode, setEditMode] = useState(false)

  // switching customer: reload that scope's edits and leave edit mode (never edit the wrong customer by accident)
  useEffect(() => { setOwn(load(scope)); setGeneral(fleetKey ? load('general') : EMPTY); setEditMode(false) }, [scope, fleetKey])
  useEffect(() => {
    try { localStorage.setItem(keyFor(scope), JSON.stringify(own)) } catch (e) { /* quota: keep in memory */ }
  }, [scope, own])

  const changeSev = useCallback((row, to) => {
    setOwn((s) => {
      if (row._new) return { ...s, lines: s.lines.map((l) => (l.id === row.id ? { ...l, sev: to } : l)) }
      const from = row._origSev || row.sev
      const sev = { ...s.sev }
      if (to === from) delete sev[row.id]
      else sev[row.id] = { from, to, note: sev[row.id]?.note || '', carPart: row.carPart, detection: row.detection, vehicle: row.vehicle }
      return { ...s, sev }
    })
  }, [])

  const setNote = useCallback((row, note) => {
    setOwn((s) => {
      if (row._new) return { ...s, lines: s.lines.map((l) => (l.id === row.id ? { ...l, note } : l)) }
      if (!s.sev[row.id]) return s
      return { ...s, sev: { ...s.sev, [row.id]: { ...s.sev[row.id], note } } }
    })
  }, [])

  const revertSev = useCallback((id) => setOwn((s) => { const sev = { ...s.sev }; delete sev[id]; return { ...s, sev } }), [])

  const addLine = useCallback((line) => {
    const entry = { ...line, id: 'new-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), ts: new Date().toISOString() }
    setOwn((s) => ({ ...s, lines: [...s.lines, entry] }))
    return entry.id
  }, [])
  const removeLine = useCallback((id) => setOwn((s) => ({ ...s, lines: s.lines.filter((l) => l.id !== id) })), [])

  const addLink = useCallback((rowId, url) => setOwn((s) => ({ ...s, links: { ...s.links, [rowId]: [...(s.links[rowId] || []), url] } })), [])
  const removeLink = useCallback((rowId, url) => setOwn((s) => ({ ...s, links: { ...s.links, [rowId]: (s.links[rowId] || []).filter((u) => u !== url) } })), [])

  const addImage = useCallback((rowId, kind, src) => setOwn((s) => {
    const cur = s.images[rowId] || { healthy: [], damaged: [] }
    return { ...s, images: { ...s.images, [rowId]: { ...cur, [kind]: [...cur[kind], src] } } }
  }), [])
  const removeImage = useCallback((kind, src) => setOwn((s) => {
    const images = {}
    for (const [id, v] of Object.entries(s.images)) images[id] = { ...v, [kind]: v[kind].filter((u) => u !== src) }
    return { ...s, images }
  }), [])

  const clear = useCallback(() => setOwn(EMPTY), [])

  // catalog → general layer (customer views only) → own layer
  const apply = useCallback((rows) => {
    const inherited = fleetKey ? general.lines.map((l) => toRow(l, false)) : []
    const mine = own.lines.map((l) => toRow(l, true))
    return [...rows, ...inherited, ...mine].map((r) => {
      let cur = r
      const g = fleetKey ? general.sev[r.id] : null
      if (g) cur = { ...cur, sev: g.to }                       // inherited: applied silently
      const p = own.sev[r.id]
      if (p) cur = { ...cur, _origSev: cur.sev, sev: p.to, _proposed: true, _note: p.note }

      const links = [
        ...((fleetKey ? general.links[r.id] : null) || []).map((url) => ({ url, scanner: '', isGoodExample: true, _own: false })),
        ...(own.links[r.id] || []).map((url) => ({ url, scanner: '', isGoodExample: true, _own: true })),
      ]
      if (links.length) cur = { ...cur, scanLinks: [...(cur.scanLinks || []), ...links] }

      const gi = fleetKey ? general.images[r.id] : null
      const oi = own.images[r.id]
      if (gi || oi) {
        const mk = (arr, mineFlag) => (arr || []).map((path) => ({ path, camera: 'Ground truth', det: '', gt: true, _own: mineFlag }))
        cur = {
          ...cur,
          images: {
            healthy: [...cur.images.healthy, ...mk(gi?.healthy, false), ...mk(oi?.healthy, true)],
            damaged: [...cur.images.damaged, ...mk(gi?.damaged, false), ...mk(oi?.damaged, true)],
          },
        }
      }
      return cur
    })
  }, [own, general, fleetKey])

  const sevList = Object.entries(own.sev).map(([id, v]) => ({ id, ...v }))
  const nLinks = Object.values(own.links).reduce((n, a) => n + a.length, 0)
  const nImages = Object.values(own.images).reduce((n, v) => n + v.healthy.length + v.damaged.length, 0)
  const count = sevList.length + own.lines.length + nLinks + nImages

  const scopeLabel = fleetKey ? `${customerName} only` : 'All customers'

  const summary = useCallback(() => {
    const out = ['Damage Dictionary: proposed changes', `Applies to: ${scopeLabel}`, `Sent ${new Date().toISOString()}`, '']
    if (sevList.length) {
      out.push(`SEVERITY CHANGES (${sevList.length})`)
      for (const p of sevList) out.push(`- ${p.carPart} · ${p.detection}: ${p.from} → ${p.to}${p.note ? `\n    Why: ${p.note}` : ''}`)
      out.push('')
    }
    if (own.lines.length) {
      out.push(`NEW DAMAGE LINES (${own.lines.length})`)
      for (const l of own.lines) out.push(`- ${l.carPart} · ${l.detection} [${l.vehicle || 'Both'}] ${l.sev}${l.link ? `\n    UVeye link: ${l.link}` : ''}${l.note ? `\n    Note: ${l.note}` : ''}`)
      out.push('')
    }
    if (nLinks) {
      out.push(`UVEYE LINKS ADDED (${nLinks})`)
      for (const [id, urls] of Object.entries(own.links)) for (const u of urls) out.push(`- ${id}: ${u}`)
      out.push('')
    }
    if (nImages) out.push(`GROUND TRUTH IMAGES ADDED: ${nImages} (included in the downloaded .json)`)
    return out.join('\n')
  }, [own, sevList, nLinks, nImages, scopeLabel])

  return useMemo(() => ({
    editMode, setEditMode, store: own, sevList, nLinks, nImages, count, scope, scopeLabel, isGeneral: !fleetKey,
    changeSev, setNote, revertSev, addLine, removeLine, addLink, removeLink, addImage, removeImage,
    clear, apply, summary, customer: customerName || 'General',
  }), [editMode, own, sevList, nLinks, nImages, count, scope, scopeLabel, fleetKey,
    changeSev, setNote, revertSev, addLine, removeLine, addLink, removeLink, addImage, removeImage, clear, apply, summary, customerName])
}
