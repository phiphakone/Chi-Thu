/* VietLao – Hành trình giải mã tiếng Việt */
(function () {
  "use strict";

  const DATA = window.VL_DATA || [];
  const LESSONS = {};
  DATA.forEach((ai) => ai.lessons.forEach((l, i) => { l.ai = ai; l.i = i; LESSONS[l.id] = l; }));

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
  const bi = (vi, lo) => `${esc(vi)}${lo ? `<span class="lo" lang="lo">${esc(lo)}</span>` : ""}`;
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
  const levelOpen = (ai) => S.teacher || ai.n === 1 || levelDone(DATA[ai.n - 2]);
  const starCount = (pct, pass) => (pct < pass ? 0 : pct >= 90 ? 3 : pct >= 75 ? 2 : 1);
  const totals = () => {
    let st = 0, pts = 0;
    Object.values(S.best).forEach((b) => { st += b.stars; pts += b.ok * 10; });
    return { st, pts };
  };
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

  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }
  function route() {
    if (synth) synth.cancel();
    if (rec) { try { rec.abort(); } catch (e) {} }
    const [, view, id] = (location.hash.slice(1) || "/").split("/");
    window.scrollTo(0, 0);
    if (view === "ai" && DATA[id - 1]) return renderLevel(DATA[id - 1]);
    if (view === "bai" && LESSONS[id]) {
      const l = LESSONS[id];
      if (!levelOpen(l.ai)) return go(`#/ai/${l.ai.n}`);
      if (!quiz || quiz.l !== l) startQuiz(l);
      return renderQuestion();
    }
    if (view === "ket-qua" && lastResult && lastResult.l.id === id) return renderResult();
    if (view === "huong-dan") return renderGuide();
    quiz = null;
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

  function renderHome() {
    const nx = nextLesson();
    const started = Object.keys(S.best).length > 0;
    const cta = nx
      ? `<span class="next-label">${started ? "Học tiếp" : "Bắt đầu từ"}: Ải ${nx.ai.n}, bài ${nx.n} – ${esc(nx.title)}</span>
         <a class="btn primary" href="#/bai/${nx.id}">${bi(started ? "Học tiếp" : "Bắt đầu hành trình", started ? "ຮຽນຕໍ່" : "ເລີ່ມການເດີນທາງ")}</a>`
      : `<span class="next-label">Bạn đã qua cả 6 ải. Làm lại bài bất kỳ để lấy thêm sao.</span>`;
    app.innerHTML = `${topbar()}
      <section class="hero oli">
        <h1>Hành trình giải mã tiếng Việt</h1>
        <p class="lo lo-title" lang="lo">ການເດີນທາງຖອດລະຫັດພາສາຫວຽດ</p>
        <p>Luyện viết đúng chính tả qua 6 ải. Mỗi ải có 10 bài ngắn, làm trên điện thoại chỉ vài phút.</p>
        ${cta}
      </section>
      ${diagCard()}
      <section class="journey">
        <h2>Bản đồ 6 ải <span class="lo" lang="lo">ແຜນທີ່ 6 ດ່ານ</span></h2>
        <ol>
        ${DATA.map((ai) => {
          const open = levelOpen(ai), np = ai.lessons.filter(passed).length;
          const cls = !open ? "locked" : levelDone(ai) ? "done" : "";
          return `<li class="stop ${cls}">
            ${emblem(ai)}
            <a class="stop-link" href="#/ai/${ai.n}">
              <span class="n">Ải ${ai.n}${ai.pass ? `, cần đạt ${ai.pass}%` : ""}</span>
              <h3>${esc(ai.title)}</h3>
              <span class="lo" lang="lo">${LEVEL_INFO[ai.n].lo}</span>
              <span class="meta">${open
                ? `<span class="bar"><i style="width:${np * 10}%"></i></span>${np}/10 bài`
                : `${I.lock.replace("<svg", '<svg width="16" height="16"')} Qua ải ${ai.n - 1} để mở`}</span>
            </a>
          </li>`;
        }).join("")}
        </ol>
      </section>`;
  }

  /* ---------------- trang ải ---------------- */
  function renderLevel(ai) {
    const info = LEVEL_INFO[ai.n], open = levelOpen(ai);
    app.innerHTML = `<header class="topbar"><a class="icon-btn" href="#/" aria-label="Về bản đồ">${I.back}</a><span style="margin-right:auto"></span><a class="icon-btn" href="#/huong-dan" aria-label="Hướng dẫn">${I.help}</a></header>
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
          const b = best(l), p = passed(l);
          const inner = `<span class="num">${l.n}</span>
            <span class="body"><span class="t">${esc(l.title)}</span><br><span class="s">${l.qs.length} câu</span></span>
            <span class="score">${b ? `${stars(b.stars)}<br>${b.pct}%` : open ? "Chưa làm" : ""}</span>`;
          return `<li>${open ? `<a class="lesson ${p ? "passed" : ""}" href="#/bai/${l.id}">${inner}</a>` : `<div class="lesson" aria-disabled="true" style="opacity:.55">${inner}</div>`}</li>`;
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
        <div class="prog" role="progressbar" aria-valuemin="0" aria-valuemax="${n}" aria-valuenow="${quiz.i}"><i style="width:${(quiz.i / n) * 100}%"></i></div>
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
        <h1>${esc(l.title)}</h1>
        <p class="lo-sub">Ải ${l.ai.n}, bài ${l.n}</p>
        <div class="big">${r.pct}<small>%</small></div>
        <p style="margin:0 0 10px;color:var(--muted)">Đúng ${r.ok}/${r.n} câu <span class="lo" lang="lo">· ຖືກ ${r.ok}/${r.n} ຂໍ້</span></p>
        ${stars(r.stc)}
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
        <section>
          <h2>Dành cho giáo viên</h2>
          <label class="switch"><span>Mở tất cả các ải<br><span class="lo" lang="lo" style="color:var(--muted);font-size:14px">ເປີດທຸກດ່ານ (ສຳລັບອາຈານ)</span></span><input type="checkbox" id="teacher" ${S.teacher ? "checked" : ""}></label>
          <p style="font-size:14px;color:var(--muted)">Tiến độ được lưu trên máy này. <span class="lo" lang="lo">ຄວາມຄືບໜ້າຖືກບັນທຶກໄວ້ໃນເຄື່ອງນີ້.</span></p>
          <button type="button" class="btn danger" id="reset">${bi("Xoá toàn bộ tiến độ", "ລຶບຄວາມຄືບໜ້າທັງໝົດ")}</button>
        </section>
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
    if (t.id === "reset") {
      if (confirm("Xoá toàn bộ tiến độ trên máy này?\nລຶບຄວາມຄືບໜ້າທັງໝົດບໍ?")) { S = { best: {} }; save(); toast("Đã xoá tiến độ. · ລຶບແລ້ວ"); }
      return;
    }
  });

  app.addEventListener("change", (e) => {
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

  route();
})();
