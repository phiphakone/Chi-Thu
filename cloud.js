/* VietLao – đăng nhập Google, vai trò (học sinh / giáo viên / quản trị) và dữ liệu Firestore.
   users/{uid}               hồ sơ: email, vai trò (chọn một lần), trạng thái, tên, tiến độ
   users/{uid}/results/{id}  từng lần làm bài + câu sai
   admins/{email}            email nào có tài liệu ở đây là quản trị viên (tạo trong Firebase console)
   Kết quả bài làm được giữ trong máy khi mất mạng và gửi lại sau. */
import { firebaseConfig } from "./firebase-config.js?v=19";

const SDK = "https://www.gstatic.com/firebasejs/13.4.0/";
// Tài khoản quản trị (Firebase → Authentication → Users). Mật khẩu do quản trị viên tự đặt, không nằm trong mã.
const ADMIN_EMAIL = "quantrivien@vietlao.app";
const OUTBOX = "vietlao.outbox";
const CACHE = "vietlao.auth";
const box = () => { try { return JSON.parse(localStorage.getItem(OUTBOX)) || []; } catch (e) { return []; } };
const put = (items) => { try { localStorage.setItem(OUTBOX, JSON.stringify(items.slice(-300))); } catch (e) {} };

let A, F, auth, db, state = null, busy = false, again = false;

const emit = (s) => {
  state = s;
  try { localStorage.setItem(CACHE, JSON.stringify(s && s.user ? s : null)); } catch (e) {}
  window.dispatchEvent(new CustomEvent("vl-auth", { detail: s }));
};
const plain = (o) => JSON.parse(JSON.stringify(o, (k, v) => (v && typeof v.toMillis === "function" ? v.toMillis() : v)));

async function load(user) {
  if (!user) return emit({ user: null });
  if (user.isAnonymous || !user.email) { await A.signOut(auth); return; } // phiên ẩn danh của bản cũ
  const u = { uid: user.uid, email: user.email, name: user.displayName || "", photo: user.photoURL || "" };
  const [adm, prof] = await Promise.all([
    F.getDoc(F.doc(db, "admins", (user.email || "").toLowerCase())).catch(() => null),
    F.getDoc(F.doc(db, "users", user.uid)),
  ]);
  emit({ user: u, admin: !!(adm && adm.exists()), profile: prof.exists() ? plain(prof.data()) : null });
  flush();
}

async function init() {
  if (!firebaseConfig) return emit({ user: null, off: true });
  [{ initializeApp: window.__fa }, A, F] = await Promise.all([
    import(SDK + "firebase-app.js"), import(SDK + "firebase-auth.js"), import(SDK + "firebase-firestore-lite.js"),
  ]);
  const app = window.__fa(firebaseConfig);
  auth = A.getAuth(app);
  db = F.getFirestore(app);
  api.content().then((c) => window.dispatchEvent(new CustomEvent("vl-content", { detail: c }))).catch((e) => console.warn("VietLao: chưa tải được học liệu", e));
  try { await A.getRedirectResult(auth); } catch (e) { console.warn(e); }
  A.onAuthStateChanged(auth, (user) => load(user).catch((e) => { console.warn(e); emit({ user: null, error: e.code || String(e) }); }));
}

async function flush() {
  if (busy) { again = true; return; }
  const me = auth && auth.currentUser;
  if (!me || !state || !state.profile || state.profile.role !== "student") return;
  busy = true;
  try {
    for (let items = box().filter((x) => x.uid === me.uid); items.length; items = box().filter((x) => x.uid === me.uid)) {
      const it = items[0], data = { ...it.data };
      if (it.kind === "sum") await F.updateDoc(F.doc(db, "users", me.uid), { ...data, capNhat: F.serverTimestamp() });
      else { data.lamLuc = new Date(data.lamLuc); await F.setDoc(F.doc(db, "users", me.uid, "results", it.id), data); }
      put(box().filter((x) => x.id !== it.id));
    }
  } catch (e) {
    console.warn("VietLao: chưa gửi được dữ liệu", e);
  } finally {
    busy = false;
    if (again) { again = false; flush(); }
  }
}

const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const uid = () => (auth && auth.currentUser ? auth.currentUser.uid : state && state.user ? state.user.uid : null);

