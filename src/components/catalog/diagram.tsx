import { useEffect, useMemo, useRef, useState } from "react";
import { Truck, Layers, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import geometry from "@/data/diagram-geometry.json";
import { groupParts } from "./model";
import { MAPS, VEHICLE_FILTER, baseId, rowMatches } from "./zones";
import type { DamageLine, PartGroup } from "./types";

type Vehicle = "tractor" | "trailer";
type View = "sides" | "topbottom";
interface Shape {
  id: string;
  tag: string;
  d?: string;
  cx?: number;
  cy?: number;
  r?: number;
}
const drawings = geometry as Record<string, { viewBox: string; shapes: Shape[] }>;

export function CatalogDiagram({
  rows,
  urls,
  onSelectPart,
}: {
  rows: DamageLine[];
  urls: Record<string, string>;
  onSelectPart: (part: PartGroup) => void;
}) {
  const [vehicle, setVehicle] = useState<Vehicle>("tractor");
  const [view, setView] = useState<View>("sides");
  const [selected, setSelected] = useState<string | null>(null);
  const [areas, setAreas] = useState<Record<string, number>>({});
  const svgRef = useRef<SVGSVGElement>(null);
  const drawing = drawings[`${vehicle}-${view}`];
  const map = MAPS[vehicle][view];
  const matching = useMemo(() => {
    const vehicleRows = rows.filter((r) => VEHICLE_FILTER[vehicle](r.vehicle));
    return Object.fromEntries(
      (drawing?.shapes ?? []).map((shape) => [
        shape.id,
        vehicleRows.filter((r) => rowMatches(map[baseId(shape.id)], shape.id, r)),
      ]),
    );
  }, [rows, vehicle, drawing, map]);
  useEffect(() => {
    const next: Record<string, number> = {};
    svgRef.current?.querySelectorAll<SVGGraphicsElement>("[data-shape]").forEach((el) => {
      const box = el.getBBox();
      const id = el.getAttribute("data-shape");
      if (id) next[id] = box.width * box.height;
    });
    setAreas(next);
  }, [drawing]);
  if (!drawing) return null;
  const ordered = [...drawing.shapes].sort((a, b) => (areas[b.id] ?? 0) - (areas[a.id] ?? 0));
  const selectedRows = selected ? (matching[selected] ?? []) : [];
  const groups = groupParts(selectedRows);
  const selectedLabel = selected ? map[baseId(selected)]?.label : null;
  const allParts = groupParts(rows.filter((r) => VEHICLE_FILTER[vehicle](r.vehicle)));
  return (
    <section aria-label="Vehicle diagrams" className="py-5">
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <div className="flex gap-1" role="group" aria-label="Diagram vehicle">
          {(["tractor", "trailer"] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={v === vehicle ? "default" : "outline"}
              aria-pressed={v === vehicle}
              onClick={() => {
                setVehicle(v);
                setSelected(null);
              }}
            >
              <Truck />
              {v === "tractor" ? "Tractor" : "Trailer"}
            </Button>
          ))}
        </div>
        <div className="flex gap-1" role="group" aria-label="Diagram view">
          {(["sides", "topbottom"] as const).map((v) => (
            <Button
              key={v}
              size="sm"
              variant={v === view ? "secondary" : "ghost"}
              aria-pressed={v === view}
              onClick={() => {
                setView(v);
                setSelected(null);
              }}
            >
              <Layers />
              {v === "sides" ? "Sides" : "Top & underbody"}
            </Button>
          ))}
        </div>
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(240px,1fr)]">
        <div className="min-w-0 py-4">
          <div className={view === "topbottom" ? "relative mx-auto max-w-md" : "relative w-full"}>
            <img
              src={urls[`${vehicle}-${view}`]}
              alt={`${vehicle === "tractor" ? "Tractor" : "Trailer"} ${view === "sides" ? "side, front and rear" : "top and underbody"} diagram`}
              className="block w-full"
            />
            <svg
              ref={svgRef}
              viewBox={drawing.viewBox}
              className="absolute inset-0 h-full w-full"
              aria-label="Selectable vehicle parts"
            >
              {ordered.map((shape) => {
                const count = matching[shape.id]?.length ?? 0;
                const label = map[baseId(shape.id)]?.label ?? shape.id;
                const common = {
                  "data-shape": shape.id,
                  className: count
                    ? `catalog-shape ${selected === shape.id ? "is-selected" : ""}`
                    : "catalog-shape is-empty",
                  role: count ? "button" : undefined,
                  tabIndex: count ? 0 : undefined,
                  "aria-label": count ? `${label}: ${count} damage types` : undefined,
                  "aria-pressed": count ? selected === shape.id : undefined,
                  onClick: () => {
                    if (count) setSelected(selected === shape.id ? null : shape.id);
                  },
                  onKeyDown: (e: React.KeyboardEvent<SVGElement>) => {
                    if (count && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      setSelected(shape.id);
                    }
                  },
                };
                return shape.tag === "circle" ? (
                  <circle key={shape.id} cx={shape.cx} cy={shape.cy} r={shape.r} {...common}>
                    <title>{label}</title>
                  </circle>
                ) : (
                  <path key={shape.id} d={shape.d} {...common}>
                    <title>{label}</title>
                  </path>
                );
              })}
            </svg>
          </div>
        </div>
        <div className="border-l border-border pl-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h3 className="font-semibold">{selectedLabel ?? "Vehicle parts"}</h3>
            {selected && (
              <Button variant="ghost" size="sm" onClick={() => setSelected(null)}>
                All parts
              </Button>
            )}
          </div>
          <div className="max-h-[520px] space-y-1 overflow-y-auto">
            {(selected ? groups : allParts).map((part) => (
              <Button
                key={part.name}
                variant="ghost"
                className="h-auto w-full justify-between whitespace-normal py-3 text-left"
                onClick={() => onSelectPart(part)}
              >
                <span className="min-w-0">
                  <span className="block">{part.name}</span>
                  <span className="mt-0.5 block text-xs font-normal text-muted-foreground">
                    {part.rows.length} damage types
                  </span>
                </span>
                <ArrowRight className="shrink-0" />
              </Button>
            ))}
            {selected && groups.length === 0 && (
              <p className="py-4 text-sm text-muted-foreground">
                No damage types match the current filters.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
