import { Languages, Settings2, Sprout } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BackgroundBeams } from "@/components/ui/background-beams";
import { Spotlight } from "@/components/ui/spotlight";
import { TextGenerateEffect } from "@/components/ui/text-generate-effect";
import { CONFIG } from "@/config";
import { t, type Lang } from "@/lib/i18n";

export function Hero({ lang, onLang, onMore }: { lang: Lang; onLang: () => void; onMore: () => void }) {
  return (
    <section className="relative isolate overflow-hidden rounded-3xl border border-emerald-400/15 bg-gradient-to-b from-emerald-950/70 to-background px-5 pb-6 pt-5">
      <BackgroundBeams className="opacity-40" />
      <Spotlight className="-top-32 left-0" fill="#a3e635" />
      <div className="relative z-10">
        <div className="mb-5 flex items-center justify-between">
          <Badge variant="outline" className="border-emerald-400/40 text-emerald-200"><Sprout className="size-3" />{lang === "mr" ? CONFIG.placeMr : CONFIG.place}</Badge>
          <div className="flex gap-1.5">
            <Button size="sm" variant="outline" onClick={onLang} aria-label="Switch language"><Languages className="size-3.5" />{t("language", lang)}</Button>
            <Button size="icon-sm" variant="outline" onClick={onMore} aria-label={t("more", lang)}><Settings2 className="size-4" /></Button>
          </div>
        </div>
        <h1 className="text-[2rem] font-bold leading-tight tracking-tight">
          <span className="bg-gradient-to-b from-white to-lime-200/70 bg-clip-text text-transparent">{t("welcomeHi", lang)} {lang === "mr" ? CONFIG.recipientMr : CONFIG.recipient}</span> <span aria-hidden>🌾</span>
        </h1>
        <TextGenerateEffect key={lang} words={t("welcomeMsg", lang)} className="mt-2 text-[15px] font-normal leading-relaxed text-emerald-50/80" duration={0.3} />
        <div className="mt-4 text-xs text-emerald-200/60">{t("madeBy", lang)}</div>
      </div>
    </section>
  );
}
