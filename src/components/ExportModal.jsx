import React, { useState } from 'react'
import { FLEET_BRANDS } from '../constants'

const DEFAULT_BRAND = {
  id: 'default', name: 'UVeye', shortName: 'UVeye',
  color: '#1d2939', textColor: '#fff',
  logoSvg: `<svg width="80" height="30" viewBox="0 0 120 24"><text y="20" font-family="sans-serif" font-weight="800" font-size="18" fill="white" letter-spacing="4">UVEYE</text></svg>`,
  sub: 'Damage Dictionary',
}

function generateExport(brand, format, rows) {
  const now = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })

  if (format === 'csv') {
    const headers = ['Car Part','Detection','SEV','Category','Vehicle','DOT Tier','CFR Citation','OOS Trigger','Yard Action','Why Find It','Fleet Impact','CSA Points','Photos']
    const tierLabel = t => { if (!t) return ''; if (t.includes('1')) return 'DOT OOS'; if (t.includes('2')) return 'DOT Violation'; if (t.includes('3')) return 'State DOT'; return 'Commercial' }
    const lines = rows.map(r => [
      r.carPart, r.detection, r.sev, r.category, r.vehicle,
      tierLabel(r.dot?.regTier), r.dot?.cfr || '', r.dot?.oosTrigger || '',
      r.dot?.yardAction || '', r.dot?.whyFindIt || '', r.dot?.fleetImpact || '',
      r.dot?.csaPoints || '', r.images.damaged.length,
    ].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(','))
    const NL = '\n'
    const csv = [headers.map(h => '"' + h + '"').join(','), ...lines].join(NL)
    const blob = new Blob([csv], { type: 'text/csv' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${brand.id}-damage-dictionary-${Date.now()}.csv`
    a.click()
    return
  }

  if (format === 'json') {
    const blob = new Blob([JSON.stringify(rows, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${brand.id}-damage-dictionary-${Date.now()}.json`
    a.click()
    return
  }

  // PDF — open branded print view
  const tierLabel = t => { if (!t) return ''; if (t.includes('1')) return 'DOT OOS'; if (t.includes('2')) return 'DOT Violation'; if (t.includes('3')) return 'State DOT'; return 'Commercial' }
  const sevColor = s => s === 'SEV 1' ? '#dc2626' : s === 'SEV 2' ? '#d97706' : '#9ca3af'
  const sevBg    = s => s === 'SEV 1' ? '#fef2f2' : s === 'SEV 2' ? '#fffbeb' : '#f8f9fa'

  const rowsHtml = rows.map(r => {
    const dot = r.dot || {}
    const sc = sevColor(r.sev), sb = sevBg(r.sev)
    const tier = tierLabel(dot.regTier)
    const tc = tier === 'DOT OOS' ? '#dc2626' : tier === 'DOT Violation' ? '#d97706' : '#6b7280'
    return `<tr>
      <td style="font-weight:700;color:#111827">${r.carPart}</td>
      <td style="color:#374151">${r.detection}</td>
      <td><span style="background:${sb};color:${sc};border:1px solid ${sc};border-radius:4px;padding:2px 7px;font-size:11px;font-weight:700">${r.sev}</span></td>
      <td style="color:${tc};font-size:11px;font-weight:700">${tier}</td>
      <td style="font-size:11px;color:#374151">${(dot.yardAction || '').replace(/—.*/g, '').trim()}</td>
      <td style="font-size:11px;color:#374151">${dot.whyFindIt || ''}</td>
      <td style="font-size:11px;color:#6b7280">${dot.cfr || ''}</td>
    </tr>`
  }).join('')

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8">
<title>${brand.name} — Damage Dictionary</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;font-size:12px;color:#374151}
  .hdr{background:${brand.color};color:${brand.textColor};padding:20px 32px;display:flex;align-items:center;justify-content:space-between}
  .hdr-left{display:flex;align-items:center;gap:14px}
  .hdr-name{font-size:16px;font-weight:800}
  .hdr-sub{font-size:11px;opacity:.7;margin-top:3px}
  .hdr-uveye{font-size:11px;opacity:.6;text-align:right}
  .hdr-uveye strong{display:block;font-size:14px;font-weight:900;letter-spacing:4px;opacity:.9}
  .meta{padding:12px 32px;background:#f8fafc;border-bottom:1px solid #e2e8f0;display:flex;gap:32px;font-size:11.5px;color:#6b7280}
  .meta strong{color:#111827;font-weight:700}
  table{width:100%;border-collapse:collapse}
  thead th{background:#1e293b;color:#fff;padding:9px 10px;font-size:11px;font-weight:700;text-align:left;white-space:nowrap}
  tbody tr:nth-child(even){background:#f8fafc}
  tbody td{padding:7px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top;line-height:1.4}
  .footer{padding:12px 32px;border-top:1px solid #e2e8f0;font-size:10px;color:#94a3b8;text-align:center;margin-top:20px}
  @media print{@page{margin:.5in;size:landscape}.hdr{-webkit-print-color-adjust:exact;print-color-adjust:exact}thead{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
</style></head><body>
<div class="hdr">
  <div class="hdr-left">
    ${brand.logoSvg}
    <div><div class="hdr-name">${brand.name}</div><div class="hdr-sub">${brand.sub}</div></div>
  </div>
  <div class="hdr-uveye"><strong>UVEYE</strong>AI Vehicle Inspection</div>
</div>
<div class="meta">
  <span><strong>Report date:</strong> ${now}</span>
  <span><strong>Damage types:</strong> ${rows.length}</span>
  <span><strong>DOT-regulated:</strong> ${rows.filter(r => r.dot?.regTier && !r.dot.regTier.includes('4')).length}</span>
  <span><strong>With examples:</strong> ${rows.filter(r => r.images.damaged.length > 0).length}</span>
</div>
<table>
  <thead><tr><th>Car Part</th><th>Detection</th><th>Severity</th><th>DOT Tier</th><th>Yard Action</th><th>Why Find It</th><th>Regulation</th></tr></thead>
  <tbody>${rowsHtml}</tbody>
</table>
<div class="footer">Generated by UVeye Damage Dictionary · ${now} · Confidential — do not distribute</div>
</body></html>`

  const w = window.open('', '_blank')
  w.document.write(html)
  w.document.close()
  setTimeout(() => w.print(), 400)
}

export default function ExportModal({ data, onClose, fleet }) {
  // in a customer view only that customer's branding is offered
  const [selFleet, setSelFleet] = useState(fleet || 'mvt')
  const [format, setFormat]     = useState('pdf')
  const brands  = [DEFAULT_BRAND, ...Object.values(FLEET_BRANDS)]
  const brand   = FLEET_BRANDS[selFleet] || DEFAULT_BRAND
  const rows    = data || []

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
      style={{ background: 'rgba(0,0,0,.45)', zIndex: 1050 }}
      onClick={e => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="bg-white rounded-4 shadow-lg" style={{ width: 560, maxHeight: '90vh', overflowY: 'auto' }}>

        {/* Header */}
        <div className="d-flex align-items-center justify-content-between p-4 pb-3 border-bottom">
          <div>
            <div style={{ fontWeight: 800, fontSize: 16, color: '#111827' }}>Export damage report</div>
            <div className="text-muted small mt-1">{rows.length} damage types{fleet ? '' : ' — select fleet to co-brand'}</div>
          </div>
          <button className="btn btn-sm btn-light rounded-circle" style={{ width: 30, height: 30, padding: 0 }} onClick={onClose}>
            <i className="mdi mdi-close" />
          </button>
        </div>

        {/* Fleet selector */}
        <div className="p-4 pb-0">
          <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 10 }}>Select fleet</div>
          <div className="d-flex flex-column gap-2">
            {Object.values(FLEET_BRANDS).filter(b => !fleet || b.id === fleet).map(b => (
              <div
                key={b.id}
                onClick={() => setSelFleet(b.id)}
                className="d-flex align-items-center gap-3 p-3 rounded-3"
                style={{
                  border: `2px solid ${selFleet === b.id ? b.color : '#e5e7eb'}`,
                  background: selFleet === b.id ? '#f8faff' : '#fff',
                  cursor: 'pointer', transition: '.12s',
                }}
              >
                <div style={{ width: 52, height: 34, borderRadius: 7, overflow: 'hidden', flexShrink: 0 }}
                  dangerouslySetInnerHTML={{ __html: b.logoSvg }} />
                <div className="flex-fill">
                  <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827' }}>{b.name}</div>
                  <div style={{ fontSize: 11.5, color: '#6b7280', marginTop: 1 }}>{b.sub}</div>
                </div>
                {selFleet === b.id && <i className="mdi mdi-check-circle fs-5" style={{ color: b.color }} />}
              </div>
            ))}
          </div>

          {/* Preview */}
          <div className="rounded-3 overflow-hidden border mt-4" style={{ borderColor: '#e5e7eb' }}>
            <div className="d-flex align-items-center justify-content-between p-3" style={{ background: brand.color }}>
              <div className="d-flex align-items-center gap-3">
                <div style={{ width: 52, height: 32, borderRadius: 5, overflow: 'hidden' }}
                  dangerouslySetInnerHTML={{ __html: brand.logoSvg }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 13, color: brand.textColor }}>{brand.name}</div>
                  <div style={{ fontSize: 10.5, color: brand.textColor, opacity: .7 }}>Fleet Damage Dictionary</div>
                </div>
              </div>
              <div style={{ fontSize: 10, color: brand.textColor, opacity: .7, textAlign: 'right' }}>
                <div style={{ fontWeight: 900, fontSize: 12, letterSpacing: 3, opacity: .9 }}>UVEYE</div>
                AI Vehicle Inspection
              </div>
            </div>
            <div style={{ padding: '6px 12px', background: '#f8fafc', borderBottom: '1px solid #f1f5f9', fontSize: 10, fontWeight: 700, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: .5 }}>
              Sample rows — {rows.length} total
            </div>
            {rows.slice(0, 2).map((r, i) => (
              <div key={i} style={{ padding: '8px 12px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, color: '#374151' }}>
                <span style={{ background: r.sev === 'SEV 1' ? '#fef2f2' : '#fffbeb', color: r.sev === 'SEV 1' ? '#dc2626' : '#d97706', border: `1px solid ${r.sev === 'SEV 1' ? '#fecaca' : '#fde68a'}`, borderRadius: 4, padding: '1px 7px', fontSize: 11, fontWeight: 700 }}>{r.sev}</span>
                <span style={{ fontWeight: 700, color: '#111827' }}>{r.carPart}</span>
                <span className="text-muted">· {r.detection}</span>
                <span className="ms-auto text-muted" style={{ fontSize: 11 }}>{r.dot?.cfr || ''}</span>
              </div>
            ))}
          </div>

          {/* Format */}
          <div className="mt-4 mb-3">
            <div style={{ fontSize: 11, fontWeight: 800, color: '#6b7280', letterSpacing: '1px', textTransform: 'uppercase', marginBottom: 8 }}>Format</div>
            <div className="d-flex gap-2">
              {[['pdf', 'PDF', 'mdi-file-pdf-box'], ['csv', 'CSV', 'mdi-file-delimited'], ['json', 'JSON', 'mdi-code-json']].map(([v, l, ic]) => (
                <label key={v} className="d-flex align-items-center gap-2"
                  style={{ padding: '7px 14px', border: `${format === v ? '2px' : '1px'} solid ${format === v ? '#1d4ed8' : '#d1d5db'}`, borderRadius: 7, background: format === v ? '#eff6ff' : '#fff', color: format === v ? '#1d4ed8' : '#374151', fontWeight: format === v ? 700 : 400, cursor: 'pointer', fontSize: 12.5 }}>
                  <input type="radio" name="exp-fmt" value={v} checked={format === v} onChange={() => setFormat(v)} style={{ accentColor: '#1d4ed8' }} />
                  <i className={`mdi ${ic}`} /> {l}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="d-flex align-items-center justify-content-end gap-2 p-4 pt-3 border-top">
          <button className="btn btn-sm btn-outline-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-sm btn-primary"
            style={{ background: '#1d4ed8', borderColor: '#1d4ed8', fontWeight: 700, padding: '6px 18px' }}
            onClick={() => { generateExport(brand, format, rows); if (format !== 'pdf') onClose() }}
          >
            <i className="mdi mdi-download me-1" />
            {format === 'pdf' ? 'Open print view' : `Download ${format.toUpperCase()}`}
          </button>
        </div>
      </div>
    </div>
  )
}
