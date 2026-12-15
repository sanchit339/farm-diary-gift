import { CONFIG } from "@/config";

export interface Day { date: string; code: number; tmax: number; tmin: number; rain: number; chance: number; wind: number }
export interface Forecast {
  fetchedAt: number;
  current: { temp: number; humidity: number; rain: number; wind: number; code: number };
  days: Day[];
}

const KEY = "farm-diary:weather";
const URL_ = "https://api.open-meteo.com/v1/forecast?latitude=" + CONFIG.lat + "&longitude=" + CONFIG.lon +
  "&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,weather_code" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max,wind_speed_10m_max" +
  "&timezone=Asia%2FKolkata&forecast_days=7";

export const cached = (): Forecast | null => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch { return null; } };

/** Free Open-Meteo forecast, no API key. 8 s timeout and one retry. */
export async function fetchForecast(): Promise<Forecast> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await fetch(URL_, { signal: AbortSignal.timeout(8000) });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const j = await res.json();
      const f: Forecast = {
        fetchedAt: Date.now(),
        current: { temp: j.current.temperature_2m, humidity: j.current.relative_humidity_2m, rain: j.current.precipitation, wind: j.current.wind_speed_10m, code: j.current.weather_code },
        days: j.daily.time.map((d: string, i: number) => ({
          date: d, code: j.daily.weather_code[i], tmax: j.daily.temperature_2m_max[i], tmin: j.daily.temperature_2m_min[i],
          rain: j.daily.precipitation_sum[i] ?? 0, chance: j.daily.precipitation_probability_max[i] ?? 0, wind: j.daily.wind_speed_10m_max[i] ?? 0,
        })),
      };
      localStorage.setItem(KEY, JSON.stringify(f));
      return f;
    } catch (e) { lastErr = e; await new Promise((r) => setTimeout(r, 600)); }
  }
  throw lastErr;
}

export const goodSpray = (d: Day) => d.chance < 30 && d.rain < 1 && d.wind < 15;

export function wmo(code: number, lang: "en" | "mr"): { icon: string; label: string } {
  const L = (en: string, mr: string) => (lang === "mr" ? mr : en);
  if (code === 0) return { icon: "☀️", label: L("Clear", "स्वच्छ आकाश") };
  if (code <= 2) return { icon: "🌤️", label: L("Partly cloudy", "अंशतः ढगाळ") };
  if (code === 3) return { icon: "☁️", label: L("Cloudy", "ढगाळ") };
  if (code === 45 || code === 48) return { icon: "🌫️", label: L("Fog", "धुके") };
  if (code >= 51 && code <= 57) return { icon: "🌦️", label: L("Drizzle", "रिमझिम") };
  if (code >= 61 && code <= 67) return { icon: "🌧️", label: L("Rain", "पाऊस") };
  if (code >= 80 && code <= 82) return { icon: "🌧️", label: L("Showers", "पावसाच्या सरी") };
  if (code >= 95) return { icon: "⛈️", label: L("Thunderstorm", "गडगडाटी वादळ") };
  return { icon: "🌡️", label: L("Weather", "हवामान") };
}
