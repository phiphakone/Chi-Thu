// Quay từng cảnh của website (Chrome headless, khung điện thoại 390x844 @2x) -> clips/<id>.webm
const puppeteer = require("puppeteer-core");
const fs = require("fs");
const path = require("path");

const DIR = __dirname;
const SITE = "http://localhost:8765/";
const DUR = JSON.parse(fs.readFileSync(path.join(DIR, "durations.json"), "utf8"));
const STUB = fs.readFileSync(path.join(DIR, "stub.js"), "utf8");
const CLIPS = path.join(DIR, "clips");
fs.mkdirSync(CLIPS, { recursive: true });
const only = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// ngón tay ảo + gõ chữ chậm, chèn vào mọi trang
const HELPERS = `
(() => {
  const css = '.vl-finger{position:fixed;z-index:2147483647;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(75,42,140,.28);border:3px solid rgba(255,255,255,.95);box-shadow:0 2px 10px rgba(0,0,0,.25);pointer-events:none;transition:left .55s cubic-bezier(.4,0,.2,1),top .55s cubic-bezier(.4,0,.2,1),transform .15s;left:50%;top:110%}' +
    '.vl-finger.down{transform:scale(.72);background:rgba(75,42,140,.5)}' +
    '.vl-ripple{position:fixed;z-index:2147483646;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;border:3px solid #4B2A8C;pointer-events:none;animation:vlr .6s ease-out forwards}@keyframes vlr{to{transform:scale(3.2);opacity:0}}' +
    '.vl-hl{outline:4px solid #F2B705 !important;outline-offset:3px;border-radius:14px;animation:vlh 1s ease-in-out infinite}@keyframes vlh{50%{outline-color:rgba(242,183,5,.25)}}';
  addEventListener('DOMContentLoaded', () => {
    const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    const f = document.createElement('div'); f.className = 'vl-finger'; document.body.appendChild(f);
  });
  const $q = (s) => typeof s === 'string' ? document.querySelector(s) : s;
  window.__finger = async (sel) => {
    const el = $q(sel); if (!el) throw new Error('missing ' + sel);
    el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); await new Promise(r => setTimeout(r, 350));
    const r = el.getBoundingClientRect(), f = document.querySelector('.vl-finger');
    f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height / 2) + 'px';
    await new Promise(r => setTimeout(r, 600)); return el;
  };
  window.__tap = async (sel) => {
    const el = await window.__finger(sel), f = document.querySelector('.vl-finger');
    f.classList.add('down'); const rp = document.createElement('div'); rp.className = 'vl-ripple';
    rp.style.left = f.style.left; rp.style.top = f.style.top; document.body.appendChild(rp); setTimeout(() => rp.remove(), 700);
    await new Promise(r => setTimeout(r, 160)); f.classList.remove('down'); el.click(); await new Promise(r => setTimeout(r, 250));
  };
  window.__type = async (sel, text, cps = 9) => {
    const el = await window.__finger(sel); el.focus();
    for (const ch of text) { el.value += ch; el.dispatchEvent(new Event('input', { bubbles: true })); await new Promise(r => setTimeout(r, 1000 / cps)); }
  };
  window.__hl = (sel, on = true) => { const el = $q(sel); if (el) el.classList.toggle('vl-hl', on); };
  window.__hide = () => { const f = document.querySelector('.vl-finger'); if (f) f.style.top = '115%'; };
  window.__scroll = async (y, ms = 1200) => { const y0 = scrollY, t0 = performance.now(); await new Promise(res => { const st = (t) => { const k = Math.min(1, (t - t0) / ms), e = k < .5 ? 2*k*k : 1 - Math.pow(-2*k+2, 2)/2; scrollTo(0, y0 + (y - y0) * e); k < 1 ? requestAnimationFrame(st) : res(); }; requestAnimationFrame(st); }); };
})();`;

