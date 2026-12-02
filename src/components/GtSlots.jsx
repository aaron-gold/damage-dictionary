import React from 'react'
import { imgUrl } from '../constants'

// Two GROUND TRUTH slots for a line: one HEALTHY part, one DAMAGED part.
// Ground truth is separate from the scan example photos already in the catalog.
// A ground truth image fills the slot; otherwise a dashed placeholder is shown, so every
// card makes it obvious what is still missing. Clicking opens the detail panel,
// where edit mode lets the user add the image.
export default function GtSlots({ healthy = [], damaged = [], size = 'md', onOpen }) {
  healthy = healthy.filter((i) => i.gt)
  damaged = damaged.filter((i) => i.gt)
  const w = size === 'sm' ? 40 : 52
  const h = size === 'sm' ? 28 : 36

  const Tile = ({ img, kind }) => {
    const tone = kind === 'healthy' ? 'success' : 'danger'
    return (
      <div className="text-center" style={{ width: w + 6 }} onClick={onOpen ? (e) => { e.stopPropagation(); onOpen() } : undefined}>
        <div
          title={img ? `Ground truth · ${kind} part` : `Ground truth · ${kind} part: placeholder (no image yet)`}
          className={'d-flex align-items-center justify-content-center overflow-hidden' + (img ? '' : ` text-${tone}`)}
          style={{
            width: w, height: h, borderRadius: 4, cursor: onOpen ? 'pointer' : 'default',
            background: img ? 'var(--bs-gray-200)' : 'transparent',
            border: img ? `1.5px solid var(--bs-${tone})` : `1.5px dashed var(--bs-${tone})`,
          }}
        >
          {img
            ? <img className="dd-photo" src={imgUrl(img.path)} alt="" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none' }} />
            : <i className="mdi mdi-image-plus-outline" style={{ fontSize: size === 'sm' ? 14 : 18, opacity: 0.8 }} />}
        </div>
        <div style={{ fontSize: 9, lineHeight: 1.3 }} className={`text-${tone}-emphasis`}>{kind === 'healthy' ? 'GT healthy' : 'GT damaged'}</div>
      </div>
    )
  }

  return (
    <div className="d-flex gap-1 flex-shrink-0">
      <Tile img={healthy[0]} kind="healthy" />
      <Tile img={damaged[0]} kind="damaged" />
    </div>
  )
}
