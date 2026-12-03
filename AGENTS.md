<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

- Summary page numbers come from `src/data/summary.json`, a small snapshot computed from the catalog JSON; why: keeps the large catalog out of code until it moves into Lovable Cloud.
- Severity colours and the urgency fade use the `ground` / `soon` / `later` tokens in styles.css; why: one status scale shared by every view, including its gradient.
- Dictionary views use separate TanStack routes with a shared workspace and URL-based filters, sorting and pagination; why: preserve shareable view state and the calm summary entry without a hash router.
- The read-only catalog snapshot and reference media use project asset pointers, with catalog loading owned by a client-only route loader and React Query; why: avoid bundling the large catalog and public GitHub runtime dependencies until the private Cloud import.
- Diagram geometry and shape-to-row mappings are browser-safe source data separate from UI; why: preserve precise original hit regions and test filtering without DOM or network access.
- Review proposals live in a root-scoped session context and require explicit download, with a leave-page warning; why: support cross-page review without claiming private shared storage before invite-only access is implemented.
- Exports use a single tested projection and CSV formula escaping; why: keep print, CSV and JSON fields consistent and safe for spreadsheet use.
- Detail panels resolve full part rows independently of filters and focus the selected damage line; why: filtering must not hide related detections from a part's reference information.
- Catalog previews use separate small CDN assets with original-URL fallback; photo viewers retain originals, so browsing avoids full-resolution downloads without losing inspection detail.
- Search input buffers typing locally before updating URL filters, and catalog projections are memoized by their inputs; why: avoid route changes and repeated catalog work for every keystroke.
