import { useCallback, useEffect, useState } from "react";
import { CloudOff, Droplets, RefreshCw, Thermometer, Wind } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cached, fetchForecast, goodSpray, wmo, type Forecast } from "@/lib/weather";
import { t, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const dayName = (d: string, lang: Lang, i: number) => (i === 0 ? t("today", lang) : i === 1 ? t("tomorrow", lang) : new Date(d + "T12:00:00").toLocaleDateString(lang === "mr" ? "mr-IN" : "en-IN", { weekday: "short" }));

export function WeatherCard({ lang }: { lang: Lang }) {
  const [f, setF] = useState<Forecast | null>(() => cached());
  const [state, setState] = useState<"loading" | "ok" | "offline" | "error">(cached() ? "loading" : "loading");
  const load = useCallback(async () => {
    setState("loading");
    try { setF(await fetchForecast()); setState("ok"); } catch { setState(cached() ? "offline" : "error"); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const w = f ? wmo(f.current.code, lang) : null;
  const next2Rain = f ? f.days.slice(0, 2).reduce((a, d) => a + d.rain, 0) : 0;
  const hotDry = f ? f.days[0].tmax >= 35 && next2Rain < 1 : false;
  return (
    <Card className="border-white/10 bg-card/70">
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-base">{t("weather", lang)}</CardTitle>
          <Button size="icon-sm" variant="ghost" onClick={load} aria-label={t("retry", lang)}><RefreshCw className={cn("size-4", state === "loading" && "animate-spin")} /></Button>
        </div>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {!f && state === "loading" && <div className="flex flex-col gap-3"><Skeleton className="h-16 w-full" /><Skeleton className="h-24 w-full" /></div>}
        {!f && state === "error" && (
          <div className="flex items-center gap-3 rounded-xl border border-amber-400/30 bg-amber-400/10 p-3 text-sm text-amber-100"><CloudOff className="size-5 shrink-0" /><span className="flex-1">{t("weatherFail", lang)}</span><Button size="sm" variant="secondary" onClick={load}>{t("retry", lang)}</Button></div>
        )}
        {f && w && (
          <>
            {state === "offline" && <div className="flex items-center gap-2 rounded-lg border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs text-amber-100"><CloudOff className="size-4" />{t("weatherOffline", lang)} {new Date(f.fetchedAt).toLocaleString(lang === "mr" ? "mr-IN" : "en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}</div>}
            <div className="flex items-center gap-4">
              <div className="text-5xl leading-none" aria-hidden>{w.icon}</div>
              <div>
                <div className="text-4xl font-semibold tabular-nums">{Math.round(f.current.temp)}°C</div>
                <div className="text-sm text-muted-foreground">{w.label}</div>
              </div>
              <div className="ml-auto grid gap-1 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5"><Wind className="size-3.5" />{Math.round(f.current.wind)} km/h</span>
                <span className="flex items-center gap-1.5"><Droplets className="size-3.5" />{f.current.humidity}%</span>
                <span className="flex items-center gap-1.5"><Thermometer className="size-3.5" />{Math.round(f.days[0].tmin)}° / {Math.round(f.days[0].tmax)}°</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {goodSpray(f.days[0]) ? <span className="rounded-full border border-emerald-400/40 bg-emerald-400/10 px-2.5 py-1 text-emerald-200">🧴 {t("goodSpray", lang)} · {t("today", lang)}</span> : <span className="rounded-full border border-white/15 px-2.5 py-1 text-muted-foreground">🧴 {t("noSpray", lang)} · {t("today", lang)}</span>}
              {next2Rain >= 5 && <span className="rounded-full border border-sky-400/40 bg-sky-400/10 px-2.5 py-1 text-sky-200">💧 {t("skipWater", lang)}</span>}
              {hotDry && <span className="rounded-full border border-amber-400/40 bg-amber-400/10 px-2.5 py-1 text-amber-200">🔥 {t("waterEarly", lang)}</span>}
            </div>
            <div>
              <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">{t("next7", lang)}</div>
              <ul className="nns-scroll -mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {f.days.map((d, i) => {
                  const x = wmo(d.code, lang);
                  const ok = goodSpray(d);
                  return (
                    <li key={d.date} className={cn("flex w-[72px] shrink-0 flex-col items-center gap-1 rounded-2xl border px-2 py-2.5 text-center", i === 0 ? "border-emerald-400/40 bg-emerald-400/[0.07]" : "border-white/10 bg-white/[0.02]")}>
                      <span className="text-[11px] text-muted-foreground">{dayName(d.date, lang, i)}</span>
                      <span className="text-2xl" aria-label={x.label}>{x.icon}</span>
                      <span className="text-xs font-medium tabular-nums">{Math.round(d.tmax)}° <span className="text-muted-foreground">{Math.round(d.tmin)}°</span></span>
                      <span className="text-[11px] tabular-nums text-sky-300">{d.chance}% · {d.rain.toFixed(d.rain < 10 ? 1 : 0)}mm</span>
                      <span className={cn("rounded-full px-1.5 text-[10px]", ok ? "bg-emerald-400/15 text-emerald-200" : "bg-white/5 text-muted-foreground")} title={t("goodSpray", lang)}>{ok ? "🧴 ✓" : "🧴 ✕"}</span>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-2 text-[11px] leading-snug text-muted-foreground">{t("sprayRule", lang)} Forecast: Open-Meteo.</p>
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
