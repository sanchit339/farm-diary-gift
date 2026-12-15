import { useCallback, useEffect, useState } from "react";

export type EntryType = "sow" | "irrigation" | "spray" | "fertilizer" | "harvest" | "expense" | "noteType";
export const ENTRY_TYPES: { id: EntryType; icon: string; color: string }[] = [
  { id: "sow", icon: "🌱", color: "text-emerald-300 border-emerald-400/40 bg-emerald-400/10" },
  { id: "irrigation", icon: "💧", color: "text-sky-300 border-sky-400/40 bg-sky-400/10" },
  { id: "spray", icon: "🧴", color: "text-fuchsia-300 border-fuchsia-400/40 bg-fuchsia-400/10" },
  { id: "fertilizer", icon: "🌿", color: "text-lime-300 border-lime-400/40 bg-lime-400/10" },
  { id: "harvest", icon: "🌾", color: "text-amber-300 border-amber-400/40 bg-amber-400/10" },
  { id: "expense", icon: "🧾", color: "text-orange-300 border-orange-400/40 bg-orange-400/10" },
  { id: "noteType", icon: "📝", color: "text-slate-300 border-slate-400/30 bg-slate-400/10" },
];

export interface Plot { id: string; name: string; crop: string; acres?: number }
export interface Entry {
  id: string;
  date: string; // YYYY-MM-DD, local
  type: EntryType;
  plotId: string | null;
  note: string;
  amount?: number;
  /** follow-up reminder */
  remindOn?: string;
  remindDone?: boolean;
  created: number;
}
export interface Data { v: 1; plots: Plot[]; entries: Entry[]; lang: "en" | "mr" }

const KEY = "farm-diary:v1";
const empty = (): Data => ({ v: 1, plots: [], entries: [], lang: "en" });

export const uid = () => (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
export const todayStr = (d = new Date()) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export const addDays = (s: string, n: number) => { const d = new Date(s + "T12:00:00"); d.setDate(d.getDate() + n); return todayStr(d); };
export const daysBetween = (a: string, b: string) => Math.round((new Date(b + "T12:00:00").getTime() - new Date(a + "T12:00:00").getTime()) / 86400000);

function load(): Data {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return empty();
    const d = JSON.parse(raw);
    if (d && d.v === 1 && Array.isArray(d.plots) && Array.isArray(d.entries)) return { ...empty(), ...d };
  } catch { /* fall through */ }
  return empty();
}

export function useData() {
  const [data, setData] = useState<Data>(load);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or blocked */ } }, [data]);
  const update = useCallback((fn: (d: Data) => Data) => setData((d) => fn(d)), []);
  return { data, update, replace: setData };
}

export function validImport(x: any): x is Data {
  return x && x.v === 1 && Array.isArray(x.plots) && Array.isArray(x.entries) &&
    x.plots.every((p: any) => typeof p.id === "string" && typeof p.name === "string") &&
    x.entries.every((e: any) => typeof e.id === "string" && typeof e.date === "string" && typeof e.type === "string");
}

/** A few generic example entries (no amounts) so the app can be tried before real data goes in. */
export function exampleData(lang: "en" | "mr"): Data {
  const t = todayStr();
  const p1: Plot = { id: uid(), name: "Plot 1", crop: "Sugarcane" };
  const p2: Plot = { id: uid(), name: "Plot 2", crop: "Wheat" };
  const e = (daysAgo: number, type: EntryType, plot: Plot | null, note: string, remind?: number): Entry => ({
    id: uid(), date: addDays(t, -daysAgo), type, plotId: plot?.id ?? null, note, created: Date.now() - daysAgo * 1000,
    ...(remind ? { remindOn: addDays(t, -daysAgo + remind) } : {}),
  });
  return {
    v: 1, lang, plots: [p1, p2],
    entries: [
      e(1, "irrigation", p2, "Drip run, early morning", 7),
      e(3, "spray", p1, "Example: fungicide, spray repeat after 15 days", 12),
      e(6, "fertilizer", p1, "Example: top dressing after the earthing-up"),
      e(9, "sow", p2, "Example: wheat sowing, rows 22 cm apart"),
      e(14, "noteType", null, "Example: check the pump before the next irrigation round"),
    ],
  };
}
