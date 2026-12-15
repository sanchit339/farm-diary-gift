import type { Lang } from "./i18n";

/** 0 none, 1 sow/plant, 2 growing, 3 harvest. Two states in a month are shown as a split cell. */
export type Cell = 0 | 1 | 2 | 3;

export interface CropRow {
  id: string;
  en: string;
  mr: string;
  group: "sugarcane" | "kharif" | "rabi" | "summer";
  note: { en: string; mr?: string };
  /** index 0 = January */
  months: Cell[][];
}

const m = (sow: number[], harvest: number[], grow: number[]): Cell[][] =>
  Array.from({ length: 12 }, (_, i) => {
    const mo = i + 1;
    const c: Cell[] = [];
    if (sow.includes(mo)) c.push(1);
    if (harvest.includes(mo)) c.push(3);
    if (!c.length && grow.includes(mo)) c.push(2);
    return c;
  });

const range = (a: number, b: number) => {
  const out: number[] = [];
  for (let x = a; ; x = (x % 12) + 1) { out.push(x); if (x === b) break; }
  return out;
};

// Indicative windows for Kolhapur / western Maharashtra, from general agronomy practice.
export const CROPS: CropRow[] = [
  { id: "adsali", en: "Sugarcane, Adsali", mr: "ऊस, आडसाली", group: "sugarcane", note: { en: "Planted Jul-Aug, about 16-18 months to harvest.", mr: "जुलै-ऑगस्टमध्ये लागवड, कापणीस सुमारे १६-१८ महिने." }, months: m([7, 8], range(12, 3), range(9, 11).concat(range(4, 6))) },
  { id: "purva", en: "Sugarcane, Pre-seasonal", mr: "ऊस, पूर्वहंगामी", group: "sugarcane", note: { en: "Planted Oct-Nov, about 14-15 months to harvest.", mr: "ऑक्टोबर-नोव्हेंबरमध्ये लागवड, कापणीस सुमारे १४-१५ महिने." }, months: m([10, 11], range(12, 2), range(3, 9)) },
  { id: "suru", en: "Sugarcane, Suru", mr: "ऊस, सुरू", group: "sugarcane", note: { en: "Planted Jan-Feb, about 12 months to harvest.", mr: "जानेवारी-फेब्रुवारीत लागवड, कापणीस सुमारे १२ महिने." }, months: m([1, 2], range(1, 3), range(4, 12)) },
  { id: "soy", en: "Soybean", mr: "सोयाबीन", group: "kharif", note: { en: "Sown with the monsoon rains.", mr: "पावसाळ्यात पेरणी." }, months: m([6, 7], [10], [8, 9]) },
  { id: "paddy", en: "Paddy", mr: "भात", group: "kharif", note: { en: "Nursery in June, transplanting in July.", mr: "जूनमध्ये रोपवाटिका, जुलैमध्ये लावणी." }, months: m([6, 7], [10, 11], [8, 9]) },
  { id: "gnut", en: "Groundnut (Kharif)", mr: "भुईमूग (खरीप)", group: "kharif", note: { en: "A summer crop sown in Jan-Feb is also common.", mr: "जानेवारी-फेब्रुवारीतील उन्हाळी भुईमूगही प्रचलित." }, months: m([6, 7], [10], [8, 9]) },
  { id: "maize", en: "Maize", mr: "मका", group: "kharif", note: { en: "Quick crop, ready in about 3-4 months.", mr: "लवकर येणारे पीक, सुमारे ३-४ महिन्यांत तयार." }, months: m([6, 7], [9, 10], [8]) },
  { id: "jowar", en: "Jowar (Rabi)", mr: "ज्वारी (रब्बी)", group: "rabi", note: { en: "Sown after the monsoon on residual moisture.", mr: "पावसानंतर जमिनीतील ओलाव्यावर पेरणी." }, months: m([9, 10], [1, 2], [11, 12]) },
  { id: "gram", en: "Gram (Harbhara)", mr: "हरभरा", group: "rabi", note: { en: "Cool-season pulse.", mr: "थंडीतील कडधान्य." }, months: m([10, 11], [2, 3], [12, 1]) },
  { id: "wheat", en: "Wheat", mr: "गहू", group: "rabi", note: { en: "Sown in November, harvested around March.", mr: "नोव्हेंबरमध्ये पेरणी, मार्चच्या सुमारास कापणी." }, months: m([11], [3], [12, 1, 2]) },
  { id: "sgnut", en: "Groundnut (Summer)", mr: "भुईमूग (उन्हाळी)", group: "summer", note: { en: "Needs steady irrigation.", mr: "नियमित पाणी आवश्यक." }, months: m([1, 2], [5], [3, 4]) },
];

export const GROUP_LABEL: Record<CropRow["group"], { en: string; mr: string }> = {
  sugarcane: { en: "Sugarcane (ऊस)", mr: "ऊस" },
  kharif: { en: "Kharif (monsoon)", mr: "खरीप" },
  rabi: { en: "Rabi (winter)", mr: "रब्बी" },
  summer: { en: "Summer", mr: "उन्हाळी" },
};

/** What is going on in a given month, taken straight from the table above. */
export function seasonNow(month1to12: number, lang: Lang) {
  const i = month1to12 - 1;
  const pick = (cell: Cell) => CROPS.filter((c) => c.months[i].includes(cell));
  const name = (c: CropRow) => (lang === "mr" ? c.mr : c.en);
  return { sow: pick(1).map(name), harvest: pick(3).map(name), growing: pick(2).map(name) };
}
