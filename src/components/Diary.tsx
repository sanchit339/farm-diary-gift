import { useMemo, useState } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ENTRY_TYPES, type Data, type EntryType } from "@/lib/store";
import { t, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export const fmtDate = (s: string, lang: Lang) => new Date(s + "T12:00:00").toLocaleDateString(lang === "mr" ? "mr-IN" : "en-IN", { weekday: "short", day: "numeric", month: "short" });
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 0 });

export function Diary({ data, lang, onDelete, onExamples, onAdd }: { data: Data; lang: Lang; onDelete: (id: string) => void; onExamples: () => void; onAdd: () => void }) {
  const [type, setType] = useState<EntryType | "all">("all");
  const [plot, setPlot] = useState<string | "all">("all");
  const rows = useMemo(() => data.entries.filter((e) => (type === "all" || e.type === type) && (plot === "all" || e.plotId === plot)).sort((a, b) => b.date.localeCompare(a.date) || b.created - a.created), [data, type, plot]);
  const groups = useMemo(() => { const m = new Map<string, typeof rows>(); for (const e of rows) m.set(e.date, [...(m.get(e.date) || []), e]); return [...m.entries()]; }, [rows]);

  if (data.entries.length === 0)
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed border-white/15 p-8 text-center">
        <div className="text-5xl" aria-hidden>📒</div>
        <p className="text-sm text-muted-foreground">{t("emptyDiary", lang)}</p>
        <div className="flex gap-2"><Button onClick={onAdd}>{t("addEntry", lang)}</Button><Button variant="outline" onClick={onExamples}>{t("loadExamples", lang)}</Button></div>
        <p className="text-[11px] text-muted-foreground">{t("onlyPhone", lang)}</p>
      </div>
    );
  return (
    <div className="flex flex-col gap-4">
      <div className="nns-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Pill on={type === "all"} onClick={() => setType("all")}>{t("all", lang)}</Pill>
        {ENTRY_TYPES.map((x) => <Pill key={x.id} on={type === x.id} onClick={() => setType(x.id)}>{x.icon} {t(x.id, lang)}</Pill>)}
      </div>
      {data.plots.length > 0 && (
        <div className="nns-scroll -mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          <Pill on={plot === "all"} onClick={() => setPlot("all")} subtle>{t("plot", lang)}: {t("all", lang)}</Pill>
          {data.plots.map((p) => <Pill key={p.id} on={plot === p.id} onClick={() => setPlot(p.id)} subtle>{p.name}</Pill>)}
        </div>
      )}
      {groups.map(([date, es]) => (
        <section key={date}>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{fmtDate(date, lang)}</h3>
          <ul className="flex flex-col gap-2">
            {es.map((e) => {
              const ty = ENTRY_TYPES.find((x) => x.id === e.type)!;
              const p = data.plots.find((x) => x.id === e.plotId);
              return (
                <li key={e.id} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-card/70 p-3">
                  <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl border text-xl", ty.color)} aria-hidden>{ty.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 text-sm font-medium"><span>{t(ty.id, lang)}</span>{p && <span className="text-xs font-normal text-muted-foreground">{p.name}{p.crop ? " · " + p.crop : ""}</span>}</div>
                    {e.note && <p className="mt-0.5 break-words text-sm text-muted-foreground">{e.note}</p>}
                    <div className="mt-1 flex flex-wrap gap-2 text-[11px]">
                      {e.amount ? <span className="rounded-full border border-orange-400/30 bg-orange-400/10 px-2 py-0.5 text-orange-200">{rupees(e.amount)}</span> : null}
                      {e.remindOn && !e.remindDone ? <span className="rounded-full border border-white/10 px-2 py-0.5 text-muted-foreground">⏰ {fmtDate(e.remindOn, lang)}</span> : null}
                    </div>
                  </div>
                  <Button variant="ghost" size="icon-sm" className="text-muted-foreground hover:text-red-300" onClick={() => onDelete(e.id)} aria-label="Delete"><Trash2 className="size-4" /></Button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {rows.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">-</p>}
    </div>
  );
}

function Pill({ on, onClick, children, subtle }: { on: boolean; onClick: () => void; children: React.ReactNode; subtle?: boolean }) {
  return <button onClick={onClick} aria-pressed={on} className={cn("shrink-0 rounded-full border px-3 py-1.5 text-sm transition", on ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-100" : "border-white/10 text-muted-foreground", subtle && "py-1 text-xs")}>{children}</button>;
}
