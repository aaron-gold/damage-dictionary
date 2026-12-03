import { useState } from "react";
import { Plus, Download, Copy, Undo2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useReview } from "./review-context";
import { safeInspectionUrl } from "./review-model";
import { downloadFile } from "./export";
import { severityLabel } from "./model";
import type { DamageLine, Severity } from "./types";
export function AddDamageLine({
  rows,
  defaultPart = "",
  onClose,
}: {
  rows: DamageLine[];
  defaultPart?: string;
  onClose: () => void;
}) {
  const review = useReview();
  const [part, setPart] = useState(defaultPart),
    [detection, setDetection] = useState("");
  const [sev, setSev] = useState<Severity>("SEV 2"),
    [vehicle, setVehicle] = useState("Truck");
  const [link, setLink] = useState(""),
    [note, setNote] = useState(""),
    [error, setError] = useState("");
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent>
        <DialogTitle>Add a damage line</DialogTitle>
        <DialogDescription>Review draft · original catalog stays unchanged</DialogDescription>
        <form
          className="space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!part.trim() || !detection.trim()) {
              setError("Choose a part and damage type.");
              return;
            }
            if (
              rows.some(
                (r) =>
                  r.carPart.toLowerCase() === part.trim().toLowerCase() &&
                  r.detection.toLowerCase() === detection.trim().toLowerCase() &&
                  r.vehicle === vehicle,
              )
            ) {
              setError("This damage line already exists for this vehicle.");
              return;
            }
            const url = link ? safeInspectionUrl(link) : null;
            if (link && !url) {
              setError("Use a secure UVeye inspection link.");
              return;
            }
            const id = `review-${crypto.randomUUID()}`;
            review.add({
              id,
              carPart: part.trim(),
              detection: detection.trim(),
              sev,
              vehicle,
              category:
                rows.find((r) => r.carPart.toLowerCase() === part.trim().toLowerCase())?.category ??
                "Uncategorized",
              area: "",
              orientation: "",
              impact: "",
              criteria: note,
              scanLinks: url ? [{ url, scanner: "Review" }] : [],
              images: { healthy: [], damaged: [] },
              dot: {},
            });
            onClose();
          }}
        >
          <label className="block space-y-1 text-sm">
            Car part
            <Input
              list="review-parts"
              value={part}
              onChange={(e) => setPart(e.target.value)}
              required
            />
            <datalist id="review-parts">
              {[...new Set(rows.map((r) => r.carPart))].sort().map((p) => (
                <option key={p} value={p} />
              ))}
            </datalist>
          </label>
          <label className="block space-y-1 text-sm">
            Damage type
            <Input
              list="review-detections"
              value={detection}
              onChange={(e) => setDetection(e.target.value)}
              required
            />
            <datalist id="review-detections">
              {[...new Set(rows.map((r) => r.detection))].sort().map((d) => (
                <option key={d} value={d} />
              ))}
            </datalist>
          </label>
          <div className="grid grid-cols-2 gap-3">
            <Select value={vehicle} onValueChange={setVehicle}>
              <SelectTrigger aria-label="New line vehicle">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["Truck", "Trailer", "Both", "Truck w/o Trailer"].map((v) => (
                  <SelectItem key={v} value={v}>
                    {v}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={sev}
              onValueChange={(v) => {
                if (v === "SEV 1" || v === "SEV 2" || v === "SEV 3") setSev(v);
              }}
            >
              <SelectTrigger aria-label="New line severity">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(severityLabel).map(([s, l]) => (
                  <SelectItem key={s} value={s}>
                    {s} · {l}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <label className="block space-y-1 text-sm">
            UVeye inspection link (optional)
            <Input type="url" value={link} onChange={(e) => setLink(e.target.value)} />
          </label>
          <label className="block space-y-1 text-sm">
            Reason or notes (optional)
            <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </label>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit">
            <Plus />
            Add to review
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
export function ReviewBar({ rows }: { rows: DamageLine[] }) {
  const review = useReview();
  const [open, setOpen] = useState(false),
    [copied, setCopied] = useState(false),
    [error, setError] = useState("");
  const count = review.draft.changes.length + review.draft.additions.length;
  const text = JSON.stringify({ scope: "General review draft", ...review.draft }, null, 2);
  if (!review.enabled && !count) return null;
  return (
    <div className="dictionary-review border-y border-brand/30 bg-soon-soft px-5 py-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="text-sm">
          <strong>Review draft · {count} items</strong>
          <p className="text-muted-foreground">
            {review.exported
              ? "Downloaded. New changes need another download."
              : "Not saved or shared. Download your review before leaving."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Review changes
          </Button>
          <Button
            size="sm"
            disabled={!count}
            onClick={() => {
              downloadFile(text, "uveye-review.json", "application/json");
              review.markExported();
            }}
          >
            <Download />
            Download review
          </Button>
        </div>
      </div>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[85dvh] overflow-y-auto">
          <DialogTitle>Review changes</DialogTitle>
          <DialogDescription>Draft proposals only · {count} items</DialogDescription>
          {review.draft.changes.map((c) => (
            <div key={c.id} className="border-b border-border py-3 text-sm">
              <strong>
                {rows.find((r) => r.id === c.id)?.carPart} ·{" "}
                {rows.find((r) => r.id === c.id)?.detection}
              </strong>
              {c.severity && (
                <p>
                  {c.severity} · {severityLabel[c.severity]}
                </p>
              )}
              {c.reason && <p>{c.reason}</p>}
              <p className="text-muted-foreground">
                {c.links?.length ?? 0} links · {(c.healthy?.length ?? 0) + (c.damaged?.length ?? 0)}{" "}
                ground truth photos
              </p>
              <Button variant="ghost" size="sm" onClick={() => review.remove(c.id)}>
                <Undo2 />
                Undo changes
              </Button>
            </div>
          ))}
          {review.draft.additions.map((r) => (
            <div key={r.id} className="border-b border-border py-3 text-sm">
              <strong>New · {r.carPart}</strong> · {r.detection} · {r.sev}
              <Button variant="ghost" size="sm" onClick={() => review.remove(r.id)}>
                <Trash2 />
                Remove line
              </Button>
            </div>
          ))}
          {!count && <p className="text-sm text-muted-foreground">No changes yet.</p>}
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={!count}
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text);
                  setCopied(true);
                } catch {
                  setError("Copy is unavailable. Download the review instead.");
                }
              }}
            >
              <Copy />
              {copied ? "Copied" : "Copy review"}
            </Button>
            <Button
              variant="outline"
              disabled={!count}
              onClick={() => {
                if (
                  window.confirm("Discard all review changes and restore the original catalog?")
                ) {
                  review.clear();
                  setOpen(false);
                }
              }}
            >
              <Trash2 />
              Discard all
            </Button>
          </div>
          {error && <p role="alert">{error}</p>}
        </DialogContent>
      </Dialog>
    </div>
  );
}
export function SeverityEditor({ row }: { row: DamageLine }) {
  const review = useReview();
  const [reason, setReason] = useState(
    review.draft.changes.find((c) => c.id === row.id)?.reason ?? "",
  );
  return (
    <div className="space-y-2">
      <p className="text-sm font-semibold">Proposed severity</p>
      <div className="flex flex-wrap gap-1">
        {(["SEV 1", "SEV 2", "SEV 3"] as const).map((sev) => (
          <Button
            key={sev}
            size="sm"
            variant={row.sev === sev ? "default" : "outline"}
            onClick={() => review.update({ id: row.id, severity: sev, reason })}
          >
            {sev} · {severityLabel[sev]}
          </Button>
        ))}
      </div>
      <Input
        aria-label="Severity change reason"
        placeholder="Reason (optional)"
        value={reason}
        onChange={(e) => {
          setReason(e.target.value);
          review.update({ id: row.id, reason: e.target.value });
        }}
      />
      {review.draft.changes.find((c) => c.id === row.id)?.severity && (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            review.undoSeverity(row.id);
            setReason("");
          }}
        >
          <Undo2 />
          Restore original severity
        </Button>
      )}
    </div>
  );
}
