# UVeye Damage Dictionary

A shared detection library for tractor and trailer damage: a place to learn what UVeye can detect, review what it found, and refine the catalog together.

The app opens on a calm executive summary. The detailed dictionary views sit behind it.

## What is built

| Area | State |
| --- | --- |
| Executive summary home (`/`) | Done — headline figures, status breakdown, risk and cost panels, inline reading guide |
| Browse (`/catalog`) | Done — search, filters, part browsing, damage details, diagrams, photo viewer |
| Parts (`/parts`) | Done — grouped part table with detail panels |
| Damage lines (`/damage-lines`) | Done — full catalog list with filters, sorting, pagination |
| Location (`/location`) | Done — vehicle diagrams with clickable regions |
| Coverage (`/coverage`) | Done — coverage audit table |
| Export (`/export`) | Done — branded PDF print, CSV, JSON |
| Photo tools | Done — zoom/pan, brightness/contrast, damage boxes, thumbnails |
| Review drafts | Done for one session — severity changes with reasons, new damage lines, inspection links, ground-truth photos, undo, copy, download |
| Speed | Done — browsing photos download ~264 KB instead of ~26 MB; search no longer stutters |

## Open items

These are not built yet. Do not describe the catalog as private.

1. **User management and access.** No sign-in exists. The plan is admin-invited accounts only, no self sign-up, with each person scoped to one customer or to UVeye, and an admin page to invite people, assign customers and remove access.
2. **Private customer views.** Customer isolation is not implemented. Anyone who can reach the app can see everything.
3. **Private catalog and photos.** Records and reference media are currently read-only public CDN assets. The original public GitHub repository also exposes its catalog and media, so nothing here is private yet — removing that exposure needs the repository owner.
4. **Shared saving.** Edits and attached photos live only in the current browser tab. Download is explicit and a leave-page warning protects unexported drafts, but there is no cross-device or shared saving, and no admin review of proposals.

Full details, the build order and what must be verified before claiming privacy: see [HANDOVER.md](HANDOVER.md). The running task list is in [roadmap.md](roadmap.md).

## Development

You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

Tests: `npm test`. Lint: `npm run lint`.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
