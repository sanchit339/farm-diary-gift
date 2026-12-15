import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { daysBetween, todayStr, type Data } from "@/lib/store";
import { t, type Lang } from "@/lib/i18n";
import { rupees } from "./Diary";

export function Plots({ data, lang, onAdd, onAddEntry }: { data: Data; lang: Lang; onAdd: () => void; onAddEntry: (plotId: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {data.plots.map((p) => {
        const es = data.entries.filter((e) => e.plotId === p.id).sort((a, b) => b.date.localeCompare(a.date));
        const cost = es.reduce((a, e) => a + (e.amount || 0), 0);
        const sprays = es.filter((e) => e.type === "spray").length;
        const last = es[0];
        const ago = last ? daysBetween(last.date, todayStr()) : null;
        return (
          <Card key={p.id} className="border-white/10 bg-card/70">
            <CardContent className="flex flex-col gap-3 pt-4">
              <div className="flex items-start justify-between gap-2">
                <div><div className="text-lg font-semibold leading-tight">{p.name}</div><div className="text-sm text-muted-foreground">{p.crop || "-"}{p.acres ? " · " + p.acres + " ac" : ""}</div></div>
                <Button size="sm" variant="secondary" onClick={() => onAddEntry(p.id)}><Plus className="size-4" />{t("addEntry", lang)}</Button>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <Stat label={t("entries", lang)} value={String(es.length)} />
                <Stat label={t("sprays", lang)} value={String(sprays)} />
                <Stat label={t("expenses", lang)} value={cost > 0 ? rupees(cost) : "-"} />
              </div>
              <div className="text-xs text-muted-foreground">{last ? t("lastWork", lang) + ": " : t("noWork", lang)}{last && <Badge variant="outline" className="ml-1 h-5 text-[11px]">{t(last.type, lang)} · {ago === 0 ? t("today", lang) : ago + "d"}</Badge>}</div>
            </CardContent>
          </Card>
        );
      })}
      <Button variant="outline" className="h-12 border-dashed" onClick={onAdd}><Plus className="size-4" />{t("newPlot", lang)}</Button>
      <p className="text-center text-[11px] text-muted-foreground">{t("onlyPhone", lang)}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return <div className="rounded-xl border border-white/10 bg-white/[0.03] px-2 py-2"><div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div><div className="text-base font-semibold tabular-nums">{value}</div></div>;
}
