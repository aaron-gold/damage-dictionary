import React, { useState, useMemo } from 'react'
import { imgUrl } from '../constants'
import SevEdit from './SevEdit'
import AddLine from './AddLine'
import LinkCell from './LinkCell'
import { useEdit } from '../edit'
const x = React.createElement

function Coverage({ data }) {
  const edit = useEdit()
  const [adding, setAdding] = useState(false)
  const [sort, setSort] = useState({ col: 'sev', dir: 1 })
  const [filter, setFilter] = useState('all')

  const rows = useMemo(() => {
    let r = data || []
    if (filter === 'no-photos') r = r.filter(d => d.images.damaged.length === 0)
    if (filter === 'has-photos') r = r.filter(d => d.images.damaged.length > 0)
    if (filter === 'no-link')    r = r.filter(d => !(d.scanLinks && d.scanLinks.length))
    return [...r].sort((a, b) => {
      const si = { 'SEV 1': 1, 'SEV 2': 2, 'SEV 3': 3 }
      if (sort.col === 'sev') { const k = r => (r._new ? 0 : (si[r._origSev || r.sev] || 4)); return (k(a) - k(b)) * sort.dir }
      return ((a[sort.col] || '') > (b[sort.col] || '') ? 1 : -1) * sort.dir
    })
  }, [data, sort, filter])

  const withPhotos = (data || []).filter(r => r.images.damaged.length > 0).length
  const withLink   = (data || []).filter(r => r.scanLinks && r.scanLinks.length).length
  const total      = (data || []).length

  function Th({ k, l }) {
    const on = sort.col === k
    return x('th', {
      scope: 'col', style: { cursor: 'pointer', whiteSpace: 'nowrap' },
      onClick: () => setSort(s => s.col === k ? { col: k, dir: -s.dir } : { col: k, dir: 1 })
    }, l, ' ', on && x('i', { className: `mdi mdi-sort-${sort.dir === 1 ? 'ascending' : 'descending'} small` }))
  }

  return x('div', { className: 'py-3' },
    edit?.editMode && x('div', { className: 'mb-3' }, adding
      ? x(AddLine, { data: data || [], onDone: () => setAdding(false) })
      : x('button', { className: 'btn btn-sm btn-primary', onClick: () => setAdding(true) }, x('i', { className: 'mdi mdi-plus me-1' }), 'Add a damage line')),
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
                  key: row.id || i,
                  className: row.images.damaged.length === 0 ? 'table-warning' : ''
                },
                  x('td', null, x('span', { className: 'fw-semibold' }, row.carPart)),
                  x('td', null, row.detection),
                  x('td', null, x(SevEdit, { row })),
                  x('td', { className: 'text-muted small' }, row.category),
                  x('td', null,
                    row.images.damaged.length > 0
                      ? x('span', { className: 'badge bg-primary-subtle text-primary' },
                          x('i', { className: 'mdi mdi-image-multiple-outline me-1' }),
                          row.images.damaged.length)
                      : x('span', { className: 'badge bg-warning-subtle text-warning-emphasis' }, 'Missing')
                  ),
                  x('td', null, x(LinkCell, { row }))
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
