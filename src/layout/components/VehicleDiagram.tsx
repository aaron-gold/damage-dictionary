import { useLayoutEffect, useRef } from "react";
import type { Defect } from "@/lib/fleet-score";
import { assignMarkers, drawingMatches, truckSideMatches } from "@/lib/vehicle-zones";
import truckSvg from "@/assets/diagrams/truck-top-bottom.svg?raw";
import trailerSvg from "@/assets/diagrams/trailer-top-bottom.svg?raw";
import sidesSvg from "@/assets/diagrams/unified-trailer.svg?raw";
import truckImage from "@/assets/diagrams/truck.png.asset.json";
import trailerImage from "@/assets/diagrams/trailer.png.asset.json";
import sidesImage from "@/assets/diagrams/trailer-sides.png.asset.json";
import truckSidesSvg from "@/assets/diagrams/truck-unified.svg?raw";
import truckSidesImage from "@/assets/diagrams/truck-sides.png.asset.json";

function Drawing({ svg, image, defects, vehicle, label, sides }: { svg: string; image: string; defects: Defect[]; vehicle: "truck" | "trailer"; label: string; sides?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const shapes = [...svg.matchAll(/<(?:path|circle)\b([^>]*?)\/>/g)].map(m => {
    const attrs = m[1] ?? "";
    const [x, y] = (attrs.match(/\bd="M\s*([\d.]+)[\s,]+([\d.]+)/)?.slice(1) ?? ["0", "0"]).map(Number);
    return { id: attrs.match(/id="([^"]+)"/)?.[1] ?? "", x: x ?? 0, y: y ?? 0 };
  });
  const markers = assignMarkers(shapes, s => sides ? truckSideMatches(defects, s.id, s.x, s.y) : drawingMatches(defects, vehicle, s.id));
  const counts = new Map([...markers].map(([s, m]) => [s.id, m]));
  const clean = svg.replace(/<(path|circle)\b([^>]*?)\/>/g, (_m, tag: string, attrs: string) => `<${tag}${attrs.replace(/\s(?:fill|stroke)="[^"]*"/g, "")} fill="transparent" stroke="none" />`).replace(/width="\d+" height="\d+"/, 'width="100%" height="100%"');
  const key = [...counts].map(([id, m]) => `${id}:${m.length}`).join(",");
  useLayoutEffect(() => {
    const root = ref.current?.querySelector("svg");
    if (!root) return;
    root.querySelectorAll("[data-marker]").forEach(n => n.remove());
    const vbW = root.viewBox.baseVal?.width || 1000;
    const r = Math.max(10, vbW * 0.016);
    const ns = "http://www.w3.org/2000/svg";
    for (const [id, list] of counts) {
      const el = root.querySelector(`[id="${CSS.escape(id)}"]`) as SVGGraphicsElement | null;
      if (!el) continue;
      const b = el.getBBox();
      const g = document.createElementNS(ns, "g");
      g.setAttribute("data-marker", "");
      g.innerHTML = `<title>${id.replaceAll("-", " ")} — ${list.length} finding${list.length > 1 ? "s" : ""}</title><circle cx="${b.x + b.width / 2}" cy="${b.y + b.height / 2}" r="${r}" fill="var(--sev-high)" stroke="var(--card)" stroke-width="${r * 0.18}"/><text x="${b.x + b.width / 2}" y="${b.y + b.height / 2}" text-anchor="middle" dominant-baseline="central" font-size="${r * 1.1}" font-weight="700" fill="var(--card)" font-family="Nunito Sans, sans-serif">${list.length}</text>`;
      root.appendChild(g);
    }
  }, [key, clean]);
  return <figure className="min-w-0"><figcaption className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{label}</figcaption><div className="relative bg-card"><img src={image} alt={label} className="block h-auto w-full" /><div ref={ref} className="absolute inset-0" role="img" aria-label={`${label} — ${[...counts.values()].flat().length} findings marked`} dangerouslySetInnerHTML={{ __html: clean }} /></div></figure>;
}

export function VehicleDiagram({ defects, kind }: { defects: Defect[]; kind?: "truck" | "trailer" | undefined }) {
  const vehicle: "truck" | "trailer" = kind ?? (defects.some(d => /trailer/i.test(d.vehicleType)) ? "trailer" : "truck");
  // When kind is explicitly set, the caller has already filtered to the right vehicle's defects.
  // Normalize vehicleType so the drawing functions don't re-filter on a potentially wrong API label.
  const drawDefects = kind !== undefined ? defects.map(d => ({ ...d, vehicleType: kind })) : defects;
  return <section className="space-y-4" aria-label="Vehicle condition diagram">
    <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="text-sm font-bold uppercase tracking-wide">{vehicle === "truck" ? "Tractor" : "Trailer"}</h3><p className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className="h-3 w-3 rounded-full bg-sev-high" />Number of findings on that part</p></div>
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
      <Drawing svg={vehicle === "truck" ? truckSvg : trailerSvg} image={vehicle === "truck" ? truckImage.url : trailerImage.url} defects={drawDefects} vehicle={vehicle} label={vehicle === "truck" ? "Truck · top / underbody" : "Trailer · top / underbody"} />
      {vehicle === "truck" ? <Drawing sides svg={truckSidesSvg} image={truckSidesImage.url} defects={drawDefects} vehicle={vehicle} label="Truck · left / front / rear / right" /> : <Drawing svg={sidesSvg} image={sidesImage.url} defects={drawDefects} vehicle={vehicle} label="Trailer · left / front / right / rear" />}
    </div>
  </section>;
}
