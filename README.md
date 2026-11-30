# VietLao – Hành trình giải mã tiếng Việt

Website luyện chính tả tiếng Việt cho lưu học sinh Lào. Website chạy hoàn toàn trên trình duyệt, không cần máy chủ riêng.

## Khi đưa lên mạng, chỉ cần tải lên
- `index.html`, `styles.css`, `app.js`, `data.js`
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
