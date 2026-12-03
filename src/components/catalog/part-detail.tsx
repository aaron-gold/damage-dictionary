import { useState } from "react";
import { Gavel, ExternalLink, ImageOff, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { STATUS, DOT_TIERS } from "@/components/summary/content";
import { cn } from "@/lib/utils";
import { severityLabel, severityTone, tierNumber } from "./model";
import { PhotoViewer } from "./photo-viewer";
import type { CatalogImage, PartGroup } from "./types";
import { useReview } from "./review-context";
import { SeverityEditor } from "./review-tools";
import { safeInspectionUrl } from "./review-model";
import { Input } from "@/components/ui/input";
import { catalogThumbnail } from "./thumbnails";

export function PartDetail({
  part,
  initialId,
  onClose,
}: {
  part: PartGroup;
  initialId?: string;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState(initialId ?? part.rows[0]?.id ?? "");
  const review = useReview();
  const [link, setLink] = useState(""),
    [error, setError] = useState("");
  const [viewer, setViewer] = useState<{
    images: CatalogImage[];
    index: number;
    title: string;
  } | null>(null);
  const row = part.rows.find((r) => r.id === selectedId) ?? part.rows[0];
  if (!row) return null;
  const status = STATUS.find((s) => s.sev === row.sev);
  const dot = DOT_TIERS.find((t) => t.n === tierNumber(row.dot.regTier));
  const healthy = [
    ...new Map(part.rows.flatMap((r) => r.images.healthy).map((i) => [i.path, i])).values(),
  ];
  const truthHealthy = healthy.filter((i) => i.gt);
  const truthDamaged = row.images.damaged.filter((i) => i.gt);
  const attach = async (file: File | undefined, kind: "healthy" | "damaged") => {
    if (!file) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 8 * 1024 * 1024
    ) {
      setError("Choose a JPG, PNG or WebP photo up to 8 MB.");
      return;
    }
    try {
      const path = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () =>
          typeof reader.result === "string"
            ? resolve(reader.result)
            : reject(new Error("Photo unavailable"));
        reader.onerror = () => reject(new Error("Photo unavailable"));
        reader.readAsDataURL(file);
      });
      const change = review.draft.changes.find((c) => c.id === row.id);
      review.update({
        id: row.id,
        [kind]: [...(change?.[kind] ?? []), { path, camera: "Ground truth", gt: true }],
      });
      setError("");
    } catch {
      setError("The photo could not be attached. Please try again.");
    }
  };
  const photoSection = (title: string, images: CatalogImage[]) => (
    <section className="border-t border-border pt-5">
      <h3 className="mb-3 text-sm font-semibold">
        {title} <span className="font-normal text-muted-foreground">· {images.length}</span>
      </h3>
      {images.length ? (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {images.map((image, i) => (
            <Button
              key={`${image.path}-${i}`}
              variant="outline"
              className="h-auto min-w-0 flex-col gap-0 overflow-hidden p-0"
              aria-label={`Open ${title.toLowerCase()} photo ${i + 1}`}
              onClick={() => setViewer({ images, index: i, title: `${part.name} · ${title}` })}
            >
              <img
                src={catalogThumbnail(image.path)}
                alt={`${part.name} ${title.toLowerCase()}`}
                loading="lazy"
                decoding="async"
                className="aspect-[3/2] w-full object-contain bg-muted"
              />
              <span className="w-full truncate px-2 py-1.5 text-left text-xs text-muted-foreground">
                {image.camera ?? `View ${i + 1}`}
              </span>
            </Button>
          ))}
        </div>
      ) : (
        <div className="flex items-center gap-2 py-4 text-sm text-muted-foreground">
          <ImageOff className="h-4 w-4" />
          No reference photos yet
        </div>
      )}
    </section>
  );
  return (
    <>
      <Dialog
        open
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <DialogContent className="left-auto right-0 top-0 h-dvh max-h-dvh w-full max-w-4xl translate-x-0 translate-y-0 overflow-y-auto rounded-none p-5 sm:p-7">
          <DialogTitle className="pr-8 text-2xl">{part.name}</DialogTitle>
          <DialogDescription>
            {row.vehicle} · {row.category} · {part.rows.length} damage types
          </DialogDescription>
          <div className="grid gap-6 md:grid-cols-[200px_1fr]">
            <div className="flex max-h-52 flex-col gap-1 overflow-y-auto md:max-h-none">
              {part.rows.map((line) => (
                <Button
                  key={line.id}
                  variant={line.id === row.id ? "secondary" : "ghost"}
                  className="h-auto justify-start whitespace-normal py-3 text-left"
                  onClick={() => setSelectedId(line.id)}
                >
                  <span
                    className={cn(
                      "h-2 w-2 shrink-0 rounded-full",
                      line.sev === "SEV 1"
                        ? "bg-ground"
                        : line.sev === "SEV 2"
                          ? "bg-soon"
                          : "bg-later",
                    )}
                  />
                  {line.detection}
                </Button>
              ))}
            </div>
            <div className="min-w-0 space-y-5">
              <div>
                <h2 className="text-xl font-semibold">{row.detection}</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {row.orientation} · {row.area}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span
                    className={cn(
                      "rounded-full px-2.5 py-1 text-xs font-semibold",
                      severityTone[row.sev],
                    )}
                  >
                    {severityLabel[row.sev]} · {row.sev}
                  </span>
                  {dot && (
                    <span
                      title={dot.help}
                      className="inline-flex items-center gap-1 rounded-sm border border-border px-2 py-1 text-xs font-medium"
                    >
                      <Gavel className="h-3 w-3" />
                      {dot.label}
                    </span>
                  )}
                  {(row.dot.recImpact || row.impact) && (
                    <span className="rounded-sm bg-muted px-2 py-1 text-xs">
                      {row.dot.recImpact || row.impact}
                    </span>
                  )}
                </div>
              </div>
              {row.dot.whyFindIt && (
                <section>
                  <h3 className="mb-1 text-sm font-semibold">Why it matters</h3>
                  <p className="text-sm leading-relaxed">{row.dot.whyFindIt}</p>
                </section>
              )}
              <section className="border-l-2 border-brand pl-3">
                <h3 className="text-sm font-semibold">Recommended action</h3>
                <p className="mt-1 text-sm">{row.dot.yardAction || row.action || status?.action}</p>
              </section>
              {review.enabled && <SeverityEditor key={row.id} row={row} />}
              <dl className="space-y-2 text-sm">
                {[
                  ["Regulation", row.dot.cfr],
                  ["DOT status", dot?.help],
                  ["Out-of-service trigger", row.dot.oosTrigger],
                  ["CSA points", row.dot.csaPoints],
                  ["Fleet impact", row.dot.fleetImpact],
                  ["Criteria", row.criteria],
                  ["Detection method", row.dot.detectionMethod || row.method],
                  ["UVeye visibility", row.dot.visibleUveye],
                  ["Audit status", row.dot.auditStatus],
                  ["Audit notes", row.dot.auditNotes],
                  ["Rule reference", row.dot.ruleId],
                  ["Recommended severity", row.dot.recommendedSev],
                  ["Corrected detection", row.dot.correctedDetection],
                  ["Repair cost", row.cost],
                ].map(([label, value]) =>
                  value && value !== "N/A" && value !== "No CVSA OOS Criteria" ? (
                    <div key={label}>
                      <dt className="font-medium">{label}</dt>
                      <dd className="mt-0.5 text-muted-foreground">{value}</dd>
                    </div>
                  ) : null,
                )}
              </dl>
              {photoSection(
                "Damage examples",
                row.images.damaged.filter((i) => !i.gt),
              )}
              {photoSection(
                "Healthy reference",
                healthy.filter((i) => !i.gt),
              )}
              <details open={review.enabled || undefined} className="border-t border-border pt-4">
                <summary className="cursor-pointer text-sm font-semibold">
                  Ground truth photos · {truthHealthy.length + truthDamaged.length}
                </summary>
                <div className="mt-4 space-y-5">
                  {photoSection("Healthy ground truth", truthHealthy)}
                  {photoSection("Damaged ground truth", truthDamaged)}
                </div>
                {review.enabled && (
                  <div className="mt-4 space-y-3">
                    {(["healthy", "damaged"] as const).map((kind) => (
                      <label key={kind} className="block space-y-2 text-sm font-medium">
                        Attach {kind} ground truth
                        <Input
                          aria-label={`Attach ${kind} ground truth`}
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={(e) => {
                            void attach(e.target.files?.[0], kind);
                            e.target.value = "";
                          }}
                        />
                      </label>
                    ))}
                    {review.draft.changes.find((c) => c.id === row.id) && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => review.update({ id: row.id, healthy: [], damaged: [] })}
                      >
                        <Trash2 />
                        Remove draft ground truth
                      </Button>
                    )}
                  </div>
                )}
              </details>
              {row.scanLinks.length > 0 && (
                <section className="border-t border-border pt-4">
                  <h3 className="mb-2 text-sm font-semibold">Inspection references</h3>
                  <div className="flex flex-wrap gap-2">
                    {row.scanLinks
                      .filter((link) => safeInspectionUrl(link.url))
                      .map((link, i) => (
                        <Button key={`${link.url}-${i}`} asChild variant="outline" size="sm">
                          <a href={link.url} target="_blank" rel="noopener noreferrer">
                            {link.scanner || "Inspection"} {i + 1}
                            <ExternalLink />
                          </a>
                        </Button>
                      ))}
                  </div>
                </section>
              )}
              {review.enabled && (
                <form
                  className="space-y-2 border-t border-border pt-4"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const url = safeInspectionUrl(link);
                    if (!url) {
                      setError("Use a secure UVeye inspection link.");
                      return;
                    }
                    if (row.scanLinks.some((l) => l.url === url)) {
                      setError("This link is already attached.");
                      return;
                    }
                    const change = review.draft.changes.find((c) => c.id === row.id);
                    review.update({ id: row.id, links: [...(change?.links ?? []), url] });
                    setLink("");
                    setError("");
                  }}
                >
                  <label className="text-sm font-semibold" htmlFor="review-link">
                    Add UVeye inspection link
                  </label>
                  <Input
                    id="review-link"
                    type="url"
                    value={link}
                    onChange={(e) => setLink(e.target.value)}
                    required
                  />
                  <Button variant="outline" size="sm" type="submit">
                    <Plus />
                    Attach link
                  </Button>
                  {(review.draft.changes.find((c) => c.id === row.id)?.links ?? []).map((url) => (
                    <div key={url} className="flex min-w-0 items-center gap-2">
                      <span className="min-w-0 flex-1 truncate text-xs">{url}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        type="button"
                        aria-label="Remove draft inspection link"
                        onClick={() =>
                          review.update({
                            id: row.id,
                            links:
                              review.draft.changes
                                .find((c) => c.id === row.id)
                                ?.links?.filter((l) => l !== url) ?? [],
                          })
                        }
                      >
                        <Trash2 />
                      </Button>
                    </div>
                  ))}
                </form>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      {viewer && (
        <PhotoViewer
          images={viewer.images}
          initialIndex={viewer.index}
          title={viewer.title}
          onClose={() => setViewer(null)}
        />
      )}
    </>
  );
}
