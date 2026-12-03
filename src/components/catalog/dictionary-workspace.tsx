import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import {
  BookOpen,
  LayoutDashboard,
  MapPin,
  List,
  Layers,
  Images,
  ClipboardCheck,
  Download,
  Search,
  X,
  Moon,
  Sun,
  Plus,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Menu,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatalogSearch } from "./catalog-search";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { catalogQuery, diagramUrls } from "./query";
import { filterCatalog, groupParts, severityLabel, sortCatalog } from "./model";
import { CatalogBrowser } from "./catalog-browser";
import { CatalogDiagram } from "./diagram";
import { PartDetail } from "./part-detail";
import { DamageLines, PartsTable, CoverageTable } from "./catalog-tables";
import { ExportView } from "./export-view";
import { useReview } from "./review-context";
import { applyReview } from "./review-model";
import { AddDamageLine, ReviewBar } from "./review-tools";
import type { DictionarySearch } from "./search";
import type { DamageLine, PartGroup } from "./types";
export type DictionaryView = "browse" | "parts" | "lines" | "location" | "coverage" | "export";
const navigation = [
  { to: "/", label: "Overview", icon: LayoutDashboard },
  { to: "/location", label: "Location", icon: MapPin },
  { to: "/damage-lines", label: "Damage Lines", icon: List },
  { to: "/parts", label: "Car Parts", icon: Layers },
  { to: "/catalog", label: "Browse", icon: Images },
  { to: "/coverage", label: "Coverage", icon: ClipboardCheck },
] as const;
const paths = {
  browse: "/catalog",
  parts: "/parts",
  lines: "/damage-lines",
  location: "/location",
  coverage: "/coverage",
  export: "/export",
} as const;
const titles = {
  browse: "Browse catalog",
  parts: "Car Parts",
  lines: "Damage Lines",
  location: "Location",
  coverage: "Coverage & links",
  export: "Export dictionary",
};
export function DictionaryWorkspace({
  view,
  search,
}: {
  view: DictionaryView;
  search: DictionarySearch;
}) {
  const { data: original } = useSuspenseQuery(catalogQuery);
  const review = useReview();
  const navigate = useNavigate();
  const rows = useMemo(() => applyReview(original, review.draft), [original, review.draft]);
  const [selected, setSelected] = useState<{ part: PartGroup; id?: string } | null>(null);
  const [adding, setAdding] = useState<string | null>(null),
    [mobileNav, setMobileNav] = useState(false),
    [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  const update = (change: DictionarySearch) => {
    void navigate({
      to: paths[view],
      search: (previous) => ({ ...previous, page: 1, ...change }),
      replace: true,
    });
  };
  const filtered = useMemo(
    () =>
      filterCatalog(rows, {
        search: search.q ?? "",
        vehicle: search.vehicle ?? "",
        severity: search.sev ?? "",
        category: search.category ?? "",
        photosOnly: false,
        dot: search.dot ?? "",
        area: search.area ?? "",
        detection: search.detection ?? "",
        coverage: search.coverage ?? "",
      }),
    [
      rows,
      search.q,
      search.vehicle,
      search.sev,
      search.category,
      search.dot,
      search.area,
      search.detection,
      search.coverage,
    ],
  );
  const sorted = useMemo(
    () => sortCatalog(filtered, search.sort ?? "sev", search.desc ?? false),
    [filtered, search.sort, search.desc],
  );
  const pageCount = Math.max(1, Math.ceil(sorted.length / 40)),
    page = Math.min(search.page ?? 1, pageCount);
  const visible = sorted.slice((page - 1) * 40, page * 40);
  const allParts = useMemo(() => groupParts(rows), [rows]);
  const filteredParts = useMemo(() => groupParts(filtered), [filtered]);
  const open = (part: PartGroup, id?: string) => {
    const fullPart = allParts.find((p) => p.name === part.name);
    if (fullPart) setSelected({ part: fullPart, ...(id ? { id } : {}) });
  };
  const openRow = (row: DamageLine) => {
    const part = allParts.find((p) => p.name === row.carPart);
    if (part) open(part, row.id);
  };
  const currentPart = selected ? allParts.find((p) => p.name === selected.part.name) : null;
  const options = (key: "category" | "area" | "detection") =>
    [...new Set(rows.map((r) => r[key]))].filter(Boolean).sort();
  const selectFilter = (
    key: "vehicle" | "dot" | "category" | "area" | "detection" | "coverage",
    label: string,
    values: [string, string][],
  ) => (
    <Select
      value={search[key] || "all"}
      onValueChange={(v) => update({ [key]: v === "all" ? "" : v })}
    >
      <SelectTrigger
        aria-label={`Filter ${label.toLowerCase()}`}
        className="w-full sm:w-auto sm:min-w-36"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}: all</SelectItem>
        {values.map(([value, text]) => (
          <SelectItem key={value} value={value}>
            {text}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
  const active = Boolean(
    search.q ||
    search.vehicle ||
    search.sev ||
    search.category ||
    search.dot ||
    search.area ||
    search.detection ||
    search.coverage,
  );
  const photoCount = filtered.filter((r) => r.images.damaged.some((i) => !i.gt)).length;
  return (
    <div className="flex min-h-screen bg-background">
      <aside
        className={cn(
          "dictionary-rail fixed inset-y-0 left-0 z-40 flex w-52 flex-col bg-rail text-rail-foreground lg:sticky lg:top-0 lg:h-screen lg:shrink-0",
          mobileNav ? "flex" : "hidden lg:flex",
        )}
      >
        <Link to="/" className="border-b border-rail-foreground/15 px-5 py-7">
          <img src="/brand/uveye-wordmark-light.svg" alt="UVeye" className="h-5 w-auto" />
          <p className="mt-3 text-xs text-rail-foreground/60">Damage Dictionary</p>
        </Link>
        <nav aria-label="Dictionary pages" className="space-y-1 px-3 py-5">
          {navigation.map((n) => (
            <Button
              key={n.to}
              asChild
              variant="ghost"
              className={cn(
                "w-full justify-start text-rail-foreground/75 hover:bg-rail-active hover:text-rail-foreground",
                paths[view] === n.to && "bg-rail-active text-rail-foreground",
              )}
            >
              <Link
                to={n.to}
                search={n.to === "/" ? {} : search}
                onClick={() => setMobileNav(false)}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            </Button>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-rail-foreground/15 px-3 py-4">
          <Button
            asChild
            variant="ghost"
            className="w-full justify-start text-rail-foreground/75 hover:bg-rail-active hover:text-rail-foreground"
          >
            <Link to="/" hash="read">
              <BookOpen />
              About this library
            </Link>
          </Button>
          <Button
            variant="ghost"
            className="w-full justify-start text-rail-foreground/75 hover:bg-rail-active hover:text-rail-foreground"
            onClick={() => {
              document.documentElement.classList.toggle("dark");
              setDark(!dark);
            }}
          >
            {dark ? <Sun /> : <Moon />}
            {dark ? "Light mode" : "Dark mode"}
          </Button>
          <p className="px-3 pt-3 text-[11px] text-rail-foreground/40">UVeye · Detection library</p>
        </div>
      </aside>
      {mobileNav && (
        <div
          role="presentation"
          className="fixed inset-0 z-30 bg-foreground/40 lg:hidden"
          onClick={() => setMobileNav(false)}
        />
      )}
      <div className="dictionary-main min-w-0 flex-1">
        <header className="dictionary-topbar flex flex-wrap items-center justify-between gap-4 border-b border-border bg-card px-5 py-5 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Open dictionary navigation"
              className="lg:hidden"
              onClick={() => setMobileNav(!mobileNav)}
            >
              <Menu />
            </Button>
            <div>
              <p className="mb-1 text-xs font-medium text-brand">Damage Dictionary</p>
              <h1 className="text-2xl font-semibold">{titles[view]}</h1>
              <p className="mt-1 text-xs text-muted-foreground">
                {filtered.length} damage types · {filteredParts.length} parts
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <label className="flex cursor-pointer items-center gap-2 text-sm">
              <Switch
                checked={review.enabled}
                onCheckedChange={review.setEnabled}
                aria-label="Edit mode"
              />
              Edit mode
            </label>
            <Button asChild variant="outline" size="sm">
              <Link to="/export" search={search}>
                <Download />
                Export
              </Link>
            </Button>
          </div>
        </header>
        <ReviewBar rows={rows} />
        <section
          aria-label="Dictionary filters"
          className="dictionary-controls border-b border-border bg-card px-5 py-4 sm:px-7"
        >
          <div className="flex flex-wrap items-center gap-2">
            <CatalogSearch value={search.q ?? ""} onSearch={(q) => update({ q })} />
            {selectFilter("vehicle", "Vehicle", [
              ["Truck", "Truck"],
              ["Trailer", "Trailer"],
              ["Both", "Shared parts"],
            ])}
            {selectFilter("dot", "DOT status", [
              ["1", "DOT out-of-service"],
              ["2", "DOT violation"],
              ["3", "State DOT"],
              ["4", "Non-DOT"],
            ])}
            {selectFilter(
              "category",
              "Category",
              options("category").map((v) => [v, v]),
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {Object.entries(severityLabel).map(([sev, label]) => {
              const activeSevs = (search.sev ?? "").split(",").filter(Boolean),
                on = activeSevs.includes(sev);
              return (
                <Button
                  key={sev}
                  variant={on ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={on}
                  onClick={() =>
                    update({
                      sev: (on ? activeSevs.filter((s) => s !== sev) : [...activeSevs, sev]).join(
                        ",",
                      ),
                    })
                  }
                >
                  <span
                    className={cn(
                      "h-2 w-2 rounded-full",
                      sev === "SEV 1" ? "bg-ground" : sev === "SEV 2" ? "bg-soon" : "bg-later",
                    )}
                  />
                  {label}
                  <span className="text-muted-foreground">
                    {rows.filter((r) => r.sev === sev).length}
                  </span>
                </Button>
              );
            })}
            <details className="ml-auto w-full sm:w-auto">
              <summary className="cursor-pointer py-2 text-xs font-medium text-muted-foreground">
                More filters{search.area || search.detection ? " · active" : ""}
              </summary>
              <div className="flex flex-wrap gap-2 py-2">
                {selectFilter(
                  "area",
                  "Area",
                  options("area").map((v) => [v, v]),
                )}
                {selectFilter(
                  "detection",
                  "Damage type",
                  options("detection").map((v) => [v, v]),
                )}
              </div>
            </details>
            {active && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  void navigate({ to: paths[view], search: {} });
                }}
              >
                <X />
                Reset
              </Button>
            )}
          </div>
        </section>
        <main className="px-5 pb-10 sm:px-7">
          <div className="dictionary-controls flex flex-wrap items-center justify-between gap-3 py-4">
            <div className="flex flex-wrap gap-1" role="group" aria-label="Photo coverage">
              {[
                ["", "All"],
                ["has-photos", "With photos"],
                ["no-photos", "Missing photos"],
                ["no-link", "No scan link"],
              ].map(([value, label]) => (
                <Button
                  key={value}
                  variant={(search.coverage ?? "") === value ? "secondary" : "ghost"}
                  size="sm"
                  aria-pressed={(search.coverage ?? "") === value}
                  onClick={() => update({ coverage: value ?? "" })}
                >
                  {label}
                </Button>
              ))}
            </div>
            {review.enabled && (
              <Button size="sm" onClick={() => setAdding("")}>
                <Plus />
                Add damage line
              </Button>
            )}
          </div>
          {view === "coverage" && (
            <section className="mb-6 grid grid-cols-3 gap-4 border-y border-border py-5">
              {[
                [photoCount, "With photos"],
                [filtered.filter((r) => r.scanLinks.length).length, "Scan links"],
                [filtered.length - photoCount, "Missing photos"],
              ].map(([n, label]) => (
                <div key={label}>
                  <p className="text-3xl font-semibold">{n}</p>
                  <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </section>
          )}
          {view === "lines" && (
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground" />
              <Select value={search.sort ?? "sev"} onValueChange={(v) => update({ sort: v })}>
                <SelectTrigger aria-label="Sort damage lines" className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[
                    ["sev", "Severity"],
                    ["dot", "DOT status"],
                    ["carPart", "Car part"],
                    ["category", "Category"],
                    ["vehicle", "Vehicle"],
                    ["detection", "Damage type"],
                  ].map(([v, l]) => (
                    <SelectItem key={v} value={v ?? ""}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button variant="ghost" size="sm" onClick={() => update({ desc: !search.desc })}>
                {search.desc ? "Descending" : "Ascending"}
              </Button>
            </div>
          )}
          {view === "browse" && <CatalogBrowser rows={filtered} onSelectPart={open} />}
          {view === "parts" && (
            <PartsTable
              rows={filtered}
              onOpen={open}
              {...(review.enabled ? { onAdd: (part: string) => setAdding(part) } : {})}
            />
          )}
          {view === "lines" && <DamageLines rows={visible} onOpen={openRow} />}
          {view === "location" && (
            <CatalogDiagram rows={filtered} urls={diagramUrls()} onSelectPart={open} />
          )}
          {view === "coverage" && (
            <CoverageTable
              rows={visible}
              sort={search.sort ?? "sev"}
              desc={search.desc ?? false}
              onSort={(col) =>
                update({ sort: col, desc: col === search.sort ? !search.desc : false })
              }
              onOpen={openRow}
            />
          )}
          {view === "export" && <ExportView rows={sorted} />}
          {!filtered.length && (
            <div className="py-16 text-center">
              <Search className="mx-auto mb-3 h-6 w-6 text-muted-foreground" />
              <h2 className="text-lg font-semibold">No matching damage types</h2>
              <Button
                variant="link"
                onClick={() => {
                  void navigate({ to: paths[view], search: {} });
                }}
              >
                Clear filters
              </Button>
            </div>
          )}
          {(view === "lines" || view === "coverage") && filtered.length > 40 && (
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <p className="text-xs text-muted-foreground">
                {(page - 1) * 40 + 1}–{Math.min(page * 40, sorted.length)} of {sorted.length}
              </p>
              <div className="flex items-center gap-3">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Previous page"
                  disabled={page <= 1}
                  onClick={() => update({ page: page - 1 })}
                >
                  <ChevronLeft />
                </Button>
                <span className="text-xs">
                  {page} / {pageCount}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label="Next page"
                  disabled={page >= pageCount}
                  onClick={() => update({ page: page + 1 })}
                >
                  <ChevronRight />
                </Button>
              </div>
            </div>
          )}
        </main>
        {currentPart && (
          <PartDetail
            key={currentPart.name + (selected?.id ?? "")}
            part={currentPart}
            {...(selected?.id ? { initialId: selected.id } : {})}
            onClose={() => setSelected(null)}
          />
        )}
        {adding !== null && (
          <AddDamageLine rows={rows} defaultPart={adding} onClose={() => setAdding(null)} />
        )}
      </div>
    </div>
  );
}
