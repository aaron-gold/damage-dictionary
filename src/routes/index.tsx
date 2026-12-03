import type { ReactNode } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ShieldAlert,
  Wrench,
  Clock,
  Gavel,
  ScanLine,
  MapPin,
  CheckCircle2,
  Images,
  List,
  ClipboardCheck,
} from "lucide-react";
import summary from "@/data/summary.json";
import { STATUS, DOT_TIERS, IMPACTS } from "@/components/summary/content";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "UVeye Damage Dictionary · Detection library" },
      {
        name: "description",
        content:
          "Get to know the truck and trailer damage UVeye can detect. A shared reference library for understanding findings and refining the catalog together.",
      },
      { property: "og:title", content: "UVeye Damage Dictionary · Detection library" },
      {
        property: "og:description",
        content:
          "Explore what UVeye can detect, understand each damage type, and refine the catalog together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Summary,
});

const tone = {
  ground: { text: "text-ground", bg: "bg-ground", soft: "bg-ground-soft" },
  soon: { text: "text-soon", bg: "bg-soon", soft: "bg-soon-soft" },
  later: { text: "text-later", bg: "bg-later", soft: "bg-later-soft" },
} as const;

const sev = (k: string) => (summary.sev as Record<string, number>)[k] ?? 0;
const tier = (k: string) => (summary.tier as Record<string, number>)[k] ?? 0;
const impact = (k: string) => (summary.impact as Record<string, number>)[k] ?? 0;