(async () => {
  const browser = await puppeteer.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
    args: ["--autoplay-policy=no-user-gesture-required", "--hide-scrollbars", "--lang=vi-VN"],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true });
  page.on("dialog", (d) => d.accept());
  page.on("pageerror", (e) => console.log("PAGE ERROR", e.message));
  await page.setRequestInterception(true);
  page.on("request", (req) => {
    const u = req.url();
    if (/\/cloud\.js/.test(u)) return req.respond({ status: 200, contentType: "text/javascript", body: STUB });
    req.continue();
  });
  await page.evaluateOnNewDocument(HELPERS);

  const ev = (fn, ...a) => page.evaluate(fn, ...a);
  const tap = (s) => page.evaluate((x) => window.__tap(x), s);
  const type = (s, t, cps) => page.evaluate((x, y, z) => window.__type(x, y, z), s, t, cps);
  const hl = (s, on) => page.evaluate((x, y) => window.__hl(x, y), s, on);
  const scroll = (y, ms) => page.evaluate((a, b) => window.__scroll(a, b), y, ms);
  const tapText = (sel, text) => page.evaluate(async (s, t) => { const el = [...document.querySelectorAll(s)].find((e) => e.textContent.includes(t)); await window.__tap(el); }, sel, text);

  async function load(cfg, hash = "#/") {
    const { initial, ...rest } = cfg;
    await page.evaluateOnNewDocument(`window.__demoCfg = Object.assign(${JSON.stringify(rest)}, { initial: ${initial ? initial.toString() : "null"} });`);
    await page.goto(SITE + "?demo=" + Date.now() + hash, { waitUntil: "networkidle0" });
    await sleep(900);
  }
  const { execFileSync } = require("child_process");
  async function startRec(id) {
    const cdp = await page.createCDPSession();
    const frames = [];
    cdp.on("Page.screencastFrame", async (f) => {
      frames.push({ t: f.metadata.timestamp, data: f.data });
      cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {});
    });
    const t0 = Date.now() / 1000;
    await cdp.send("Page.startScreencast", { format: "jpeg", quality: 92, maxWidth: 780, maxHeight: 1688, everyNthFrame: 1 });
    return {
      async stop() {
        const t1 = Date.now() / 1000;
        await cdp.send("Page.stopScreencast").catch(() => {});
        await sleep(200); await cdp.detach().catch(() => {});
        const dir = path.join(CLIPS, id); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
        if (!frames.length) { console.log("NO FRAMES", id); return; }
        let list = "";
        frames.forEach((f, i) => {
          const name = String(i).padStart(5, "0") + ".jpg";
          fs.writeFileSync(path.join(dir, name), Buffer.from(f.data, "base64"));
          const start = i === 0 ? t0 : f.t, end = i + 1 < frames.length ? frames[i + 1].t : t1;
          list += `file '${name}'
duration ${Math.max(0.001, end - start).toFixed(4)}
`;
        });
        list += `file '${String(frames.length - 1).padStart(5, "0")}.jpg'
`;
        fs.writeFileSync(path.join(dir, "list.txt"), list);
        execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", "list.txt", "-vf", "fps=30,scale=780:1688:flags=lanczos,format=yuv420p", "-c:v", "libx264", "-crf", "16", "-preset", "fast", path.join(CLIPS, id + ".mp4")], { cwd: dir });
        console.log("frames", id, frames.length);
      },
    };
  }
  async function scene(id, fn) {
    if (only.length && !only.includes(id)) return;
    const ms = Math.round((DUR[id] + 0.9) * 1000);
    const rec = await startRec(id);
    const t0 = Date.now();
    try { await fn(ms); } catch (e) { console.log("SCENE ERROR", id, e.message); }
    const left = ms - (Date.now() - t0);
    if (left > 0) await sleep(left);
    await rec.stop();
    console.log("recorded", id, (Date.now() - t0) / 1000, "s (narration", DUR[id], ")");
  }
  const STUDENT = { user: { uid: "demo-hs", email: "khamla@example.com", name: "" }, admin: false, profile: { role: "student", status: "active", ten: "Khamla", ho: "Sisavath", hoTen: "Khamla Sisavath", avatar: "st-tho", email: "khamla@example.com", best: {} } };
  await page.evaluateOnNewDocument((st) => { window.__demoStudent = st; }, STUDENT);

  // 01 giới thiệu + 03 Google + 02 đăng ký + 04 vai trò (cùng một lần tải trang)
  await ev(() => localStorage.clear()).catch(() => {});
  await load({});
  await scene("01-gioi-thieu", async (ms) => { await sleep(ms * 0.55); await scroll(260, 2500); await sleep(1500); await scroll(0, 1500); });
  await scene("03-google", async () => { await sleep(1500); await hl("#signIn"); await page.evaluate(() => window.__finger("#signIn")); await sleep(6000); await hl("#signIn", false); });
  await scene("02-dang-ky", async () => {
    await page.evaluate(() => window.__scroll(0, 400));
    await tap('[data-mode="up"]'); await sleep(500);
    await type("#em", "khamla@example.com", 11); await sleep(300);
    await type("#pw", "matkhau123", 8); await sleep(300);
    await type("#pw2", "matkhau123", 8); await sleep(600);
    await tap("#emGo");
  });
  await scene("04-chon-vai-tro", async () => {
    await sleep(800); await tap('[data-role="student"]'); await sleep(600);
    await ev(() => { document.getElementById("ten").value = ""; document.getElementById("ho").value = ""; });
    await type("#ten", "Khamla", 8); await type("#ho", "Sisavath", 8); await sleep(400);
    await tap('[data-ava="st-tho"]'); await sleep(700);
    await tap("#pickGo");
  });
  // 05 trang chủ, 06 danh sách bài
  await scene("05-trang-chu", async () => {
    await sleep(1500); await hl(".player-stats"); await page.evaluate(() => window.__finger(".player-stats")); await sleep(3000); await hl(".player-stats", false);
    await hl(".next-card"); await page.evaluate(() => window.__finger(".next-card .go")); await sleep(3000); await hl(".next-card", false);
    await page.evaluate(() => window.__hide()); await scroll(560, 2500); await page.evaluate(() => window.__finger(".node.here .disc")); await sleep(2500); await page.evaluate(() => window.__hide()); await scroll(1300, 3000); await sleep(1200); await scroll(0, 2000);
  });
  await scene("06-danh-sach-bai", async () => {
    await tap('.node[href="#/ai/1"] .disc'); await sleep(1500);
    await scroll(220, 1500); await sleep(1500); await scroll(0, 1000);
    await tap('a.lesson[href="#/bai/v2-1-1"]');
  });
  // 07–12 trong bài v2-1-1
  await scene("07-chon-dap-an", async () => {
    await sleep(2500); await tap('.opt[data-o="0"]'); await sleep(800); await tap("#check"); await sleep(1500);
  });
  await scene("08-nhin-hinh", async () => {
    await tap("#next"); await sleep(2500);
    await tapText(".opt", "quả cả"); await sleep(700); await tap("#check"); await sleep(3000);
  });
  await scene("09-noi-the", async () => {
    await tap("#next"); await sleep(1500);
    await page.evaluate(async () => {
      const L = [...document.querySelectorAll(".card[data-l]")], R = [...document.querySelectorAll(".card[data-r]")];
      for (const l of L) { const want = ["ma", "má", "mạ"][+l.dataset.l]; await window.__tap(l); await window.__tap(R.find((r) => r.textContent.trim() === want)); }
    });
    await sleep(400); await tap("#check"); await sleep(1800);
  });
  // câu điền từ (không có lời thuyết minh riêng): làm nhanh trước cảnh nghe – chép
  if (!only.length || only.includes("10-nghe-chep")) {
    await page.evaluate(async () => { document.getElementById("next").click(); await new Promise((r) => setTimeout(r, 400)); const o = [...document.querySelectorAll(".opt")].find((b) => b.textContent.includes("mũ")); o.click(); await new Promise((r) => setTimeout(r, 200)); document.getElementById("check").click(); await new Promise((r) => setTimeout(r, 300)); document.getElementById("next").click(); });
  }
  await scene("10-nghe-chep", async () => {
    await sleep(1200); await tap("[data-au]:not([data-slow])"); await sleep(1500); await tap("[data-slow]"); await sleep(1500);
    await type("#ans", "ba", 6); await sleep(300);
    await tapText(".tonebar button", "à"); await sleep(500);
    await type("#ans", " ngoai", 6); await sleep(300);
    await tapText(".tonebar button", "ạ"); await sleep(800);
    await tap("#check");
  });
  await scene("12-bac-si", async () => {
    await tap("#next"); await sleep(1500);
    await page.evaluate(() => window.__hl("#ans")); await page.evaluate(() => window.__finger("#ans")); await sleep(2500); await page.evaluate(() => window.__hl("#ans", false));
    // sửa chưa hết lỗi để thấy bút đỏ ở cảnh sau
    await ev(() => { const a = document.getElementById("ans"); a.value = "Bé đang uông nươc."; a.dispatchEvent(new Event("input", { bubbles: true })); });
    await sleep(600);
  });
  await scene("11-but-do", async () => { await tap("#check"); await sleep(1200); await hl(".fb-body"); await sleep(3500); await hl(".fb-body", false); });
  // làm nốt bài rồi quay trang kết quả
  if (!only.length || only.includes("14-ket-qua")) {
    await page.evaluate(async () => {
      const w = (ms) => new Promise((r) => setTimeout(r, ms));
      for (let k = 0; k < 8 && location.hash.startsWith("#/bai/"); k++) {
        const nx = document.getElementById("next"); if (nx) { if (nx.textContent.includes("kết quả")) break; nx.click(); await w(350); continue; }
        const o = document.querySelectorAll(".opt"); if (o.length) o[0].click();
        const ta = document.getElementById("ans"); if (ta) { ta.value = "abc"; ta.dispatchEvent(new Event("input", { bubbles: true })); }
        await w(150); const c = document.getElementById("check"); if (c && !c.disabled) c.click(); await w(300);
      }
    });
  }
  await scene("14-ket-qua", async () => {
    await tap("#next"); await sleep(4500); await scroll(330, 2000); await sleep(1500);
    await hl("#again"); await page.evaluate(() => window.__finger("#again")); await sleep(2000); await hl("#again", false);
    await page.evaluate(() => window.__hide()); await scroll(700, 2500);
  });
  // 13 đọc to (ải 6): mở hết các ải cho học sinh mẫu
  if (!only.length || only.includes("13-doc-to")) {
    await load({ initial: (D) => ({ ...JSON.parse(JSON.stringify(window.__demoStudent)), profile: { ...window.__demoStudent.profile, best: D.bestUpTo(5) } }) }, "#/bai/v2-6-1").catch(() => {});
  }
  await scene("13-doc-to", async () => {
    await page.evaluate(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); for (let i = 0; i < 20 && !document.querySelector(".qmain"); i++) await w(200); });
    await page.evaluate(async () => { const w = (ms) => new Promise((r) => setTimeout(r, ms)); const o = document.querySelectorAll(".opt"); if (o.length) { o[0].click(); await w(150); } const ta = document.getElementById("ans"); if (ta) { ta.value = "ma"; ta.dispatchEvent(new Event("input", { bubbles: true })); } const sk = document.getElementById("skip"); const c = document.getElementById("check"); if (c && !c.disabled) c.click(); else if (sk) sk.click(); await w(300); const nx = document.getElementById("next"); if (nx) nx.click(); });
    await sleep(1500); await hl(".readcard"); await sleep(2000); await hl(".readcard", false);
    const mic = await page.$("#mic, #recBtn"); if (mic) { await hl("#mic, #recBtn"); await page.evaluate(() => window.__finger("#mic, #recBtn")); await sleep(2500); await hl("#mic, #recBtn", false); }
    await page.evaluate(() => window.__finger("#skip")); await sleep(1500); await tap("#skip");
  });
  // 15 đăng xuất, 16 đăng nhập
  await load({ initial: () => window.__demoStudent }, "#/");
  await scene("15-dang-xuat", async () => {
    await sleep(1200); await hl('.topbar a[href="#/huong-dan"]'); await tap('.topbar a[href="#/huong-dan"]'); await sleep(1500);
    await page.evaluate(() => window.__scroll(document.getElementById("signOut").getBoundingClientRect().top + scrollY - 300, 2500));
    await hl("#signOut"); await sleep(1800); await hl("#signOut", false); await tap("#signOut"); await sleep(800);
  });
  await scene("16-dang-nhap", async () => {
    await page.evaluate(() => window.__demo && (window.__demo.loginProfile = window.__demoStudent.profile));
    await sleep(800); await type("#em", "khamla@example.com", 11); await type("#pw", "matkhau123", 8); await sleep(500);
    await hl("#forgot"); await page.evaluate(() => window.__finger("#forgot")); await sleep(2800); await hl("#forgot", false);
    await tap("#emGo"); await sleep(1500);
  });
  // 17 giáo viên đăng ký
  await load({ newUid: "t1" }, "#/");
  if (!only.length || only.includes("17-giao-vien-dang-ky")) {
    await page.evaluate(async () => { document.querySelector('[data-mode="up"]').click(); await new Promise((r) => setTimeout(r, 200)); const s = (id, v) => { const e = document.getElementById(id); e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }; s("em", "co.lan@example.com"); s("pw", "matkhau123"); s("pw2", "matkhau123"); document.getElementById("emGo").click(); });
    await sleep(1200);
  }
  await scene("17-giao-vien-dang-ky", async () => {
    await sleep(600); await tap('[data-role="teacher"]'); await sleep(500);
    await ev(() => { document.getElementById("ten").value = ""; document.getElementById("ho").value = ""; });
    await type("#ten", "Lan", 7); await type("#ho", "Nguyễn Thị", 9);
    await type("#loiNhan", "Giảng viên Khoa Sư phạm", 14); await sleep(400);
    await tap("#pickGo"); await sleep(1200);
  });
  // 18 quản trị viên
  await load({}, "#/");
  await scene("18-quan-tri", async () => {
    await page.evaluate(() => window.__scroll(document.body.scrollHeight, 1800)); await sleep(300);
    await tap(".admin-door summary"); await sleep(500);
    await type("#adminPw", "••••••••", 8); await sleep(400); await tap("#adminGo"); await sleep(2200);
    await hl(".person"); await sleep(2500); await hl(".person", false);
    await tap('[data-act="approve"]'); await sleep(2600); await tap('[data-tab="teacher"]'); await sleep(1500);
  });
  // 19 bảng giáo viên, 20 chi tiết học sinh
  await load({ approved: false, initial: (D) => ({ user: { uid: "t1", email: "co.lan@example.com", name: "" }, admin: false, profile: { ...D.teacher } }) }, "#/");
  await scene("19-bang-giao-vien", async () => {
    await sleep(1000); await page.evaluate(() => { window.__demo.approved = true; });
    await tap("#recheck"); await sleep(1800);
    await tap('.staff-links a[href="#/giao-vien"]'); await sleep(2000);
    await hl(".kpis"); await sleep(2000); await hl(".kpis", false);
    await type("#rq", "kh", 4); await sleep(1500);
    await ev(() => { const q = document.getElementById("rq"); q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); });
  });
  await scene("20-chi-tiet-hoc-sinh", async () => {
    await tap('a.person[href="#/hs/s1"]'); await sleep(2000);
    await scroll(330, 2000); await sleep(1500);
    await tap(".attempts summary"); await sleep(1500); await scroll(760, 2000); await sleep(1500);
    await page.goBack(); await sleep(1500);
    await page.evaluate(() => window.__scroll(document.body.scrollHeight, 1500)); await hl("#csvScores"); await hl("#csvErrors");
  });
  // 21 kết thúc
  await load({ initial: () => window.__demoStudent }, "#/");
  await scene("21-ket-thuc", async () => { await sleep(1000); });
  await browser.close();
})();
