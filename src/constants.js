// ── Data source ───────────────────────────────────────────────────────────────
export const LIB_URL =
  'https://raw.githubusercontent.com/aaron-gold/truck-catalog/main/damage-library.json'

// Files live under images/ in the repo (images/Truck/..., images/Trailer/...).
// raw.githubusercontent.com sends Access-Control-Allow-Origin:* and <img> tags
// don't need CORS anyway, so no Vite proxy is required.
export const IMG_BASE =
  'https://raw.githubusercontent.com/Aaron-gold/truck-catalog-images/main/images/'

// encodeURI handles spaces and other special characters in filenames
export const imgUrl = (path) => (path ? IMG_BASE + encodeURI(path).replace(/#/g, '%23') : null)

// ── Severity config ───────────────────────────────────────────────────────────
export const SEV = {
  'SEV 1': { cls: 'danger',    int: 'Ground it',    cust: 'Grounding',          desc: 'Safety, compliance or out-of-service risk',      action: "Don't dispatch until it's fixed." },
  'SEV 2': { cls: 'warning',   int: 'Schedule PM',  cust: 'High impact',        desc: 'Significant issue, not immediately dangerous',    action: 'Schedule preventive maintenance soon.' },
  'SEV 3': { cls: 'secondary', int: 'Next service', cust: 'Cosmetic & condition',desc: 'Minor, cosmetic or condition tracking',           action: 'Fix during regular maintenance.' },
}

export const SEV_CFG = {
  'SEV 1': { cls: 'danger',    action: 'Ground it',    desc: 'Safety, compliance or out-of-service risk', advice: "Don't dispatch until it's fixed.",        typical: 'Tire damage and low tread, ABS and brake warnings, air and underbody leaks, windshield cracks, lights.' },
  'SEV 2': { cls: 'warning',   action: 'Schedule PM',  desc: 'Significant issue',                         advice: 'Highly recommended to schedule preventive maintenance.', typical: 'Marginal tread, aero kits, IFTA sticker, vents, items due for service.' },
  'SEV 3': { cls: 'secondary', action: 'Next service', desc: 'Minor issue',                               advice: 'Fix during regular maintenance.',           typical: 'Body dents, bends and scratches, cosmetic items.' },
}


// ── Fleet brands ──────────────────────────────────────────────────────────────
export const FLEET_BRANDS = {
  mvt: {
    id: 'mvt',
    name: 'Mesilla Valley Transportation',
    shortName: 'MVT',
    color: '#1a3f8a',
    textColor: '#fff',
    logoSvg: `<svg width="80" height="30" viewBox="0 0 80 30"><rect width="80" height="30" rx="5" fill="#1a3f8a"/><text x="40" y="21" font-family="Arial,sans-serif" font-weight="900" font-size="14" fill="white" text-anchor="middle" letter-spacing="2">MVT</text></svg>`,
    sub: 'Middle Mile · El Paso Pilot',
    sidebarColor: '#1a3f8a',
  },
  walmart: {
    id: 'walmart',
    name: 'Walmart',
    shortName: 'Walmart',
    color: '#0071ce',
    textColor: '#fff',
    logoSvg: `<svg width="110" height="30" viewBox="0 0 110 30"><rect width="110" height="30" rx="5" fill="#0071ce"/><text x="20" y="21" font-family="Arial,sans-serif" font-weight="900" font-size="14" fill="#ffc220">★</text><text x="36" y="21" font-family="Arial,sans-serif" font-weight="800" font-size="13" fill="white" letter-spacing="0.5">WALMART</text></svg>`,
    sub: 'Fleet Operations',
    sidebarColor: '#004f9a',
  },
  amazon: {
    id: 'amazon',
    name: 'Amazon',
    shortName: 'amazon',
    color: '#232f3e',
    textColor: '#ff9900',
    logoSvg: `<svg width="90" height="30" viewBox="0 0 90 30"><rect width="90" height="30" rx="5" fill="#232f3e"/><text x="45" y="18" font-family="Arial,sans-serif" font-weight="900" font-size="13" fill="white" text-anchor="middle" font-style="italic">amazon</text><path d="M20 24 Q45 29 70 24" stroke="#ff9900" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
    sub: 'Logistics Fleet',
    sidebarColor: '#232f3e',
  },
}

export const DEFAULT_BRAND = {
  id: 'default',
  name: 'UVeye',
  shortName: 'UVeye',
  color: '#1d2939',
  textColor: '#fff',
  // real UVeye wordmark (public/brand); fleet brands keep their own logoSvg
  logoImg: 'brand/uveye-wordmark-light.svg',
  sub: 'Damage Dictionary',
  sidebarColor: '#1d2939',
}

// Diagram zones/outlines now live in src/layout (SVG shapes) + src/zoneMap.js (shape → catalog part).

// Where "Propose a severity" feedback is sent. Leave blank until a UVeye mailbox is
// chosen: with an empty value the feedback dialog offers Copy / Download instead.
export const FEEDBACK_EMAIL = ''