function Summary() {
  const statusCounts = [sev("1"), sev("2"), sev("3")];
  const maxArea = Math.max(...summary.areas.map((a) => a.s1 + a.s2 + a.s3));
  const maxImpact = Math.max(...IMPACTS.map((i) => impact(i.key)));

  return (
    <div className="min-h-screen">
      <header className="border-b border-border">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
          <div className="flex min-w-0 items-center gap-3">
            <img
              src="/brand/uveye-wordmark-dark.svg"
              alt="UVeye"
              className="h-4 w-auto shrink-0 dark:hidden"
            />
            <span className="h-4 w-px bg-border" />
            <span className="truncate text-sm font-medium text-muted-foreground">
              Damage Dictionary
            </span>
          </div>
          <nav className="flex shrink-0 items-center gap-1 text-sm">
            <a
              href="#read"
              className="hidden rounded-md px-3 py-2 text-muted-foreground hover:text-foreground sm:inline"
            >
              How to read it
            </a>
            <Button asChild size="sm">
              <Link to="/catalog">
                Explore catalog <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        {/* Purpose */}
        <section className="py-14 md:py-20">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-brand">
            <ScanLine className="h-4 w-4" /> A library of {summary.total} truck and trailer damage
            types
          </p>
          <h1 className="max-w-3xl text-4xl font-bold leading-[1.05] md:text-6xl">
            Damage Dictionary
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            Get to know what UVeye can detect: what each damage type looks like, why it matters, and
            its recommended action. A shared reference to review and refine together.
          </p>
        </section>

        <nav
          aria-label="Explore the dictionary"
          className="flex flex-wrap gap-2 border-y border-border py-4"
        >
          <Button asChild variant="ghost" size="sm">
            <Link to="/location">
              <MapPin />
              Location
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/damage-lines">
              <List />
              Damage Lines
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/parts">
              <Wrench />
              Car Parts
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/catalog">
              <Images />
              Browse
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/coverage">
              <ClipboardCheck />
              Coverage
            </Link>
          </Button>
        </nav>

        {/* Three numbers */}
        <section aria-label="Headline numbers" className="mt-6 grid gap-4 md:grid-cols-3">
          <Link to="/damage-lines" search={{ sev: "SEV 1" }}>
            <BigStat
              icon={<ShieldAlert className="h-5 w-5" />}
              toneKey="ground"
              value={sev("1")}
              label="Ground the vehicle"
              note="Safety or compliance risk. Hold for repair before dispatch."
            />
          </Link>
          <Link to="/damage-lines" search={{ dot: "1" }}>
            <BigStat
              icon={<Gavel className="h-5 w-5" />}
              toneKey="ground"
              value={tier("1")}
              label="DOT out-of-service"
              note="If found at roadside, the unit can't move until repaired."
            />
          </Link>
          <Link to="/damage-lines" search={{ sev: "SEV 2" }}>
            <BigStat
              icon={<Wrench className="h-5 w-5" />}
              toneKey="soon"
              value={sev("2")}
              label="Costing you money"
              note="Fuel, repairs that grow, PM items due. Schedule them soon."
            />
          </Link>
        </section>

        {/* Mix bar */}
        <section className="mt-10 rounded-xl border border-border bg-card p-6">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-lg font-semibold">
              {summary.total} damage types, grouped by urgency
            </h2>
            <span className="inline-flex items-center gap-2 text-sm text-muted-foreground">
              Most urgent <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" /> Least urgent
            </span>
          </div>
          <div
            className="urgency-scale flex h-4 w-full overflow-hidden rounded-full"
            role="img"
            aria-label={`Urgency fades from Ground it: ${sev("1")} damage types, through Fix soon: ${sev("2")}, to Can wait: ${sev("3")}.`}
          >
            {STATUS.map((s, i) => (
              <div
                key={s.key}
                className="h-full border-r-2 border-background last:border-r-0"
                style={{ width: `${((statusCounts[i] ?? 0) / summary.total) * 100}%` }}
              />
            ))}
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {STATUS.map((s, i) => (
              <div key={s.key} className="flex items-start gap-3">
                <span className={cn("mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full", tone[s.key].bg)} />
                <div className="min-w-0">
                  <Link
                    to="/damage-lines"
                    search={{ sev: s.sev }}
                    className="font-semibold hover:underline"
                  >
                    {s.label}{" "}
                    <span className="font-normal text-muted-foreground">· {statusCounts[i]}</span>
                  </Link>
                  <div className="text-sm text-muted-foreground">{s.action}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Where + cost + top parts */}
        <section className="mt-6 grid gap-6 lg:grid-cols-3">
          <Panel title="Where the risk is" icon={<MapPin className="h-4 w-4" />}>
            <ul className="space-y-5">
              {summary.areas.map((a) => {
                const total = a.s1 + a.s2 + a.s3;
                return (
                  <li key={a.area}>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="font-medium">{a.area}</span>
                      <span className="text-muted-foreground">
                        <span className="font-semibold text-ground">{a.s1}</span> ground it ·{" "}
                        {total} total
                      </span>
                    </div>
                    <div
                      className="flex h-2.5 overflow-hidden rounded-full bg-muted"
                      style={{ width: `${(total / maxArea) * 100}%` }}
                    >
                      <div className="bg-ground" style={{ width: `${(a.s1 / total) * 100}%` }} />
                      <div className="bg-soon" style={{ width: `${(a.s2 / total) * 100}%` }} />
                      <div className="bg-later" style={{ width: `${(a.s3 / total) * 100}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-5 text-sm text-muted-foreground">
              Almost every undercarriage finding is a grounding issue.
            </p>
          </Panel>

          <Panel title="What it costs" icon={<Wrench className="h-4 w-4" />}>
            <ul className="space-y-3">
              {IMPACTS.map((i) => (
                <li key={i.key} title={i.help}>
                  <div className="mb-1 flex justify-between text-sm">
                    <span className="font-medium">{i.label}</span>
                    <span className="text-muted-foreground">{impact(i.key)}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-muted">
                    <div
                      className="h-1.5 rounded-full bg-brand"
                      style={{ width: `${(impact(i.key) / maxImpact) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Top parts to fix now" icon={<ShieldAlert className="h-4 w-4" />}>
            <ol className="divide-y divide-border">
              {summary.topParts.map((p, n) => (
                <li key={p.part} className="flex items-center gap-3 py-2.5 first:pt-0">
                  <span className="w-5 shrink-0 text-sm font-semibold text-muted-foreground">
                    {n + 1}
                  </span>
                  <Link
                    to="/damage-lines"
                    search={{ q: p.part, dot: "1" }}
                    className="min-w-0 flex-1 truncate font-medium hover:underline"
                  >
                    {p.part}
                  </Link>
                  <span className="shrink-0 rounded-full bg-ground-soft px-2 py-0.5 text-xs font-semibold text-ground">
                    {p.oos} OOS
                  </span>
                </li>
              ))}
            </ol>
            <p className="mt-4 text-sm text-muted-foreground">
              Parts with the most DOT out-of-service damage types.
            </p>
          </Panel>
        </section>

        {/* How to read it (from the old welcome popup) */}
        <section id="read" className="scroll-mt-6 py-20">
          <h2 className="text-3xl font-bold">How to read it</h2>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Every damage type answers three separate questions. They don't always agree: a "ground
            it" item isn't always a DOT item, and a DOT item isn't always "ground it".
          </p>

          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            <ReadCard q="How urgent?" a="UVeye status">
              {STATUS.map((s) => (
                <Row
                  key={s.key}
                  badge={
                    <span
                      className={cn(
                        "rounded-full px-2 py-0.5 text-xs font-semibold",
                        tone[s.key].soft,
                        tone[s.key].text,
                      )}
                    >
                      {s.label}
                    </span>
                  }
                  sub={s.sev}
                >
                  {s.desc} <b className="font-medium text-foreground">{s.action}</b>
                </Row>
              ))}
            </ReadCard>
            <ReadCard q="What do the rules say?" a="DOT status">
              {DOT_TIERS.map((t) => (
                <Row
                  key={t.n}
                  badge={
                    <span className="inline-flex items-center gap-1 rounded-sm border border-foreground/20 px-1.5 py-0.5 text-xs font-semibold">
                      <Gavel className="h-3 w-3" />
                      {t.label}
                    </span>
                  }
                  sub={`Tier ${t.n} · ${tier(t.n)}`}
                >
                  {t.help}
                </Row>
              ))}
            </ReadCard>
            <ReadCard q="What does it cost?" a="Impact">
              {IMPACTS.map((i) => (
                <Row
                  key={i.key}
                  badge={
                    <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-semibold">
                      {i.label}
                    </span>
                  }
                  sub={`${impact(i.key)}`}
                >
                  {i.help}
                </Row>
              ))}
            </ReadCard>
          </div>

          <div className="mt-10 grid gap-4 rounded-xl bg-muted p-6 md:grid-cols-3">
            {[
              ["Find a part", "Pick it on the truck diagram, or search."],
              ["Open its details", "Photos, the regulation and why it matters."],
              ["Take action", "The recommended yard action for that damage."],
            ].map(([t, d], n) => (
              <div key={t} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-background text-sm font-semibold">
                  {n + 1}
                </span>
                <div>
                  <div className="font-semibold">{t}</div>
                  <div className="text-sm text-muted-foreground">{d}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-6 py-6 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            {summary.withPhotos} of {summary.total} damage types have reference photos
          </span>
          <span className="inline-flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Catalog snapshot
          </span>
        </div>
      </footer>
    </div>
  );
}

function BigStat({
  icon,
  toneKey,
  value,
  label,
  note,
}: {
  icon: ReactNode;
  toneKey: keyof typeof tone;
  value: number;
  label: string;
  note: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div
        className={cn(
          "mb-6 inline-flex h-9 w-9 items-center justify-center rounded-lg",
          tone[toneKey].soft,
          tone[toneKey].text,
        )}
      >
        {icon}
      </div>
      <div
        className={cn(
          "font-display text-6xl font-extrabold leading-none tracking-tight",
          tone[toneKey].text,
        )}
      >
        {value}
      </div>
      <div className="mt-3 text-lg font-semibold">{label}</div>
      <p className="mt-1 text-sm text-muted-foreground">{note}</p>
    </div>
  );
}

function Panel({ title, icon, children }: { title: string; icon: ReactNode; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <h2 className="mb-5 flex items-center gap-2 text-base font-semibold">
        <span className="text-muted-foreground">{icon}</span>
        {title}
      </h2>
      {children}
    </div>
  );
}

function ReadCard({ q, a, children }: { q: string; a: string; children: ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {a}
      </div>
      <h3 className="mt-1 text-xl font-bold">{q}</h3>
      <div className="mt-5 space-y-4">{children}</div>
    </div>
  );
}

function Row({ badge, sub, children }: { badge: ReactNode; sub: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2">
        {badge}
        <span className="text-xs text-muted-foreground">{sub}</span>
      </div>
      <p className="text-sm text-muted-foreground">{children}</p>
    </div>
  );
}
