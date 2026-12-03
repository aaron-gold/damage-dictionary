# Private access and shared saving handover

## Current state
- The complete dictionary experience is implemented: summary, browse, location diagrams, parts, damage lines, coverage, exports, detail panels and photo controls.
- Lovable Cloud is enabled, but invite-only application access and customer isolation have **not** been implemented. Do not describe the catalog as private yet.
- Catalog records and reference media are read-only CDN assets. Their pointers are not access controls. The original public GitHub repository also exposes its catalog/media; changing this app alone cannot revoke that exposure.
- Review changes and attached photos live only in the current tab's root review context. Download is explicit and a leave-page warning protects unexported drafts. There is no cross-device or shared saving.

## Assigned next work
1. Implement admin-invited users, no self-sign-up, with customer-scoped access and protected admin roles.
2. Import records and reference media into private Lovable Cloud storage. Replace public CDN reads with authorized reads and expiring photo URLs, including lightweight previews. Coordinate removing public originals with the repository owner.
3. Persist edits, proposals and uploaded photos with explicit save/error states and admin review. Preserve the existing review and export capabilities.
4. Test actual invited-user sign-in, revoked/unauthorized access, customer isolation, save/read-back across sessions and failed upload/save recovery before claiming privacy or shared persistence.

## Constraints to preserve
- Keep the calm summary as the first page; this is a library for learning what UVeye can detect and refining the catalog together.
- Keep the familiar, cleaner dictionary design and all existing detail information.
- Preserve separate TanStack pages and shareable URL filters. Never add a second router.
- Use authenticated TanStack server functions for internal protected work; preserve bearer middleware and enforce database/storage policies. Verify current platform rules before creating schema or authorization logic.
- Current source of catalog URLs: `src/components/catalog/query.ts`. Session review state: `review-context.tsx`; projection: `review-model.ts`. Browse thumbnails retain full-size originals in the photo viewer.
- Existing tests are under `src/test`; exercise signed-in behavior in the actual UI as well as policy tests.

The user delegated this work to a different agent. No access or shared-saving changes were made in the performance task.