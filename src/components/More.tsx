import { useRef } from "react";
import { Download, Code2, Languages, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { CONFIG } from "@/config";
import { ENTRY_TYPES, validImport, type Data } from "@/lib/store";
import { t, type Lang } from "@/lib/i18n";

function download(name: string, text: string, type: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([text], { type }));
  a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
const csvCell = (s: string | number | undefined) => '"' + String(s ?? "").replace(/"/g, '""') + '"';

export function More({ open, onOpenChange, data, lang, onLang, onReplace, onClear }: { open: boolean; onOpenChange: (o: boolean) => void; data: Data; lang: Lang; onLang: () => void; onReplace: (d: Data) => void; onClear: () => void }) {
  const file = useRef<HTMLInputElement>(null);
  const exportCsv = () => {
    const head = ["date", "type", "plot", "crop", "note", "cost_inr", "follow_up_on"].join(",");
    const rows = data.entries.slice().sort((a, b) => a.date.localeCompare(b.date)).map((e) => {
      const p = data.plots.find((x) => x.id === e.plotId);
      return [e.date, ENTRY_TYPES.find((x) => x.id === e.type)?.id, p?.name, p?.crop, e.note, e.amount, e.remindOn].map(csvCell).join(",");
    });
    download("farm-diary.csv", [head, ...rows].join("\n"), "text/csv");
  };
  const onFile = async (f?: File) => {
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (!validImport(j)) throw new Error("bad file");
      onReplace(j); toast.success(t("saved", lang)); onOpenChange(false);
    } catch { toast.error("That file is not a farm diary backup."); }
  };
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="rounded-t-3xl">
        <SheetHeader><SheetTitle>{t("more", lang)}</SheetTitle><SheetDescription>{t("onlyPhone", lang)}</SheetDescription></SheetHeader>
        <div className="flex flex-col gap-2 px-4 pb-6">
          <Button variant="outline" className="h-11 justify-start" onClick={onLang}><Languages className="size-4" />{t("language", lang)}</Button>
          <Button variant="outline" className="h-11 justify-start" onClick={exportCsv} disabled={!data.entries.length}><Download className="size-4" />{t("exportCsv", lang)}</Button>
          <Button variant="outline" className="h-11 justify-start" onClick={() => download("farm-diary-backup.json", JSON.stringify(data, null, 2), "application/json")}><Download className="size-4" />{t("exportJson", lang)}</Button>
          <Button variant="outline" className="h-11 justify-start" onClick={() => file.current?.click()}><Upload className="size-4" />{t("importJson", lang)}</Button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          <Button variant="outline" className="h-11 justify-start text-red-300" onClick={() => { if (confirm(t("confirmClear", lang))) { onClear(); onOpenChange(false); } }}><Trash2 className="size-4" />{t("clearAll", lang)}</Button>
          <a href={CONFIG.repoUrl} target="_blank" rel="noreferrer" className="mt-2 flex items-center gap-2 text-xs text-muted-foreground underline-offset-2 hover:underline"><Code2 className="size-3.5" />{t("debug", lang)}</a>
        </div>
      </SheetContent>
    </Sheet>
  );
}
