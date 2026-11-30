# VietLao – Hành trình giải mã tiếng Việt

Website luyện chính tả tiếng Việt cho lưu học sinh Lào. Website chạy hoàn toàn trên trình duyệt, không cần máy chủ riêng.

## Khi đưa lên mạng, chỉ cần tải lên
- `index.html`, `styles.css`, `app.js`, `data.js`, `cloud.js`, `firebase-config.js`
- thư mục `images/`, **trừ** thư mục `images/goc/` (đây là ảnh gốc rất nặng, chỉ để lưu trữ)
- thư mục `audio/`

Website phải chạy trên địa chỉ **https** thì micro ở Ải 6 mới hoạt động.

## Sửa nội dung bài học
1. Sửa file Word, rồi chạy: `python tools/build_data.py "VietLao_Hoc_lieu_goc (1).docx"`
2. Tạo giọng đọc cho các câu mới: `python tools/make_audio.py` (cần gói `edge-tts`)
3. Tăng số `?v=3` trong `index.html` và trong `app.js` (dòng `audio/...mp3?v=3`) (ví dụ thành `?v=4`) để điện thoại tải bản mới.

## Ảnh
Ảnh nằm trong `images/<tên>.webp`. Tên ảnh của từng câu có trong `prompt-anh-gemini.md`.
Ảnh còn thiếu: `ban-do-viet-nam` – cần dùng bản đồ chính thức (có quần đảo Hoàng Sa, Trường Sa), không dùng ảnh do AI vẽ.
Lá cờ Lào được vẽ bằng mã, nên không cần file ảnh.

## Tài khoản (Firebase, dự án "Chi-Thu")
- Đăng nhập bằng **email + mật khẩu** (tab “Đăng ký mới” để tạo tài khoản, có “Quên mật khẩu?”) hoặc nút **Tiếp tục với Google**.
- **Quản trị viên**: nút 🔒 “Quản trị viên” ở cuối trang đăng nhập, chỉ cần mật khẩu (tài khoản `quantrivien@vietlao.app`; đổi mật khẩu trong Firebase → Authentication → Users).
- Lần đầu, người dùng chọn **Học sinh** hoặc **Giáo viên** — mỗi email chỉ chọn được một lần.
- **Học sinh**: viết tên, họ, chọn nhân vật rồi chơi ngay. Mỗi bài làm xong được lưu lên Firestore (tiến độ đi theo tài khoản, đổi máy vẫn còn).
- **Giáo viên**: viết tên, họ, lời nhắn → chờ **quản trị viên duyệt**. Sau khi được duyệt: xem mọi học sinh, tiến độ 60 bài, từng lần làm bài và câu sai; tải bảng điểm / câu sai ra Excel.
- **Quản trị viên**: email có tài liệu trong bộ sưu tập `admins` (ID tài liệu = email viết thường). Thêm trong Firebase console → Firestore → `admins` → Add document. Quản trị viên duyệt / từ chối giáo viên, khoá / mở khoá, xoá tài khoản (xoá xong email đó đăng ký lại được).
- Quy tắc bảo mật: `firestore.rules` (đã publish lên Firebase). Sửa file này thì phải dán lại vào Firebase console → Firestore → Rules → Publish.
- Khi đưa web lên tên miền thật: Firebase console → Authentication → Settings → **Authorized domains** → thêm tên miền đó, nếu không sẽ không đăng nhập Google được.
- Học sinh nên mở web bằng Chrome/Safari; mở trong Zalo/Messenger có thể không đăng nhập Google được.

## Ảnh động trang đăng nhập
- Prompt tạo sticker và ảnh nền: `prompt-anh-dong.md`. Lưu ảnh vào `images/goc/` đúng tên file, rồi chạy `python tools/make_stickers.py` (tự cắt nền xanh thành sticker trong suốt `images/st-*.webp`).
- Đã có 8 sticker mới tạo bằng Gemini (ảnh gốc nền xanh trong `images/goc/st-*.png`): trâu, vịt, thỏ, voi, gà, rùa, ong, chuồn chuồn. Nền trời đang vẽ bằng CSS (chưa dùng ảnh nền).

## Video hướng dẫn
- `video-huong-dan/VietLao-huong-dan.mp4` (dọc 1080×1920, ~5 phút, giọng đọc tiếng Việt, phụ đề tiếng Lào). Không cần tải thư mục này lên web.
- Làm lại video khi web thay đổi: trong `tools/video/` chạy `npm install`, `python tts.py`, bật web ở cổng 8765, `node record.js`, rồi `python compose.py`. Lời thoại sửa trong `scenes.json`.
