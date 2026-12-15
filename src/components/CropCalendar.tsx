import { Fragment, useEffect, useRef, useState } from "react";
import { CROPS, GROUP_LABEL } from "@/lib/calendar";
import { MONTHS, t, type Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const COLOR = { 1: "#34d399", 2: "#14532d", 3: "#fbbf24" } as const;

export function CropCalendar({ lang }: { lang: Lang }) {
  const [open, setOpen] = useState<string | null>(null);
  const now = new Date().getMonth();
  const box = useRef<HTMLDivElement>(null);
  // Bring the current month into view on narrow screens.
  useEffect(() => { const el = box.current; const th = el?.querySelectorAll("thead th")[now + 1] as HTMLElement | undefined; if (el && th) el.scrollLeft = Math.max(0, th.offsetLeft - el.clientWidth / 2 - 40); }, [now, lang]);
  const groups = ["sugarcane", "kharif", "rabi", "summer"] as const;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs leading-relaxed text-muted-foreground">{t("calIntro", lang)}</p>
      <div className="flex flex-wrap gap-3 text-xs">
        <Legend color={COLOR[1]} text={t("legendSow", lang)} /><Legend color={COLOR[2]} text={t("legendGrow", lang)} /><Legend color={COLOR[3]} text={t("legendHarvest", lang)} />
      </div>
      <div ref={box} className="nns-scroll overflow-x-auto rounded-2xl border border-white/10 bg-card/60">
        <table className="w-max min-w-full border-separate border-spacing-0 text-xs">
          <thead>
            <tr>
              <th className="sticky left-0 z-10 w-[118px] min-w-[118px] bg-card px-3 py-2 text-left font-medium text-muted-foreground" />
              {MONTHS[lang].map((m, i) => <th key={m} className={cn("min-w-[34px] px-0.5 py-2 text-center font-medium", i === now ? "text-lime-300" : "text-muted-foreground")}>{m}</th>)}
            </tr>
          </thead>
          <tbody>
            {groups.map((g) => (
              <GroupRows key={g} g={g} lang={lang} now={now} open={open} setOpen={setOpen} />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function GroupRows({ g, lang, now, open, setOpen }: { g: (typeof CROPS)[number]["group"]; lang: Lang; now: number; open: string | null; setOpen: (id: string | null) => void }) {
  return (
    <>
      <tr><td colSpan={13} className="bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"><div className="sticky left-3 w-max">{GROUP_LABEL[g][lang]}</div></td></tr>
      {CROPS.filter((c) => c.group === g).map((c) => (
        <Fragment key={c.id}>
        <tr onClick={() => setOpen(open === c.id ? null : c.id)} className="cursor-pointer">
          <th scope="row" className="sticky left-0 z-10 bg-card px-3 py-1.5 text-left text-[12px] font-medium leading-tight">{lang === "mr" ? c.mr : c.en}</th>
          {c.months.map((cell, i) => {
            const bg = cell.length === 0 ? "transparent" : cell.length === 1 ? COLOR[cell[0] as 1 | 2 | 3] : "linear-gradient(135deg," + COLOR[cell[0] as 1 | 2 | 3] + " 50%," + COLOR[cell[1] as 1 | 2 | 3] + " 50%)";
            return (
              <td key={i} className={cn("p-0.5", i === now && "bg-lime-300/[0.06]")}>
                <div className="h-6 rounded-md" style={{ background: bg, opacity: cell.length ? 1 : 0.0 }} aria-label={cell.map((x) => (x === 1 ? t("legendSow", lang) : x === 2 ? t("legendGrow", lang) : t("legendHarvest", lang))).join(" + ")} />
              </td>
            );
          })}
        </tr>
        {open === c.id && <tr><td colSpan={13} className="bg-white/[0.04] px-3 py-2 text-[12px] text-muted-foreground"><div className="sticky left-3 w-[300px] whitespace-normal">{lang === "mr" && c.note.mr ? c.note.mr : c.note.en}</div></td></tr>}
        </Fragment>
      ))}
    </>
  );
}

function Legend({ color, text }: { color: string; text: string }) {
  return <span className="flex items-center gap-1.5"><span className="size-3 rounded" style={{ background: color }} />{text}</span>;
}
