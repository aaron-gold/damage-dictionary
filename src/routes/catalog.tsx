import { createFileRoute } from "@tanstack/react-router";
import { catalogQuery } from "@/components/catalog/query";
import { DictionaryWorkspace } from "@/components/catalog/dictionary-workspace";
import { validateDictionarySearch } from "@/components/catalog/search";
import {
  dictionaryHead,
  DictionaryError,
  DictionaryNotFound,
} from "@/components/catalog/route-support";
export const Route = createFileRoute("/catalog")({
  ssr: false,
  validateSearch: validateDictionarySearch,
  head: () =>
    dictionaryHead(
      "Browse catalog",
      "Browse detectable truck and trailer damage, reference photos, regulations and recommended actions.",
    ),
  loader: ({ context }) => context.queryClient.ensureQueryData(catalogQuery),
  errorComponent: DictionaryError,
  notFoundComponent: DictionaryNotFound,
  pendingComponent: () => (
    <div className="flex min-h-screen items-center justify-center text-muted-foreground">
      Loading the damage dictionary…
    </div>
  ),
  component: DictionaryPage,
});
function DictionaryPage() {
  return <DictionaryWorkspace view="browse" search={Route.useSearch()} />;
}
