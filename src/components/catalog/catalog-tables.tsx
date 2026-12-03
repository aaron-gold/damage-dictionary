import { useState } from "react";
import { ChevronDown, ChevronRight, ArrowUpDown, Images, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { groupParts, severityTone, severityLabel } from "./model";
import { tierLabel } from "./export";
import { safeInspectionUrl } from "./review-model";
import type { DamageLine, PartGroup } from "./types";
export function SeverityBadge({ row }: { row: DamageLine }) {
  return (
    <span
      className={cn(
        "inline-block whitespace-nowrap rounded px-2 py-1 text-[11px] font-semibold",
        severityTone[row.sev],
      )}
      title={severityLabel[row.sev]}
    >
      {row.sev}
    </span>
  );
}
export function PartsTable({
  rows,
  onOpen,
  onAdd,
}: {
  rows: DamageLine[];
  onOpen: (part: PartGroup, id?: string) => void;
  onAdd?: (part: string) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  return (
    <div className="divide-y divide-border border-y border-border">
      {groupParts(rows)
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((part) => {
          const open = expanded.includes(part.name);
          const covered = part.rows.filter((r) => r.images.damaged.some((i) => !i.gt)).length;
          return (
            <section key={part.name} className="bg-card">
              <div className="flex items-center gap-2 py-2">
                <Button
                  variant="ghost"
                  className="h-auto min-w-0 flex-1 justify-start whitespace-normal text-left"
                  aria-expanded={open}
                  onClick={() =>
                    setExpanded((p) =>
                      open ? p.filter((n) => n !== part.name) : [...p, part.name],
                    )
                  }
                >
                  {open ? (
                    <ChevronDown className="shrink-0" />
                  ) : (
                    <ChevronRight className="shrink-0" />
                  )}
                  <span className="min-w-0 flex-1">{part.name}</span>
                  <span className="hidden text-xs font-normal text-muted-foreground sm:inline">
                    {covered}/{part.rows.length} covered
                  </span>
                  <span className="text-xs font-normal">{part.rows.length} types</span>
                </Button>
                <Button variant="outline" size="sm" className="mr-3" onClick={() => onOpen(part)}>
                  View
                </Button>
              </div>
              {open && (
                <div className="px-4 pb-3 sm:pl-10">
                  {part.rows.map((row) => (
                    <Button
                      key={row.id}
                      variant="ghost"
                      className="h-auto w-full justify-start whitespace-normal border-t border-border py-3 text-left"
                      onClick={() => onOpen(part, row.id)}
                    >
                      <SeverityBadge row={row} />
                      <span className="flex-1">{row.detection}</span>
                      <span className="flex items-center gap-1 text-xs font-normal text-muted-foreground">
                        <Images className="h-3 w-3" />
                        {row.images.damaged.length}
                      </span>
                    </Button>
                  ))}
                  {onAdd && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="mt-2"
                      onClick={() => onAdd(part.name)}
                    >
                      Add damage type
                    </Button>
                  )}
                </div>
              )}
            </section>
          );
        })}
    </div>
  );
}
export function DamageLines({
  rows,
  onOpen,
}: {
  rows: DamageLine[];
  onOpen: (row: DamageLine) => void;
}) {
  const [expanded, setExpanded] = useState<string[]>([]);
  return (
    <div className="space-y-2">
      {rows.map((row) => {
        const open = expanded.includes(row.id),
          photo = row.images.damaged[0] ?? row.images.healthy[0];
        return (
          <article
            key={row.id}
            className={cn(
              "rounded-md border border-border border-l-[3px] bg-card px-4 py-3",
              row.sev === "SEV 1"
                ? "border-l-ground"
                : row.sev === "SEV 2"
                  ? "border-l-soon"
                  : "border-l-later",
            )}
          >
            <div className="flex items-start gap-3">
              {photo && (
                <Button
                  variant="ghost"
                  className="hidden h-12 w-16 shrink-0 overflow-hidden bg-muted p-0 sm:flex"
                  aria-label={`Photos of ${row.carPart} ${row.detection}`}
                  onClick={() => onOpen(row)}
                >
                  <img
                    src={photo.path}
                    alt={row.carPart}
                    loading="lazy"
                    className="h-full w-full object-contain"
                  />
                </Button>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="link"
                    className="h-auto whitespace-normal p-0 text-left text-foreground"
                    onClick={() => onOpen(row)}
                  >
                    {row.carPart} · {row.detection}
                  </Button>
                  <SeverityBadge row={row} />
                  <span className="text-xs text-muted-foreground">
                    {tierLabel(row.dot.regTier)}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
                  {row.dot.whyFindIt || `${row.category} · ${row.vehicle}`}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`${open ? "Collapse" : "Expand"} ${row.carPart} ${row.detection}`}
                aria-expanded={open}
                onClick={() =>
                  setExpanded((p) => (open ? p.filter((id) => id !== row.id) : [...p, row.id]))
                }
              >
                {open ? <ChevronDown /> : <ChevronRight />}
              </Button>
            </div>
            {open && (
              <div className="mt-3 space-y-2 border-t border-border pt-3 text-sm">
                <p className="font-semibold">
                  {row.dot.yardAction || row.action || severityLabel[row.sev]}
                </p>
                {[
                  ["Out-of-service trigger", row.dot.oosTrigger],
                  ["Fleet impact", row.dot.fleetImpact],
                  ["Regulation", row.dot.cfr],
                  ["CSA points", row.dot.csaPoints],
                ].map(
                  ([label, value]) =>
                    value && (
                      <p key={label}>
                        <span className="font-medium">{label}: </span>
                        <span className="text-muted-foreground">{value}</span>
                      </p>
                    ),
                )}
                <Button variant="outline" size="sm" onClick={() => onOpen(row)}>
                  <Images />
                  Photos & full details
                </Button>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
export function CoverageTable({
  rows,
  sort,
  desc,
  onSort,
  onOpen,
}: {
  rows: DamageLine[];
  sort: string;
  desc: boolean;
  onSort: (col: string) => void;
  onOpen: (row: DamageLine) => void;
}) {
  return (
    <div className="overflow-x-auto border-y border-border">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-muted">
          <tr>
            {[
              ["carPart", "Part"],
              ["detection", "Damage type"],
              ["sev", "SEV"],
              ["category", "Category"],
              ["photos", "Photos"],
            ].map(([key, label]) => (
              <th
                key={key}
                className="px-3 py-2"
                aria-sort={sort === key ? (desc ? "descending" : "ascending") : "none"}
              >
                <Button
                  size="sm"
                  variant="ghost"
                  className="-ml-2 h-7"
                  onClick={() => {
                    if (key) onSort(key);
                  }}
                >
                  {label}
                  <ArrowUpDown className="h-3 w-3" />
                </Button>
              </th>
            ))}
            <th className="px-3 py-2">Scan links</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const photos = row.images.damaged.filter((i) => !i.gt).length;
            return (
              <tr key={row.id} className="border-t border-border bg-card hover:bg-muted/60">
                <td className="px-3 py-3">
                  <Button
                    variant="link"
                    className="h-auto p-0 text-foreground"
                    onClick={() => onOpen(row)}
                  >
                    {row.carPart}
                  </Button>
                </td>
                <td className="px-3 py-3">{row.detection}</td>
                <td className="px-3 py-3">
                  <SeverityBadge row={row} />
                </td>
                <td className="px-3 py-3 text-xs text-muted-foreground">{row.category}</td>
                <td className="px-3 py-3">
                  <span
                    className={cn(
                      "rounded px-2 py-1 text-xs",
                      photos ? "bg-covered-soft text-covered" : "bg-soon-soft text-soon",
                    )}
                  >
                    {photos || "Missing"}
                  </span>
                </td>
                <td className="px-3 py-3">
                  {row.scanLinks[0] && safeInspectionUrl(row.scanLinks[0].url) ? (
                    <Button asChild variant="ghost" size="sm">
                      <a href={row.scanLinks[0].url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink />
                        {row.scanLinks.length} links
                      </a>
                    </Button>
                  ) : (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-muted-foreground"
                      onClick={() => onOpen(row)}
                    >
                      Missing
                    </Button>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
