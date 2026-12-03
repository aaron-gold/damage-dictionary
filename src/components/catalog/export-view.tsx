import { useState } from "react";
import { Download, Printer, FileJson, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { catalogCsv, downloadFile, exportRecords, exportColumns } from "./export";
import type { DamageLine } from "./types";
export function ExportView({ rows }: { rows: DamageLine[] }) {
  const [format, setFormat] = useState("pdf"),
    [brand, setBrand] = useState("UVeye");
  const records = exportRecords(rows);
  return (
    <section className="dictionary-report py-6">
      <div className="dictionary-controls mb-8 flex flex-wrap items-end justify-between gap-5">
        <div className="flex flex-wrap gap-5">
          <div className="space-y-2">
            <p className="text-sm font-medium">Report branding</p>
            <Select value={brand} onValueChange={setBrand}>
              <SelectTrigger aria-label="Report branding" className="w-44">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {["UVeye", "MVT", "Walmart", "Amazon"].map((b) => (
                  <SelectItem key={b} value={b}>
                    {b}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <p className="text-sm font-medium">Format</p>
            <div className="flex gap-1" role="group" aria-label="Export format">
              {[
                ["pdf", "PDF", Printer],
                ["csv", "CSV", FileSpreadsheet],
                ["json", "JSON", FileJson],
              ].map(([value, label, Icon]) => {
                const v = String(value);
                const Symbol = Icon as typeof Printer;
                return (
                  <Button
                    key={v}
                    variant={format === v ? "default" : "outline"}
                    aria-pressed={format === v}
                    onClick={() => setFormat(v)}
                  >
                    <Symbol />
                    {String(label)}
                  </Button>
                );
              })}
            </div>
          </div>
        </div>
        <Button
          disabled={!rows.length}
          onClick={() => {
            if (format === "pdf") window.print();
            else
              downloadFile(
                format === "csv" ? catalogCsv(rows) : JSON.stringify(records, null, 2),
                `${brand.toLowerCase()}-damage-dictionary.${format}`,
                format === "csv" ? "text/csv;charset=utf-8" : "application/json",
              );
          }}
        >
          {format === "pdf" ? <Printer /> : <Download />}
          {format === "pdf" ? "Print / Save PDF" : `Download ${format.toUpperCase()}`}
        </Button>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b-2 border-foreground pb-4">
        <div>
          <p className="text-sm font-semibold text-brand">
            {brand === "UVeye" ? "UVeye" : `${brand} · UVeye`}
          </p>
          <h2 className="mt-1 text-2xl font-bold">Damage Dictionary</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          {rows.length} damage types ·{" "}
          {rows.filter((r) => r.images.damaged.some((i) => !i.gt)).length} with examples
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="mt-4 w-full min-w-[720px] text-left text-xs">
          <thead>
            <tr>
              {exportColumns.map((c) => (
                <th key={c} className="border-b border-border px-2 py-3 font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {records.map((record, i) => (
              <tr key={rows[i]?.id ?? i} className="border-b border-border even:bg-muted/50">
                {exportColumns.map((c) => (
                  <td key={c} className="max-w-64 px-2 py-3 align-top">
                    {record[c]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-6 text-xs text-muted-foreground">
        UVeye Damage Dictionary · Detection library
      </p>
    </section>
  );
}
