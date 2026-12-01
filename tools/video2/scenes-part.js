  const tapN = (s, i) => page.evaluate((x, k) => window.__tap(document.querySelectorAll(x)[k]), s, i);
  const typeN = (s, i, t, cps) => page.evaluate((x, k, y, z) => window.__type(document.querySelectorAll(x)[k], y, z), s, i, t, cps);
  const clearN = (s, i) => page.evaluate((x, k) => { const e = document.querySelectorAll(x)[k]; e.value = ""; e.dispatchEvent(new Event("input", { bubbles: true })); }, s, i);
  const intoView = (s, block = "start") => page.evaluate((x, b) => { const e = document.querySelector(x); if (e) e.scrollIntoView({ block: b, behavior: "smooth" }); }, s, block);
  const TEACHER = (D) => ({ user: { uid: "t1", email: "co.lan@example.com", name: "" }, admin: false, profile: { ...D.teacher, status: "active" } });
  const S2 = (D) => ({ user: { uid: "s2", email: "noy@example.com", name: "" }, admin: false, profile: { ...D.students[1] } });
  const S1 = (D) => ({ user: { uid: "s1", email: "khamla@example.com", name: "" }, admin: false, profile: { ...D.students[0] } });
  const ADMIN = () => ({ user: { uid: "adm", email: "quantrivien@vietlao.app", name: "" }, admin: true, profile: null });

  // ===== giáo viên =====
  await ev(() => localStorage.clear()).catch(() => {});
  await load({ initial: TEACHER });
  await scene("01-gioi-thieu", async (ms) => { await sleep(2500); await intoView(".staff-card", "center"); await sleep(800); await hl(".staff-card"); await sleep(ms * 0.45); await hl(".staff-card", false); });
  await scene("02-bang-giao-vien", async () => {
    await hl('.staff-card a[href="#/giao-bai"]'); await page.evaluate(() => window.__finger('.staff-card a[href="#/giao-bai"]')); await sleep(2200); await hl('.staff-card a[href="#/giao-bai"]', false);
    await tap('.staff-card a[href="#/giao-vien"]'); await sleep(1600);
    await hl('[data-ttab="hs"]'); await sleep(1300); await hl('[data-ttab="hs"]', false);
    await tap('[data-ttab="bt"]'); await sleep(1200);
  });
  await scene("03-giao-co-san", async () => {
    await tap(".asg-new"); await sleep(1300);
    await tapN(".pick-ai summary", 1); await sleep(500);
    await tapN('input[name=l][data-ai="2"]', 0); await tapN('input[name=l][data-ai="2"]', 1); await tapN('input[name=l][data-ai="2"]', 2); await sleep(300);
    await tapN(".pick-ai summary", 1); await sleep(300);
    await hl("#pickStu", false); await page.evaluate(() => window.__finger('input[name=to][value=all]')); await sleep(500);
    await type("#asgMsg", "Các em làm trước thứ Sáu nhé!", 16); await sleep(300);
    await tap("#asgGo"); await sleep(1500);
  });
  await scene("04-tu-soan-trac-nghiem", async () => {
    await tap(".asg-new"); await sleep(1300);
    await tap('[data-hwmode="custom"]'); await sleep(500);
    await type("#hwTitle", "Bài tập tuần 3", 12);
    await typeN('[data-f="q"]', 0, "Từ nào viết đúng chính tả?", 16);
    const opts = ["quả cam", "qủa cam", "quả kam", "qua cam"];
    for (let k = 0; k < 4; k++) await typeN('[data-f="o"]', k, opts[k], 14);
    await sleep(300); await tapN(".qb-mark span", 0); await sleep(1200);
  });
  await scene("05-tu-soan-tu-luan", async () => {
    await tap('[data-qadd="essay"]'); await sleep(600);
    await typeN('[data-f="q"]', 1, "Viết 3–5 câu giới thiệu gia đình em.", 16); await sleep(300);
    await tap('input[name=to][value=some]'); await sleep(400);
    await tapN("input[name=s]", 0); await tapN("input[name=s]", 1); await sleep(300);
    await page.evaluate(() => window.__finger("#han")); await ev(() => { document.querySelector("#han").value = "2026-12-05"; }); await sleep(600);
    await tap("#asgGo"); await sleep(1300);
    await hl(".asg-t.hw"); await sleep(1500); await hl(".asg-t.hw", false);
  });

  // ===== học sinh làm bài =====
  await load({ initial: S2 });
  await scene("06-hoc-sinh-nhan-bai", async () => {
    await sleep(800); await intoView(".asg-card"); await sleep(900); await hl(".asg-card"); await sleep(3500); await hl(".asg-card", false);
    await intoView(".asg-ls", "center"); await sleep(600);
    await tapN(".asg-ls a", 0); await sleep(2500);
  });
  await page.goto(SITE + "?demo=" + Date.now() + "#/", { waitUntil: "networkidle0" }); await sleep(1200);
  await scene("07-lam-bai", async () => {
    await intoView(".hw-go", "center"); await sleep(700);
    await tap(".hw-go"); await sleep(1300);
    await tapN('.hw-opt[data-hq="0"]', 0); await sleep(400);
    await tapN('.hw-opt[data-hq="1"]', 2); await sleep(400);
    await typeN(".hw-essay", 0, "Gia đình em có năm người. Bố mẹ em làm nông. Em yêu gia đình em.", 22);
  });
  await scene("08-nop-bai", async () => {
    await tap("#hwGo"); await sleep(2200);
    await hl(".hw-score"); await sleep(2500); await hl(".hw-score", false);
    await scroll(560, 2200); await sleep(1200);
    await page.evaluate(() => window.__finger("#hwRedo"));
  });

  // ===== giáo viên chấm =====
  await load({ initial: TEACHER }, "#/giao-vien");
  await scene("09-xem-bai-nop", async () => {
    await sleep(600); await tap('[data-ttab="bt"]'); await sleep(900);
    await hl(".asg-t.hw .asg-prog"); await sleep(1800); await hl(".asg-t.hw .asg-prog", false);
    await tap(".asg-t.hw details summary"); await sleep(600);
    await hl(".asg-t.hw .asg-who"); await sleep(2500); await hl(".asg-t.hw .asg-who", false);
  });
  await scene("10-cham-bai", async () => {
    await tapN(".asg-t.hw .asg-who a", 0); await sleep(1600);
    await scroll(700, 2500); await sleep(800);
    await scroll(1250, 1800); await sleep(300);
    await type("#gDiem", "8/10", 8);
    await type("#gNx", "Em viết tốt! Chú ý dấu hỏi, dấu ngã nhé.", 18);
    await tap("#gGo"); await sleep(1500);
  });

  // ===== học sinh xem nhận xét =====
  const now = Date.now();
  await load({ initial: S1, subs: { h1: { s1: { uid: "s1", name: "Khamla Sisavath", answers: [0, 0, "Gia đình em có bốn người. Bố em là nông dân. Mẹ em nấu ăn rất ngon."], diem: 1, tongTN: 2, nopLuc: now - 3600e3, diemGV: "8/10", nhanXet: "Em viết tốt! Chú ý dấu hỏi, dấu ngã nhé.", chamLuc: now - 600e3 } } } });
  await scene("11-xem-nhan-xet", async () => {
    await sleep(400); await intoView(".asg-more.fb", "center"); await sleep(900);
    await hl(".asg-more.fb"); await sleep(1500); await hl(".asg-more.fb", false);
    await tap(".asg-more.fb"); await sleep(1400);
    await hl(".hw-fb"); await sleep(2200); await hl(".hw-fb", false);
  });

  // ===== quản trị: học liệu =====
  await load({ initial: ADMIN }, "#/quan-tri");
  await scene("12-sua-hoc-lieu", async () => {
    await sleep(700); await hl(".ed-entry"); await sleep(1200); await hl(".ed-entry", false);
    await tap(".ed-entry"); await sleep(1500);
    await tapN(".pick-ai summary", 1); await sleep(900); await tapN(".pick-ai summary", 1); await sleep(400);
    await tap('a[href="#/sua/v2-1-1"]'); await sleep(1200);
  });
  await scene("13-sua-cau-hoi", async () => {
    await tap('[data-edopen="0"]'); await sleep(900);
    await clearN('[data-ef="p"]', 0); await typeN('[data-ef="p"]', 0, "Tiếng nào mang thanh huyền? Chọn đáp án đúng.", 18);
    await clearN('[data-ef="o"]', 3); await typeN('[data-ef="o"]', 3, "bả", 6); await sleep(300);
    await tapN(".qb-mark span", 0); await sleep(700);
    await page.evaluate(() => window.__finger('[data-ef="lv"]')); await sleep(900);
    await tap('.ed-body [data-edopen="0"]'); await sleep(500);
    await tap('[data-edmv="0"][data-d="1"]'); await sleep(900); await tap('[data-edmv="1"][data-d="-1"]'); await sleep(600);
  });
  await scene("14-them-cau", async () => {
    await page.evaluate(() => window.__finger("#edType")); await ev(() => { document.querySelector("#edType").value = "fix"; }); await sleep(700);
    await tap("#edAdd"); await sleep(1000);
    await type('[data-ef="pre"]', "Em đi hoc về.", 14);
    await type('[data-ef="a"]', "Em đi học về.", 14); await sleep(300);
    await tap("#edSave"); await sleep(1400);
    await scroll(0, 900); await hl(".ed-where"); await sleep(1500); await hl(".ed-where", false);
  });
  await scene("15-choi-thu", async () => {
    await tap('a[href="#/bai/v2-1-1"]'); await sleep(3000);
    await tap("#quit"); await sleep(700);
    await ev(() => { location.hash = "#/sua/v2-1-1"; }); await sleep(1100);
    await intoView("#edReset", "center"); await sleep(600);
    await hl("#edReset"); await sleep(900); await hl("#edReset", false);
    await tap("#edReset"); await sleep(1200);
    await scroll(0, 800); await hl(".ed-where"); await sleep(1200); await hl(".ed-where", false);
  });

  await load({ initial: S2 });
  await scene("16-ket-thuc", async (ms) => { await sleep(ms * 0.4); await scroll(300, 2000); });

  await browser.close();
})();
