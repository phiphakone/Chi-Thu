// Thay cloud.js khi quay video: không kết nối Firebase thật, dữ liệu mẫu (tên giả, email @example.com)
(() => {
  const L = (window.VL_DATA || []).flatMap((a) => a.lessons.map((l) => ({ id: l.id, ai: a.n, n: l.n, title: l.title })));
  const now = Date.now(), H = 3600e3;
  const bestUpTo = (aiMax, pct = 100) => Object.fromEntries(L.filter((l) => l.ai <= aiMax).map((l) => [l.id, { pct, ok: 8, n: 8, stars: 3, at: now }]));
  const some = (k, pct) => Object.fromEntries(L.slice(0, k).map((l, i) => [l.id, { pct: i % 4 === 3 ? 55 : pct, ok: 6, n: 8, stars: 2, at: now }]));
  const dk = (back) => { const d = new Date(now - back * 864e5); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const dd = (...b) => b.map(dk).sort();
  const students = [
    { uid: "s1", role: "student", status: "active", email: "khamla@example.com", ten: "Khamla", ho: "Sisavath", hoTen: "Khamla Sisavath", avatar: "st-tho", tongSao: 41, tongDiem: 1320, soBaiDaLam: 17, soAiDaQua: 1, best: some(17, 88), diemDanh: dd(0, 1, 2, 3, 4, 5, 7, 8, 10, 11, 12, 15), capNhat: now - 0.4 * H, ngayDangKy: now - 72 * H },
    { uid: "s2", role: "student", status: "active", email: "noy@example.com", ten: "Noy", ho: "Phommachanh", hoTen: "Noy Phommachanh", avatar: "st-vit", tongSao: 26, tongDiem: 860, soBaiDaLam: 11, soAiDaQua: 1, best: some(11, 80), diemDanh: dd(1, 2, 4, 6, 9, 13), capNhat: now - 2 * H, ngayDangKy: now - 50 * H },
    { uid: "s3", role: "student", status: "active", email: "somsack@example.com", ten: "Somsack", ho: "Keola", hoTen: "Somsack Keola", avatar: "st-voi", tongSao: 9, tongDiem: 300, soBaiDaLam: 4, soAiDaQua: 0, best: some(4, 75), diemDanh: dd(3, 9), capNhat: now - 26 * H, ngayDangKy: now - 30 * H },
  ];
  const teacher = { uid: "t1", role: "teacher", status: "pending", email: "co.lan@example.com", ten: "Lan", ho: "Nguyễn Thị", hoTen: "Nguyễn Thị Lan", loiNhan: "Giảng viên Khoa Sư phạm, ĐH Hạ Long", ngayDangKy: now - 0.1 * H };
  const results = [
    { id: "r1", ai: 2, bai: 3, tenBai: L[12] ? L[12].title : "", phanTram: 63, lamLuc: now - 0.5 * H, cauSai: [
      { cau: 2, dang: "Nghe – Chép", de: "quả cam", dapAn: "quả cam", traLoi: "qua cam" },
      { cau: 5, dang: "Bác sĩ chính tả", de: "Em đi hoc.", dapAn: "Em đi học.", traLoi: "Em đi hoc." }] },
    { id: "r2", ai: 1, bai: 2, tenBai: L[1] ? L[1].title : "", phanTram: 88, lamLuc: now - 20 * H, cauSai: [{ cau: 4, dang: "Điền từ", de: "Trời nắng, em đội ... khi ra ngoài.", dapAn: "mũ", traLoi: "mủ" }] },
  ];
  const asg = [
    { id: "a1", by: "t1", byName: "Nguyễn Thị Lan", lessons: L.filter((l) => l.ai === 2).slice(0, 4).map((l) => l.id), toAll: true, to: [], han: now + 50 * H, loiNhan: "Các em làm xong trước thứ Sáu nhé!", taoLuc: now - 3 * H },
    { id: "a2", by: "t1", byName: "Nguyễn Thị Lan", lessons: L.slice(0, 3).map((l) => l.id), toAll: false, to: ["s1", "s3"], han: now - 10 * H, loiNhan: "", taoLuc: now - 40 * H },
  ];
  asg.unshift({ id: "h1", kind: "custom", by: "t1", byName: "Nguyễn Thị Lan", title: "Bài tập về nhà tuần 3", lessons: [], toAll: true, to: [], han: now + 30 * H, loiNhan: "", taoLuc: now - 1 * H,
    questions: [
      { t: "mc", q: "Từ nào viết đúng chính tả?", o: ["quả cam", "qủa cam", "quả kam", "qua cam"], a: 0 },
      { t: "mc", q: "Chọn từ có dấu ngã:", o: ["mủ", "mũ", "mù", "mú"], a: 1 },
      { t: "essay", q: "Hãy viết đoạn văn 3–5 câu giới thiệu về gia đình em." },
    ] });
  const subs = { h1: { s1: { uid: "s1", name: "Khamla Sisavath", answers: [0, 0, "Gia đình em có bốn người. Bố em là nông dân. Mẹ em nấu ăn rất ngon. Em yêu gia đình em."], diem: 1, tongTN: 2, nopLuc: now - 0.5 * H } } };
  const D = (window.__demo = Object.assign({ state: { user: null }, asg, subs, students, teacher, results, bestUpTo }, window.__demoCfg || {}));
  if (typeof D.initial === "function") D.initial = D.initial(D);
  const emit = (s) => { D.state = s; window.dispatchEvent(new CustomEvent("vl-auth", { detail: s })); };
  D.emit = emit;
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  window.VLCloud = {
    get state() { return D.state; },
    async signIn() {},
    async emailSignIn(email) { await wait(500); emit({ user: { uid: D.loginUid || "demo-hs", email, name: "" }, admin: false, profile: D.loginProfile || null }); },
    async emailSignUp(email) { await wait(500); emit({ user: { uid: D.newUid || "demo-hs", email, name: "" }, admin: false, profile: null }); },
    async resetPassword() {},
    async adminSignIn() { await wait(500); emit({ user: { uid: "adm", email: "quantrivien@vietlao.app", name: "" }, admin: true, profile: null }); },
    async signOut() { await wait(300); emit({ user: null }); },
    async createProfile(p) {
      await wait(400);
      const u = D.state.user;
      emit({ ...D.state, profile: { ...p, email: u.email, status: p.role === "teacher" ? "pending" : "active", hoTen: p.role === "teacher" ? `${p.ho} ${p.ten}` : `${p.ten} ${p.ho}`, best: D.profileBest || {} } });
    },
    async refresh() { await wait(400); if (D.state.profile) emit({ ...D.state, profile: { ...D.state.profile, status: D.approved ? "active" : D.state.profile.status } }); },
    summary() {}, result() {},
    async users() { await wait(300); return D.approved ? students.concat([{ ...teacher, status: "active" }]) : students.concat([teacher]); },
    async user(id) { return students.find((s) => s.uid === id) || teacher; },
    async results() { await wait(200); return results; },
    async allResults() { return results.map((r) => ({ ...r, uid: "s1" })); },
    async setUser(id, patch) { await wait(300); if (id === "t1" && patch.status === "active") D.approved = true; },
    async deleteUser() {},
    async assignments(staff) { await wait(200); const me = D.state.user && D.state.user.uid; return staff ? D.asg : D.asg.filter((a) => a.toAll || a.to.includes(me)); },
    async addAssignment(a) { await wait(300); D.asg.unshift({ ...a, id: "a" + Date.now(), by: D.state.user.uid, taoLuc: Date.now() }); },
    async deleteAssignment(id) { await wait(200); D.asg = D.asg.filter((a) => a.id !== id); },
    async mySub(aid) { return (D.subs[aid] || {})[D.state.user.uid] || null; },
    async submitHw(aid, data) { await wait(300); (D.subs[aid] = D.subs[aid] || {})[D.state.user.uid] = { ...data, uid: D.state.user.uid, nopLuc: Date.now() }; },
    async subs(aid) { await wait(150); return Object.values(D.subs[aid] || {}); },
    async content() { return D.content || {}; },
    async saveLesson(id, data) { await wait(300); (D.content = D.content || {})[id] = { ...data, capNhat: Date.now() }; },
    async resetLesson(id) { await wait(200); delete (D.content || {})[id]; },
    async gradeSub(aid, sid, patch) { await wait(300); Object.assign(D.subs[aid][sid], patch, { chamLuc: Date.now() }); },
  };
  setTimeout(() => emit(D.initial || { user: null }), 300);
  if (D.content) setTimeout(() => window.dispatchEvent(new CustomEvent("vl-content", { detail: D.content })), 500);
})();
