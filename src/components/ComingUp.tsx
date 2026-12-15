import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ENTRY_TYPES, daysBetween, todayStr, type Data } from "@/lib/store";
import { t, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function ComingUp({ data, lang, onDone }: { data: Data; lang: Lang; onDone: (id: string) => void }) {
  const today = todayStr();
  const items = data.entries.filter((e) => e.remindOn && !e.remindDone).sort((a, b) => a.remindOn!.localeCompare(b.remindOn!)).slice(0, 5);
  return (
    <Card className="border-white/10 bg-card/70">
      <CardHeader><CardTitle className="text-base">{t("comingUp", lang)}</CardTitle></CardHeader>
      <CardContent>
        {items.length === 0 ? <p className="text-sm text-muted-foreground">{t("nothingUp", lang)}</p> : (
          <ul className="flex flex-col gap-2">
            {items.map((e) => {
              const n = daysBetween(today, e.remindOn!);
              const ty = ENTRY_TYPES.find((x) => x.id === e.type)!;
              const plot = data.plots.find((p) => p.id === e.plotId);
              return (
                <li key={e.id} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] p-2.5">
                  <span className={cn("grid size-9 place-items-center rounded-lg border text-lg", ty.color)} aria-hidden>{ty.icon}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{t(ty.id, lang)}{plot ? " · " + plot.name : ""}</div>
                    <div className={cn("text-xs", n < 0 ? "text-red-300" : n === 0 ? "text-amber-300" : "text-muted-foreground")}>{n < 0 ? t("overdue", lang) + " " + -n + "d" : n === 0 ? t("dueToday", lang) : t("inDays", lang, { n })}</div>
                  </div>
                  <Button size="sm" variant="secondary" onClick={() => onDone(e.id)} aria-label={t("done", lang)}><Check className="size-4" />{t("done", lang)}</Button>
                </li>
              );
            })}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
