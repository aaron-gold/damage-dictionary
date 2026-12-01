// Global photo brightness / contrast. Defaults are the ORIGINAL image (1 / 1).
// Applied through CSS variables so every .dd-photo updates at once.
export const BRIGHT = { min: 0.2, max: 4, step: 0.05, def: 1 }
export const CONTRAST = { min: 0.5, max: 3, step: 0.05, def: 1 }
const KEY = 'dd_photo_adjust'

export function loadAdjust() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || '{}')
    return { bright: +v.bright || BRIGHT.def, contrast: +v.contrast || CONTRAST.def }
  } catch { return { bright: BRIGHT.def, contrast: CONTRAST.def } }
}
export function applyAdjust({ bright, contrast }) {
  const r = document.documentElement.style
  r.setProperty('--dd-bright', bright)
  r.setProperty('--dd-contrast', contrast)
  try { localStorage.setItem(KEY, JSON.stringify({ bright, contrast })) } catch {}
}
export const defaultAdjust = () => ({ bright: BRIGHT.def, contrast: CONTRAST.def })