const api = {
  get state() { return state; },
  async signIn() {
    const p = new A.GoogleAuthProvider();
    p.setCustomParameters({ prompt: "select_account" });
    try { await A.signInWithPopup(auth, p); }
    catch (e) {
      if (["auth/popup-blocked", "auth/operation-not-supported-in-this-environment"].includes(e.code)) return A.signInWithRedirect(auth, p);
      if (e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") throw e;
    }
  },
  /** email + mật khẩu */
  async emailSignIn(email, password) { await A.signInWithEmailAndPassword(auth, email, password); },
  async emailSignUp(email, password) {
    const c = await A.createUserWithEmailAndPassword(auth, email, password);
    A.sendEmailVerification(c.user).catch(() => {}); // thư xác nhận email (không bắt buộc)
  },
  async resetPassword(email) { await A.sendPasswordResetEmail(auth, email); },
  /** quản trị viên: chỉ nhập mật khẩu; Firebase kiểm tra mật khẩu của tài khoản quản trị */
  async adminSignIn(password) { await A.signInWithEmailAndPassword(auth, ADMIN_EMAIL, password); },
  async signOut() { await flush(); await A.signOut(auth); },
  /** chọn vai trò một lần duy nhất */
  async createProfile({ role, ten, ho, avatar, loiNhan }) {
    const u = auth.currentUser;
    const data = {
      email: u.email, role, status: role === "teacher" ? "pending" : "active",
      ten, ho, hoTen: role === "teacher" ? `${ho} ${ten}` : `${ten} ${ho}`, avatar: avatar || "", loiNhan: loiNhan || "", photo: u.photoURL || "",
      ngayDangKy: F.serverTimestamp(), capNhat: F.serverTimestamp(),
      tongSao: 0, tongDiem: 0, soBaiDaLam: 0, soAiDaQua: 0, best: {},
    };
    await F.setDoc(F.doc(db, "users", u.uid), data);
    await load(u);
  },
  async refresh() { if (auth && auth.currentUser) await load(auth.currentUser); },
  /** học sinh: tóm tắt tiến độ + kết quả từng bài */
  summary(sum) {
    const id = uid(); if (!id) return;
    put(box().filter((x) => !(x.kind === "sum" && x.uid === id)).concat([{ id: "s" + newId(), uid: id, kind: "sum", data: sum }]));
    flush();
  },
  result(r) {
    const id = uid(); if (!id) return;
    put(box().concat([{ id: newId(), uid: id, kind: "kq", data: r }]));
    flush();
  },
  /* giáo viên & quản trị */
  async users() {
    const s = await F.getDocs(F.collection(db, "users"));
    return s.docs.map((d) => ({ uid: d.id, ...plain(d.data()) }));
  },
  async user(id) { const d = await F.getDoc(F.doc(db, "users", id)); return d.exists() ? { uid: d.id, ...plain(d.data()) } : null; },
  async results(id) {
    const s = await F.getDocs(F.collection(db, "users", id, "results"));
    return s.docs.map((d) => ({ id: d.id, ...plain(d.data()) })).sort((a, b) => (b.lamLuc || 0) - (a.lamLuc || 0));
  },
  async allResults() {
    const s = await F.getDocs(F.collectionGroup(db, "results"));
    return s.docs.map((d) => ({ id: d.id, uid: d.ref.parent.parent.id, ...plain(d.data()) }));
  },
  /* bài được giao: assignments/{id} = { by, byName, lessons[], toAll, to[], han, loiNhan, taoLuc } */
  async assignments(staff) {
    const col = F.collection(db, "assignments");
    const snaps = staff ? [await F.getDocs(col)] : await Promise.all([
      F.getDocs(F.query(col, F.where("toAll", "==", true))),
      F.getDocs(F.query(col, F.where("to", "array-contains", uid()))),
    ]);
    const m = new Map();
    snaps.forEach((s) => s.docs.forEach((d) => m.set(d.id, { id: d.id, ...plain(d.data()) })));
    return [...m.values()].sort((a, b) => (b.taoLuc || 0) - (a.taoLuc || 0));
  },
  async addAssignment(a) {
    await F.addDoc(F.collection(db, "assignments"), { ...a, by: auth.currentUser.uid, taoLuc: F.serverTimestamp() });
  },
  async deleteAssignment(id) {
    const s = await F.getDocs(F.collection(db, "assignments", id, "subs"));
    await Promise.all(s.docs.map((d) => F.deleteDoc(d.ref)));
    await F.deleteDoc(F.doc(db, "assignments", id));
  },
  /* bài tự soạn: assignments/{id}/subs/{uid} = { uid, name, answers[], diem, tongTN, nopLuc, nhanXet, diemGV } */
  async mySub(aid) { const d = await F.getDoc(F.doc(db, "assignments", aid, "subs", uid())); return d.exists() ? plain(d.data()) : null; },
  async submitHw(aid, data) {
    await F.setDoc(F.doc(db, "assignments", aid, "subs", uid()), { ...data, uid: uid(), nopLuc: F.serverTimestamp() });
  },
  async subs(aid) {
    const s = await F.getDocs(F.collection(db, "assignments", aid, "subs"));
    return s.docs.map((d) => ({ uid: d.id, ...plain(d.data()) }));
  },
  async gradeSub(aid, sid, patch) { await F.updateDoc(F.doc(db, "assignments", aid, "subs", sid), { ...patch, chamLuc: F.serverTimestamp() }); },
  /* học liệu đã sửa: content/{lessonId} = { title, qsJson, capNhat, by } (không có = dùng bản gốc data.js) */
  async content() {
    const s = await F.getDocs(F.collection(db, "content"));
    return Object.fromEntries(s.docs.map((d) => [d.id, plain(d.data())]));
  },
  async saveLesson(id, data) { await F.setDoc(F.doc(db, "content", id), { ...data, by: auth.currentUser.email || "", capNhat: F.serverTimestamp() }); },
  async resetLesson(id) { await F.deleteDoc(F.doc(db, "content", id)); },
  /* chỉ quản trị */
  async setUser(id, patch) { await F.updateDoc(F.doc(db, "users", id), patch); },
  async deleteUser(id) {
    const s = await F.getDocs(F.collection(db, "users", id, "results"));
    await Promise.all(s.docs.map((d) => F.deleteDoc(d.ref)));
    await F.deleteDoc(F.doc(db, "users", id));
  },
};

window.VLCloud = api;
init().catch((e) => { console.warn(e); emit({ user: null, error: "load" }); });
window.addEventListener("online", flush);
