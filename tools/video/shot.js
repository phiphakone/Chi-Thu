// Chụp nhanh trang chủ với học sinh mẫu: node shot.js <bestUpToAi> <out.png> [width]
const puppeteer = require("puppeteer-core");
const fs = require("fs"), path = require("path");
const STUB = fs.readFileSync(path.join(__dirname, "stub.js"), "utf8");
(async () => {
  const [aiMax = "0", out = "home.png", width = "390"] = process.argv.slice(2);
  const b = await puppeteer.launch({ executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe", headless: true, args: ["--hide-scrollbars"] });
  const p = await b.newPage();
  await p.setViewport({ width: +width, height: 844, deviceScaleFactor: 1.5, isMobile: +width < 600, hasTouch: true });
  p.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await p.setRequestInterception(true);
  p.on("request", (r) => (/\/cloud\.js/.test(r.url()) ? r.respond({ status: 200, contentType: "text/javascript", body: STUB }) : r.continue()));
  const k = +aiMax;
  await p.evaluateOnNewDocument(`window.__demoCfg = { initial: (D) => { const best = D.bestUpTo(${k}); ${k ? `const L = window.VL_DATA[${k}].lessons; best[L[0].id] = { pct: 90, ok: 8, n: 8, stars: 3, at: 1 }; best[L[1].id] = { pct: 70, ok: 6, n: 8, stars: 2, at: 1 };` : ""} return { user: { uid: "shot", email: "khamla@example.com", name: "" }, admin: false, profile: { role: "student", status: "active", ten: "Khamla", ho: "Sisavath", avatar: "st-tho", best } }; } };`);
  await p.goto("http://localhost:8765/?shot=" + Date.now() + "#/", { waitUntil: "networkidle0" });
  await new Promise((r) => setTimeout(r, 1500));
  await p.screenshot({ path: out, fullPage: true });
  await b.close();
})();
