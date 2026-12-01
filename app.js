/* VietLao – Hành trình giải mã tiếng Việt */
(function () {
  "use strict";

  const DATA = window.VL_DATA || [];
  const LESSONS = {};
  DATA.forEach((ai) => ai.lessons.forEach((l, i) => { l.ai = ai; l.i = i; LESSONS[l.id] = l; }));
  // Học liệu: bản gốc từ data.js; quản trị viên có thể sửa (lưu ở Firestore content/{id}), luôn khôi phục được
  const ORIG = {}, TYPE_K = {}, AUDIO = {};
  DATA.forEach((ai) => ai.lessons.forEach((l) => {
    ORIG[l.id] = JSON.stringify({ title: l.title, qs: l.qs });
    l.qs.forEach((q) => { if (!TYPE_K[q.t]) TYPE_K[q.t] = q.k; const tx = q.say || q.read; if (q.au && tx) AUDIO[tx] = q.au; });
  }));
  let CONTENT = {}, contentPending = false;
  function applyContent() {
    Object.values(LESSONS).forEach((l) => {
      const c = CONTENT[l.id];
      let v;
      try { v = c ? { title: c.title, qs: JSON.parse(c.qsJson) } : JSON.parse(ORIG[l.id]); } catch (e) { v = JSON.parse(ORIG[l.id]); }
      l.title = v.title; l.qs = v.qs;
    });
    contentPending = false;
  }
  try { CONTENT = JSON.parse(localStorage.getItem("vietlao.content")) || {}; } catch (e) { CONTENT = {}; }
  applyContent();

  /* ---------------- nội dung giao diện ---------------- */
  const LEVEL_INFO = {
    1: { glyph: "Aa", lo: "ອອກເດີນທາງ – ຄົ້ນພົບຕົນເອງ",
      note: ["Bài kiểm tra đầu vào: tìm ra những lỗi bạn hay mắc. Làm xong bài là qua.", "ບົດທົດສອບກ່ອນຮຽນ: ຊອກຫາຂໍ້ຜິດທີ່ເຈົ້າມັກເຮັດ. ເຮັດແລ້ວແມ່ນຜ່ານ."] },
    2: { glyph: "ả", lo: "ອານາຈັກວັນນະຍຸດ", note: ["Sáu thanh điệu và cách đặt dấu thanh.", "ວັນນະຍຸດ 6 ສຽງ ແລະ ການໃສ່ເຄື່ອງໝາຍ."] },
    3: { glyph: "tr", lo: "ເຂົາວົງກົດພະຍັນຊະນະ", note: ["Các phụ âm đầu dễ nhầm: c/g, l/đ, b/v, ch/tr, s/x, d/gi/r.", "ພະຍັນຊະນະຕົ້ນທີ່ມັກສັບສົນ."] },
    4: { glyph: "ươ", lo: "ຖອດລະຫັດພະຍາງ", note: ["Vần, âm đệm, nguyên âm và âm cuối.", "ສະຫຼະ ແລະ ຕົວສະກົດ."] },
    5: { glyph: "Hà", lo: "ສົງຄາມສະກົດຄຳ", note: ["Viết hoa, khoảng cách, dấu câu và sửa lỗi trong câu, đoạn văn.", "ຕົວພິມໃຫຍ່, ການເວັ້ນວັກ, ເຄື່ອງໝາຍວັກຕອນ ແລະ ແກ້ຄຳຜິດໃນປະໂຫຍກ."] },
    6: { glyph: "mic", lo: "ສະໜາມປະລອງ AI", note: ["Đọc to, nghe lại và để máy nhận diện giọng nói giúp bạn sửa lỗi.", "ອ່ານອອກສຽງ ແລະ ໃຫ້ເຄື່ອງຊ່ວຍກວດສຽງຂອງເຈົ້າ."] },
  };

  // Bài chẩn đoán ở Ải 1 -> ải nên tập trung
  const DIAG_TARGET = { 1: 2, 2: 2, 3: 3, 4: 3, 5: 3, 6: 4, 7: 4, 8: 4, 9: 5, 10: 5 };

  const KIND = {
    mc: ["Chọn đáp án", "ເລືອກຄຳຕອບ"],
    img: ["Nhìn hình đoán chữ", "ເບິ່ງຮູບທາຍຄຳ"],
    fill: ["Điền từ", "ຕື່ມຄຳ"],
    match: ["Nối thẻ", "ຈັບຄູ່ບັດ"],
    dict: ["Nghe – chép", "ຟັງແລ້ວຂຽນ"],
    fix: ["Bác sĩ chính tả", "ໝໍແກ້ຄຳຜິດ"],
    write: ["Tự viết", "ຂຽນເອງ"],
    read: ["Đọc to", "ອ່ານອອກສຽງ"],
    repeat: ["Nghe và nhắc lại", "ຟັງແລ້ວເວົ້າຕາມ"],
    dictread: ["Nghe – chép – đọc", "ຟັງ ຂຽນ ແລ້ວອ່ານ"],
    fixread: ["Sửa lỗi rồi đọc", "ແກ້ຄຳຜິດ ແລ້ວອ່ານ"],
  };

  const INSTR = {
    mc: [null, "ເລືອກຄຳຕອບທີ່ຖືກຕ້ອງ."],
    img: ["Nhìn hình và chọn cách viết đúng.", "ເບິ່ງຮູບ ແລ້ວເລືອກຄຳທີ່ຂຽນຖືກຕ້ອງ."],
    fill: ["Chọn từ đúng để điền vào chỗ trống.", "ເລືອກຄຳທີ່ຖືກຕ້ອງ ມາຕື່ມໃສ່ບ່ອນຫວ່າງ."],
    match: ["Chạm một thẻ bên trái, rồi chạm thẻ hợp với nó bên phải.", "ແຕະບັດເບື້ອງຊ້າຍ ແລ້ວແຕະບັດທີ່ເຂົ້າຄູ່ກັນເບື້ອງຂວາ."],
    dict: ["Nghe và viết lại thật chính xác.", "ຟັງ ແລ້ວຂຽນຄືນໃຫ້ຖືກຕ້ອງ."],
    fix: ["Sửa tất cả lỗi chính tả ngay trong ô.", "ແກ້ຄຳທີ່ຂຽນຜິດທັງໝົດໃນຫ້ອງນີ້."],
    write: [null, "ຂຽນຄຳຕອບໃສ່ຫ້ອງລຸ່ມນີ້."],
    read: ["Bấm micro rồi đọc to.", "ກົດໄມ ແລ້ວອ່ານອອກສຽງດັງໆ."],
    repeat: ["Nghe mẫu, rồi bấm micro và nói lại.", "ຟັງສຽງຕົວຢ່າງ ແລ້ວກົດໄມ ເວົ້າຕາມ."],
    dictread: ["Nghe và viết lại. Sau đó đọc to.", "ຟັງ ແລ້ວຂຽນຄືນ. ຈາກນັ້ນອ່ານອອກສຽງ."],
    fixread: ["Sửa lỗi chính tả. Sau đó đọc to câu đúng.", "ແກ້ຄຳຜິດ. ຈາກນັ້ນອ່ານປະໂຫຍກທີ່ຖືກອອກສຽງ."],
  };

  const SPEAK_PASS = 0.7; // tỉ lệ từ máy nghe khớp để tính là đúng

  /* ---------------- icon ---------------- */
  const I = {
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="9.5"/><path d="M9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2 6.4 20.2l1.1-6.3L2.9 9.5l6.3-.9z"/></svg>',
    pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20l4-1 11-11-3-3L5 16z"/><path d="M14 6l3 3"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>',
    sound: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>',
    slow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 16.5h13.5a4.5 4.5 0 0 0 0-9 6 6 0 0 0-11.4 2.6"/><path d="M17 12h4M6 16.5v2M14 16.5v2"/></svg>',
    mic: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>',
  };

  /* ---------------- tiện ích ---------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const bi = (vi, lo) => `${esc(vi)}${lo ? ` <span class="lo" lang="lo">${esc(lo)}</span>` : ""}`;
  const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const stars = (n, total = 3) => `<span class="stars" aria-label="${n}/${total} sao">${Array.from({ length: total }, (_, i) => `<span style="color:${i < n ? "var(--gold)" : "#DAD5E6"}">${I.star}</span>`).join("")}</span>`;

  let toastTimer;
  function toast(html, ms = 4200) {
    const t = $("#toast");
    t.innerHTML = html; t.hidden = false;
    clearTimeout(toastTimer); toastTimer = setTimeout(() => (t.hidden = true), ms);
  }

  /* ---------------- tiếng Việt: dấu thanh & so sánh ---------------- */
  const TONE_RE = /[̣̀́̃̉]/g;
  const TONE = { huyen: "̀", sac: "́", hoi: "̉", nga: "̃", nang: "̣" };
  const VOWELS = "aăâeêioôơuưy";
  const stripTone = (s) => s.normalize("NFD").replace(TONE_RE, "").normalize("NFC");
  const toneOf = (s) => { const m = s.normalize("NFD").match(TONE_RE); return m ? m[0] : null; };

  // Đặt dấu thanh vào đúng nguyên âm của một tiếng (kiểu mới: hoà, thuý)
  function applyTone(word, mark) {
    const chars = Array.from(word.normalize("NFC")).map(stripTone);
    if (toneOf(word) === mark) return chars.join(""); // chạm lại = bỏ dấu
    const low = chars.map((c) => c.toLowerCase());
    let vs = low.map((c, i) => (VOWELS.includes(c) ? i : -1)).filter((i) => i >= 0);
    if (low[0] === "q" && low[1] === "u") vs = vs.filter((i) => i !== 1);
    if (low[0] === "g" && low[1] === "i" && vs.some((i) => i !== 1)) vs = vs.filter((i) => i !== 1);
    if (!vs.length) return null;
    const cl = [vs[0]];
    for (let k = 1; k < vs.length && vs[k] === vs[k - 1] + 1; k++) cl.push(vs[k]);
    const dia = cl.filter((i) => "ăâêôơư".includes(low[i]));
    let t;
    if (dia.length) t = dia[dia.length - 1];
    else if (cl[cl.length - 1] < low.length - 1) t = cl[cl.length - 1];
    else if (cl.length === 1) t = cl[0];
    else if (cl.length === 2) t = ["oa", "oe", "uy"].includes(low[cl[0]] + low[cl[1]]) ? cl[1] : cl[0];
    else t = cl[1];
    chars[t] = (chars[t] + mark).normalize("NFC");
    return chars.join("");
  }

  // Chuẩn hoá để chấm: NFC, dấu ngoặc kép, khoảng trắng, dấu chấm cuối, kiểu bỏ dấu cũ/mới
  function canon(s) {
    let x = String(s).normalize("NFC")
      .replace(/[“”„″]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, "...")
      .replace(/\s+/g, " ").trim().replace(/\.$/, "").trim();
    x = x.normalize("NFD").replace(
      /(?:([oO])([̣̀́̃̉])([aAeE])|([uU])([̣̀́̃̉])([yY]))(?![\p{L}\p{M}])/gu,
      (m, o, t1, a, u, t2, y) => (o ? o + a + t1 : u + y + t2)
    );
    return x.normalize("NFC");
  }
  const sameText = (a, b) => canon(a) === canon(b);
  const speechWords = (s) => canon(s).toLowerCase().replace(/[".,;:!?/()–—\-]/g, " ").split(/\s+/).filter(Boolean);

  // LCS giữa hai dãy từ -> các thao tác giữ / xoá / thêm
  function diff(a, b, eq) {
    const n = a.length, m = b.length, L = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = eq(a[i], b[j]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const ops = []; let i = 0, j = 0;
    while (i < n && j < m) {
      if (eq(a[i], b[j])) { ops.push(["eq", b[j]]); i++; j++; }
      else if (L[i + 1][j] >= L[i][j + 1]) ops.push(["del", a[i++]]);
      else ops.push(["ins", b[j++]]);
    }
    while (i < n) ops.push(["del", a[i++]]);
    while (j < m) ops.push(["ins", b[j++]]);
    return { ops, same: L[0][0] };
  }

  // Với câu có nhiều cách trả lời, so với cách gần nhất với bài của người học
  function closest(q, given) {
    const n = String(given || "").trim().split(/\s+/).length;
    return [q.a].concat(q.alts || []).reduce((b, x) => (Math.abs(x.split(" ").length - n) < Math.abs(b.split(" ").length - n) ? x : b));
  }

  // Bút đỏ: gạch chữ sai, viết chữ đúng
  function redPen(given, answer) {
    const a = String(given || "").trim().split(/\s+/).filter(Boolean);
    const b = String(answer).trim().split(/\s+/);
    const { ops } = diff(a, b, (x, y) => canon(x) === canon(y));
    return `<span class="pen">${ops.map(([t, w]) => (t === "eq" ? esc(w) : t === "del" ? `<s>${esc(w)}</s>` : `<ins>${esc(w)}</ins>`)).join(" ")}</span>`;
  }

  /* ---------------- lưu tiến độ ---------------- */
  const KEY = "vietlao.v1";
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { S = {}; }
  S.best = S.best || {};
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* hết bộ nhớ */ } };

  const best = (l) => S.best[l.id];
  const passed = (l) => !!best(l) && best(l).pct >= l.ai.pass;
  const levelDone = (ai) => ai.lessons.every(passed);
  const levelOpen = (ai) => (S.teacher && isStaff()) || ai.n === 1 || levelDone(DATA[ai.n - 2]);
  const starCount = (pct, pass) => (pct < pass ? 0 : pct >= 90 ? 3 : pct >= 75 ? 2 : 1);
  const totals = () => {
    let st = 0, pts = 0;
    Object.values(S.best).forEach((b) => { st += b.stars; pts += b.ok * 10; });
    return { st, pts };
  };
  /* ---------------- điểm danh: chuỗi ngày học liên tiếp ---------------- */
  const pad2 = (n) => String(n).padStart(2, "0");
  const dayKey = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
  const dayNum = (k) => { const [y, m, d] = String(k).split("-").map(Number); return Math.round(Date.UTC(y, m - 1, d) / 864e5); };
  const numKey = (n) => new Date(n * 864e5).toISOString().slice(0, 10);
  const isDay = (k) => typeof k === "string" && /^\d{4}-\d\d-\d\d$/.test(k);
  function streakOf(days) {
    const nums = [...new Set((days || []).filter(isDay).map(dayNum))].sort((a, b) => a - b), set = new Set(nums);
    let max = 0, run = 0;
    nums.forEach((n, i) => { run = i && n === nums[i - 1] + 1 ? run + 1 : 1; max = Math.max(max, run); });
    const today = dayNum(dayKey());
    let cur = 0;
    for (let d = set.has(today) ? today : today - 1; set.has(d); d--) cur++;
    return { cur, max, total: nums.length, today: set.has(today), set, todayNum: today, last: nums.length ? numKey(nums[nums.length - 1]) : "" };
  }
  const daysIn = (days, n) => { const t = dayNum(dayKey()); return (days || []).filter((k) => isDay(k) && t - dayNum(k) < n).length; };
  // ghi ngày hôm nay (học sinh); trả về true nếu là lần đầu trong ngày
  function markDay() {
    S.days = S.days || [];
    const k = dayKey();
    if (S.days.includes(k)) return false;
    S.days = S.days.concat([k]).sort().slice(-400);
    save();
    return true;
  }

  /* ---------------- tài khoản (cloud.js gửi sự kiện "vl-auth") ---------------- */
  let AUTH; // undefined = đang tải; { user, admin, profile }
  function role() {
    if (!AUTH || !AUTH.user) return null;
    if (AUTH.admin) return "admin";
    const p = AUTH.profile;
    if (!p) return null;
    if (p.status === "blocked" || p.status === "rejected") return "blocked";
    if (p.role === "teacher") return p.status === "active" ? "teacher" : "pending";
    return "student";
  }
  function isStaff() { const r = role(); return r === "teacher" || r === "admin"; }
  // chỉ học sinh mới gửi kết quả lên bảng điểm
  const cloud = (fn, ...args) => { const c = window.VLCloud; if (c && role() === "student") c[fn](...args); };
  function summary() {
    const t = totals();
    const d = streakOf(S.days);
    return { tongSao: t.st, tongDiem: t.pts, soBaiDaLam: Object.keys(S.best).length, soAiDaQua: DATA.filter(levelDone).length, best: S.best,
      diemDanh: (S.days || []).slice(-400), soNgay: d.total, chuoi: d.cur, chuoiMax: d.max, ngayDiemDanh: d.last };
  }

  function nextLesson() {
    for (const ai of DATA) {
      if (!levelOpen(ai)) break;
      const l = ai.lessons.find((x) => !passed(x));
      if (l) return l;
    }
    return null;
  }

  /* ---------------- giọng đọc (TTS) ---------------- */
  const synth = window.speechSynthesis;
  let viVoice = null, voicesLoaded = false;
  function pickVoice() {
    if (!synth) return;
    const vs = synth.getVoices();
    if (vs.length) voicesLoaded = true;
    viVoice = vs.find((v) => /^vi/i.test(v.lang) && /google|natural|online/i.test(v.name)) || vs.find((v) => /^vi/i.test(v.lang)) || null;
  }
  if (synth) { pickVoice(); synth.onvoiceschanged = pickVoice; }
  // Ưu tiên file giọng đọc thu sẵn (audio/<au>.mp3): mọi máy nghe cùng giọng tiếng Việt chuẩn.
  // Chỉ dùng giọng của máy khi máy có giọng tiếng Việt và không có file.
  let player = null;
  function say(text, slow = false, au = "") {
    if (synth) synth.cancel();
    if (player) { player.pause(); player = null; }
    if (au) {
      player = new Audio(`audio/${au}.mp3?v=3`);
      player.playbackRate = slow ? 0.7 : 1;
      if ("preservesPitch" in player) player.preservesPitch = true;
      player.play().catch(() => sayDevice(text, slow));
      return;
    }
    sayDevice(text, slow);
  }
  function sayDevice(text, slow) {
    if (!synth || (voicesLoaded && !viVoice)) {
      toast(bi("Chưa có file giọng đọc cho câu này. ", "ຍັງບໍ່ມີໄຟລ໌ສຽງສຳລັບປະໂຫຍກນີ້."));
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "vi-VN"; u.rate = slow ? 0.55 : 0.85;
    if (viVoice) u.voice = viVoice;
    synth.speak(u);
  }

  /* ---------------- nhận diện giọng nói ---------------- */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let rec = null;
  function listen(onDone, onErr) {
    if (rec) { try { rec.abort(); } catch (e) {} }
    rec = new SR();
    rec.lang = "vi-VN"; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false;
    let got = false;
    rec.onresult = (e) => {
      got = true;
      const alts = Array.from(e.results[0] || []).map((r) => r.transcript);
      onDone(alts);
    };
    rec.onerror = (e) => { got = true; onErr(e.error); };
    rec.onend = () => { if (!got) onErr("no-speech"); rec = null; };
    rec.start();
  }
  function scoreSpeech(target, heard) {
    const t = speechWords(target), h = speechWords(heard);
    const { ops, same } = diff(h, t, (x, y) => x === y);
    return { pct: t.length ? same / t.length : 0, ops };
  }

  /* ---------------- ảnh ---------------- */
  const FLAG_LAO = '<svg class="flag" viewBox="0 0 300 200" role="img" aria-label="Hình lá cờ"><rect width="300" height="200" fill="#CE1126"/><rect y="50" width="300" height="100" fill="#002868"/><circle cx="150" cy="100" r="40" fill="#fff"/></svg>';
  function figure(q) {
    if (q.img === "co-lao") return `<div class="figure">${FLAG_LAO}</div>`;
    if (!q.img && q.emo) return `<div class="figure"><span class="emo" aria-hidden="true">${esc(q.emo)}</span></div>`;
    const fb = q.emo ? `<span class="emo" aria-hidden="true">${q.emo}</span>` : `<span class="noimg">Ảnh đang được bổ sung<br><span class="lo" lang="lo">ກຳລັງເພີ່ມຮູບ</span></span>`;
    return `<div class="figure" data-img="${esc(q.img)}" data-ext="0"><img alt="Hình minh hoạ" src="images/${esc(q.img)}.webp"><template>${fb}</template></div>`;
  }
  const EXTS = ["webp", "png", "jpg", "jpeg"];
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!(img instanceof HTMLImageElement)) return;
    const box = img.closest(".figure[data-img]");
    if (!box) return;
    const k = +box.dataset.ext + 1;
    if (k < EXTS.length) { box.dataset.ext = k; img.src = `images/${box.dataset.img}.${EXTS[k]}`; }
    else box.innerHTML = box.querySelector("template").innerHTML;
  }, true);

  /* ---------------- bàn phím dấu ---------------- */
  const LETTERS = ["ă", "â", "đ", "ê", "ô", "ơ", "ư"];
  const LETTER_BASE = { "ă": "a", "â": "a", "đ": "d", "ê": "e", "ô": "o", "ơ": "o", "ư": "u" };
  const TONE_KEYS = [["huyen", "à", "dấu huyền"], ["sac", "á", "dấu sắc"], ["hoi", "ả", "dấu hỏi"], ["nga", "ã", "dấu ngã"], ["nang", "ạ", "dấu nặng"]];
  const toneBar = () => `<div class="tonebar" role="group" aria-label="Phím chữ và dấu tiếng Việt">
      ${LETTERS.map((c) => `<button type="button" data-letter="${c}" aria-label="chữ ${c}">${c}</button>`).join("")}
      <span class="sep"></span>
      ${TONE_KEYS.map(([k, c, n]) => `<button type="button" class="tone" data-tone="${k}" aria-label="${n}" title="${n}">${c}</button>`).join("")}
    </div>`;
  const isLetter = (c) => /[\p{L}\p{M}]/u.test(c);

  function pressKey(el, btn) {
    const v = el.value, pos = el.selectionStart ?? v.length;
    if (btn.dataset.letter) {
      const L = btn.dataset.letter, prev = v.slice(0, pos).slice(-1);
      if (prev && stripTone(prev).toLowerCase() === LETTER_BASE[L]) {
        let n = prev !== prev.toLowerCase() ? L.toUpperCase() : L;
        const mk = toneOf(prev); if (mk) n = (n + mk).normalize("NFC");
        el.value = v.slice(0, pos - 1) + n + v.slice(pos);
        el.setSelectionRange(pos, pos);
      } else {
        el.value = v.slice(0, pos) + L + v.slice(pos);
        el.setSelectionRange(pos + 1, pos + 1);
      }
    } else {
      let s = pos, e = pos;
      while (s > 0 && isLetter(v[s - 1])) s--;
      while (e < v.length && isLetter(v[e])) e++;
      const w = v.slice(s, e);
      const nw = w && applyTone(w, TONE[btn.dataset.tone]);
      if (!nw) { toast(bi("Gõ chữ trước, rồi chạm dấu. ", "ພິມຕົວອັກສອນກ່ອນ ແລ້ວແຕະເຄື່ອງໝາຍ.")); return; }
      el.value = v.slice(0, s) + nw + v.slice(e);
      const c = s + nw.length; el.setSelectionRange(c, c);
    }
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }

  /* ---------------- điều hướng ---------------- */
  const app = $("#app");
  let quiz = null; // phiên làm bài đang chạy
  let lastResult = null;
  let lastStaff = "#/giao-vien";
  let adminWanted = false;

  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    if (synth) synth.cancel();
    if (rec) { try { rec.abort(); } catch (e) {} }
    const [, view, id] = (location.hash.slice(1) || "/").split("/");
    window.scrollTo(0, 0);
    app.classList.remove("scenic");
    if (contentPending && view !== "bai" && view !== "ket-qua") { quiz = null; applyContent(); }
    if (view === "huong-dan") return renderGuide();
    if (AUTH === undefined) return renderSplash();
    if (!AUTH.user) { quiz = null; return renderWelcome(); }
    const r = role();
    if (!r) { quiz = null; return renderRolePick(); }
    if (r === "pending" || r === "blocked") { quiz = null; return renderStatus(r); }
    if (view === "giao-vien" && isStaff()) { quiz = null; lastStaff = "#/giao-vien"; return renderTeacher(); }
    if (view === "quan-tri" && r === "admin") { quiz = null; lastStaff = "#/quan-tri"; return renderAdmin(); }
    if (view === "giao-bai" && isStaff()) { quiz = null; return renderAssign(); }
    if (view === "hoc-lieu" && r === "admin") { quiz = null; return renderContentList(); }
    if (view === "sua" && id && r === "admin") { quiz = null; return renderEditor(id); }
    if (view === "nop" && id && isStaff()) { quiz = null; return renderSubmission(id, location.hash.split("/")[3] || ""); }
    if (view === "btvn" && id) { quiz = null; return renderHomework(id); }
    if (view === "hs" && id && isStaff()) { quiz = null; return renderStudentDetail(id); }
    if (view === "ai" && DATA[id - 1]) return renderLevel(DATA[id - 1]);
    if (view === "bai" && LESSONS[id]) {
      const l = LESSONS[id];
      if (!levelOpen(l.ai) && !isAssigned(l.id)) return go(`#/ai/${l.ai.n}`);
      if (!quiz || quiz.l !== l) startQuiz(l);
      return renderQuestion();
    }
    if (view === "ket-qua" && lastResult && lastResult.l.id === id) return renderResult();
    quiz = null;
    if (r === "student" && !AUTH.offline && Date.now() - asgAt > 120000) loadAsg();
    renderHome();
  }
  window.addEventListener("hashchange", route);

  /* ---------------- trang chủ ---------------- */
  function emblem(ai, cls = "") {
    const g = LEVEL_INFO[ai.n].glyph;
    return `<span class="emblem ${cls}" aria-hidden="true">${g === "mic" ? I.mic : esc(g)}${levelDone(ai) ? `<span class="badge">${I.check}</span>` : ""}</span>`;
  }
  function topbar() {
    const t = totals();
    return `<header class="topbar">
      <a class="brand" href="#/">VietLao<small>Việt – Lào</small></a>
      <span class="stat" title="Sao"><span style="color:var(--gold)">${I.star}</span>${t.st}</span>
      <span class="stat" title="Điểm"><span style="color:var(--ink)">${I.pen}</span>${t.pts}</span>
      <a class="icon-btn" href="#/huong-dan" aria-label="Hướng dẫn">${I.help}</a>
    </header>`;
  }

  function diagCard() {
    const ai1 = DATA[0];
    const done = ai1.lessons.filter(best);
    if (!done.length) return "";
    const weak = done.filter((l) => best(l).pct < 70);
    const body = weak.length
      ? `<ul>${weak.map((l) => `<li><span>${esc(l.title.replace(/^Chẩn đoán /, ""))}</span><b>${best(l).pct}%, luyện ở Ải ${DIAG_TARGET[l.n]}</b></li>`).join("")}</ul>`
      : `<p class="lo" lang="lo" style="margin:8px 0 0;color:var(--muted)">ຍັງບໍ່ພົບຂໍ້ຜິດທີ່ຕ້ອງເນັ້ນ</p>`;
    return `<section class="diag" aria-label="Kết quả chẩn đoán">
      <h3>${weak.length ? "Lỗi bạn cần tập trung" : "Chưa thấy nhóm lỗi đáng lo"}</h3>
      <span class="lo" lang="lo" style="font-size:14px;color:var(--muted)">${weak.length ? "ຂໍ້ຜິດທີ່ເຈົ້າຄວນເນັ້ນຝຶກ" : ""}</span>
      ${body}
      <p style="margin:10px 0 0;font-size:13px;color:var(--muted)">Dựa trên ${done.length}/10 bài kiểm tra đầu vào.</p>
    </section>`;
  }

  /* ---------------- tài khoản: đăng nhập, vai trò, giáo viên, quản trị ---------------- */
  const AVATARS = ["st-voi", "st-trau", "st-ga", "st-tho", "st-vit", "st-rua", "st-ong", "st-chuon"];
  const OLD_AVA = { "con-voi": "st-voi", "con-trau": "st-trau", "con-ga": "st-ga", "con-tho": "st-tho", "con-vit": "st-vit", "con-rua": "st-rua", "con-ong": "st-ong" };
  // sticker đồng hành của người học (chạy trên thanh tiến độ, nhảy múa ở trang kết quả)
  function pet() {
    const a = AUTH && AUTH.profile && AUTH.profile.avatar;
    return `images/${AVATARS.includes(a) ? a : OLD_AVA[a] || "st-trau"}.webp`;
  }
  // pháo giấy
  function confetti(count = 36, x = 50, y = 40) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = document.createElement("div");
    box.className = "confetti"; box.setAttribute("aria-hidden", "true");
    const colors = ["#4B2A8C", "#F2B705", "#D7263D", "#127A52", "#38BDF8", "#FB7185", "#A78BFA"];
    box.innerHTML = Array.from({ length: count }, (_, i) => {
      const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 160;
      return `<i style="left:${x}%;top:${y}%;background:${colors[i % colors.length]};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d - 80}px;--r:${Math.random() * 720 - 360}deg;--t:${0.9 + Math.random() * 0.7}s;${i % 3 ? "" : "border-radius:50%;"}"></i>`;
    }).join("");
    document.body.appendChild(box);
    setTimeout(() => box.remove(), 1800);
  }
  const ROLE_NAME = { student: ["Học sinh", "ນັກຮຽນ"], teacher: ["Giáo viên", "ອາຈານ"], admin: ["Quản trị viên", "ຜູ້ດູແລລະບົບ"] };
  const isWebview = /FBAN|FBAV|Instagram|Line\/|Zalo|; wv\)|MicroMessenger|TikTok/i.test(navigator.userAgent);
  const fmtTime = (ms) => (ms ? new Date(ms).toLocaleString("vi-VN", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit", year: "numeric" }) : "–");
  const personName = (p) => (p && (p.hoTen || `${p.ten || ""} ${p.ho || ""}`.trim())) || "";
  function avatar(p, size = 44) {
    const st = `width:${size}px;height:${size}px`;
    if (p && p.avatar) return `<span class="ava" style="${st}"><img src="images/${esc(p.avatar)}.webp" alt=""></span>`;
    if (p && p.photo) return `<span class="ava" style="${st}"><img src="${esc(p.photo)}" alt="" referrerpolicy="no-referrer"></span>`;
    return `<span class="ava ava-letter" style="${st}">${esc(((p && (p.ten || p.name || p.email)) || "?").trim()[0] || "?").toUpperCase()}</span>`;
  }
  function download(name, rows) {
    const csv = "﻿" + rows.map((r) => r.map((c) => `"${String(c == null ? "" : c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  // Cảnh động phía sau trang đăng nhập: trời, mây, đồi, chữ bay, sticker chạy
  const RUNNERS = ["st-trau", "st-vit", "st-tho", "st-voi", "st-ga", "st-rua"];
  const FLYERS = ["st-ong", "st-chuon"];
  const FACE_LEFT = new Set([]); // ảnh quay mặt trái -> lật lại cho đúng hướng chạy
  const floatLetters = (lite = false) => `<div class="scene${lite ? " lite" : ""}" aria-hidden="true">
      <span class="sun"></span>
      <span class="cloud c1"></span><span class="cloud c2"></span><span class="cloud c3"></span>
      <div class="float-letters">${["ă", "â", "đ", "ê", "ô", "ơ", "ư", "à", "á", "ả", "ã", "ạ"].map((c, i) => `<span style="--i:${i}">${c}</span>`).join("")}</div>
      <svg class="hills" viewBox="0 0 400 100" preserveAspectRatio="none">
        <path d="M0 55 C50 25 95 25 140 45 S230 70 280 42 S360 20 400 38 V100 H0Z" fill="#D6F0D0"/>
        <path d="M0 75 C60 52 110 58 170 72 S290 88 340 66 S385 58 400 62 V100 H0Z" fill="#B5E3AE"/>
      </svg>
      ${["✦", "✧", "✦", "✧", "✦"].map((c, i) => `<span class="spark" style="--i:${i}">${c}</span>`).join("")}
    </div>
    <div class="parade" aria-hidden="true">
      ${(lite ? RUNNERS.slice(0, 3) : RUNNERS).map((n, i) => `<span class="runner${FACE_LEFT.has(n) ? " flip" : ""}" style="--i:${i}"><img src="images/${n}.webp" alt=""></span>`).join("")}
      ${(lite ? FLYERS.slice(0, 1) : FLYERS).map((n, i) => `<span class="flyer" style="--i:${i}"><img src="images/${n}.webp" alt=""></span>`).join("")}
    </div>`;
  const gameTop = () => `<header class="topbar"><span class="brand">VietLao<small>Việt – Lào</small></span><span style="margin-right:auto"></span><a class="icon-btn" href="#/huong-dan" aria-label="Hướng dẫn">${I.help}</a></header>`;

  function renderSplash() {
    app.innerHTML = `<main class="gate oli">${floatLetters()}<div class="gate-card"><div class="spinner" aria-hidden="true"></div><p>Đang tải… <span class="lo" lang="lo">ກຳລັງໂຫຼດ…</span></p></div></main>`;
  }

  function renderWelcome() {
    const err = AUTH && AUTH.error ? `<p class="err" role="alert">${bi("Không kết nối được. Kiểm tra mạng rồi thử lại. ", "ເຊື່ອມຕໍ່ບໍ່ໄດ້. ກວດເບິ່ງອິນເຕີເນັດ ແລ້ວລອງໃໝ່.")}</p>` : "";
    app.innerHTML = `${gameTop()}
      <main class="gate oli">${floatLetters()}
        <div class="gate-card">
          <div class="mascots" aria-hidden="true"><img src="images/st-voi.webp" alt=""><img src="images/st-trau.webp" alt=""><img src="images/st-ga.webp" alt=""></div>
          <h1>Hành trình giải mã tiếng Việt</h1>
          <p class="lo lo-title" lang="lo">ການເດີນທາງຖອດລະຫັດພາສາຫວຽດ</p>
          <ul class="perks">
            <li><b>6</b> ải phiêu lưu <span class="lo" lang="lo">ດ່ານ</span></li>
            <li><b>60</b> thử thách <span class="lo" lang="lo">ບົດ</span></li>
            <li><b>★</b> sưu tầm sao <span class="lo" lang="lo">ເກັບດາວ</span></li>
          </ul>
          ${isWebview ? `<p class="warn">${bi("Bạn đang mở trong ứng dụng chat. Hãy bấm ⋮ rồi chọn “Mở bằng trình duyệt” (Chrome/Safari) để đăng nhập.", "ກະລຸນາເປີດດ້ວຍ Chrome ຫຼື Safari ເພື່ອເຂົ້າສູ່ລະບົບ.")}</p>` : ""}
          ${err}
          <div class="tabs auth-tabs" role="tablist">
            <button type="button" role="tab" data-mode="in" aria-selected="${authMode === "in"}">Đăng nhập<span class="lo" lang="lo">ເຂົ້າສູ່ລະບົບ</span></button>
            <button type="button" role="tab" data-mode="up" aria-selected="${authMode === "up"}">Đăng ký mới<span class="lo" lang="lo">ສະໝັກໃໝ່</span></button>
          </div>
          <form id="emailAuth" class="admin-form email-form" novalidate>
            <label for="em">Email</label>
            <input id="em" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" required>
            <label for="pw">Mật khẩu <span class="lo" lang="lo">· ລະຫັດຜ່ານ</span></label>
            <input id="pw" type="password" autocomplete="${authMode === "up" ? "new-password" : "current-password"}" minlength="6" required>
            ${authMode === "up" ? `<label for="pw2">Nhập lại mật khẩu <span class="lo" lang="lo">· ພິມລະຫັດອີກຄັ້ງ</span></label>
            <input id="pw2" type="password" autocomplete="new-password" minlength="6" required>
            <p class="note">Mật khẩu ít nhất 6 ký tự. <span class="lo" lang="lo">ຢ່າງໜ້ອຍ 6 ຕົວ.</span></p>` : ""}
            <p class="err" id="emErr" role="alert" hidden></p>
            <button type="submit" class="btn primary" id="emGo">${authMode === "up" ? bi("Tạo tài khoản", "ສ້າງບັນຊີ") : bi("Đăng nhập", "ເຂົ້າສູ່ລະບົບ")}</button>
            ${authMode === "in" ? `<button type="button" class="linkish" id="forgot">Quên mật khẩu? <span class="lo" lang="lo">· ລືມລະຫັດ?</span></button>` : ""}
          </form>
          <div class="or"><span>hoặc <span class="lo" lang="lo">ຫຼື</span></span></div>
          <button type="button" class="btn google" id="signIn">
            <svg viewBox="0 0 48 48" width="22" height="22" aria-hidden="true"><path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6.1C12.3 13.6 17.7 9.5 24 9.5z"/><path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z"/><path fill="#FBBC05" d="M10.4 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.9-4.7l-7.8-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.8-6.1z"/><path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.7-4.1-13.6-9.8l-7.8 6.1C6.6 42.6 14.6 48 24 48z"/></svg>
            <span>Tiếp tục với Google <span class="lo" lang="lo">ສືບຕໍ່ດ້ວຍ Google</span></span>
          </button>
          <p class="note">Mỗi email dùng cho một vai trò: học sinh hoặc giáo viên. <span class="lo" lang="lo">ອີເມວໜຶ່ງ ໃຊ້ໄດ້ໜຶ່ງບົດບາດ.</span></p>
          <details class="admin-door">
            <summary>${I.lock}<span>Quản trị viên</span></summary>
            <form id="adminLogin" class="admin-form">
              <label for="adminPw">Mật khẩu quản trị</label>
              <input id="adminPw" type="password" autocomplete="current-password" required>
              <p class="err" id="adminErr" role="alert" hidden></p>
              <button type="submit" class="btn primary" id="adminGo">Vào trang quản trị</button>
            </form>
          </details>
        </div>
      </main>`;
  }

  let authMode = "in"; // "in" = đăng nhập, "up" = đăng ký mới
  const AUTH_ERR = {
    "auth/invalid-email": "Email không đúng. · ອີເມວບໍ່ຖືກ.",
    "auth/missing-password": "Hãy nhập mật khẩu. · ກະລຸນາໃສ່ລະຫັດ.",
    "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự. · ລະຫັດຢ່າງໜ້ອຍ 6 ຕົວ.",
    "auth/email-already-in-use": "Email này đã có tài khoản. Hãy chọn “Đăng nhập”. · ອີເມວນີ້ມີບັນຊີແລ້ວ.",
    "auth/invalid-credential": "Sai email hoặc mật khẩu. · ອີເມວ ຫຼື ລະຫັດບໍ່ຖືກ.",
    "auth/invalid-login-credentials": "Sai email hoặc mật khẩu. · ອີເມວ ຫຼື ລະຫັດບໍ່ຖືກ.",
    "auth/wrong-password": "Sai email hoặc mật khẩu. · ອີເມວ ຫຼື ລະຫັດບໍ່ຖືກ.",
    "auth/user-not-found": "Sai email hoặc mật khẩu. · ອີເມວ ຫຼື ລະຫັດບໍ່ຖືກ.",
    "auth/too-many-requests": "Thử quá nhiều lần. Hãy đợi vài phút. · ລອງຫຼາຍເກີນ, ລໍຖ້າຈັກໜ້ອຍ.",
    "auth/network-request-failed": "Mất kết nối mạng. · ບໍ່ມີອິນເຕີເນັດ.",
    "auth/unauthorized-domain": "Tên miền này chưa được cho phép trong Firebase. · ໂດເມນນີ້ຍັງບໍ່ໄດ້ຮັບອະນຸຍາດ.",
  };
  const authMsg = (e) => AUTH_ERR[e.code] || `Chưa thực hiện được (${e.code || e.message}).`;

  let pick = { role: "student", avatar: "st-voi" };
  function renderRolePick() {
    const n = (AUTH.user.name || "").trim().split(/\s+/);
    const ten0 = n[0] || "", ho0 = n.slice(1).join(" ");
    app.innerHTML = `${gameTop()}
      <main class="gate oli">${floatLetters()}
        <form class="gate-card rolepick" id="rolePick" novalidate>
          <h1>Bạn là ai? <span class="lo" lang="lo">ເຈົ້າແມ່ນໃຜ?</span></h1>
          <p class="who">${esc(AUTH.user.email)}</p>
          <div class="roles" role="radiogroup" aria-label="Vai trò">
            <button type="button" class="role-card" data-role="student" role="radio" aria-checked="${pick.role === "student"}">
              <img src="images/st-tho.webp" alt=""><b>Học sinh</b><span class="lo" lang="lo">ນັກຮຽນ</span><small>Nhà thám hiểm, vượt 6 ải</small>
            </button>
            <button type="button" class="role-card" data-role="teacher" role="radio" aria-checked="${pick.role === "teacher"}">
              <img src="images/quyen-vo.webp" alt=""><b>Giáo viên</b><span class="lo" lang="lo">ອາຈານ</span><small>Theo dõi kết quả học sinh</small>
            </button>
          </div>
          <p class="warn">${bi("Chỉ chọn được một lần. Email này sẽ không đổi sang vai trò khác được.", "ເລືອກໄດ້ເທື່ອດຽວ. ອີເມວນີ້ຈະປ່ຽນບົດບາດບໍ່ໄດ້.")}</p>
          <label for="ten">Tên <span class="lo" lang="lo">· ຊື່</span></label>
          <input id="ten" autocomplete="given-name" maxlength="40" value="${esc(ten0)}">
          <label for="ho">Họ <span class="lo" lang="lo">· ນາມສະກຸນ</span></label>
          <input id="ho" autocomplete="family-name" maxlength="40" value="${esc(ho0)}">
          <div id="avaWrap" ${pick.role === "student" ? "" : "hidden"}>
            <span class="label-like">Chọn nhân vật <span class="lo" lang="lo">· ເລືອກຕົວລະຄອນ</span></span>
            <div class="ava-grid" role="radiogroup" aria-label="Nhân vật">
              ${AVATARS.map((a) => `<button type="button" class="ava-pick" data-ava="${a}" role="radio" aria-checked="${pick.avatar === a}" aria-label="${a.replace("st-", "")}"><img src="images/${a}.webp" alt=""></button>`).join("")}
            </div>
          </div>
          <div id="noteWrap" ${pick.role === "teacher" ? "" : "hidden"}>
            <label for="loiNhan">Lời nhắn cho quản trị viên <span class="lo" lang="lo">· ຂໍ້ຄວາມເຖິງຜູ້ດູແລ</span></label>
            <textarea id="loiNhan" rows="2" maxlength="200" placeholder="Ví dụ: Giảng viên Khoa Sư phạm, ĐH Hạ Long"></textarea>
            <p class="note">Quản trị viên sẽ xem tên và lời nhắn rồi duyệt tài khoản giáo viên.</p>
          </div>
          <p class="err" id="pickErr" role="alert" hidden></p>
          <button type="submit" class="btn primary" id="pickGo">${bi("Bắt đầu cuộc phiêu lưu", "ເລີ່ມການຜະຈົນໄພ")}</button>
          <button type="button" class="linkish" id="signOut">Dùng email khác <span class="lo" lang="lo">· ໃຊ້ອີເມວອື່ນ</span></button>
        </form>
      </main>`;
  }

  function renderStatus(kind) {
    const pending = kind === "pending";
    app.innerHTML = `${gameTop()}
      <main class="gate oli">${floatLetters()}
        <div class="gate-card">
          <div class="status-ico ${pending ? "" : "bad"}" aria-hidden="true">${pending ? "⏳" : I.lock}</div>
          <h1>${pending ? "Đang chờ duyệt" : "Tài khoản đang bị khoá"}</h1>
          <p class="lo lo-title" lang="lo">${pending ? "ກຳລັງລໍຖ້າການອະນຸມັດ" : "ບັນຊີຖືກລັອກ"}</p>
          <p>${pending ? "Quản trị viên cần duyệt tài khoản giáo viên của bạn. Khi được duyệt, bấm “Kiểm tra lại”." : "Hãy liên hệ quản trị viên để được mở khoá."}</p>
          <p class="who">${esc(AUTH.user.email)}</p>
          ${pending ? `<button type="button" class="btn primary" id="recheck">${bi("Kiểm tra lại", "ກວດເບິ່ງອີກຄັ້ງ")}</button>` : ""}
          <button type="button" class="linkish" id="signOut">Đăng xuất <span class="lo" lang="lo">· ອອກຈາກລະບົບ</span></button>
        </div>
      </main>`;
  }

  /* ---- bảng giáo viên ---- */
  let roster = null, rosterQ = "", rosterSort = "recent", teacherTab = "hs", asgList = null;
  const staffTop = (title, back = "#/") => `<header class="topbar"><a class="icon-btn" href="${back}" aria-label="Quay lại">${I.back}</a><span class="top-title">${title}</span><a class="icon-btn" href="#/huong-dan" aria-label="Hướng dẫn">${I.help}</a></header>`;
  async function loadRoster(force) {
    if (!roster || force) roster = await window.VLCloud.users();
    return roster;
  }
  function dots(p) {
    const b = (p && p.best) || {};
    return DATA.map((ai) => `<div class="dotrow"><span>Ải ${ai.n}</span><i>${ai.lessons.map((l) => {
      const x = b[l.id], cls = !x ? "" : x.pct >= ai.pass ? "ok" : "low";
      return `<b class="${cls}" title="${esc(l.title)}${x ? `: ${x.pct}%` : ""}"></b>`;
    }).join("")}</i></div>`).join("");
  }
  async function renderTeacher() {
    app.innerHTML = `${staffTop(`Bảng giáo viên <span class="lo" lang="lo">ອາຈານ</span>`)}<main class="page dash"><p class="loading">Đang tải danh sách… <span class="lo" lang="lo">ກຳລັງໂຫຼດ…</span></p></main>`;
    try { await Promise.all([loadRoster(true), loadStaffAsg()]); }
    catch (e) { $(".dash").innerHTML = `<p class="err">Không tải được dữ liệu (${esc(e.code || e.message)}).</p>`; return; }
    if (!location.hash.startsWith("#/giao-vien")) return;
    paintTeacher();
  }
  function paintTeacher() {
    const el = $(".dash"); if (!el || !roster) return;
    const list = roster.filter((u) => u.role === "student");
    const ttab = (k, label, n) => `<button type="button" role="tab" aria-selected="${teacherTab === k}" data-ttab="${k}">${label}<span class="count">${n}</span></button>`;
    const todayN = list.filter((u) => streakOf(u.diemDanh).today).length;
    const tabs = `<div class="tabs" role="tablist">${ttab("hs", "Học sinh", list.length)}${ttab("bt", "Bài giao", (asgList || []).length)}${ttab("cc", "Chuyên cần", todayN)}</div>`;
    if (teacherTab === "cc") { el.innerHTML = tabs + attendView(list); return; }
    if (teacherTab === "bt") {
      const studs = list.filter((u) => u.status !== "blocked");
      el.innerHTML = `${tabs}
        <a class="btn primary asg-new" href="#/giao-bai"><span>＋ Giao bài mới</span><span class="lo" lang="lo">ມອບໝາຍບົດໃໝ່</span></a>
        <ul class="asg-list">${(asgList || []).length ? asgList.map((a) => asgStaffCard(a, studs)).join("")
          : `<li class="empty">Chưa giao bài nào. Bấm “Giao bài mới” để chọn bài cho học sinh. <span class="lo" lang="lo">ຍັງບໍ່ໄດ້ມອບໝາຍບົດ.</span></li>`}</ul>`;
      return;
    }
    const active = list.filter((u) => u.soBaiDaLam > 0);
    const avg = active.length ? Math.round(active.reduce((s, u) => s + (u.tongSao || 0), 0) / active.length) : 0;
    el.innerHTML = `${tabs}
      <section class="kpis">
        <div><b>${list.length}</b><span>học sinh</span></div>
        <div><b>${active.length}</b><span>đã làm bài</span></div>
        <div><b>${avg}</b><span>sao trung bình</span></div>
      </section>
      <div class="toolbar">
        <input type="search" id="rq" placeholder="Tìm tên hoặc email…" value="${esc(rosterQ)}" aria-label="Tìm học sinh">
        <select id="rsort" aria-label="Sắp xếp">
          <option value="recent" ${rosterSort === "recent" ? "selected" : ""}>Mới hoạt động</option>
          <option value="stars" ${rosterSort === "stars" ? "selected" : ""}>Nhiều sao nhất</option>
          <option value="days" ${rosterSort === "days" ? "selected" : ""}>Chăm chỉ nhất</option>
          <option value="name" ${rosterSort === "name" ? "selected" : ""}>Theo tên</option>
        </select>
      </div>
      <ul class="roster" id="roster"></ul>
      <div class="exports">
        <button type="button" class="btn" id="csvScores">${bi("Tải bảng điểm (Excel)", "ດາວໂຫຼດຄະແນນ")}</button>
        <button type="button" class="btn" id="csvErrors">${bi("Tải danh sách câu sai (Excel)", "ດາວໂຫຼດຂໍ້ທີ່ຜິດ")}</button>
      </div>`;
    paintRoster();
  }
  function paintRoster() {
    const el = $("#roster"); if (!el) return;
    const q = rosterQ.toLowerCase();
    let list = roster.filter((u) => u.role === "student" && (!q || `${personName(u)} ${u.email}`.toLowerCase().includes(q)));
    list.sort(rosterSort === "stars" ? (a, b) => (b.tongSao || 0) - (a.tongSao || 0)
      : rosterSort === "days" ? (a, b) => streakOf(b.diemDanh).total - streakOf(a.diemDanh).total
      : rosterSort === "name" ? (a, b) => personName(a).localeCompare(personName(b), "vi")
      : (a, b) => (b.capNhat || 0) - (a.capNhat || 0));
    el.innerHTML = list.length ? list.map((u) => `<li><a class="person" href="#/hs/${esc(u.uid)}">
        ${avatar(u)}
        <span class="pinfo"><b>${esc(personName(u))}</b><small>${esc(u.email)}</small>
          <span class="bar"><i style="width:${Math.round(((u.soBaiDaLam || 0) / 60) * 100)}%"></i></span>
          <small>Qua ${u.soAiDaQua || 0}/6 ải · ${u.soBaiDaLam || 0}/60 bài · ${fmtTime(u.capNhat)}</small>
          ${(() => { const d = streakOf(u.diemDanh); return d.total ? `<small class="pstreak">🔥 Chuỗi ${d.cur} ngày · ${d.total} ngày đã học${d.today ? " · hôm nay ✓" : ""}</small>` : ""; })()}</span>
        <span class="pstars">${I.star}${u.tongSao || 0}</span>
        ${u.status === "blocked" ? `<span class="tag bad">Khoá</span>` : ""}
      </a></li>`).join("") : `<li class="empty">Chưa có học sinh nào. <span class="lo" lang="lo">ຍັງບໍ່ມີນັກຮຽນ.</span></li>`;
  }

  /* ---- chuyên cần (điểm danh) ---- */
  let ccRange = 30;
  const CC_RANGES = [[7, "7 ngày qua"], [30, "30 ngày qua"], [90, "90 ngày qua"], [0, "Từ đầu"]];
  const ccDays = (u) => (ccRange ? daysIn(u.diemDanh, ccRange) : streakOf(u.diemDanh).total);
  function attendView(list) {
    const rows = list.filter((u) => u.status !== "blocked").map((u) => ({ u, d: streakOf(u.diemDanh), n: ccDays(u) }))
      .sort((a, b) => b.n - a.n || b.d.cur - a.d.cur || b.d.max - a.d.max || personName(a.u).localeCompare(personName(b.u), "vi"));
    const today = rows.filter((r) => r.d.today).length, streak3 = rows.filter((r) => r.d.cur >= 3).length;
    let rank = 0, prevN = null;
    const medal = (k) => ["🥇", "🥈", "🥉"][k - 1] || k;
    return `<section class="kpis">
        <div><b>${today}<small>/${rows.length}</small></b><span>điểm danh hôm nay</span></div>
        <div><b>${streak3}</b><span>chuỗi từ 3 ngày</span></div>
        <div><b>${rows.length ? Math.max(...rows.map((r) => r.d.max)) : 0}</b><span>kỷ lục cao nhất</span></div>
      </section>
      <div class="toolbar cc-bar"><label for="ccRange">Xếp hạng theo số ngày học</label>
        <select id="ccRange">${CC_RANGES.map(([v, t]) => `<option value="${v}" ${ccRange === v ? "selected" : ""}>${t}</option>`).join("")}</select></div>
      <ol class="cc-list">${rows.length ? rows.map((r, i) => {
        if (r.n !== prevN) { rank = i + 1; prevN = r.n; }
        return `<li><a class="cc-row" href="#/hs/${esc(r.u.uid)}">
          <span class="cc-rank ${r.n && rank <= 3 ? "top" : ""}">${r.n ? medal(rank) : "–"}</span>
          ${avatar(r.u)}
          <span class="cc-info"><b>${esc(personName(r.u))}</b>
            <small>🔥 Chuỗi ${r.d.cur} · Kỷ lục ${r.d.max}${r.d.today ? ` · <em>hôm nay ✓</em>` : ""}</small>
            <ol class="week mini">${weekStrip(r.d, 2)}</ol></span>
          <span class="cc-n"><b>${r.n}</b><small>ngày</small></span>
        </a></li>`;
      }).join("") : `<li class="empty">Chưa có học sinh nào.</li>`}</ol>
      <p class="note">Học sinh được điểm danh khi bấm “Điểm danh hôm nay”, làm xong một bài hoặc nộp bài tập. Chuỗi bị ngắt nếu bỏ một ngày.</p>
      <div class="exports"><button type="button" class="btn" id="csvAttend">${bi("Tải bảng chuyên cần (Excel)", "ດາວໂຫຼດການເຂົ້າຮຽນ")}</button></div>`;
  }
  async function exportAttendance() {
    const list = (await loadRoster(true)).filter((u) => u.role === "student");
    const rows = [["Họ tên", "Email", "Ngày học (7 ngày qua)", "Ngày học (30 ngày qua)", "Tổng số ngày", "Chuỗi hiện tại", "Kỷ lục chuỗi", "Lần cuối", "Các ngày đã học"]];
    list.map((u) => ({ u, d: streakOf(u.diemDanh) })).sort((a, b) => b.d.total - a.d.total).forEach(({ u, d }) =>
      rows.push([personName(u), u.email, daysIn(u.diemDanh, 7), daysIn(u.diemDanh, 30), d.total, d.cur, d.max,
        d.last ? d.last.split("-").reverse().join("/") : "", (u.diemDanh || []).filter(isDay).sort().map((k) => k.split("-").reverse().join("/")).join(", ")]));
    download("VietLao-chuyen-can.csv", rows);
  }

  /* ---- giao bài ---- */
  const passIn = (b, l) => !!b && b.pct >= l.ai.pass;
  const asgLessons = (a) => (a.lessons || []).map((id) => LESSONS[id]).filter(Boolean);
  const isHw = (a) => a.kind === "custom";
  const asgFor = (a, u) => a.toAll || (a.to || []).includes(u.uid);
  const fmtDay = (ms) => { const d = new Date(ms); return `${d.getDate()}/${d.getMonth() + 1}`; };
  const isLate = (a) => !!a.han && Date.now() > a.han;
  const ABCD = "ABCD";
  const hwCount = (a) => { const q = a.questions || [], m = q.filter((x) => x.t === "mc").length; return { mc: m, es: q.length - m, n: q.length }; };
  const hwInfo = (a) => { const c = hwCount(a); return [c.mc ? `${c.mc} trắc nghiệm` : "", c.es ? `${c.es} tự luận` : ""].filter(Boolean).join(" · "); };
  const multiline = (s) => esc(s || "").replace(/\n/g, "<br>");
  let SUBS = {}; // giáo viên: aid -> [bài nộp]
  function lessonsLabel(ls) {
    if (ls.length === 1) return `Ải ${ls[0].ai.n} · Bài ${ls[0].n}: ${esc(ls[0].title)}`;
    const g = {};
    ls.forEach((l) => (g[l.ai.n] = g[l.ai.n] || []).push(l.n));
    return Object.entries(g).map(([n, b]) => (b.length === 10 ? `Cả ải ${n}` : `Ải ${n}: bài ${b.sort((x, y) => x - y).join(", ")}`)).join(" · ");
  }
  function asgStaffCard(a, studs) {
    const mine = AUTH.admin || a.by === AUTH.user.uid;
    const due = `<span class="asg-due ${isLate(a) ? "late" : ""}">${a.han ? `Hạn ${fmtDay(a.han)}` : "Không hạn"}</span>`;
    const del = mine ? `<button type="button" class="btn sm danger" data-asg-del="${esc(a.id)}">Xoá bài đã giao</button>` : "";
    const msg = a.loiNhan ? `<p class="asg-msg">“${esc(a.loiNhan)}”</p>` : "";
    if (isHw(a)) {
      const subs = Object.fromEntries((SUBS[a.id] || []).map((s) => [s.uid, s]));
      const who = studs.filter((u) => asgFor(a, u)).map((u) => ({ u, s: subs[u.uid] })).sort((x, y) => (y.s ? 1 : 0) - (x.s ? 1 : 0));
      const nSub = who.filter((x) => x.s).length, c = hwCount(a);
      return `<li class="asg-t hw">
        <div class="asg-head"><b>✍️ ${esc(a.title || "Bài tập")}</b>${due}</div>
        <small>Tự soạn · ${hwInfo(a)} · ${a.toAll ? "Cả lớp" : `${who.length} học sinh`} · ${esc(a.byName || "")} · ${fmtTime(a.taoLuc)}</small>
        ${msg}
        <div class="asg-prog"><span class="bar"><i style="width:${who.length ? (nSub / who.length) * 100 : 0}%"></i></span><small><b>${nSub}/${who.length}</b> đã nộp</small></div>
        <details><summary>Xem bài nộp <span class="lo" lang="lo">· ເບິ່ງວຽກທີ່ສົ່ງ</span></summary>
          <ul class="asg-who">${who.map(({ u, s }) => `<li><a href="${s ? `#/nop/${esc(a.id)}/${esc(u.uid)}` : `#/hs/${esc(u.uid)}`}">${avatar(u, 30)}<span>${esc(personName(u))}</span>
            <em class="${s ? (s.nhanXet || s.diemGV || !c.es ? "ok" : "mid") : ""}">${!s ? "Chưa nộp" : `${c.mc ? `${s.diem}/${c.mc} · ` : ""}${s.nhanXet || s.diemGV ? "Đã chấm" : c.es ? "Chờ chấm" : "Đã nộp"}`}</em></a></li>`).join("") || `<li class="empty">Chưa có học sinh.</li>`}</ul>
        </details>
        <div class="acts"><a class="btn sm" href="#/btvn/${esc(a.id)}">Xem đề</a>${del}</div>
      </li>`;
    }
    const ls = asgLessons(a);
    const doneOf = (u) => ls.filter((l) => passIn((u.best || {})[l.id], l)).length;
    const who = studs.filter((u) => asgFor(a, u)).map((u) => ({ u, d: doneOf(u) })).sort((x, y) => y.d - x.d);
    const full = who.filter((x) => x.d === ls.length).length;
    return `<li class="asg-t">
      <div class="asg-head"><b>${lessonsLabel(ls)}</b>${due}</div>
      <small>${a.toAll ? "Cả lớp" : `${who.length} học sinh`} · ${ls.length} bài · ${esc(a.byName || "")} · ${fmtTime(a.taoLuc)}</small>
      ${msg}
      <div class="asg-prog"><span class="bar"><i style="width:${who.length ? (full / who.length) * 100 : 0}%"></i></span><small><b>${full}/${who.length}</b> đã xong</small></div>
      <details><summary>Xem từng học sinh <span class="lo" lang="lo">· ເບິ່ງນັກຮຽນ</span></summary>
        <ul class="asg-who">${who.map(({ u, d }) => `<li><a href="#/hs/${esc(u.uid)}">${avatar(u, 30)}<span>${esc(personName(u))}</span>
          <em class="${d === ls.length ? "ok" : d ? "mid" : ""}">${d === ls.length ? `${I.check} Xong` : `${d}/${ls.length}`}</em></a></li>`).join("") || `<li class="empty">Chưa có học sinh.</li>`}</ul>
      </details>
      ${del}
    </li>`;
  }
  async function loadStaffAsg() {
    asgList = await window.VLCloud.assignments(true);
    const hw = asgList.filter(isHw);
    const lists = await Promise.all(hw.map((a) => window.VLCloud.subs(a.id).catch(() => [])));
    SUBS = {}; hw.forEach((a, i) => { SUBS[a.id] = lists[i]; });
  }

  /* biểu mẫu giao bài: bài có sẵn hoặc tự soạn câu hỏi */
  let hwDraft = null;
  const newQ = (t) => (t === "mc" ? { t, q: "", o: ["", "", "", ""], a: null } : { t, q: "" });
  async function renderAssign() {
    app.innerHTML = `${staffTop(`Giao bài <span class="lo" lang="lo">ມອບໝາຍບົດ</span>`, "#/giao-vien")}<main class="page dash"><p class="loading">Đang tải…</p></main>`;
    try { await loadRoster(false); }
    catch (e) { $(".dash").innerHTML = `<p class="err">Không tải được dữ liệu (${esc(e.code || e.message)}).</p>`; return; }
    if (!location.hash.startsWith("#/giao-bai")) return;
    hwDraft = { mode: "lesson", title: "", qs: [newQ("mc")] };
    const studs = roster.filter((u) => u.role === "student" && u.status === "active").sort((a, b) => personName(a).localeCompare(personName(b), "vi"));
    const today = new Date(); today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
    $(".dash").innerHTML = `<form id="asgForm" class="asg-form" novalidate>
      <section class="card-sec"><h2><span class="step">1</span> Loại bài tập <span class="lo" lang="lo">ປະເພດວຽກ</span></h2>
        <div class="tabs two mode-tabs" role="tablist">
          <button type="button" role="tab" aria-selected="true" data-hwmode="lesson">📚 Bài có sẵn<small>chọn trong 60 bài</small></button>
          <button type="button" role="tab" aria-selected="false" data-hwmode="custom">✍️ Tự soạn đề<small>trắc nghiệm · tự luận</small></button>
        </div>
        <div id="modeLesson">
          ${DATA.map((ai) => `<details class="pick-ai" style="--c:${AI_COLOR[ai.n]}">
            <summary><span class="pick-dot">${ai.n}</span><span class="pick-t"><b>Ải ${ai.n}: ${esc(ai.title)}</b><em data-cnt="${ai.n}"></em></span></summary>
            <label class="pick-l all"><input type="checkbox" data-all="${ai.n}"><span>Chọn cả 10 bài</span></label>
            ${ai.lessons.map((l) => `<label class="pick-l"><input type="checkbox" name="l" value="${l.id}" data-ai="${ai.n}"><span>Bài ${l.n}. ${esc(l.title)}</span></label>`).join("")}
          </details>`).join("")}
        </div>
        <div id="modeCustom" hidden>
          <label class="fld"><span>Tên bài tập <span class="lo" lang="lo">· ຊື່ວຽກ</span></span><input type="text" id="hwTitle" maxlength="80" placeholder="Ví dụ: Bài tập về nhà tuần 3"></label>
          <div id="qList" class="qlist"></div>
          <div class="qadd">
            <button type="button" class="btn" data-qadd="mc"><b>＋ Trắc nghiệm</b><small>1 câu hỏi · 4 đáp án</small></button>
            <button type="button" class="btn" data-qadd="essay"><b>＋ Tự luận</b><small>học sinh viết câu trả lời dài</small></button>
          </div>
        </div>
      </section>
      <section class="card-sec"><h2><span class="step">2</span> Giao cho <span class="lo" lang="lo">ມອບໃຫ້</span></h2>
        <label class="pick-l"><input type="radio" name="to" value="all" checked><span>Tất cả học sinh (${studs.length})</span></label>
        <label class="pick-l"><input type="radio" name="to" value="some"><span>Chọn từng học sinh</span></label>
        <div id="pickStu" class="pick-stu" hidden>${studs.map((u) => `<label class="pick-l"><input type="checkbox" name="s" value="${esc(u.uid)}">${avatar(u, 28)}<span>${esc(personName(u))}</span></label>`).join("") || `<p class="empty">Chưa có học sinh.</p>`}</div>
      </section>
      <section class="card-sec"><h2><span class="step">3</span> Hạn & lời nhắn <small>(không bắt buộc)</small></h2>
        <label class="fld"><span>Hạn làm <span class="lo" lang="lo">· ກຳນົດສົ່ງ</span></span><input type="date" id="han" min="${today.toISOString().slice(0, 10)}"></label>
        <label class="fld"><span>Lời nhắn <span class="lo" lang="lo">· ຂໍ້ຄວາມ</span></span><textarea id="asgMsg" rows="2" maxlength="200" placeholder="Ví dụ: Các em làm xong trước thứ Sáu nhé!"></textarea></label>
      </section>
      <p class="err" id="asgErr" hidden></p>
      <div class="asg-submit"><button class="btn primary" id="asgGo" type="submit">Giao bài</button></div>
    </form>`;
    paintQs();
  }
  function paintQs() {
    const el = $("#qList"); if (!el) return;
    el.innerHTML = hwDraft.qs.map((q, i) => `<div class="qb ${q.t}">
      <div class="qb-head"><span class="qb-n">Câu ${i + 1}</span><span class="qb-type">${q.t === "mc" ? "Trắc nghiệm" : "Tự luận"}</span>
        <button type="button" class="qb-del" data-qdel="${i}" aria-label="Xoá câu ${i + 1}">${I.close}</button></div>
      <textarea data-qi="${i}" data-f="q" rows="2" maxlength="500" placeholder="${q.t === "mc" ? "Viết câu hỏi… (ví dụ: Từ nào viết đúng chính tả?)" : "Viết đề bài… (ví dụ: Hãy viết đoạn văn 5 câu giới thiệu về gia đình em.)"}">${esc(q.q)}</textarea>
      ${q.t === "mc" ? `<div class="qb-opts">${q.o.map((o, k) => `<div class="qb-opt ${q.a === k ? "right" : ""}">
          <label class="qb-mark" title="Đánh dấu đáp án đúng"><input type="radio" name="ok${i}" data-qi="${i}" data-f="a" value="${k}" ${q.a === k ? "checked" : ""}><span>${ABCD[k]}</span></label>
          <input type="text" data-qi="${i}" data-f="o" data-k="${k}" maxlength="150" value="${esc(o)}" placeholder="Đáp án ${ABCD[k]}" aria-label="Đáp án ${ABCD[k]}">
        </div>`).join("")}<small class="qb-hint">Chạm vào chữ A/B/C/D để chọn <b>đáp án đúng</b>.</small></div>`
      : `<p class="qb-hint">Học sinh sẽ viết câu trả lời dài. Bạn đọc, chấm điểm và nhận xét sau.</p>`}
    </div>`).join("") || `<p class="empty">Chưa có câu hỏi. Bấm nút bên dưới để thêm.</p>`;
  }
  function paintAssignForm(changed) {
    const f = $("#asgForm"); if (!f) return;
    if (changed && changed.dataset.f === "a") { const q = hwDraft.qs[+changed.dataset.qi]; q.a = +changed.value; paintQs(); return; }
    if (changed && changed.dataset.all) $$(`input[name=l][data-ai="${changed.dataset.all}"]`).forEach((c) => { c.checked = changed.checked; });
    DATA.forEach((ai) => {
      const n = $$(`input[name=l][data-ai="${ai.n}"]:checked`).length;
      $(`[data-cnt="${ai.n}"]`).textContent = n ? `Đã chọn ${n}` : "";
      $(`[data-all="${ai.n}"]`).checked = n === ai.lessons.length;
    });
    $("#pickStu").hidden = f.querySelector("input[name=to]:checked").value !== "some";
    const n = $$("input[name=l]:checked").length;
    $("#asgGo").textContent = hwDraft.mode === "custom" ? `Giao bài tập (${hwDraft.qs.length} câu) ▶` : n ? `Giao ${n} bài ▶` : "Giao bài";
  }
  function submitAssign() {
    const err = $("#asgErr"), b = $("#asgGo");
    const fail = (m) => { err.textContent = m; err.hidden = false; err.scrollIntoView({ block: "center", behavior: "smooth" }); };
    const clean = (s) => s.normalize("NFC").replace(/[ \t]+/g, " ").trim();
    const toAll = $("#asgForm input[name=to]:checked").value === "all";
    const to = toAll ? [] : $$("input[name=s]:checked").map((c) => c.value);
    const hv = $("#han").value;
    const data = { toAll, to, han: hv ? new Date(`${hv}T23:59:59`).getTime() : null,
      loiNhan: $("#asgMsg").value.replace(/\s+/g, " ").trim().slice(0, 200), byName: AUTH.admin ? "Quản trị viên" : personName(AUTH.profile) };
    if (hwDraft.mode === "custom") {
      const title = clean($("#hwTitle").value);
      if (!title) { $("#hwTitle").focus(); return fail("Hãy đặt tên cho bài tập. · ກະລຸນາຕັ້ງຊື່ວຽກ."); }
      if (!hwDraft.qs.length) return fail("Hãy thêm ít nhất 1 câu hỏi.");
      const qs = [];
      for (const [i, q] of hwDraft.qs.entries()) {
        const text = clean(q.q);
        if (!text) return fail(`Câu ${i + 1}: chưa viết câu hỏi.`);
        if (q.t === "mc") {
          const o = q.o.map(clean);
          if (o.some((x) => !x)) return fail(`Câu ${i + 1}: hãy viết đủ 4 đáp án A, B, C, D.`);
          if (q.a === null) return fail(`Câu ${i + 1}: hãy chạm vào A/B/C/D để chọn đáp án đúng.`);
          qs.push({ t: "mc", q: text, o, a: q.a });
        } else qs.push({ t: "essay", q: text });
      }
      Object.assign(data, { kind: "custom", title, questions: qs, lessons: [] });
    } else {
      data.lessons = $$("input[name=l]:checked").map((c) => c.value);
      if (!data.lessons.length) return fail("Hãy chọn ít nhất 1 bài. · ກະລຸນາເລືອກຢ່າງໜ້ອຍ 1 ບົດ.");
    }
    if (!toAll && !to.length) return fail("Hãy chọn ít nhất 1 học sinh. · ກະລຸນາເລືອກນັກຮຽນ.");
    err.hidden = true; b.disabled = true;
    window.VLCloud.addAssignment(data)
      .then(() => { toast("Đã giao bài! · ມອບໝາຍແລ້ວ"); teacherTab = "bt"; go("#/giao-vien"); })
      .catch((e) => { fail(`Chưa giao được (${e.code || e.message}).`); b.disabled = false; });
  }

  /* học sinh: bài được giao */
  let ASG = null, asgUid = null, asgAt = 0, MYSUB = {};
  const isAssigned = (id) => !!ASG && ASG.some((a) => (a.lessons || []).includes(id));
  async function fetchAsg() {
    const l = await window.VLCloud.assignments(false);
    const hw = l.filter(isHw);
    const subs = await Promise.all(hw.map((a) => window.VLCloud.mySub(a.id).catch(() => null)));
    MYSUB = {}; hw.forEach((a, i) => { if (subs[i]) MYSUB[a.id] = subs[i]; });
    ASG = l;
  }
  function loadAsg() {
    asgAt = Date.now();
    fetchAsg()
      .then(() => { if (!quiz && (location.hash === "" || location.hash === "#/")) renderHome(); })
      .catch((e) => console.warn("VietLao: chưa tải được bài được giao", e));
  }
  function asgCard() {
    if (role() !== "student" || !ASG) return "";
    const items = ASG.map((a) => ({ a, ls: asgLessons(a) })).filter((x) => x.ls.length || isHw(x.a));
    if (!items.length) return "";
    const isDone = ({ a, ls }) => (isHw(a) ? !!MYSUB[a.id] : ls.every(passed));
    const todo = items.filter((x) => !isDone(x)), nDone = items.length - todo.length;
    const graded = items.filter(({ a }) => isHw(a) && MYSUB[a.id] && (MYSUB[a.id].nhanXet || MYSUB[a.id].diemGV));
    const gradedHtml = graded.map(({ a }) => `<a class="asg-more fb" href="#/btvn/${esc(a.id)}">💬 Cô đã chấm: <b>${esc(a.title)}</b> ▶</a>`).join("");
    if (!todo.length) return `<section class="asg-card all-done"><span aria-hidden="true">🎉</span><div><b>Em đã làm xong ${nDone} bài tập được giao!</b><span class="lo" lang="lo">ເຮັດບົດທີ່ໄດ້ຮັບມອບໝາຍຄົບແລ້ວ</span>${gradedHtml}</div></section>`;
    const due = (a) => `<span class="asg-due ${isLate(a) ? "late" : ""}">${a.han ? `${isLate(a) ? "Quá hạn" : "Hạn"} ${fmtDay(a.han)}` : "Không hạn"}</span>`;
    return `<section class="asg-card">
      <h2><span aria-hidden="true">📌</span> Bài tập được giao <span class="count">${todo.length}</span><span class="lo" lang="lo">ບົດເຝິກຫັດທີ່ອາຈານມອບໝາຍ</span></h2>
      ${todo.slice(0, 3).map(({ a, ls }) => {
        const head = `<div class="asg-head"><b>${esc(a.byName || "Giáo viên")}</b>${due(a)}</div>${a.loiNhan ? `<p class="asg-msg">“${esc(a.loiNhan)}”</p>` : ""}`;
        if (isHw(a)) return `<div class="asg">${head}
          <a class="hw-go" href="#/btvn/${esc(a.id)}"><span class="hw-ico" aria-hidden="true">✍️</span><span><b>${esc(a.title)}</b><small>${hwCount(a).n} câu · ${hwInfo(a)}</small></span><i>Làm bài ▶</i></a></div>`;
        const nd = ls.filter(passed).length, rest = ls.filter((l) => !passed(l));
        return `<div class="asg">${head}
          <ul class="asg-ls">${rest.slice(0, 4).map((l) => `<li><a href="#/bai/${l.id}" style="--c:${AI_COLOR[l.ai.n]}"><span class="pick-dot">${l.ai.n}</span><span><b>${esc(l.title)}</b><small>Ải ${l.ai.n} · Bài ${l.n}${l.ai.pass ? ` · cần ${l.ai.pass}%` : ""}</small></span><i aria-hidden="true">▶</i></a></li>`).join("")}</ul>
          ${rest.length > 4 ? `<p class="asg-more">+ ${rest.length - 4} bài nữa</p>` : ""}
          <div class="asg-prog"><span class="bar"><i style="width:${(nd / ls.length) * 100}%"></i></span><small>${nd}/${ls.length} bài</small></div>
        </div>`;
      }).join("")}
      ${todo.length > 3 ? `<p class="asg-more">+ ${todo.length - 3} bài tập khác</p>` : ""}
      ${nDone ? `<p class="asg-more">${I.check} Đã xong ${nDone} bài tập</p>` : ""}
      ${gradedHtml}
    </section>`;
  }

  /* làm bài tự soạn (học sinh) / xem đề (giáo viên) */
  let hwAns = null, hwRedo = false;
  async function renderHomework(aid) {
    const staff = isStaff();
    app.innerHTML = `${staffTop(`Bài tập <span class="lo" lang="lo">ວຽກບ້ານ</span>`, staff ? "#/giao-vien" : "#/")}<main class="page dash hw-page"><p class="loading">Đang tải…</p></main>`;
    let a;
    try {
      if (staff) { if (!asgList) await loadStaffAsg(); a = asgList.find((x) => x.id === aid); }
      else { if (!ASG) await fetchAsg(); a = ASG.find((x) => x.id === aid); }
    } catch (e) { $(".dash").innerHTML = `<p class="err">Không tải được dữ liệu (${esc(e.code || e.message)}).</p>`; return; }
    if (!location.hash.startsWith(`#/btvn/${aid}`)) return;
    if (!a || !isHw(a)) { $(".dash").innerHTML = `<p class="err">Không tìm thấy bài tập.</p>`; return; }
    const sub = staff ? null : MYSUB[aid];
    const head = `<section class="hw-head"><span class="hw-ico" aria-hidden="true">✍️</span><div><h1>${esc(a.title)}</h1>
      <p>${esc(a.byName || "")} · ${hwCount(a).n} câu · ${hwInfo(a)}${a.han ? ` · <span class="${isLate(a) ? "late" : ""}">hạn ${fmtDay(a.han)}</span>` : ""}</p></div></section>
      ${a.loiNhan ? `<p class="asg-msg">“${esc(a.loiNhan)}”</p>` : ""}`;
    if (staff) { $(".dash").innerHTML = `${head}<p class="note">Bản xem trước của giáo viên — đáp án đúng được tô xanh.</p>${hwReview(a, null, true)}`; return; }
    if (sub && !hwRedo) {
      const c = hwCount(a), graded = sub.nhanXet || sub.diemGV || sub.chamLuc;
      $(".dash").innerHTML = `${head}
        <section class="hw-score">
          ${c.mc ? `<div><b>${sub.diem}/${c.mc}</b><span>trắc nghiệm đúng</span></div>` : ""}
          ${c.es ? `<div><b>${sub.diemGV ? esc(sub.diemGV) : graded ? "✓" : "…"}</b><span>${graded ? "điểm của cô" : "tự luận chờ chấm"}</span></div>` : ""}
        </section>
        ${sub.nhanXet ? `<section class="hw-fb"><b>💬 Nhận xét của cô <span class="lo" lang="lo">· ຄຳເຫັນ</span></b><p>${multiline(sub.nhanXet)}</p></section>` : ""}
        <p class="note">Đã nộp lúc ${fmtTime(sub.nopLuc)}</p>
        ${hwReview(a, sub, !!graded)}
        ${graded ? "" : `<button type="button" class="btn" id="hwRedo">${bi("Làm lại bài này", "ເຮັດຄືນໃໝ່")}</button>`}`;
      return;
    }
    hwAns = (sub && sub.answers ? sub.answers.slice() : (a.questions || []).map(() => null));
    $(".dash").innerHTML = `${head}
      <form id="hwForm" class="hw-form" novalidate>
        ${(a.questions || []).map((q, i) => `<section class="hw-q">
          <div class="qb-head"><span class="qb-n">Câu ${i + 1}</span><span class="qb-type">${q.t === "mc" ? "Trắc nghiệm · ເລືອກຄຳຕອບ" : "Tự luận · ຂຽນຄຳຕອບ"}</span></div>
          <p class="hw-text">${multiline(q.q)}</p>
          ${q.t === "mc" ? `<div class="hw-opts">${q.o.map((o, k) => `<button type="button" class="hw-opt" data-hq="${i}" data-k="${k}" aria-pressed="${hwAns[i] === k}"><span>${ABCD[k]}</span>${esc(o)}</button>`).join("")}</div>`
            : `<textarea class="hw-essay" data-hq="${i}" rows="6" maxlength="3000" placeholder="Viết câu trả lời của em ở đây… · ຂຽນຄຳຕອບຢູ່ນີ້">${esc(hwAns[i] || "")}</textarea>`}
        </section>`).join("")}
        <p class="err" id="hwErr" hidden></p>
        <div class="asg-submit"><button class="btn primary" id="hwGo" type="submit"><span>Nộp bài ▶</span><span class="lo" lang="lo">ສົ່ງວຽກ</span></button></div>
      </form>`;
  }
  function hwReview(a, sub, key) {
    return `<ol class="hw-review">${(a.questions || []).map((q, i) => {
      const ans = sub ? sub.answers[i] : null;
      if (q.t === "mc") return `<li class="hw-q"><div class="qb-head"><span class="qb-n">Câu ${i + 1}</span>${sub ? (ans === q.a ? `<span class="hw-ok">${I.check} Đúng</span>` : `<span class="hw-bad">${I.x} ${ans === null ? "Bỏ trống" : "Sai"}</span>`) : ""}</div>
        <p class="hw-text">${multiline(q.q)}</p>
        <div class="hw-opts">${q.o.map((o, k) => `<div class="hw-opt ${k === q.a && key ? "right" : ""} ${sub && k === ans && ans !== q.a ? "wrong" : ""} ${sub && k === ans ? "mine" : ""}"><span>${ABCD[k]}</span>${esc(o)}</div>`).join("")}</div></li>`;
      return `<li class="hw-q"><div class="qb-head"><span class="qb-n">Câu ${i + 1}</span><span class="qb-type">Tự luận</span></div>
        <p class="hw-text">${multiline(q.q)}</p>
        ${sub ? `<div class="hw-answer">${ans ? multiline(ans) : "<i>(bỏ trống)</i>"}</div>` : `<div class="hw-answer muted">Học sinh viết câu trả lời ở đây.</div>`}</li>`;
    }).join("")}</ol>`;
  }
  function submitHomework() {
    const aid = location.hash.split("/")[2], a = ASG.find((x) => x.id === aid);
    const err = $("#hwErr"), b = $("#hwGo");
    $$(".hw-essay").forEach((t) => { hwAns[+t.dataset.hq] = t.value.trim() ? t.value.trim().slice(0, 3000) : null; });
    const empty = hwAns.filter((x) => x === null || x === "").length;
    if (empty && !confirm(`Còn ${empty} câu chưa làm. Vẫn nộp bài?\nຍັງມີ ${empty} ຂໍ້ທີ່ຍັງບໍ່ໄດ້ເຮັດ. ສົ່ງເລີຍບໍ?`)) return;
    const qs = a.questions || [];
    const diem = qs.filter((q, i) => q.t === "mc" && hwAns[i] === q.a).length;
    const data = { answers: hwAns, diem, tongTN: hwCount(a).mc, name: personName(AUTH.profile) };
    b.disabled = true; err.hidden = true;
    window.VLCloud.submitHw(aid, data)
      .then(() => {
        MYSUB[aid] = { ...data, nopLuc: Date.now() }; hwRedo = false;
        if (markDay()) cloud("summary", summary());
        toast(bi("Đã nộp bài!", "ສົ່ງແລ້ວ!")); confetti(40, 50, 40); renderHomework(aid);
      })
      .catch((e) => { err.textContent = `Chưa nộp được (${e.code || e.message}). Hãy kiểm tra mạng rồi thử lại.`; err.hidden = false; b.disabled = false; });
  }

  /* giáo viên: xem bài nộp, chấm và nhận xét */
  async function renderSubmission(aid, sid) {
    app.innerHTML = `${staffTop("Bài nộp", "#/giao-vien")}<main class="page dash hw-page"><p class="loading">Đang tải…</p></main>`;
    let a, sub, u;
    try {
      if (!asgList) await loadStaffAsg();
      a = asgList.find((x) => x.id === aid);
      [SUBS[aid], u] = await Promise.all([window.VLCloud.subs(aid), (roster || []).find((x) => x.uid === sid) || window.VLCloud.user(sid)]);
      sub = SUBS[aid].find((s) => s.uid === sid);
    } catch (e) { $(".dash").innerHTML = `<p class="err">Không tải được dữ liệu (${esc(e.code || e.message)}).</p>`; return; }
    if (!location.hash.startsWith("#/nop/")) return;
    if (!a || !sub) { $(".dash").innerHTML = `<p class="err">Không tìm thấy bài nộp.</p>`; return; }
    const c = hwCount(a);
    $(".dash").innerHTML = `
      <section class="profile-head">${avatar(u || sub, 56)}<div><h1>${esc(personName(u) || sub.name || "")}</h1><p>✍️ ${esc(a.title)}</p><p>Nộp lúc ${fmtTime(sub.nopLuc)}</p></div></section>
      <section class="hw-score">${c.mc ? `<div><b>${sub.diem}/${c.mc}</b><span>trắc nghiệm đúng</span></div>` : ""}${c.es ? `<div><b>${c.es}</b><span>câu tự luận</span></div>` : ""}</section>
      ${hwReview(a, sub, true)}
      <form id="gradeForm" class="card-sec grade-form" data-aid="${esc(aid)}" data-sid="${esc(sid)}">
        <h2>Chấm bài <span class="lo" lang="lo">ໃຫ້ຄະແນນ</span></h2>
        <label class="fld"><span>Điểm (không bắt buộc)</span><input type="text" id="gDiem" maxlength="20" placeholder="Ví dụ: 8/10" value="${esc(sub.diemGV || "")}"></label>
        <label class="fld"><span>Nhận xét gửi học sinh</span><textarea id="gNx" rows="4" maxlength="1000" placeholder="Ví dụ: Em viết rất tốt, chú ý dấu hỏi/ngã nhé!">${esc(sub.nhanXet || "")}</textarea></label>
        <button class="btn primary" id="gGo" type="submit">Lưu nhận xét</button>
        ${sub.chamLuc ? `<p class="note">Đã chấm lúc ${fmtTime(sub.chamLuc)}</p>` : ""}
      </form>`;
  }
  function submitGrade(f) {
    const b = $("#gGo"), aid = f.dataset.aid, sid = f.dataset.sid;
    const patch = { diemGV: $("#gDiem").value.trim().slice(0, 20), nhanXet: $("#gNx").value.trim().slice(0, 1000) };
    b.disabled = true;
    window.VLCloud.gradeSub(aid, sid, patch)
      .then(() => { toast("Đã lưu nhận xét. · ບັນທຶກແລ້ວ"); renderSubmission(aid, sid); })
      .catch((e) => { toast(`Chưa lưu được (${esc(e.code || e.message)})`); b.disabled = false; });
  }

  /* ---- học liệu: quản trị viên sửa câu hỏi của 60 bài có sẵn ---- */
  const QTYPES = { mc: "Trắc nghiệm", img: "Nhìn hình đoán chữ", match: "Ghép thẻ (Match)", fill: "Điền từ vào câu", dict: "Nghe – Chép",
    fix: "Bác sĩ chính tả", write: "Điền chữ / Tự viết", read: "Đọc to (AI)", repeat: "Nghe và nhắc lại (AI)", dictread: "Nghe – Chép – Đọc", fixread: "Sửa lỗi và đọc" };
  const OPT_T = ["mc", "img", "fill"], SAY_T = ["dict", "repeat", "dictread"];
  const qText = (q) => q.p || q.say || q.read || q.pre || (q.pairs ? q.pairs.map((p) => `${p[0]} → ${p[1]}`).join(", ") : "") || q.a || "";
  let edDraft = null;
  function newEdQ(t) {
    const q = { t, k: TYPE_K[t] || QTYPES[t], lv: 1 };
    if (OPT_T.includes(t)) Object.assign(q, { p: "", o: ["", "", "", ""], a: "", _ai: null }, t === "img" ? { img: "", emo: "", alt: "" } : {});
    if (t === "match") Object.assign(q, { pairs: [["", ""], ["", ""], ["", ""]], a: [] });
    if (SAY_T.includes(t)) Object.assign(q, { say: "", a: "" });
    if (t === "read") Object.assign(q, { read: "", a: "" });
    if (t === "fix" || t === "fixread") Object.assign(q, { pre: "", a: "" }, t === "fixread" ? { hint: "" } : {});
    if (t === "write") Object.assign(q, { p: "", a: "", alts: [] });
    return q;
  }
  function renderContentList() {
    app.innerHTML = `${staffTop(`Học liệu <span class="lo" lang="lo">ບົດຮຽນ</span>`, "#/quan-tri")}<main class="page dash">
      <p class="ed-intro">Chọn một bài để sửa, thêm, xoá hoặc đổi thứ tự câu hỏi. Bản gốc luôn được giữ lại — có thể <b>khôi phục</b> bất cứ lúc nào.
        <span class="lo" lang="lo">ເລືອກບົດເພື່ອແກ້ໄຂຄຳຖາມ.</span></p>
      ${DATA.map((ai) => {
        const nEd = ai.lessons.filter((l) => CONTENT[l.id]).length;
        return `<details class="pick-ai" style="--c:${AI_COLOR[ai.n]}" ${ai.n === 1 ? "open" : ""}>
          <summary><span class="pick-dot">${ai.n}</span><span class="pick-t"><b>Ải ${ai.n}: ${esc(ai.title)}</b><em>${nEd ? `Đã sửa ${nEd} bài` : ""}</em></span></summary>
          ${ai.lessons.map((l) => `<a class="pick-l ed-link" href="#/sua/${l.id}"><span class="ed-num">${l.n}</span><span class="ed-lt"><b>${esc(l.title)}</b><small>${l.qs.length} câu${CONTENT[l.id] ? ` · <span class="ed-tag">Đã sửa</span>` : ""}</small></span><i aria-hidden="true">✎</i></a>`).join("")}
        </details>`;
      }).join("")}</main>`;
  }
  function renderEditor(lid) {
    const l = LESSONS[lid];
    if (!l) return go("#/hoc-lieu");
    if (!edDraft || edDraft.lid !== lid) {
      const qs = JSON.parse(JSON.stringify(l.qs));
      qs.forEach((q) => { if (OPT_T.includes(q.t)) q._ai = q.o.indexOf(q.a); });
      edDraft = { lid, title: l.title, qs, open: -1 };
    }
    app.innerHTML = `${staffTop(`Sửa bài <span class="lo" lang="lo">ແກ້ໄຂບົດ</span>`, "#/hoc-lieu")}<main class="page dash ed"></main>`;
    paintEditor();
  }
  function paintEditor() {
    const el = $(".ed"); if (!el || !edDraft) return;
    const l = LESSONS[edDraft.lid], d = edDraft;
    el.innerHTML = `
      <p class="ed-where" style="--c:${AI_COLOR[l.ai.n]}"><span class="pick-dot">${l.ai.n}</span>Ải ${l.ai.n} · Bài ${l.n}${CONTENT[l.id] ? ` <span class="ed-tag">Đã sửa · ${fmtTime(CONTENT[l.id].capNhat)}</span>` : ` <span class="ed-tag orig">Bản gốc</span>`}</p>
      <label class="fld"><span>Tên bài <span class="lo" lang="lo">· ຊື່ບົດ</span></span><input type="text" data-ed="title" maxlength="80" value="${esc(d.title)}"></label>
      <ol class="ed-list">${d.qs.map((q, i) => `<li class="ed-q ${d.open === i ? "open" : ""}">
        <div class="ed-sum">
          <button type="button" class="ed-open" data-edopen="${i}" aria-expanded="${d.open === i}"><span class="qb-n">${i + 1}</span>
            <span class="ed-sum-t"><small>${esc(QTYPES[q.t] || q.t)} · mức ${q.lv || 1}</small><b>${esc(qText(q)) || "<i>(chưa có nội dung)</i>"}</b></span></button>
          <span class="ed-tools">
            <button type="button" data-edmv="${i}" data-d="-1" aria-label="Lên" ${i ? "" : "disabled"}>↑</button>
            <button type="button" data-edmv="${i}" data-d="1" aria-label="Xuống" ${i < d.qs.length - 1 ? "" : "disabled"}>↓</button>
          </span>
        </div>
        ${d.open === i ? edFields(q, i) : ""}
      </li>`).join("")}</ol>
      <div class="ed-add">
        <select id="edType" aria-label="Dạng câu hỏi">${Object.entries(QTYPES).map(([t, n]) => `<option value="${t}">${n}</option>`).join("")}</select>
        <button type="button" class="btn" id="edAdd">＋ Thêm câu</button>
      </div>
      <p class="err" id="edErr" hidden></p>
      <div class="asg-submit"><button type="button" class="btn primary" id="edSave">Lưu thay đổi</button></div>
      <div class="ed-more">
        <a class="btn" href="#/bai/${l.id}">▶ Chơi thử bài này</a>
        ${CONTENT[l.id] ? `<button type="button" class="btn danger" id="edReset">Khôi phục bản gốc</button>` : ""}
      </div>`;
  }
  function edFields(q, i) {
    const fld = (label, f, val, o = {}) => `<label class="fld"><span>${label}</span>${o.area
      ? `<textarea data-ef="${f}" data-qi="${i}" rows="${o.rows || 2}" maxlength="400" placeholder="${o.ph || ""}">${esc(val || "")}</textarea>`
      : `<input type="text" data-ef="${f}" data-qi="${i}" maxlength="200" value="${esc(val || "")}" placeholder="${o.ph || ""}">`}${o.hint ? `<small class="qb-hint">${o.hint}</small>` : ""}</label>`;
    const opts = () => `<div class="fld"><span>4 lựa chọn — chạm A/B/C/D để chọn <b>đáp án đúng</b></span><div class="qb-opts">${[0, 1, 2, 3].map((k) => `<div class="qb-opt ${q._ai === k ? "right" : ""}">
        <label class="qb-mark"><input type="radio" name="ea${i}" data-ef="ai" data-qi="${i}" value="${k}" ${q._ai === k ? "checked" : ""}><span>${ABCD[k]}</span></label>
        <input type="text" data-ef="o" data-k="${k}" data-qi="${i}" maxlength="120" value="${esc(q.o[k] || "")}" aria-label="Lựa chọn ${ABCD[k]}"></div>`).join("")}</div></div>`;
    const audioNote = (txt) => (q.au && AUDIO[txt] === q.au ? `<small class="qb-hint">🔊 Có file giọng đọc thu sẵn.</small>`
      : AUDIO[txt] ? `<small class="qb-hint">🔊 Dùng lại file giọng đọc có sẵn.</small>`
      : `<small class="qb-hint warn">🔈 Câu mới: sẽ dùng giọng đọc tiếng Việt của máy (máy học sinh cần có giọng tiếng Việt).</small>`);
    let body = "";
    if (q.t === "mc") body = fld("Câu hỏi", "p", q.p, { area: true, ph: "Ví dụ: Tiếng nào mang thanh huyền?" }) + opts();
    if (q.t === "fill") body = fld("Câu có chỗ trống", "p", q.p, { area: true, ph: "Ví dụ: Trời nắng, em đội ... khi ra ngoài.", hint: "Viết <b>...</b> (ba dấu chấm) ở chỗ trống." }) + opts();
    if (q.t === "img") body = `${q.img ? `<div class="ed-img"><img src="images/${esc(q.img)}.webp" alt=""><span>Ảnh hiện tại<br><button type="button" class="linkish" data-edimgoff="${i}">Bỏ ảnh, dùng emoji</button></span></div>` : ""}`
      + fld("Emoji thay cho ảnh", "emo", q.emo, { ph: "🍎", hint: q.img ? "Hiện khi ảnh không tải được." : "Ảnh mới cần thêm vào thư mục images/ — tạm dùng emoji." })
      + fld("Mô tả hình", "alt", q.alt, { ph: "Ví dụ: một quả táo đỏ" })
      + fld("Câu hỏi (không bắt buộc)", "p", q.p, { ph: "Để trống = dùng câu hướng dẫn mặc định" }) + opts();
    if (q.t === "match") body = `<div class="fld"><span>Các cặp thẻ (trái → phải)</span>${q.pairs.map((p, k) => `<div class="ed-pair">
        <input type="text" data-ef="pl" data-k="${k}" data-qi="${i}" maxlength="80" value="${esc(p[0])}" aria-label="Thẻ trái ${k + 1}"><span>→</span>
        <input type="text" data-ef="pr" data-k="${k}" data-qi="${i}" maxlength="80" value="${esc(p[1])}" aria-label="Thẻ phải ${k + 1}">
        <button type="button" class="qb-del" data-edpdel="${k}" data-qi="${i}" aria-label="Xoá cặp" ${q.pairs.length > 2 ? "" : "disabled"}>${I.close}</button></div>`).join("")}
        ${q.pairs.length < 6 ? `<button type="button" class="linkish" data-edpadd="${i}">＋ Thêm cặp</button>` : ""}</div>`;
    if (SAY_T.includes(q.t)) body = fld("Câu/từ đọc cho học sinh nghe (cũng là đáp án)", "say", q.say, { area: true }) + audioNote(q.say);
    if (q.t === "read") body = fld("Câu học sinh đọc to", "read", q.read, { area: true }) + audioNote(q.read);
    if (q.t === "fix" || q.t === "fixread") body = fld("Câu có lỗi chính tả", "pre", q.pre, { area: true }) + fld("Câu đúng (đáp án)", "a", q.a, { area: true })
      + (q.t === "fixread" ? fld("Gợi ý (không bắt buộc)", "hint", q.hint) : "");
    if (q.t === "write") body = fld("Đề bài", "p", q.p, { area: true }) + fld("Đáp án", "a", q.a)
      + fld("Đáp án khác cũng được chấp nhận (mỗi dòng một đáp án)", "alts", (q.alts || []).join("\n"), { area: true, rows: 2 })
      + fld("Chữ có sẵn trong ô trả lời (không bắt buộc)", "pre", q.pre);
    return `<div class="ed-body">${body}
      <label class="fld ed-lv"><span>Mức độ</span><select data-ef="lv" data-qi="${i}">${[1, 2, 3, 4].map((n) => `<option value="${n}" ${+q.lv === n ? "selected" : ""}>Mức ${n}</option>`).join("")}</select></label>
      <div class="acts"><button type="button" class="btn sm" data-edopen="${i}">Xong</button><button type="button" class="btn sm danger" data-eddel="${i}">Xoá câu này</button></div>
    </div>`;
  }
  function edInput(t) {
    const d = edDraft; if (!d) return;
    if (t.dataset.ed === "title") { d.title = t.value; return; }
    const q = d.qs[+t.dataset.qi], f = t.dataset.ef, k = +t.dataset.k;
    if (!q || !f) return;
    if (f === "o") q.o[k] = t.value;
    else if (f === "pl") q.pairs[k][0] = t.value;
    else if (f === "pr") q.pairs[k][1] = t.value;
    else if (f === "alts") q.alts = t.value.split("\n");
    else if (f === "lv") q.lv = +t.value;
    else if (f === "ai") { q._ai = +t.value; paintEditor(); }
    else q[f] = t.value;
  }
  function edValidate() {
    const c = (s) => String(s || "").normalize("NFC").replace(/[ \t]+/g, " ").trim();
    const title = c(edDraft.title);
    if (!title) return { err: "Tên bài không được để trống.", i: -1 };
    if (!edDraft.qs.length) return { err: "Bài cần ít nhất 1 câu hỏi.", i: -1 };
    const out = [];
    for (const [i, q0] of edDraft.qs.entries()) {
      const q = { ...q0 }, bad = (m) => ({ err: `Câu ${i + 1}: ${m}`, i });
      delete q._ai;
      q.k = q.k || TYPE_K[q.t] || QTYPES[q.t]; q.lv = +q.lv || 1;
      if (OPT_T.includes(q.t)) {
        q.o = q0.o.map(c);
        if (q.o.some((x) => !x)) return bad("hãy viết đủ 4 lựa chọn.");
        if (new Set(q.o).size < 4) return bad("4 lựa chọn không được trùng nhau.");
        if (typeof q0._ai !== "number" || q0._ai < 0) return bad("hãy chạm A/B/C/D để chọn đáp án đúng.");
        q.a = q.o[q0._ai];
        q.p = c(q.p);
        if (q.t === "mc" && !q.p) return bad("chưa viết câu hỏi.");
        if (q.t === "fill" && !q.p.includes("...")) return bad("câu phải có ... ở chỗ trống.");
        if (q.t === "img") { q.emo = c(q.emo); q.alt = c(q.alt); if (!q.img && !q.emo) return bad("chưa có ảnh — hãy nhập một emoji."); if (!q.p) delete q.p; }
      } else if (q.t === "match") {
        q.pairs = q0.pairs.map((p) => [c(p[0]), c(p[1])]);
        if (q.pairs.some((p) => !p[0] || !p[1])) return bad("hãy điền đủ hai bên của mỗi cặp.");
        if (new Set(q.pairs.map((p) => p[1])).size < q.pairs.length) return bad("thẻ bên phải không được trùng nhau.");
        q.a = q.pairs.map((p) => p[1]);
      } else if (SAY_T.includes(q.t) || q.t === "read") {
        const f = q.t === "read" ? "read" : "say";
        q[f] = c(q[f]); if (!q[f]) return bad("chưa viết câu.");
        q.a = q[f];
        if (AUDIO[q[f]]) q.au = AUDIO[q[f]]; else delete q.au;
      } else {
        q.a = c(q.a); if (!q.a) return bad("chưa viết đáp án.");
        if (q.t === "write") { q.p = c(q.p); if (!q.p) return bad("chưa viết đề bài."); q.alts = (q0.alts || []).map(c).filter(Boolean); if (!q.alts.length) delete q.alts; q.pre = c(q.pre); if (!q.pre) delete q.pre; }
        else { q.pre = c(q.pre); if (!q.pre) return bad("chưa viết câu có lỗi."); if (q.pre === q.a) return bad("câu có lỗi đang giống hệt câu đúng."); }
        if (q.t === "fixread") { q.hint = c(q.hint); if (!q.hint) delete q.hint; }
      }
      out.push(q);
    }
    return { title, qs: out };
  }
  function edSave() {
    const err = $("#edErr"), b = $("#edSave"), r = edValidate();
    if (r.err) {
      err.textContent = r.err; err.hidden = false;
      if (r.i >= 0 && edDraft.open !== r.i) { edDraft.open = r.i; paintEditor(); const e2 = $("#edErr"); e2.textContent = r.err; e2.hidden = false; }
      $("#edErr").scrollIntoView({ block: "center", behavior: "smooth" }); return;
    }
    b.disabled = true;
    const lid = edDraft.lid, data = { title: r.title, qsJson: JSON.stringify(r.qs) };
    window.VLCloud.saveLesson(lid, data)
      .then(() => { CONTENT[lid] = { ...data, capNhat: Date.now() }; contentSaved(); edDraft = null; toast("Đã lưu bài. · ບັນທຶກແລ້ວ"); renderEditor(lid); })
      .catch((e) => { err.textContent = `Chưa lưu được (${e.code || e.message}).`; err.hidden = false; b.disabled = false; });
  }
  function edReset() {
    const lid = edDraft.lid;
    if (!confirm("Khôi phục bài này về bản gốc? Mọi chỉnh sửa của bài sẽ mất.")) return;
    window.VLCloud.resetLesson(lid)
      .then(() => { delete CONTENT[lid]; contentSaved(); edDraft = null; toast("Đã khôi phục bản gốc."); renderEditor(lid); })
      .catch((e) => toast(`Không khôi phục được (${esc(e.code || e.message)})`));
  }
  function edClick(t) {
    const d = edDraft;
    if (t.dataset.edopen !== undefined) { const i = +t.dataset.edopen; d.open = d.open === i ? -1 : i; paintEditor(); if (d.open >= 0) $$(".ed-q")[i].scrollIntoView({ block: "start", behavior: "smooth" }); return true; }
    if (t.dataset.edmv !== undefined) {
      const i = +t.dataset.edmv, j = i + +t.dataset.d;
      [d.qs[i], d.qs[j]] = [d.qs[j], d.qs[i]];
      if (d.open === i) d.open = j; else if (d.open === j) d.open = i;
      paintEditor(); return true;
    }
    if (t.dataset.eddel !== undefined) { const i = +t.dataset.eddel; if (!confirm(`Xoá câu ${i + 1}?`)) return true; d.qs.splice(i, 1); d.open = -1; paintEditor(); return true; }
    if (t.id === "edAdd") { d.qs.push(newEdQ($("#edType").value)); d.open = d.qs.length - 1; paintEditor(); $$(".ed-q")[d.open].scrollIntoView({ block: "start", behavior: "smooth" }); return true; }
    if (t.dataset.edpadd !== undefined) { d.qs[+t.dataset.edpadd].pairs.push(["", ""]); paintEditor(); return true; }
    if (t.dataset.edpdel !== undefined) { d.qs[+t.dataset.qi].pairs.splice(+t.dataset.edpdel, 1); paintEditor(); return true; }
    if (t.dataset.edimgoff !== undefined) { const q = d.qs[+t.dataset.edimgoff]; q.img = ""; paintEditor(); return true; }
    if (t.id === "edSave") { edSave(); return true; }
    if (t.id === "edReset") { edReset(); return true; }
    return false;
  }

  async function renderStudentDetail(id) {
    app.innerHTML = `${staffTop("Kết quả học sinh", lastStaff)}<main class="page dash"><p class="loading">Đang tải…</p></main>`;
    let u, rs;
    try { [u, rs] = await Promise.all([window.VLCloud.user(id), window.VLCloud.results(id)]); }
    catch (e) { $(".dash").innerHTML = `<p class="err">Không tải được dữ liệu (${esc(e.code || e.message)}).</p>`; return; }
    if (!location.hash.startsWith("#/hs/")) return;
    if (!u) { $(".dash").innerHTML = `<p class="err">Không tìm thấy học sinh.</p>`; return; }
    const wrongCount = {};
    rs.forEach((r) => (r.cauSai || []).forEach((c) => { wrongCount[c.dang] = (wrongCount[c.dang] || 0) + 1; }));
    const topWrong = Object.entries(wrongCount).sort((a, b) => b[1] - a[1]).slice(0, 4);
    $(".dash").innerHTML = `
      <section class="profile-head">${avatar(u, 64)}<div><h1>${esc(personName(u))}</h1><p>${esc(u.email)}</p><p>Đăng ký: ${fmtTime(u.ngayDangKy)}</p></div></section>
      <section class="kpis">
        <div><b>${u.soAiDaQua || 0}/6</b><span>ải đã qua</span></div>
        <div><b>${u.soBaiDaLam || 0}</b><span>bài đã làm</span></div>
        <div><b>${u.tongSao || 0}</b><span>sao</span></div>
      </section>
      ${(() => { const d = streakOf(u.diemDanh); return `<section class="card-sec"><h2>Điểm danh · chuyên cần</h2>
        <p class="cc-sum">🔥 Chuỗi hiện tại <b>${d.cur}</b> ngày · Kỷ lục <b>${d.max}</b> · Tổng <b>${d.total}</b> ngày${d.last ? ` · lần cuối ${d.last.split("-").reverse().join("/")}` : ""}</p>
        <ol class="week cal">${WD.map((w) => `<li class="hd"><span>${w}</span></li>`).join("")}${weekStrip(d, 5)}</ol></section>`; })()}
      <section class="card-sec"><h2>Tiến độ 60 bài</h2><div class="dots">${dots(u)}</div>
        <p class="legend"><b class="ok"></b>Đạt <b class="low"></b>Chưa đạt <b></b>Chưa làm</p></section>
      ${topWrong.length ? `<section class="card-sec"><h2>Dạng bài hay sai</h2><ul class="wrongtypes">${topWrong.map(([k, n]) => `<li><span>${esc(k)}</span><b>${n} câu</b></li>`).join("")}</ul></section>` : ""}
      <section class="card-sec"><h2>Các lần làm bài (${rs.length})</h2>
        ${rs.length ? `<ul class="attempts">${rs.slice(0, 60).map((r) => `<li><details>
          <summary><span><b>Ải ${r.ai}, bài ${r.bai}</b> ${esc(r.tenBai || "")}<small>${fmtTime(r.lamLuc)}</small></span><em class="${r.phanTram >= ((DATA[r.ai - 1] || {}).pass || 0) ? "ok" : "low"}">${r.phanTram}%</em></summary>
          ${(r.cauSai || []).length ? `<ol class="wrongs">${r.cauSai.map((c) => `<li><small>Câu ${c.cau} · ${esc(c.dang || "")}</small>${c.de ? `<div class="de">${esc(c.de)}</div>` : ""}<div>Học sinh: ${c.traLoi ? redPen(c.traLoi, c.dapAn) : "<i>(bỏ trống)</i>"}</div><div>Đáp án: <b>${esc(c.dapAn)}</b></div></li>`).join("")}</ol>` : `<p class="allok">Đúng hết! ${I.check}</p>`}
        </details></li>`).join("")}</ul>` : `<p class="empty">Chưa làm bài nào.</p>`}
      </section>
      ${AUTH.admin ? adminActions(u) : ""}`;
  }

  async function exportScores() {
    const list = (await loadRoster(true)).filter((u) => u.role === "student");
    const lessons = DATA.flatMap((ai) => ai.lessons);
    const rows = [["Họ tên", "Email", "Ải đã qua", "Bài đã làm", "Tổng sao", "Tổng điểm", "Cập nhật", ...lessons.map((l) => `Ải ${l.ai.n} - Bài ${l.n}`)]];
    list.forEach((u) => rows.push([personName(u), u.email, u.soAiDaQua || 0, u.soBaiDaLam || 0, u.tongSao || 0, u.tongDiem || 0, fmtTime(u.capNhat),
      ...lessons.map((l) => (u.best && u.best[l.id] ? u.best[l.id].pct : ""))]));
    download("VietLao-bang-diem.csv", rows);
  }
  async function exportErrors() {
    const [list, rs] = await Promise.all([loadRoster(true), window.VLCloud.allResults()]);
    const by = Object.fromEntries(list.map((u) => [u.uid, u]));
    const rows = [["Họ tên", "Email", "Ải", "Bài", "Tên bài", "Làm lúc", "Điểm %", "Câu", "Dạng", "Đề", "Đáp án", "Học sinh trả lời"]];
    rs.sort((a, b) => (a.lamLuc || 0) - (b.lamLuc || 0)).forEach((r) => (r.cauSai || []).forEach((c) => {
      const u = by[r.uid] || {};
      rows.push([personName(u), u.email || "", r.ai, r.bai, r.tenBai, fmtTime(r.lamLuc), r.phanTram, c.cau, c.dang, c.de, c.dapAn, c.traLoi]);
    }));
    download("VietLao-cau-sai.csv", rows);
  }

  /* ---- quản trị ---- */
  let adminTab = "pending";
  function adminActions(u) {
    const b = (act, label, cls = "") => `<button type="button" class="btn sm ${cls}" data-act="${act}" data-uid="${esc(u.uid)}">${label}</button>`;
    const acts = [];
    if (u.role === "teacher" && u.status === "pending") acts.push(b("approve", "Duyệt", "ok"), b("reject", "Từ chối", "danger"));
    if (u.status === "active") acts.push(b("block", "Khoá", "danger"));
    if (u.status === "blocked" || u.status === "rejected") acts.push(b("unblock", "Mở khoá"));
    acts.push(b("delete", "Xoá tài khoản", "danger"));
    return `<div class="acts">${acts.join("")}</div>`;
  }
  async function renderAdmin() {
    app.innerHTML = `${staffTop(`Quản trị <span class="lo" lang="lo">ຜູ້ດູແລ</span>`)}<main class="page dash"><p class="loading">Đang tải…</p></main>`;
    try { await loadRoster(true); }
    catch (e) { $(".dash").innerHTML = `<p class="err">Không tải được dữ liệu (${esc(e.code || e.message)}).</p>`; return; }
    if (!location.hash.startsWith("#/quan-tri")) return;
    paintAdmin();
  }
  function paintAdmin() {
    const el = $(".dash"); if (!el || !roster) return;
    const groups = {
      pending: roster.filter((u) => u.role === "teacher" && u.status === "pending"),
      teacher: roster.filter((u) => u.role === "teacher" && u.status !== "pending"),
      student: roster.filter((u) => u.role === "student"),
    };
    const tab = (k, label) => `<button type="button" role="tab" aria-selected="${adminTab === k}" data-tab="${k}">${label}<span class="count">${groups[k].length}</span></button>`;
    const list = groups[adminTab];
    el.innerHTML = `
      <a class="btn ed-entry" href="#/hoc-lieu"><span>📚 Sửa học liệu – câu hỏi của 60 bài</span><span class="lo" lang="lo">ແກ້ໄຂບົດຮຽນ</span></a>
      <div class="tabs" role="tablist">${tab("pending", "Chờ duyệt")}${tab("teacher", "Giáo viên")}${tab("student", "Học sinh")}</div>
      <ul class="roster admin-list">${list.length ? list.map((u) => `<li class="person">
        ${avatar(u)}
        <span class="pinfo"><b>${esc(personName(u))}</b><small>${esc(u.email)}</small>
          <small>${ROLE_NAME[u.role] ? ROLE_NAME[u.role][0] : u.role} · ${{ active: "đang hoạt động", pending: "chờ duyệt", blocked: "đã khoá", rejected: "đã từ chối" }[u.status] || u.status} · ${fmtTime(u.ngayDangKy)}</small>
          ${u.loiNhan ? `<span class="msg">“${esc(u.loiNhan)}”</span>` : ""}
          ${u.role === "student" ? `<a href="#/hs/${esc(u.uid)}" class="linkish">Xem kết quả →</a>` : ""}
          ${adminActions(u)}</span>
      </li>`).join("") : `<li class="empty">Không có ai. <span class="lo" lang="lo">ບໍ່ມີ.</span></li>`}</ul>
      <p class="note">Muốn thêm quản trị viên: Firebase console → Firestore → bộ sưu tập <b>admins</b> → thêm tài liệu có ID là email.</p>`;
  }
  async function adminDo(act, id) {
    const u = (roster || []).find((x) => x.uid === id) || (await window.VLCloud.user(id));
    if (!u) return;
    const who = `${personName(u)} (${u.email})`;
    try {
      if (act === "approve") await window.VLCloud.setUser(id, { status: "active" });
      if (act === "reject") { if (!confirm(`Từ chối tài khoản giáo viên của ${who}?`)) return; await window.VLCloud.setUser(id, { status: "rejected" }); }
      if (act === "block") { if (!confirm(`Khoá tài khoản ${who}?`)) return; await window.VLCloud.setUser(id, { status: "blocked" }); }
      if (act === "unblock") await window.VLCloud.setUser(id, { status: "active" });
      if (act === "delete") {
        if (!confirm(`Xoá hẳn tài khoản ${who} và toàn bộ kết quả? Không thể khôi phục.\nSau khi xoá, email này có thể đăng ký lại.`)) return;
        await window.VLCloud.deleteUser(id);
      }
      toast("Đã cập nhật. · ອັບເດດແລ້ວ");
      if (location.hash.startsWith("#/hs/")) return act === "delete" ? go("#/quan-tri") : renderStudentDetail(id);
      await loadRoster(true); paintAdmin();
    } catch (e) { toast(`Không thực hiện được (${esc(e.code || e.message)})`); }
  }

  function staffCard() {
    const r = role();
    if (r !== "teacher" && r !== "admin") return "";
    return `<section class="staff-card">
      <h3>${r === "admin" ? "Bạn là quản trị viên" : "Bạn là giáo viên"} <span class="lo" lang="lo">${r === "admin" ? "ຜູ້ດູແລລະບົບ" : "ອາຈານ"}</span></h3>
      <div class="staff-links">
        <a class="btn primary" href="#/giao-vien">${bi("Bảng giáo viên", "ເບິ່ງຜົນນັກຮຽນ")}</a>
        <a class="btn" href="#/giao-bai">${bi("📌 Giao bài cho học sinh", "ມອບໝາຍບົດ")}</a>
        ${r === "admin" ? `<a class="btn" href="#/quan-tri">${bi("Quản trị tài khoản", "ຈັດການບັນຊີ")}</a><a class="btn" href="#/hoc-lieu">${bi("📚 Sửa học liệu (câu hỏi)", "ແກ້ໄຂບົດຮຽນ")}</a>` : ""}
      </div>
      <p class="note">Bạn có thể chơi thử các ải; kết quả của giáo viên không được tính vào bảng điểm.</p>
    </section>`;
  }

  // thẻ điểm danh trên trang chủ (chỉ học sinh)
  const WD = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
  function weekStrip(st, weeks = 1) {
    const t = st.todayNum, mon = t - ((new Date().getDay() + 6) % 7) - (weeks - 1) * 7;
    let h = "";
    for (let d = mon; d < mon + weeks * 7; d++) {
      const cls = [st.set.has(d) ? "on" : "", d === t ? "now" : "", d > t ? "fut" : ""].join(" ").trim();
      const lb = weeks === 1 ? WD[d - mon] : numKey(d).slice(8).replace(/^0/, "");
      h += `<li class="${cls}" title="${numKey(d).split("-").reverse().join("/")}"><span>${lb}</span><i>${st.set.has(d) ? "🔥" : ""}</i></li>`;
    }
    return h;
  }
  function streakCard() {
    if (role() !== "student") return "";
    const st = streakOf(S.days);
    const msg = st.today ? `Đã điểm danh hôm nay! Hẹn gặp lại ngày mai. <span class="lo" lang="lo">ລົງຊື່ມື້ນີ້ແລ້ວ!</span>`
      : st.cur ? `Điểm danh hôm nay để giữ chuỗi! <span class="lo" lang="lo">ລົງຊື່ມື້ນີ້ ເພື່ອຮັກສາສະຖິຕິ!</span>`
      : `Học mỗi ngày để tạo chuỗi. <span class="lo" lang="lo">ຮຽນທຸກມື້ ເພື່ອສ້າງສະຖິຕິ.</span>`;
    return `<section class="streak-card ${st.today ? "done" : ""}">
      <div class="streak-top">
        <span class="flame ${st.cur ? "" : "off"}" aria-hidden="true">🔥</span>
        <div class="streak-txt"><b>${st.cur} ngày liên tiếp</b><span class="lo" lang="lo">ຕິດຕໍ່ກັນ ${st.cur} ມື້</span>
          <small>Kỷ lục ${st.max} ngày · Tổng ${st.total} ngày đã học</small></div>
      </div>
      <ol class="week">${weekStrip(st)}</ol>
      <p class="streak-msg">${msg}</p>
      ${st.today ? "" : `<button type="button" class="btn primary" id="checkIn"><span>✋ Điểm danh hôm nay</span><span class="lo" lang="lo">ລົງຊື່ມື້ນີ້</span></button>`}
      <p class="streak-note">Làm xong một bài hoặc nộp bài tập cũng được tính điểm danh.</p>
    </section>`;
  }

  // màu riêng cho từng ải trên bản đồ
  const AI_COLOR = { 1: "#7C5CD6", 2: "#38A3E8", 3: "#22A06B", 4: "#F08A24", 5: "#E5527A", 6: "#E0A800" };
  const MAP_X = [26, 72, 30, 70, 28, 66]; // vị trí ngang (%) của 6 trạm, đường đi uốn lượn
  const MAP_GAP = 172;

  function renderHome() {
    const nx = nextLesson();
    const started = Object.keys(S.best).length > 0;
    const t = totals();
    const all = DATA.flatMap((a) => a.lessons), nPass = all.filter(passed).length;
    const pctAll = Math.round((nPass / all.length) * 100);
    const name = (AUTH.profile && AUTH.profile.ten) || AUTH.user.name || "bạn";
    const curAi = nx ? nx.ai.n : DATA.length;
    const next = nx
      ? `<section class="next-card" style="--c:${AI_COLOR[nx.ai.n]}">
          <span class="next-tag">${started ? "Bài tiếp theo" : "Bắt đầu từ đây"} <span class="lo" lang="lo">· ${started ? "ບົດຕໍ່ໄປ" : "ເລີ່ມທີ່ນີ້"}</span></span>
          <div class="next-row">
            <span class="next-glyph" aria-hidden="true">${LEVEL_INFO[nx.ai.n].glyph === "mic" ? I.mic : esc(LEVEL_INFO[nx.ai.n].glyph)}</span>
            <div class="next-txt"><small>Ải ${nx.ai.n} · Bài ${nx.n}</small><b>${esc(nx.title)}</b></div>
          </div>
          <a class="btn primary go" href="#/bai/${nx.id}"><span>${started ? "Học tiếp" : "Bắt đầu hành trình"} ▶</span><span class="lo" lang="lo">${started ? "ຮຽນຕໍ່" : "ເລີ່ມການເດີນທາງ"}</span></a>
        </section>`
      : `<section class="next-card done-all"><span class="trophy" aria-hidden="true">🏆</span><b>Bạn đã qua cả 6 ải!</b><span>Làm lại bài bất kỳ để lấy thêm sao. <span class="lo" lang="lo">ເຈົ້າຜ່ານທັງ 6 ດ່ານແລ້ວ!</span></span></section>`;

    // bản đồ: đường đi + 6 trạm
    const pts = DATA.map((ai, k) => [MAP_X[k], 100 + k * MAP_GAP]);
    const H = 100 + (DATA.length - 1) * MAP_GAP + 110;
    const curve = (a, b) => `C ${a[0]} ${a[1] + MAP_GAP * 0.55}, ${b[0]} ${b[1] - MAP_GAP * 0.55}, ${b[0]} ${b[1]}`;
    const road = pts.map((q, k) => (k ? curve(pts[k - 1], q) : `M ${q[0]} ${q[1]}`)).join(" ");
    const doneRoad = pts.slice(0, curAi).map((q, k) => (k ? curve(pts[k - 1], q) : `M ${q[0]} ${q[1]}`)).join(" ");
    const nodes = DATA.map((ai, k) => {
      const open = levelOpen(ai), np = ai.lessons.filter(passed).length, done = levelDone(ai), here = ai.n === curAi && open;
      const [x, y] = pts[k], side = x < 50 ? "right" : "left";
      const g = LEVEL_INFO[ai.n].glyph;
      return `<a class="node ${open ? "" : "locked"} ${done ? "done" : ""} ${here ? "here" : ""}" href="#/ai/${ai.n}" style="--x:${x}%;--y:${y}px;--c:${AI_COLOR[ai.n]};--p:${np * 10}" aria-label="Ải ${ai.n}: ${esc(ai.title)}">
          <span class="disc">${here ? `<img class="node-pet" src="${pet()}" alt="">` : ""}<span class="face">${!open ? I.lock : g === "mic" ? I.mic : esc(g)}</span>${done ? `<span class="tick">${I.check}</span>` : ""}</span>
          <span class="tag ${side}"><small>Ải ${ai.n}${ai.pass ? ` · cần ${ai.pass}%` : ""}</small><b>${esc(ai.title)}</b><span class="lo" lang="lo">${LEVEL_INFO[ai.n].lo}</span>
            <em>${open ? `${np}/10 bài` : `Qua ải ${ai.n - 1} để mở`}</em></span>
        </a>`;
    }).join("");

    app.classList.add("scenic");
    app.innerHTML = `${floatLetters(true)}
      <header class="topbar"><span class="brand">VietLao<small>Việt – Lào</small></span><span style="margin-right:auto"></span><a class="icon-btn" href="#/huong-dan" aria-label="Hướng dẫn">${I.help}</a></header>
      <section class="player">
        <div class="player-top">
          <span class="player-pet"><img src="${pet()}" alt=""></span>
          <div class="player-hi">
            <span>Xin chào <span class="lo" lang="lo">· ສະບາຍດີ</span></span>
            <b>${esc(name)}!</b>
            <small>Hành trình giải mã tiếng Việt</small>
          </div>
        </div>
        <div class="player-stats">
          <div><b>${I.star}${t.st}</b><span>sao · ດາວ</span></div>
          <div><b>${I.pen}${t.pts}</b><span>điểm · ຄະແນນ</span></div>
          <div><b>${nPass}<small>/${all.length}</small></b><span>bài đạt · ບົດ</span></div>
        </div>
        <div class="player-prog"><span class="bar"><i style="width:${Math.max(pctAll, 2)}%"></i></span><span>${pctAll}%</span></div>
      </section>
      ${streakCard()}
      ${next}
      ${asgCard()}
      ${staffCard()}
      ${diagCard()}
      <section class="map-sec">
        <h2>Bản đồ phiêu lưu <span class="lo" lang="lo">ແຜນທີ່ການຜະຈົນໄພ</span></h2>
        <div class="map" style="height:${H}px">
          <svg class="road" viewBox="0 0 100 ${H}" preserveAspectRatio="none" aria-hidden="true">
            <path d="${road}" class="road-base"/>
            <path d="${road}" class="road-dash"/>
            ${curAi > 1 ? `<path d="${doneRoad}" class="road-done"/>` : ""}
          </svg>
          ${nodes}
          <span class="map-flag" aria-hidden="true" style="--x:${MAP_X[5]}%;--y:${pts[5][1] + 92}px">🏁</span>
        </div>
      </section>`;
  }

  /* ---------------- trang ải ---------------- */
  function renderLevel(ai) {
    const info = LEVEL_INFO[ai.n], open = levelOpen(ai);
    app.classList.add("scenic");
    app.innerHTML = `${floatLetters(true)}<header class="topbar"><a class="icon-btn" href="#/" aria-label="Về bản đồ">${I.back}</a><span style="margin-right:auto"></span><a class="icon-btn" href="#/huong-dan" aria-label="Hướng dẫn">${I.help}</a></header>
      <div class="level-head">
        ${emblem(ai, "")}
        <div>
          <h1>Ải ${ai.n}: ${esc(ai.title)}</h1>
          <span class="lo" lang="lo">${info.lo}</span>
          ${ai.pass ? `<span class="need">Cần đạt ${ai.pass}% mỗi bài <span class="lo" lang="lo">· ຕ້ອງໄດ້ ${ai.pass}%</span></span>` : ""}
        </div>
      </div>
      <p class="level-note">${esc(info.note[0])}<br><span class="lo" lang="lo">${esc(info.note[1])}</span></p>
      ${!open ? `<p class="level-note" style="color:var(--red)">${I.lock.replace("<svg", '<svg width="16" height="16" style="vertical-align:-2px"')} Qua hết 10 bài của ải ${ai.n - 1} để mở ải này. <span class="lo" lang="lo">ຜ່ານດ່ານກ່ອນໜ້າກ່ອນ ຈຶ່ງຈະເປີດໄດ້.</span></p>` : ""}
      <ol class="lessons">
        ${ai.lessons.map((l) => {
          const b = best(l), p = passed(l), can = open || isAssigned(l.id);
          const inner = `<span class="num">${l.n}</span>
            <span class="body"><span class="t">${esc(l.title)}</span><br><span class="s">${l.qs.length} câu</span></span>
            <span class="score">${b ? `${stars(b.stars)}<br>${b.pct}%` : can ? (open ? "Chưa làm" : "📌 Được giao") : ""}</span>`;
          return `<li>${can ? `<a class="lesson ${p ? "passed" : ""}" href="#/bai/${l.id}">${inner}</a>` : `<div class="lesson" aria-disabled="true" style="opacity:.55">${inner}</div>`}</li>`;
        }).join("")}
      </ol>`;
  }

  /* ---------------- làm bài ---------------- */
  function startQuiz(l) {
    quiz = { l, i: 0, results: [], st: {} };
  }

  function prompts(q) {
    const [vi, lo] = INSTR[q.t];
    if (q.t === "mc") return [q.p, lo];
    if (q.t === "write") return [q.p, q.alts ? "ຂຽນສ່ວນທີ່ຂາດ ຫຼື ຂຽນທັງປະໂຫຍກ." : lo];
    if (q.t === "img" && q.p) return [q.p, "ເລືອກປະໂຫຍກທີ່ຂຽນຖືກຕ້ອງ."];
    return [vi, lo];
  }

  function listenButtons(text, au) {
    return `<div class="listen">
      <button type="button" class="btn primary" data-say="${esc(text)}" data-au="${esc(au || "")}">${I.sound}<span>Nghe<span class="lo" lang="lo">ຟັງ</span></span></button>
      <button type="button" class="btn" data-say="${esc(text)}" data-au="${esc(au || "")}" data-slow="1">${I.slow}<span>Chậm<span class="lo" lang="lo">ຊ້າໆ</span></span></button>
    </div>`;
  }
  function writeBox(q, pre) {
    return `<div class="write oli">
      <textarea id="ans" rows="2" lang="vi" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"
        aria-label="Ô viết câu trả lời" placeholder="Viết vào đây…">${esc(pre || "")}</textarea>
      ${toneBar()}
    </div>`;
  }
  function micPanel(target) {
    if (SR) return `<div class="mic">
        <button type="button" class="micbtn" id="mic" aria-label="Bấm để nói">${I.mic}</button>
        <div class="label" id="micLabel">Bấm để nói<span class="lo" lang="lo">ກົດເພື່ອເວົ້າ</span></div>
        <div class="heard" id="heard" hidden></div>
      </div>`;
    const canRec = !!(navigator.mediaDevices && window.MediaRecorder);
    return `<div class="mic">
        <p class="hint" style="margin:0 0 6px">Trình duyệt này chưa nhận diện được giọng nói. Hãy ghi âm, nghe lại và tự đánh giá.<br><span class="lo" lang="lo">ບຣາວເຊີນີ້ຍັງບໍ່ຮອງຮັບການຈຳສຽງ. ໃຫ້ອັດສຽງ, ຟັງຄືນ ແລະ ປະເມີນຕົນເອງ.</span></p>
        ${canRec ? `<button type="button" class="micbtn" id="recBtn" aria-label="Ghi âm">${I.mic}</button>
        <div class="label" id="micLabel">Ghi âm<span class="lo" lang="lo">ອັດສຽງ</span></div>` : ""}
        <div class="selfcheck" id="self" ${canRec ? "hidden" : ""}>
          <audio id="playback" controls hidden></audio>
          <div class="btn-row">
            <button type="button" class="btn ok" data-self="1">${bi("Mình đọc đúng", "ຂ້ອຍອ່ານຖືກ")}</button>
            <button type="button" class="btn" data-self="0">${bi("Chưa đúng", "ຍັງບໍ່ຖືກ")}</button>
          </div>
        </div>
      </div>`;
  }

  function renderQuestion() {
    const { l } = quiz, q = l.qs[quiz.i], n = l.qs.length;
    quiz.st = { q, pick: null, pairs: {}, sel: null, speech: null, right: q.t === "match" ? shuffle(q.pairs.map((p) => p[1])) : null };
    const [pvi, plo] = prompts(q);
    let body = "";
    switch (q.t) {
      case "img":
        body = figure(q);
      // fall through
      case "mc":
        body += options(q);
        break;
      case "fill": {
        const parts = q.p.split("...");
        body = `<div class="sentence oli">${parts.map(esc).join('<span class="blank" id="blank">&nbsp;</span>')}</div>${options(q)}`;
        break;
      }
      case "match":
        body = `<div class="match">
          <div class="col">${q.pairs.map((p, i) => `<button type="button" class="card" data-l="${i}">${esc(p[0])}</button>`).join("")}</div>
          <div class="col">${quiz.st.right.map((w, i) => `<button type="button" class="card big" data-r="${i}">${esc(w)}</button>`).join("")}</div>
        </div>`;
        break;
      case "dict":
      case "dictread":
        body = listenButtons(q.say || q.a, q.au) + writeBox(q);
        break;
      case "fix":
      case "fixread":
      case "write":
        body = (q.hint ? `<p class="hint">Gợi ý: ${esc(q.hint)}</p>` : "") + writeBox(q, q.pre);
        break;
      case "read":
        body = `<div class="readcard oli" lang="vi">${esc(q.read)}</div>${listenButtons(q.read, q.au)}${micPanel(q.read)}`;
        break;
      case "repeat":
        body = listenButtons(q.say || q.a, q.au) + micPanel(q.a);
        break;
    }
    const speakOnly = q.t === "read" || q.t === "repeat";
    app.innerHTML = `<header class="qbar">
        <button type="button" class="icon-btn" id="quit" aria-label="Thoát bài">${I.close}</button>
        <div class="progwrap"><div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${quiz.i}"><i style="width:${(quiz.i / n) * 100}%"></i></div><img class="prog-pet" id="pet" src="${pet()}" alt="" style="left:${(quiz.i / n) * 100}%"><span class="prog-flag" aria-hidden="true">🏁</span></div>
        <span class="count">${quiz.i + 1}/${n}</span>
      </header>
      <main class="qmain">
        <span class="chip">${bi(KIND[q.t][0], KIND[q.t][1])}</span>
        <h2 class="qprompt">${esc(pvi)}</h2>
        <p class="qlo lo" lang="lo">${esc(plo)}</p>
        ${body}
      </main>
      <footer class="action" id="action">
        <button type="button" class="btn primary" id="check" disabled>${speakOnly ? bi("Xong", "ແລ້ວ") : bi("Kiểm tra", "ກວດຄຳຕອບ")}</button>
        ${speakOnly ? `<button type="button" class="link skip" id="skip">Không nói được lúc này <span class="lo" lang="lo">· ຂ້າມ</span></button>` : ""}
      </footer>`;
    const ta = $("#ans");
    if (ta) {
      autoGrow(ta);
      if (!q.pre && matchMedia("(pointer: fine)").matches) ta.focus();
    }
    if (["dict", "dictread", "repeat"].includes(q.t)) setTimeout(() => say(q.say || q.a, false, q.au), 350);
    updateCheck();
  }

  function options(q) {
    return `<div class="opts" role="group">${q.o.map((o, i) => `<button type="button" class="opt" data-o="${i}" aria-pressed="false"><span class="key">${"ABCD"[i]}</span><span lang="vi">${esc(o)}</span></button>`).join("")}</div>`;
  }

  function autoGrow(ta) { ta.style.height = "auto"; ta.style.height = Math.max(96, ta.scrollHeight) + "px"; }

  function updateCheck() {
    const st = quiz.st, q = st.q, btn = $("#check");
    if (!btn) return;
    let ready = false;
    if (["mc", "img", "fill"].includes(q.t)) ready = st.pick !== null;
    else if (q.t === "match") ready = Object.keys(st.pairs).length === q.pairs.length;
    else if (q.t === "read" || q.t === "repeat") ready = st.speech !== null;
    else { const ta = $("#ans"); ready = !!ta && ta.value.trim().length > 0; }
    btn.disabled = !ready;
  }

  function grade() {
    const st = quiz.st, q = st.q;
    let ok = false, given = "";
    if (["mc", "img", "fill"].includes(q.t)) { given = q.o[st.pick]; ok = given === q.a; }
    else if (q.t === "match") {
      ok = q.pairs.every((p, i) => st.right[st.pairs[i]] === p[1]);
      given = q.pairs.map((p, i) => `${p[0]} → ${st.right[st.pairs[i]]}`).join("; ");
    } else if (q.t === "read" || q.t === "repeat") { ok = st.speech.ok; given = st.speech.heard || ""; }
    else { given = $("#ans").value; ok = [q.a].concat(q.alts || []).some((x) => sameText(x, given)); }
    return { ok, given };
  }

  function showFeedback() {
    const st = quiz.st, q = st.q;
    const { ok, given } = grade();
    quiz.results.push({ q, ok, given });
    if (!ok && navigator.vibrate) navigator.vibrate(40);
    const petEl = $("#pet"), nn = quiz.l.qs.length;
    if (ok) {
      if (petEl) { petEl.style.left = `${((quiz.i + 1) / nn) * 100}%`; petEl.classList.remove("yay", "sad"); void petEl.offsetWidth; petEl.classList.add("yay"); }
      const pr = $(".prog i"); if (pr) pr.style.width = `${((quiz.i + 1) / nn) * 100}%`;
      confetti(26, 50, 78);
    } else {
      if (petEl) { petEl.classList.remove("yay", "sad"); void petEl.offsetWidth; petEl.classList.add("sad"); }
      const m = $(".qmain"); if (m) { m.classList.remove("shake"); void m.offsetWidth; m.classList.add("shake"); }
    }

    // khoá thao tác & tô màu đáp án
    $$(".opts").forEach((o) => o.classList.add("locked"));
    if (["mc", "img", "fill"].includes(q.t)) {
      $$(".opt").forEach((b) => { const t = q.o[+b.dataset.o]; if (t === q.a) b.classList.add("right"); else if (+b.dataset.o === st.pick) b.classList.add("wrong"); });
    }
    if (q.t === "match") {
      $$(".card[data-l]").forEach((c) => { const i = +c.dataset.l; c.classList.add(st.right[st.pairs[i]] === q.pairs[i][1] ? "right" : "wrong"); });
    }
    const ta = $("#ans"); if (ta) ta.readOnly = true;
    $$(".tonebar button, .micbtn, [data-self]").forEach((b) => (b.disabled = true));

    let detail = "";
    if (!ok) {
      if (q.t === "match") detail = `<span class="label">Đáp án đúng <span class="lo" lang="lo">· ຄຳຕອບທີ່ຖືກ</span></span>${q.pairs.map((p) => `${esc(p[0])} → <b>${esc(p[1])}</b>`).join("<br>")}`;
      else if (["dict", "fix", "write", "dictread", "fixread"].includes(q.t)) detail = `<span class="label">Bút đỏ của cô <span class="lo" lang="lo">· ການແກ້ຂອງອາຈານ</span></span>${redPen(given, closest(q, given))}`;
      else if (q.t === "read" || q.t === "repeat") detail = `<span class="label">Câu mẫu <span class="lo" lang="lo">· ປະໂຫຍກຕົວຢ່າງ</span></span><span class="ans" lang="vi">${esc(q.a)}</span>`;
      else detail = `<span class="label">Đáp án đúng <span class="lo" lang="lo">· ຄຳຕອບທີ່ຖືກ</span></span><span class="ans" lang="vi">${esc(q.a)}</span>`;
    } else if (q.t === "repeat") {
      detail = `<span class="label">Câu mẫu</span><span class="ans" lang="vi">${esc(q.a)}</span>`;
    }
    const readAfter = (q.t === "dictread" || q.t === "fixread") && SR;
    const last = quiz.i === quiz.l.qs.length - 1;
    const bar = $("#action");
    bar.className = `action feedback ${ok ? "is-ok" : "is-bad"}`;
    bar.innerHTML = `<div class="fb-title">${ok ? I.check : I.x}<span>${ok ? "Chính xác!" : "Chưa đúng"} <span class="lo" lang="lo">${ok ? "ຖືກຕ້ອງ!" : "ຍັງບໍ່ຖືກ"}</span></span></div>
      ${detail ? `<div class="fb-body">${detail}</div>` : ""}
      ${readAfter ? `<div class="fb-body" id="readAfter"><button type="button" class="btn" id="micAfter" style="flex-direction:row;gap:8px">${I.mic}<span>Đọc to câu đúng <span class="lo" lang="lo">· ອ່ານອອກສຽງ</span></span></button><div class="heard" id="heard" hidden></div></div>` : ""}
      <button type="button" class="btn ${ok ? "ok" : "bad"}" id="next">${last ? bi("Xem kết quả", "ເບິ່ງຜົນ") : bi("Tiếp tục", "ສືບຕໍ່")}</button>`;
    $("#next").focus({ preventScroll: true });
  }

  function nextQuestion() {
    if (quiz.i < quiz.l.qs.length - 1) { quiz.i++; window.scrollTo(0, 0); renderQuestion(); return; }
    finishQuiz();
  }

  function finishQuiz() {
    const { l, results } = quiz;
    const ok = results.filter((r) => r.ok).length, n = results.length;
    const pct = Math.round((ok / n) * 100);
    const stc = starCount(pct, l.ai.pass);
    const prev = S.best[l.id];
    const wasDone = levelDone(l.ai);
    if (!prev || pct > prev.pct) S.best[l.id] = { pct, ok, n, stars: stc, at: Date.now() };
    save();
    const txt = (v) => (v == null ? "" : typeof v === "string" ? v : JSON.stringify(v)).slice(0, 300);
    cloud("result", {
      baiId: l.id, ai: l.ai.n, bai: l.n, tenBai: l.title, phanTram: pct, dung: ok, tongCau: n, sao: stc, lamLuc: Date.now(),
      cauSai: results.map((r, i) => ({ r, i })).filter((x) => !x.r.ok).map(({ r, i }) => ({
        cau: i + 1, dang: r.q.k || r.q.t, de: txt(r.q.p || r.q.say || r.q.read || r.q.pre || ""),
        dapAn: txt(r.q.t === "match" ? r.q.pairs.map((x) => x.join(" → ")).join("; ") : r.q.a), traLoi: txt(r.given),
      })),
    });
    if (role() === "student") markDay();
    cloud("summary", summary());
    lastResult = { l, ok, n, pct, stc, results, improved: !prev || pct > prev.pct, unlocked: !wasDone && levelDone(l.ai) && l.ai.n < 6 };
    quiz = null;
    go(`#/ket-qua/${l.id}`);
  }

  function renderResult() {
    const r = lastResult, l = r.l, pass = r.pct >= l.ai.pass;
    let nextL = l.ai.lessons[l.i + 1] || nextLesson();
    if (!nextL && S.teacher && DATA[l.ai.n]) nextL = DATA[l.ai.n].lessons[0];
    if (nextL === l) nextL = null;
    const wrong = r.results.filter((x) => !x.ok);
    app.innerHTML = `<main class="result">
        <div class="cheer ${pass ? "win" : "try"}" aria-hidden="true"><img src="${pet()}" alt=""></div>
        <h1>${esc(l.title)}</h1>
        <p class="lo-sub">Ải ${l.ai.n}, bài ${l.n}</p>
        <div class="big"><span id="pctNum">${r.pct}</span><small>%</small></div>
        <p style="margin:0 0 10px;color:var(--muted)">Đúng ${r.ok}/${r.n} câu <span class="lo" lang="lo">· ຖືກ ${r.ok}/${r.n} ຂໍ້</span></p>
        <div class="popstars">${stars(r.stc)}</div>
        <div><span class="verdict ${pass ? "pass" : "fail"}">${pass
          ? (l.ai.pass ? `Đạt <span class="lo" lang="lo">· ຜ່ານ</span>` : `Đã hoàn thành <span class="lo" lang="lo">· ສຳເລັດ</span>`)
          : `Cần đạt ${l.ai.pass}% để qua bài <span class="lo" lang="lo">· ຕ້ອງໄດ້ ${l.ai.pass}% ຈຶ່ງຈະຜ່ານ</span>`}</span></div>
        ${r.unlocked ? `<p style="margin:14px 0 0;font-weight:600;color:var(--ink)">Bạn đã mở Ải ${l.ai.n + 1}! <span class="lo" lang="lo">ເຈົ້າເປີດດ່ານ ${l.ai.n + 1} ແລ້ວ!</span></p>` : ""}
        <div class="actions">
          ${pass && nextL ? `<a class="btn primary" href="#/bai/${nextL.id}">${bi("Bài tiếp theo", "ບົດຕໍ່ໄປ")}</a>` : ""}
          <a class="btn ${pass && nextL ? "" : "primary"}" href="#/bai/${l.id}" id="again">${bi("Làm lại bài này", "ເຮັດບົດນີ້ໃໝ່")}</a>
          ${!pass && nextL && levelOpen(nextL.ai) ? `<a class="btn" href="#/bai/${nextL.id}">${bi("Sang bài khác", "ໄປບົດອື່ນ")}</a>` : ""}
          <a class="link" href="#/ai/${l.ai.n}">Về danh sách bài <span class="lo" lang="lo">· ກັບໄປລາຍການບົດ</span></a>
        </div>
        ${wrong.length ? `<section class="review">
          <h2>Câu cần xem lại <span class="lo" lang="lo">· ຂໍ້ທີ່ຄວນທົບທວນ</span></h2>
          <ol>${wrong.map((x) => `<li><div class="q">${esc(KIND[x.q.t][0])}${x.q.p ? ": " + esc(x.q.p) : ""}</div>${
            x.q.t === "match" ? x.q.pairs.map((p) => `${esc(p[0])} → <b>${esc(p[1])}</b>`).join("<br>")
            : ["dict", "fix", "write", "dictread", "fixread"].includes(x.q.t) ? redPen(x.given, closest(x.q, x.given))
            : `<span class="pen">${x.given && x.q.t !== "read" && x.q.t !== "repeat" ? `<s>${esc(x.given)}</s> ` : ""}<ins>${esc(x.q.a)}</ins></span>`}</li>`).join("")}</ol>
        </section>` : ""}
      </main>`;
    $("#again").addEventListener("click", () => { quiz = null; });
    // điểm chạy từ 0 lên, đạt thì bắn pháo giấy
    const num = $("#pctNum");
    if (num && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const t0 = performance.now(), dur = 900;
      const tick = (t) => { const k = Math.min(1, (t - t0) / dur); num.textContent = Math.round(r.pct * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      num.textContent = "0"; requestAnimationFrame(tick);
    }
    if (pass) { setTimeout(() => confetti(60, 50, 30), 700); if (r.unlocked) setTimeout(() => confetti(60, 30, 50), 1500); }
  }

  /* ---------------- hướng dẫn ---------------- */
  function renderGuide() {
    app.innerHTML = `<header class="topbar"><a class="icon-btn" href="#/" aria-label="Về trang chủ">${I.back}</a></header>
      <main class="page">
        <h1>Hướng dẫn <span class="lo" lang="lo">· ຄຳແນະນຳ</span></h1>
        <section>
          <h2>Cách học</h2>
          <p>Có 6 ải, mỗi ải 10 bài. Mỗi bài cần đạt đủ điểm (ghi ở đầu ải). Qua hết 10 bài thì mở được ải tiếp theo. Ải 1 là bài kiểm tra đầu vào: làm xong là qua, và trang chủ sẽ cho biết lỗi bạn cần tập trung.</p>
          <p class="lo" lang="lo">ມີ 6 ດ່ານ, ແຕ່ລະດ່ານມີ 10 ບົດ. ແຕ່ລະບົດຕ້ອງໄດ້ຄະແນນພຽງພໍ. ຜ່ານຄົບ 10 ບົດ ຈຶ່ງເປີດດ່ານຕໍ່ໄປໄດ້. ດ່ານ 1 ແມ່ນບົດທົດສອບກ່ອນຮຽນ: ເຮັດແລ້ວແມ່ນຜ່ານ.</p>
        </section>
        <section>
          <h2>Gõ chữ có dấu</h2>
          <p>Dưới ô viết có hàng phím <b>ă â đ ê ô ơ ư</b> và hàng dấu <b>à á ả ã ạ</b>. Gõ xong một tiếng rồi chạm dấu, dấu sẽ tự đặt đúng chỗ. Chạm lại lần nữa để bỏ dấu.</p>
          <p>Bạn cũng có thể cài bàn phím tiếng Việt: Gboard → Ngôn ngữ → Tiếng Việt (Telex).</p>
          <p class="lo" lang="lo">ລຸ່ມຫ້ອງຂຽນມີປຸ່ມ ă â đ ê ô ơ ư ແລະ ປຸ່ມເຄື່ອງໝາຍ à á ả ã ạ. ພິມຄຳໃຫ້ແລ້ວກ່ອນ ແລ້ວແຕະເຄື່ອງໝາຍ, ເຄື່ອງໝາຍຈະໄປຢູ່ບ່ອນທີ່ຖືກເອງ. ແຕະອີກເທື່ອໜຶ່ງເພື່ອລຶບ.</p>
        </section>
        <section>
          <h2>Nghe và nói</h2>
          <p>Bật âm lượng để nghe giọng đọc mẫu. Giọng đọc đã được thu sẵn bằng tiếng Việt chuẩn, nên máy nào cũng nghe được. Nên dùng Chrome (Android) hoặc Safari (iPhone).</p>
          <p>Ở Ải 6, hãy cho phép dùng micro. Máy chấm phát âm chỉ để tham khảo, giáo viên sẽ là người xác nhận.</p>
          <p class="lo" lang="lo">ເປີດສຽງເພື່ອຟັງສຽງອ່ານ. ຄວນໃຊ້ Chrome (Android) ຫຼື Safari (iPhone). ຢູ່ດ່ານ 6 ໃຫ້ອະນຸຍາດໃຊ້ໄມ. ການໃຫ້ຄະແນນສຽງໂດຍເຄື່ອງແມ່ນເພື່ອອ້າງອີງເທົ່ານັ້ນ, ອາຈານຈະເປັນຜູ້ຢືນຢັນ.</p>
          <button type="button" class="btn" id="testVoice" style="margin-top:6px">${bi("Thử giọng đọc", "ທົດລອງສຽງອ່ານ")}</button>
        </section>
        ${AUTH && AUTH.user ? `<section>
          <h2>Tài khoản <span class="lo" lang="lo">· ບັນຊີ</span></h2>
          <p class="acct">${avatar(AUTH.profile || AUTH.user, 44)}<span><b>${esc(personName(AUTH.profile) || AUTH.user.name || "")}</b><br><small>${esc(AUTH.user.email)}</small><br><small>${role() && ROLE_NAME[role()] ? ROLE_NAME[role()].join(" · ") : ""}</small></span></p>
          <button type="button" class="btn" id="signOut">${bi("Đăng xuất", "ອອກຈາກລະບົບ")}</button>
        </section>` : ""}
        ${isStaff() ? `<section>
          <h2>Dành cho giáo viên</h2>
          <label class="switch"><span>Mở tất cả các ải<br><span class="lo" lang="lo" style="color:var(--muted);font-size:14px">ເປີດທຸກດ່ານ (ສຳລັບອາຈານ)</span></span><input type="checkbox" id="teacher" ${S.teacher ? "checked" : ""}></label>
          <p style="font-size:14px;color:var(--muted)">Tiến độ được lưu trên máy này. <span class="lo" lang="lo">ຄວາມຄືບໜ້າຖືກບັນທຶກໄວ້ໃນເຄື່ອງນີ້.</span></p>
          <button type="button" class="btn danger" id="reset">${bi("Xoá toàn bộ tiến độ", "ລຶບຄວາມຄືບໜ້າທັງໝົດ")}</button>
        </section>` : ""}
        <section>
          <p class="credit">Sản phẩm của đề tài nghiên cứu khoa học sinh viên “Xây dựng học liệu số hỗ trợ khắc phục lỗi chính tả tiếng Việt cho lưu học sinh Lào đang học tập tại Quảng Ninh theo hướng trải nghiệm trò chơi”, Khoa Sư phạm, Trường Đại học Hạ Long, năm học 2026–2027.</p>
          <p class="credit">Chủ nhiệm đề tài: Trần Thị Thu. Giảng viên hướng dẫn: TS. Bế Thị Thu Huyền.</p>
        </section>
      </main>`;
  }

  /* ---------------- sự kiện ---------------- */
  // giữ bàn phím điện thoại khi chạm phím dấu
  app.addEventListener("pointerdown", (e) => { if (e.target.closest(".tonebar button")) e.preventDefault(); });
  app.addEventListener("mousedown", (e) => { if (e.target.closest(".tonebar button")) e.preventDefault(); });

  app.addEventListener("input", (e) => {
    if (e.target.id !== "ans") return;
    const ta = e.target, v = ta.value, nfc = v.normalize("NFC");
    if (v !== nfc) {
      const c = v.slice(0, ta.selectionStart).normalize("NFC").length;
      ta.value = nfc; ta.setSelectionRange(c, c);
    }
    autoGrow(ta); updateCheck();
  });

  app.addEventListener("keydown", (e) => {
    if (e.target.id === "ans" && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      const b = $("#check") || $("#next"); if (b && !b.disabled) b.click();
    }
  });

  app.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;
    const st = quiz && quiz.st;

    if (t.dataset.say) { say(t.dataset.say, !!t.dataset.slow, t.dataset.au); return; }
    if (t.closest(".tonebar")) { const ta = $("#ans"); if (ta && !ta.readOnly) pressKey(ta, t); return; }

    if (t.id === "quit") {
      if (!quiz.results.length || confirm("Thoát bài? Kết quả bài này sẽ không được lưu.\nອອກຈາກບົດບໍ? ຜົນຂອງບົດນີ້ຈະບໍ່ຖືກບັນທຶກ.")) {
        const n = quiz.l.ai.n; quiz = null; go(`#/ai/${n}`);
      }
      return;
    }

    if (t.classList.contains("opt") && st && !t.closest(".locked")) {
      st.pick = +t.dataset.o;
      $$(".opt").forEach((b) => b.setAttribute("aria-pressed", String(b === t)));
      const blank = $("#blank"); if (blank) blank.textContent = st.q.o[st.pick];
      updateCheck(); return;
    }

    if (t.classList.contains("card") && st && $("#check")) {
      if ($("#action").classList.contains("feedback")) return;
      if (t.dataset.l !== undefined) {
        const i = +t.dataset.l;
        if (st.pairs[i] !== undefined) { delete st.pairs[i]; st.sel = null; }
        else st.sel = st.sel === i ? null : i;
      } else {
        const r = +t.dataset.r;
        const owner = Object.keys(st.pairs).find((k) => st.pairs[k] === r);
        if (owner !== undefined) delete st.pairs[owner];
        else if (st.sel !== null) { st.pairs[st.sel] = r; st.sel = null; }
      }
      paintMatch(); updateCheck(); return;
    }

    if (t.id === "mic" || t.id === "micAfter") { startMic(t); return; }
    if (t.id === "recBtn") { toggleRecord(t); return; }
    if (t.dataset.self !== undefined && st) { st.speech = { ok: t.dataset.self === "1", heard: "" }; showFeedback(); return; }
    if (t.id === "skip" && st) { st.speech = { ok: false, heard: "" }; showFeedback(); return; }

    if (t.id === "check" && !t.disabled) { showFeedback(); return; }
    if (t.id === "next") { nextQuestion(); return; }

    if (t.id === "testVoice") { say("Xin chào! Chúc bạn học tiếng Việt thật vui.", false, "test"); return; }
    if (t.dataset.mode && t.closest(".auth-tabs")) {
      const em = $("#em").value; authMode = t.dataset.mode; renderWelcome(); $("#em").value = em; $(em ? "#pw" : "#em").focus(); return;
    }
    if (t.id === "forgot") {
      const em = $("#em").value.trim(), err = $("#emErr");
      if (!em) { err.textContent = "Hãy nhập email trước. · ກະລຸນາໃສ່ອີເມວກ່ອນ."; err.hidden = false; $("#em").focus(); return; }
      window.VLCloud.resetPassword(em)
        .then(() => toast(bi(`Đã gửi thư đặt lại mật khẩu tới ${em}.`, "ສົ່ງອີເມວປ່ຽນລະຫັດແລ້ວ."), 6000))
        .catch((e2) => { err.textContent = authMsg(e2); err.hidden = false; });
      return;
    }
    if (t.id === "signIn") {
      t.disabled = true;
      window.VLCloud.signIn().catch((e2) => toast(bi(`Chưa đăng nhập được (${e2.code || e2.message}).`, "ເຂົ້າສູ່ລະບົບບໍ່ໄດ້."))).finally(() => { t.disabled = false; });
      return;
    }
    if (t.id === "signOut") {
      if (!confirm("Đăng xuất khỏi tài khoản này?\nອອກຈາກລະບົບບໍ?")) return;
      window.VLCloud.signOut().then(() => { S = { best: {} }; save(); roster = null; asgList = null; SUBS = {}; ASG = null; MYSUB = {}; asgUid = null; asgAt = 0; teacherTab = "hs"; go("#/"); });
      return;
    }
    if (t.id === "recheck") { t.disabled = true; window.VLCloud.refresh().finally(() => { t.disabled = false; if (role() === "pending") toast(bi("Vẫn đang chờ duyệt.", "ຍັງລໍຖ້າຢູ່.")); }); return; }
    if (t.dataset.role && t.closest("#rolePick")) {
      pick.role = t.dataset.role;
      $$(".role-card").forEach((c) => c.setAttribute("aria-checked", c === t));
      $("#avaWrap").hidden = pick.role !== "student";
      $("#noteWrap").hidden = pick.role !== "teacher";
      return;
    }
    if (t.dataset.ava) { pick.avatar = t.dataset.ava; $$(".ava-pick").forEach((c) => c.setAttribute("aria-checked", c === t)); return; }
    if (edDraft && $(".ed") && edClick(t)) return;
    if (t.dataset.ttab) { teacherTab = t.dataset.ttab; paintTeacher(); return; }
    if (t.dataset.hwmode) {
      hwDraft.mode = t.dataset.hwmode;
      $$("[data-hwmode]").forEach((x) => x.setAttribute("aria-selected", String(x === t)));
      $("#modeLesson").hidden = hwDraft.mode !== "lesson"; $("#modeCustom").hidden = hwDraft.mode !== "custom";
      paintAssignForm(); return;
    }
    if (t.dataset.qadd) { hwDraft.qs.push(newQ(t.dataset.qadd)); paintQs(); paintAssignForm(); const ts = $$("#qList textarea"); ts[ts.length - 1].focus(); return; }
    if (t.dataset.qdel !== undefined) {
      const q = hwDraft.qs[+t.dataset.qdel];
      if ((q.q || (q.o || []).some(Boolean)) && !confirm(`Xoá câu ${+t.dataset.qdel + 1}?`)) return;
      hwDraft.qs.splice(+t.dataset.qdel, 1); paintQs(); paintAssignForm(); return;
    }
    if (t.classList.contains("hw-opt") && t.dataset.hq !== undefined) {
      hwAns[+t.dataset.hq] = +t.dataset.k;
      $$(`.hw-opt[data-hq="${t.dataset.hq}"]`).forEach((x) => x.setAttribute("aria-pressed", String(x === t))); return;
    }
    if (t.id === "hwRedo") { hwRedo = true; renderHomework(location.hash.split("/")[2]); return; }
    if (t.dataset.asgDel) {
      if (!confirm("Xoá bài đã giao này? Học sinh sẽ không thấy nữa.\n(Kết quả học sinh đã làm vẫn được giữ.)")) return;
      t.disabled = true;
      window.VLCloud.deleteAssignment(t.dataset.asgDel)
        .then(() => { asgList = asgList.filter((a) => a.id !== t.dataset.asgDel); toast("Đã xoá. · ລຶບແລ້ວ"); paintTeacher(); })
        .catch((e2) => { toast(`Không xoá được (${esc(e2.code || e2.message)})`); t.disabled = false; });
      return;
    }
    if (t.dataset.tab) { adminTab = t.dataset.tab; paintAdmin(); return; }
    if (t.dataset.act && t.dataset.uid) { adminDo(t.dataset.act, t.dataset.uid); return; }
    if (t.id === "checkIn") {
      if (markDay()) { cloud("summary", summary()); confetti(40, 30, 40); }
      const st = streakOf(S.days);
      toast(`🔥 Điểm danh thành công! Chuỗi ${st.cur} ngày. <span class="lo" lang="lo">ລົງຊື່ສຳເລັດ!</span>`);
      renderHome();
      return;
    }
    if (t.id === "csvAttend") {
      t.disabled = true;
      exportAttendance().catch((e2) => toast(`Không tải được (${esc(e2.code || e2.message)})`)).finally(() => { t.disabled = false; });
      return;
    }
    if (t.id === "csvScores" || t.id === "csvErrors") {
      t.disabled = true;
      (t.id === "csvScores" ? exportScores() : exportErrors()).catch((e2) => toast(`Không tải được (${esc(e2.code || e2.message)})`)).finally(() => { t.disabled = false; });
      return;
    }
    if (t.id === "reset") {
      if (confirm("Xoá toàn bộ tiến độ trên máy này?\nລຶບຄວາມຄືບໜ້າທັງໝົດບໍ?")) { S = { best: {}, uid: S.uid, teacher: S.teacher }; save(); toast("Đã xoá tiến độ. · ລຶບແລ້ວ"); }
      return;
    }
  });

  app.addEventListener("submit", (e) => {
    if (e.target.id !== "emailAuth") return;
    e.preventDefault();
    const em = $("#em").value.trim(), pw = $("#pw").value, err = $("#emErr"), b = $("#emGo");
    const fail = (m) => { err.textContent = m; err.hidden = false; b.disabled = false; };
    err.hidden = true;
    if (!/^\S+@\S+\.\S+$/.test(em)) return fail(AUTH_ERR["auth/invalid-email"]);
    if (pw.length < 6) return fail(AUTH_ERR["auth/weak-password"]);
    if (authMode === "up" && pw !== $("#pw2").value) return fail("Hai mật khẩu chưa giống nhau. · ລະຫັດທັງສອງບໍ່ຄືກັນ.");
    b.disabled = true;
    (authMode === "up" ? window.VLCloud.emailSignUp(em, pw) : window.VLCloud.emailSignIn(em, pw)).catch((e2) => fail(authMsg(e2)));
  });

  app.addEventListener("submit", (e) => {
    if (e.target.id === "hwForm") { e.preventDefault(); submitHomework(); return; }
    if (e.target.id === "gradeForm") { e.preventDefault(); submitGrade(e.target); return; }
    if (e.target.id !== "asgForm") return;
    e.preventDefault();
    submitAssign();
  });

  app.addEventListener("submit", (e) => {
    if (e.target.id !== "adminLogin") return;
    e.preventDefault();
    const pw = $("#adminPw").value, err = $("#adminErr"), b = $("#adminGo");
    if (!pw) return;
    b.disabled = true; err.hidden = true;
    adminWanted = true;
    window.VLCloud.adminSignIn(pw).catch((e2) => {
      adminWanted = false;
      err.textContent = ["auth/invalid-credential", "auth/wrong-password", "auth/invalid-login-credentials"].includes(e2.code) ? "Sai mật khẩu."
        : e2.code === "auth/too-many-requests" ? "Nhập sai nhiều lần. Hãy đợi vài phút rồi thử lại."
        : `Chưa vào được (${e2.code || e2.message}).`;
      err.hidden = false; b.disabled = false;
    });
  });

  app.addEventListener("submit", (e) => {
    if (e.target.id !== "rolePick") return;
    e.preventDefault();
    const clean = (v) => v.normalize("NFC").replace(/\s+/g, " ").trim();
    const ten = clean($("#ten").value), ho = clean($("#ho").value), loiNhan = clean($("#loiNhan").value).slice(0, 200);
    const err = $("#pickErr");
    if (!ten || !ho) {
      err.innerHTML = bi("Hãy viết đủ tên và họ.", "ກະລຸນາຂຽນຊື່ ແລະ ນາມສະກຸນໃຫ້ຄົບ.");
      err.hidden = false; (ten ? $("#ho") : $("#ten")).focus(); return;
    }
    const rn = ROLE_NAME[pick.role];
    if (!confirm(`Đăng ký email ${AUTH.user.email} là ${rn[0].toUpperCase()}?\nSau này không đổi được.\nລົງທະບຽນເປັນ ${rn[1]}? ປ່ຽນບໍ່ໄດ້.`)) return;
    const b = $("#pickGo"); b.disabled = true;
    window.VLCloud.createProfile({ role: pick.role, ten, ho, avatar: pick.role === "student" ? pick.avatar : "", loiNhan: pick.role === "teacher" ? loiNhan : "" })
      .catch((e2) => { err.textContent = `Chưa lưu được (${e2.code || e2.message}).`; err.hidden = false; b.disabled = false; });
  });

  app.addEventListener("input", (e) => {
    if (e.target.id === "rq") { rosterQ = e.target.value; paintRoster(); return; }
    if ((e.target.dataset.ed || e.target.dataset.ef) && !["ai", "lv"].includes(e.target.dataset.ef)) { edInput(e.target); return; }
    const f = e.target.dataset.f;
    if (f && hwDraft && f !== "a") { const q = hwDraft.qs[+e.target.dataset.qi]; if (f === "q") q.q = e.target.value; else q.o[+e.target.dataset.k] = e.target.value; }
  });

  app.addEventListener("change", (e) => {
    if (e.target.id === "rsort") { rosterSort = e.target.value; paintRoster(); return; }
    if (e.target.id === "ccRange") { ccRange = +e.target.value; paintTeacher(); return; }
    if (e.target.closest("#asgForm")) { paintAssignForm(e.target); return; }
    if (e.target.dataset.ef === "ai" || e.target.dataset.ef === "lv") { edInput(e.target); return; }
    if (e.target.id === "teacher") { S.teacher = e.target.checked; save(); toast(S.teacher ? "Đã mở tất cả các ải. · ເປີດທຸກດ່ານແລ້ວ" : "Đã khoá lại theo tiến độ. · ລັອກຄືນແລ້ວ"); }
  });

  function paintMatch() {
    const st = quiz.st;
    $$(".card[data-l]").forEach((c) => {
      const i = +c.dataset.l, p = st.pairs[i];
      c.classList.toggle("sel", st.sel === i);
      if (p !== undefined) c.dataset.pair = i; else delete c.dataset.pair;
    });
    $$(".card[data-r]").forEach((c) => {
      const r = +c.dataset.r, owner = Object.keys(st.pairs).find((k) => st.pairs[k] === r);
      if (owner !== undefined) c.dataset.pair = owner; else delete c.dataset.pair;
    });
  }

  /* micro: nhận diện giọng nói */
  function startMic(btn) {
    const st = quiz && quiz.st; if (!st) return;
    const q = st.q, target = q.read || q.a;
    const after = btn.id === "micAfter";
    const label = $("#micLabel"), heard = $("#heard");
    if (synth) synth.cancel();
    btn.classList.add("on");
    if (label) label.innerHTML = bi("Đang nghe… hãy nói", "ກຳລັງຟັງ… ເວົ້າໄດ້ເລີຍ");
    listen((alts) => {
      btn.classList.remove("on");
      let bestR = null, bestT = "";
      alts.forEach((a) => { const r = scoreSpeech(target, a); if (!bestR || r.pct > bestR.pct) { bestR = r; bestT = a; } });
      const pct = Math.round(bestR.pct * 100), ok = bestR.pct >= SPEAK_PASS;
      const words = bestR.ops.filter((o) => o[0] !== "del").map(([t, w]) => `<span class="${t === "eq" ? "w-ok" : "w-miss"}">${esc(w)}</span>`).join(" ");
      heard.hidden = false;
      heard.innerHTML = `<div class="words" lang="vi">${q.t === "repeat" && !after ? `<span class="${ok ? "w-ok" : "w-miss"}">${pct}% khớp</span>` : words}</div>
        <div class="raw">Máy nghe được: “${esc(bestT)}” · <span class="pct" style="color:${ok ? "var(--green)" : "var(--red)"}">${pct}%</span></div>`;
      if (label) label.innerHTML = ok ? bi("Tốt lắm! Bấm Xong để tiếp tục.", "ດີຫຼາຍ!") : bi("Bấm micro để thử lại", "ກົດໄມເພື່ອລອງໃໝ່");
      if (!after && (!st.speech || bestR.pct > st.speech.pct)) st.speech = { ok, pct: bestR.pct, heard: bestT };
      updateCheck();
    }, (err) => {
      btn.classList.remove("on");
      const msg = err === "not-allowed" || err === "service-not-allowed"
        ? bi("Chưa được phép dùng micro. Hãy cho phép trong cài đặt trình duyệt. ", "ຍັງບໍ່ໄດ້ອະນຸຍາດໃຫ້ໃຊ້ໄມ.")
        : err === "no-speech" ? bi("Chưa nghe thấy gì, hãy thử lại. ", "ບໍ່ໄດ້ຍິນສຽງ, ລອງໃໝ່.")
        : bi("Không nhận diện được (cần mạng). Thử lại nhé. ", "ຈຳສຽງບໍ່ໄດ້ (ຕ້ອງມີອິນເຕີເນັດ).");
      if (label) label.innerHTML = bi("Bấm để nói", "ກົດເພື່ອເວົ້າ");
      toast(msg);
    });
  }

  /* micro dự phòng: ghi âm rồi tự đánh giá */
  let recorder = null;
  async function toggleRecord(btn) {
    const label = $("#micLabel");
    if (recorder && recorder.state === "recording") { recorder.stop(); return; }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const chunks = [];
      recorder = new MediaRecorder(stream);
      recorder.ondataavailable = (e) => chunks.push(e.data);
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        btn.classList.remove("on");
        label.innerHTML = bi("Ghi lại", "ອັດໃໝ່");
        const a = $("#playback"); a.src = URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType })); a.hidden = false;
        $("#self").hidden = false;
      };
      recorder.start();
      btn.classList.add("on");
      label.innerHTML = bi("Đang ghi… bấm để dừng", "ກຳລັງອັດ… ກົດເພື່ອຢຸດ");
    } catch (e) {
      toast(bi("Chưa được phép dùng micro. ", "ຍັງບໍ່ໄດ້ອະນຸຍາດໃຫ້ໃຊ້ໄມ."));
      $("#self").hidden = false;
    }
  }

  /* nhận trạng thái đăng nhập từ cloud.js */
  function onAuth(st) {
    if (st && !st.user && st.error) {
      try { const c = JSON.parse(localStorage.getItem("vietlao.auth")); if (c && c.user) st = { ...c, offline: true }; } catch (e) {}
    }
    AUTH = st || { user: null };
    if (AUTH.user) {
      if (S.uid !== AUTH.user.uid) S = { best: {}, uid: AUTH.user.uid };
      if (asgUid !== AUTH.user.uid) { asgUid = AUTH.user.uid; ASG = null; asgAt = 0; }
      const cb = (AUTH.profile && AUTH.profile.best) || {};
      Object.entries(cb).forEach(([id, b]) => { if (LESSONS[id] && (!S.best[id] || b.pct > S.best[id].pct)) S.best[id] = b; });
      const cd = ((AUTH.profile && AUTH.profile.diemDanh) || []).filter(isDay);
      S.days = [...new Set((S.days || []).concat(cd))].sort().slice(-400);
      const ahead = Object.keys(S.best).some((id) => !cb[id] || S.best[id].pct > cb[id].pct) || S.days.some((k) => !cd.includes(k));
      save();
      if (ahead && !AUTH.offline) cloud("summary", summary());
    }
    if (adminWanted && AUTH.admin) { adminWanted = false; return go("#/quan-tri"); }
    if (!quiz) route();
  }
  window.addEventListener("vl-auth", (e) => onAuth(e.detail));
  function contentSaved() {
    try { localStorage.setItem("vietlao.content", JSON.stringify(CONTENT)); } catch (e) {}
    if (quiz) contentPending = true; else applyContent();
  }
  window.addEventListener("vl-content", (e) => {
    const next = e.detail || {};
    if (JSON.stringify(next) === JSON.stringify(CONTENT)) return;
    CONTENT = next; contentSaved();
    const v = location.hash.split("/")[1] || "";
    if (!quiz && AUTH !== undefined && ["", "ai", "hoc-lieu"].includes(v)) route();
  });
  // không tải được Firebase (mất mạng): dùng tài khoản đã lưu trong máy
  setTimeout(() => { if (AUTH === undefined) onAuth({ user: null, error: "timeout" }); }, 12000);

  route();
})();
