import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { ENTRY_TYPES, addDays, todayStr, uid, type Data, type Entry, type EntryType, type Plot } from "@/lib/store";
import { t, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export function AddEntry({ open, onOpenChange, data, lang, onSave, presetPlot }: { open: boolean; onOpenChange: (o: boolean) => void; data: Data; lang: Lang; onSave: (e: Entry) => void; presetPlot?: string | null }) {
  const [type, setType] = useState<EntryType>("spray");
  const [plotId, setPlotId] = useState<string | null>(null);
  const [date, setDate] = useState(todayStr());
  const [note, setNote] = useState("");
  const [amount, setAmount] = useState("");
  const [remind, setRemind] = useState<number>(0);
  useEffect(() => { if (open) { setType("spray"); setPlotId(presetPlot ?? data.plots[0]?.id ?? null); setDate(todayStr()); setNote(""); setAmount(""); setRemind(0); } }, [open]);

  const save = () => {
    const amt = parseFloat(amount.replace(/,/g, ""));
    onSave({ id: uid(), date, type, plotId, note: note.trim(), created: Date.now(), ...(amt > 0 ? { amount: amt } : {}), ...(remind > 0 ? { remindOn: addDays(date, remind) } : {}) });
    onOpenChange(false);
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="max-h-[92dvh] overflow-y-auto rounded-t-3xl">
        <SheetHeader><SheetTitle>{t("addEntry", lang)}</SheetTitle></SheetHeader>
        <div className="flex flex-col gap-4 px-4 pb-6">
          <div>
            <Label className="mb-2 block text-xs text-muted-foreground">{t("whatDid", lang)}</Label>
            <div className="grid grid-cols-4 gap-2">
              {ENTRY_TYPES.map((x) => (
                <button key={x.id} onClick={() => setType(x.id)} aria-pressed={type === x.id} className={cn("flex flex-col items-center gap-1 rounded-xl border px-1 py-2 text-[11px] leading-tight transition", type === x.id ? x.color + " ring-2 ring-white/30" : "border-white/10 text-muted-foreground")}>
                  <span className="text-xl" aria-hidden>{x.icon}</span><span className="text-center">{t(x.id, lang)}</span>
                </button>
              ))}
            </div>
          </div>
          <div>
            <Label className="mb-2 block text-xs text-muted-foreground">{t("plot", lang)}</Label>
            <div className="flex flex-wrap gap-2">
              <Chip on={plotId === null} onClick={() => setPlotId(null)}>{t("noPlot", lang)}</Chip>
              {data.plots.map((p) => <Chip key={p.id} on={plotId === p.id} onClick={() => setPlotId(p.id)}>{p.name}{p.crop ? " · " + p.crop : ""}</Chip>)}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="d" className="mb-1.5 block text-xs text-muted-foreground">{t("date", lang)}</Label><Input id="d" type="date" value={date} max={addDays(todayStr(), 1)} onChange={(e) => setDate(e.target.value || todayStr())} /></div>
            <div><Label htmlFor="a" className="mb-1.5 block text-xs text-muted-foreground">{t("amount", lang)}</Label><Input id="a" inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(/[^0-9.,]/g, ""))} placeholder="0" /></div>
          </div>
          <div><Label htmlFor="n" className="mb-1.5 block text-xs text-muted-foreground">{t("note", lang)}</Label><Textarea id="n" value={note} onChange={(e) => setNote(e.target.value)} placeholder={t("notePh", lang)} className="min-h-20" /></div>
          <div>
            <Label className="mb-2 block text-xs text-muted-foreground">{t("followUp", lang)}</Label>
            <div className="flex gap-2">{[0, 7, 10, 15, 30].map((n) => <Chip key={n} on={remind === n} onClick={() => setRemind(n)}>{n === 0 ? "-" : n}</Chip>)}</div>
          </div>
          <div className="flex gap-2 pt-1">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>{t("cancel", lang)}</Button>
            <Button className="flex-[2]" onClick={save}><Plus className="size-4" />{t("save", lang)}</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return <button onClick={onClick} aria-pressed={on} className={cn("rounded-full border px-3 py-1.5 text-sm transition", on ? "border-emerald-400/60 bg-emerald-400/15 text-emerald-100" : "border-white/10 text-muted-foreground")}>{children}</button>;
}

export function AddPlot({ open, onOpenChange, lang, onSave }: { open: boolean; onOpenChange: (o: boolean) => void; lang: Lang; onSave: (p: Plot) => void }) {
  const [name, setName] = useState(""); const [crop, setCrop] = useState(""); const [acres, setAcres] = useState("");
  useEffect(() => { if (open) { setName(""); setCrop(""); setAcres(""); } }, [open]);
  const save = () => { if (!name.trim()) return; const a = parseFloat(acres); onSave({ id: uid(), name: name.trim(), crop: crop.trim(), ...(a > 0 ? { acres: a } : {}) }); onOpenChange(false); };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl">
        <SheetHeader><SheetTitle>{t("newPlot", lang)}</SheetTitle></SheetHeader>
        <div className="flex flex-col gap-3 px-4 pb-6">
          <div><Label htmlFor="pn" className="mb-1.5 block text-xs text-muted-foreground">{t("plotName", lang)}</Label><Input id="pn" value={name} onChange={(e) => setName(e.target.value)} placeholder="Plot 1" autoFocus /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label htmlFor="pc" className="mb-1.5 block text-xs text-muted-foreground">{t("crop", lang)}</Label><Input id="pc" value={crop} onChange={(e) => setCrop(e.target.value)} placeholder={lang === "mr" ? "ऊस" : "Sugarcane"} /></div>
            <div><Label htmlFor="pa" className="mb-1.5 block text-xs text-muted-foreground">{t("acres", lang)}</Label><Input id="pa" inputMode="decimal" value={acres} onChange={(e) => setAcres(e.target.value.replace(/[^0-9.]/g, ""))} /></div>
          </div>
          <div className="flex gap-2 pt-1"><Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>{t("cancel", lang)}</Button><Button className="flex-[2]" onClick={save} disabled={!name.trim()}>{t("save", lang)}</Button></div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
