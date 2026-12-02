# UVeye Damage Dictionary

A visual reference for every kind of damage UVeye can detect on tractors and trailers: what it looks like, why it matters, what to do about it, and what it costs. It is a static single-page app (React + Vite) that loads its catalog from JSON at runtime.

**Live:** https://aaron-gold.github.io/damage-dictionary/

## What it shows

Every damage type carries three independent tags:

| Tag | Question | Values |
| --- | --- | --- |
| **SEV** | How urgent? (UVeye severity) | SEV 1 Grounding, SEV 2 High impact, SEV 3 Cosmetic & condition |
| **DOT status** | What do the rules say? | Tier 1 Out-of-Service, Tier 2 Violation, Tier 3 State DOT, Tier 4 Non-DOT |
| **Impact** | What does it cost? | MPG, PM / early repair, high-cost repair, driver score, lease return |

SEV and DOT are different scales. A SEV 1 is not always a DOT item, and a DOT item is not always SEV 1.

Tabs: **Overview**, **Location** (clickable truck and trailer diagrams), **Damage Lines**, **Car Parts**, **Browse**, **Coverage**. Clicking any part or line opens a detail panel with ground truth and scan photos, why it matters, the yard action, the regulation and fleet impact.

## Run locally

```bash
npm ci
npm run dev        # http://localhost:5173/damage-dictionary/
npm run build      # production build into dist/
npm run preview    # serve the production build
```

Node 20 or newer. The app is served under `/damage-dictionary/` (see `base` in `vite.config.js`), so local URLs include that path.

## Customer views

Routing is hash-based, so a customer link needs no server rules:

```
/#/                  general (internal) view
/#/fleet/<id>        customer view, for example /#/fleet/mvt
```

A customer view takes that customer's logo and colour, hides links to other customers, and limits export branding to that customer. Add or change customers in `FLEET_BRANDS` in `src/constants.js`.

## Edit mode

The **Edit mode** switch (top bar) lets a user propose changes on the Damage Lines, Car Parts and Coverage tabs:

- change a line's severity (1, 2, 3) with an optional reason
- add a new damage line (searchable part and damage-type dropdowns, with add-if-missing)
- attach a UVeye link to a line
- attach ground truth images (healthy and damaged) in the detail panel

**Scope.** In a customer view, edits apply to that customer only. In the general view, edits apply to every view. Customer edits sit on top of general ones.

**Storage.** Edits do not change the catalog. For now they are stored in the browser (`localStorage`, keys `dd_proposals:<scope>`), so they are per browser and per device. Users can copy, download or email them from the edit bar. Real shared storage and user management are not built yet.

To enable the "Send to UVeye" button, set `FEEDBACK_EMAIL` in `src/constants.js`.

## Data

The catalog and photos are loaded at runtime from public GitHub repositories (URLs in `src/constants.js`):

- `LIB_URL`: `damage-library.json`, one entry per damage line
- `IMG_BASE`: scan example photos under `images/`

Each entry has `carPart`, `detection`, `sev`, `category`, `vehicle`, `orientation`, `images`, `scanLinks` and a `dot` object (`regTier`, `cfr`, `oosTrigger`, `csaPoints`, `whyFindIt`, `fleetImpact`, `yardAction`, `recImpact`, and more).

**Scan photos vs ground truth.** Scan photos come from the catalog. Ground truth images (real photographs of healthy and damaged parts) are separate: none exist yet, so every card shows dashed placeholders until they are added in edit mode.

## Project layout

```
src/
  App.jsx              routing, fleet and data context
  constants.js         data URLs, severity text, fleet brands, FEEDBACK_EMAIL
  edit.jsx             edit-mode store (scoped proposals layered over the catalog)
  zoneMap.js           diagram shape -> catalog part mapping (edit to refine)
  photoAdjust.js       brightness / contrast for catalog photos
  layout/assets/diagrams/   per-part SVG outlines and the diagrams they sit on
  components/          Shell, Overview, Location, DamageLines, CarParts, Browse,
                       Coverage, PDV (detail panel), Intro, EditBar, ExportModal, ...
  styles/lobby.css     Lobby-based theme, customer-view tinting, component styles
public/brand/          UVeye logo files
```

## Export

PDF (print view), CSV and JSON with these columns: Car Part, Detection, SEV, Category, Vehicle, DOT Tier, Fleet Impact.

## Deploy

Pushing to `main` runs `.github/workflows/deploy.yml`, which runs `npm ci`, `npm run build` and publishes `dist/` to GitHub Pages. In the repository settings, Pages > Source must be **GitHub Actions**.

Keep `package-lock.json` pointing at `registry.npmjs.org`. A lockfile generated against a local mirror makes installs hang on GitHub's runners.

## Status

Not built yet: shared storage for edits, user management, and a delivery address for proposals.
