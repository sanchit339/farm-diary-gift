// Dev helper: drives the built app on a phone-sized viewport and saves screenshots. Usage: node scripts/e2e.mjs <baseUrl> <outDir>
import { chromium } from "playwright";
const [,, base, out] = process.argv;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const log = (...a) => console.log(...a);
const phone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, locale: "en-IN", timezoneId: "Asia/Kolkata" };
const errors = [];
const ctx = await browser.newContext(phone);
const page = await ctx.newPage();
page.on("pageerror", (e) => errors.push("pageerror: " + e.message));
page.on("console", (m) => m.type() === "error" && errors.push("console: " + m.text()));
await page.goto(base, { waitUntil: "networkidle" });
await page.waitForTimeout(2500);
await page.screenshot({ path: out + "/01-today-empty.png" });
const wx = await page.getByText("Next 7 days").count();
log("weather loaded (7-day strip present):", wx === 1);

// Diary: empty state, then add a real entry through the form
await page.getByRole("tab", { name: "Diary" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: out + "/02-diary-empty.png" });
await page.getByRole("button", { name: "Load examples" }).click();
await page.waitForTimeout(400);
await page.getByRole("button", { name: "Add entry" }).last().click();
await page.waitForTimeout(700);
await page.screenshot({ path: out + "/03-add-entry-sheet.png" });
const addEntry = async (withCost) => {
  await page.getByRole("button", { name: /Spray/ }).first().click();
  await page.getByRole("button", { name: /Plot 1/ }).click();
  await page.getByLabel("Note").fill(withCost ? "Sprayer service and nozzles" : "Fungicide, evening, wind was low");
  if (withCost) { await page.getByLabel(/Cost/).fill("1200"); } else { await page.getByRole("button", { name: "15", exact: true }).click(); }
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.waitForTimeout(900);
};
await addEntry(false);
await page.screenshot({ path: out + "/04-diary-after-add.png" });

// Persistence: reload
await page.reload({ waitUntil: "networkidle" });
await page.getByRole("tab", { name: "Diary" }).click();
await page.waitForTimeout(500);
log("entries still there after reload:", await page.getByText("Fungicide, evening, wind was low").count() === 1);

await page.waitForTimeout(4500);
await page.screenshot({ path: out + "/04b-diary-clean.png" });
// A second entry with a cost, to check totals (demo numbers, not used on the cover)
await page.getByRole("button", { name: "Add entry" }).last().click();
await page.waitForTimeout(600);
await addEntry(true);
log("cost shown in diary:", (await page.getByText("₹1,200").count()) === 1);

// Today with reminders
await page.getByRole("tab", { name: "Today" }).click();
await page.waitForTimeout(4500);
await page.screenshot({ path: out + "/05-today-with-data.png" });
await page.screenshot({ path: out + "/05-today-full.png", fullPage: true });
await page.getByRole("button", { name: "Done" }).first().click();
await page.waitForTimeout(300);

// Plots + calendar
await page.getByRole("tab", { name: "Plots" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: out + "/06-plots.png", fullPage: true });
await page.getByRole("tab", { name: "Calendar" }).click();
await page.waitForTimeout(400);
await page.getByText("Sugarcane, Adsali").click();
await page.screenshot({ path: out + "/07-calendar.png", fullPage: true });

// Marathi
await page.getByRole("tab", { name: "Calendar" }).click();
await page.getByRole("tab", { name: "Today" }).click();
await page.getByRole("button", { name: "Switch language" }).click();
await page.waitForTimeout(2500);
await page.screenshot({ path: out + "/08-today-marathi.png" });
await page.getByRole("tab", { name: "दिनदर्शिका" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: out + "/09-calendar-marathi.png", fullPage: true });
await page.getByRole("tab", { name: "डायरी" }).click();
await page.waitForTimeout(400);
await page.screenshot({ path: out + "/10-diary-marathi.png" });

// Overflow check on every tab (horizontal scroll of the page itself)
for (const name of ["आज", "डायरी", "प्लॉट", "दिनदर्शिका"]) {
  await page.getByRole("tab", { name }).click();
  await page.waitForTimeout(300);
  const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  log("page overflow on tab", name, ":", o, "px");
}
await ctx.close();

// Weather failure with nothing cached, then offline with cache
const c2 = await browser.newContext(phone);
await c2.route("**/api.open-meteo.com/**", (r) => r.abort());
const p2 = await c2.newPage();
await p2.goto(base, { waitUntil: "networkidle" });
await p2.waitForTimeout(3500);
await p2.screenshot({ path: out + "/11-weather-error.png" });
log("error state shown:", (await p2.getByText("Could not load the forecast").count()) === 1);
await c2.close();
const c3 = await browser.newContext(phone);
const p3 = await c3.newPage();
await p3.goto(base, { waitUntil: "networkidle" });
await p3.waitForTimeout(2000);
await c3.route("**/api.open-meteo.com/**", (r) => r.abort());
await p3.reload({ waitUntil: "networkidle" });
await p3.waitForTimeout(3500);
await p3.screenshot({ path: out + "/12-weather-offline-cached.png" });
log("offline cached notice shown:", (await p3.getByText("No internet. Showing the last forecast").count()) === 1);
await c3.close();
log("errors:", errors.length ? errors : "none");
await browser.close();
