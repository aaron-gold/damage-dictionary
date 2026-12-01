import React, { useState, useMemo } from 'react'
import { imgUrl } from '../constants'
import SevBadge from './SevBadge'
const x = React.createElement

function Coverage({ data }) {
  const [sort, setSort] = useState({ col: 'sev', dir: 1 })
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => {
    let r = data || []
    if (filter === 'no-photos') r = r.filter(d => d.images.damaged.length === 0)
    if (filter === 'has-photos') r = r.filter(d => d.images.damaged.length > 0)
    if (filter === 'no-link')    r = r.filter(d => !d.scanLink)
    return [...r].sort((a, b) => {
      const si = { 'SEV 1': 1, 'SEV 2': 2, 'SEV 3': 3 }
      if (sort.col === 'sev') return ((si[a.sev] || 4) - (si[b.sev] || 4)) * sort.dir
      return ((a[sort.col] || '') > (b[sort.col] || '') ? 1 : -1) * sort.dir
    })
  }, [data, sort, filter])

  const withPhotos = (data || []).filter(r => r.images.damaged.length > 0).length
  const withLink   = (data || []).filter(r => r.scanLink).length
  const total      = (data || []).length

  function Th({ k, l }) {
    const on = sort.col === k
    return x('th', {
      scope: 'col', style: { cursor: 'pointer', whiteSpace: 'nowrap' },
      onClick: () => setSort(s => s.col === k ? { col: k, dir: -s.dir } : { col: k, dir: 1 })
    }, l, ' ', on && x('i', { className: `mdi mdi-sort-${sort.dir === 1 ? 'ascending' : 'descending'} small` }))
  }

  return x('div', { className: 'py-3' },
    x('div', { className: 'd-flex align-items-center justify-content-between mb-3 flex-wrap gap-2' },
      x('div', { className: 'd-flex gap-3' },
        x('div', { className: 'text-center' },
          x('div', { className: 'fw-bold fs-5 text-primary' }, withPhotos),
          x('div', { className: 'small text-muted' }, 'with photos')
        ),
        x('div', { className: 'text-center' },
          x('div', { className: 'fw-bold fs-5 text-success' }, withLink),
          x('div', { className: 'small text-muted' }, 'scan links')
        ),
        x('div', { className: 'text-center' },
          x('div', { className: 'fw-bold fs-5 text-secondary' }, total - withPhotos),
          x('div', { className: 'small text-muted' }, 'missing photos')
        )
      ),
      x('div', { className: 'd-flex gap-2 flex-wrap' },
        [['all','All'],['has-photos','Has photos'],['no-photos','Missing photos'],['no-link','No scan link']].map(([v,l]) =>
          x('button', {
            key: v,
            className: `btn btn-sm ${filter === v ? 'btn-primary' : 'btn-outline-secondary'}`,
            onClick: () => setFilter(v)
          }, l)
        )
      )
    ),
    x('div', { className: 'card shadow-sm' },
      x('div', { className: 'card-body p-0' },
        x('div', { className: 'table-responsive' },
          x('table', { className: 'table table-sm table-hover align-middle mb-0' },
            x('thead', null,
              x('tr', null,
                x(Th, { k: 'carPart', l: 'Part' }),
                x(Th, { k: 'detection', l: 'Damage type' }),
                x(Th, { k: 'sev', l: 'SEV' }),
                x(Th, { k: 'category', l: 'Category' }),
                x('th', { scope: 'col' }, 'Photos'),
                x('th', { scope: 'col' }, 'Scan link')
              )
            ),
            x('tbody', null,
              rows.map((row, i) =>
                x('tr', {
                  key: i,
                  className: row.images.damaged.length === 0 ? 'table-warning' : ''
                },
                  x('td', null, x('span', { className: 'fw-semibold' }, row.carPart)),
                  x('td', null, row.detection),
                  x('td', null, x(SevBadge, { sev: row.sev })),
                  x('td', { className: 'text-muted small' }, row.category),
                  x('td', null,
                    row.images.damaged.length > 0
                      ? x('span', { className: 'badge bg-primary-subtle text-primary' },
                          x('i', { className: 'mdi mdi-image-multiple-outline me-1' }),
                          row.images.damaged.length)
                      : x('span', { className: 'badge bg-warning-subtle text-warning-emphasis' }, 'Missing')
                  ),
                  x('td', null,
                    row.scanLink
                      ? x('a', { href: row.scanLink, target: '_blank', className: 'btn btn-sm btn-outline-primary py-0' },
                          x('i', { className: 'mdi mdi-open-in-new me-1' }), 'View')
                      : x('span', { className: 'text-muted small' }, '—')
                  )
                )
              )
            )
          )
        )
      )
    )
  )
}

export default Coverage
