import { useEffect, useMemo, useState } from "react";
import { CalendarDays, LayoutGrid, NotebookPen, Plus, Sun } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button as MovingButton } from "@/components/ui/moving-border";
import { AddEntry, AddPlot } from "@/components/AddEntry";
import { ComingUp } from "@/components/ComingUp";
import { CropCalendar } from "@/components/CropCalendar";
import { Diary } from "@/components/Diary";
import { Hero } from "@/components/Hero";
import { More } from "@/components/More";
import { Plots } from "@/components/Plots";
import { SeasonCard } from "@/components/SeasonCard";
import { WeatherCard } from "@/components/WeatherCard";
import { CONFIG } from "@/config";
import { t } from "@/lib/i18n";
import { exampleData, useData, type Entry, type Plot } from "@/lib/store";

type Tab = "today" | "diary" | "plots" | "calendar";
const params = new URLSearchParams(location.search);

export default function App() {
  const { data, update, replace } = useData();
  const lang = data.lang;
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "today");
  const [addOpen, setAddOpen] = useState(false);
  const [plotOpen, setPlotOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [preset, setPreset] = useState<string | null>(null);

  useEffect(() => { document.documentElement.lang = lang === "mr" ? "mr" : "en"; document.title = t("appTitle", lang); }, [lang]);
  const toggleLang = () => update((d) => ({ ...d, lang: d.lang === "en" ? "mr" : "en" }));

  const saveEntry = (e: Entry) => { update((d) => ({ ...d, entries: [e, ...d.entries] })); toast.success(t("saved", lang)); };
  const deleteEntry = (id: string) => {
    const gone = data.entries.find((e) => e.id === id);
    update((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }));
    toast(t("deleted", lang), { action: { label: t("undo", lang), onClick: () => gone && update((d) => ({ ...d, entries: [gone, ...d.entries] })) } });
  };
  const savePlot = (p: Plot) => update((d) => ({ ...d, plots: [...d.plots, p] }));
  const doneReminder = (id: string) => update((d) => ({ ...d, entries: d.entries.map((e) => (e.id === id ? { ...e, remindDone: true } : e)) }));
  const openAdd = (plot: string | null = null) => { setPreset(plot); setAddOpen(true); };
  const examples = () => replace({ ...exampleData(lang) });

  const showFab = tab === "today" || tab === "diary";
  const nav = useMemo(() => [
    { id: "today" as const, icon: Sun, key: "today" as const },
    { id: "diary" as const, icon: NotebookPen, key: "diary" as const },
    { id: "plots" as const, icon: LayoutGrid, key: "plots" as const },
    { id: "calendar" as const, icon: CalendarDays, key: "calendar" as const },
  ], []);

  return (
    <div className="mx-auto min-h-dvh max-w-md pb-40">
      <Toaster position="top-center" richColors />
      <Tabs value={tab} onValueChange={(v) => { setTab(v as Tab); window.scrollTo({ top: 0 }); }}>
        <main className="flex flex-col gap-4 px-4 pt-4">
          <TabsContent value="today" className="flex flex-col gap-4">
            <Hero lang={lang} onLang={toggleLang} onMore={() => setMoreOpen(true)} />
            <WeatherCard lang={lang} />
            <ComingUp data={data} lang={lang} onDone={doneReminder} />
            <SeasonCard lang={lang} />
            <p className="px-2 text-center text-[11px] text-muted-foreground">{t("onlyPhone", lang)}</p>
          </TabsContent>
          <TabsContent value="diary" className="flex flex-col gap-4"><PageTitle>{t("diary", lang)}</PageTitle><Diary data={data} lang={lang} onDelete={deleteEntry} onExamples={examples} onAdd={() => openAdd()} /></TabsContent>
          <TabsContent value="plots" className="flex flex-col gap-4"><PageTitle>{t("plots", lang)}</PageTitle><Plots data={data} lang={lang} onAdd={() => setPlotOpen(true)} onAddEntry={(id) => openAdd(id)} /></TabsContent>
          <TabsContent value="calendar" className="flex flex-col gap-4"><PageTitle>{t("calendar", lang)}</PageTitle><CropCalendar lang={lang} /></TabsContent>
        </main>

        {showFab && (
          <div className="pointer-events-none fixed inset-x-0 bottom-[84px] z-30 mx-auto flex max-w-md justify-end px-4">
            <MovingButton onClick={() => openAdd()} borderRadius="1rem" duration={3500} containerClassName="pointer-events-auto h-12 w-auto min-w-40 shadow-lg shadow-black/50" className="gap-2 border-white/10 bg-emerald-950 px-5 text-sm font-semibold text-emerald-50" borderClassName="bg-[radial-gradient(#a3e635_40%,transparent_60%)]">
              <Plus className="size-4" />{t("addEntry", lang)}
            </MovingButton>
          </div>
        )}

        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur" aria-label="Sections">
          <TabsList className="mx-auto grid h-[72px] w-full max-w-md grid-cols-4 rounded-none bg-transparent p-1.5">
            {nav.map((n) => (
              <TabsTrigger key={n.id} value={n.id} className="h-full flex-col gap-1 rounded-xl text-[11px] data-active:bg-emerald-400/15 data-active:text-emerald-100">
                <n.icon className="size-5" />{t(n.key, lang)}
              </TabsTrigger>
            ))}
          </TabsList>
        </nav>
      </Tabs>

      <AddEntry open={addOpen} onOpenChange={setAddOpen} data={data} lang={lang} onSave={saveEntry} presetPlot={preset} />
      <AddPlot open={plotOpen} onOpenChange={setPlotOpen} lang={lang} onSave={savePlot} />
      <More open={moreOpen} onOpenChange={setMoreOpen} data={data} lang={lang} onLang={toggleLang} onReplace={replace} onClear={() => replace({ v: 1, plots: [], entries: [], lang })} />
      <footer className="px-6 pb-4 pt-2 text-center text-[11px] text-muted-foreground">{CONFIG.sender} made this for {CONFIG.recipient}</footer>
    </div>
  );
}

function PageTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="pt-2 text-2xl font-bold tracking-tight">{children}</h2>;
}
