import { ImageOff, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { groupParts, severityLabel, severityTone } from "./model";
import type { DamageLine, PartGroup } from "./types";
import { catalogThumbnail } from "./thumbnails";
export function CatalogBrowser({
  rows,
  onSelectPart,
}: {
  rows: DamageLine[];
  onSelectPart: (part: PartGroup) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 py-5 sm:grid-cols-3 xl:grid-cols-4">
      {groupParts(rows).map((part) => (
        <Button
          key={part.name}
          variant="outline"
          className="group h-auto min-w-0 flex-col items-stretch justify-start gap-0 overflow-hidden p-0 text-left bg-card"
          aria-label={`Open ${part.name}, ${part.rows.length} damage types`}
          onClick={() => onSelectPart(part)}
        >
          <div className="relative flex aspect-[4/3] w-full items-center justify-center bg-muted">
            {part.photo ? (
              <img
                src={catalogThumbnail(part.photo.path)}
                alt={part.name}
                className="absolute inset-0 h-full w-full object-contain"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <ImageOff className="h-7 w-7 text-muted-foreground/50" />
            )}
            <span
              className={cn(
                "absolute left-2 top-2 rounded px-2 py-1 text-[11px] font-semibold",
                severityTone[part.worst],
              )}
            >
              {part.worst} · {severityLabel[part.worst]}
            </span>
          </div>
          <div className="flex flex-1 flex-col gap-1 whitespace-normal p-3">
            <h2 className="break-words text-sm font-semibold">{part.name}</h2>
            <p className="text-xs font-normal text-muted-foreground">
              {part.rows.length} damage types
            </p>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-1 border-t border-border pt-2 text-[11px] font-normal text-muted-foreground">
              <span>
                {[...new Set(part.rows.map((r) => r.vehicle))].length > 1
                  ? "Truck & trailer"
                  : part.rows[0]?.vehicle}
              </span>
              <span className="inline-flex items-center gap-1">
                <Images className="h-3 w-3" />
                {part.photoCount} photos
              </span>
            </div>
          </div>
        </Button>
      ))}
    </div>
  );
}
