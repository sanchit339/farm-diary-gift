// Renders public/icon.svg to the PNG sizes the web manifest / iOS home screen want.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const svg = readFileSync("public/icon.svg", "utf8");
const browser = await chromium.launch({ channel: "chrome", headless: true });
for (const n of [192, 512]) {
  const page = await browser.newPage({ viewport: { width: n, height: n } });
  await page.setContent('<style>html,body{margin:0;background:transparent}svg{width:' + n + 'px;height:' + n + 'px;display:block}</style>' + svg);
  await page.screenshot({ path: "public/icon-" + n + ".png", omitBackground: true });
}
await browser.close();
