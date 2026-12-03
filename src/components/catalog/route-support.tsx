import { Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
export function dictionaryHead(title: string, description: string) {
  return {
    meta: [
      { title: `${title} · UVeye Damage Dictionary` },
      { name: "description", content: description },
      { property: "og:title", content: `${title} · UVeye Damage Dictionary` },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
export function DictionaryError({ error }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div role="alert" className="mx-auto max-w-xl px-5 py-20">
      <h1 className="text-2xl font-semibold">Dictionary unavailable</h1>
      <p className="my-4 text-muted-foreground">
        {error instanceof Error ? error.message : "Please try loading the dictionary again."}
      </p>
      <Button
        onClick={() => {
          void router.invalidate();
        }}
      >
        Try again
      </Button>
    </div>
  );
}
export function DictionaryNotFound() {
  return (
    <div className="p-10">
      <h1 className="text-2xl">Dictionary page not found</h1>
      <Button asChild variant="link">
        <Link to="/catalog">Browse catalog</Link>
      </Button>
    </div>
  );
}
