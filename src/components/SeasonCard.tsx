import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MONTHS, t, type Lang } from "@/lib/i18n";
import { seasonNow } from "@/lib/calendar";

export function SeasonCard({ lang }: { lang: Lang }) {
  const mo = new Date().getMonth() + 1;
  const s = seasonNow(mo, lang);
  const row = (icon: string, label: string, items: string[]) => items.length > 0 && (
    <div className="flex gap-2 text-sm"><span aria-hidden>{icon}</span><div><span className="text-muted-foreground">{label}: </span>{items.join(" · ")}</div></div>
  );
  return (
    <Card className="border-white/10 bg-card/70">
      <CardHeader><CardTitle className="text-base">{t("seasonNow", lang)} · {MONTHS[lang][mo - 1]}</CardTitle></CardHeader>
      <CardContent className="flex flex-col gap-2">
        {row("🌱", t("legendSow", lang), s.sow)}
        {row("🌾", t("legendHarvest", lang), s.harvest)}
        {row("🌿", t("legendGrow", lang), s.growing)}
        <p className="text-[11px] text-muted-foreground">{t("calIntro", lang)}</p>
      </CardContent>
    </Card>
  );
}
