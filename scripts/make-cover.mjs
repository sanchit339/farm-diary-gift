// Builds the 3:2 cover (1800x1200): two real phone screenshots of the app on a branded background.
import { chromium } from "playwright";
import { readFileSync } from "node:fs";
const [,, shots, outFile] = process.argv;
const img = (f) => "data:image/png;base64," + readFileSync(shots + "/" + f).toString("base64");
const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:G;src:local("Geist"),local("Inter")}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:800px;overflow:hidden;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#ecfdf5;
 background:radial-gradient(900px 600px at 15% 10%,#14532d 0,transparent 60%),radial-gradient(700px 500px at 95% 100%,#365314 0,transparent 60%),#06130c;display:flex;align-items:center}
.txt{width:470px;padding-left:72px}
.chip{display:inline-block;border:1px solid #34d39966;color:#a7f3d0;border-radius:999px;padding:6px 14px;font-size:15px;margin-bottom:22px}
h1{font-size:58px;line-height:1.04;letter-spacing:-1.5px;margin-bottom:20px;background:linear-gradient(#fff,#bef264);-webkit-background-clip:text;color:transparent}
p{font-size:21px;line-height:1.45;color:#d1fae5cc}
ul{margin-top:26px;list-style:none;padding:0;font-size:19px;line-height:1.9;color:#ecfdf5}
.phones{position:relative;flex:1;height:800px}
.ph{position:absolute;width:318px;height:676px;border-radius:44px;border:9px solid #0b0f0d;background:#000;box-shadow:0 30px 70px #000a,0 0 0 1.5px #ffffff22;overflow:hidden}
.ph img{width:100%;height:100%;object-fit:cover;object-position:top;display:block}
.a{left:30px;top:60px;transform:rotate(-3deg)}
.b{left:370px;top:96px;transform:rotate(2.5deg)}
.foot{position:absolute;left:72px;bottom:44px;font-size:15px;color:#a7f3d0aa}
</style>
<div class="txt"><span class="chip">A small gift app</span><h1>Farm<br>Diary</h1><p>Log the work, check Kolhapur's weather, and plan the season. Works on a phone, in English and मराठी.</p>
<ul><li>📒 Farm diary per plot</li><li>🌦️ Live Kolhapur forecast</li><li>🌾 Sugarcane and crop calendar</li></ul></div>
<div class="phones"><div class="ph a"><img src="${img("05-today-with-data.png")}"></div><div class="ph b"><img src="${img("04b-diary-clean.png")}"></div></div>
<div class="foot">Made by Sanchit</div>`;
const browser = await chromium.launch({ channel: "chrome", headless: true });
const page = await browser.newPage({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1.5 });
await page.setContent(html);
await page.waitForTimeout(500);
await page.screenshot({ path: outFile });
await browser.close();
