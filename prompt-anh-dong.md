# Prompt tạo ảnh cho trang đăng nhập (ảnh nền + sticker chạy)

Dùng với Gemini. Mỗi prompt tạo **một ảnh**. Tạo xong, lưu ảnh vào thư mục `images/goc/` với **đúng tên file** ghi ở mỗi mục, rồi báo lại để ghép vào web.

---

## Phần chung: dán vào cuối MỖI prompt sticker

> Cute flat vector sticker style, thick rounded dark-purple outline (#4B2A8C), soft pastel colors, simple shapes, friendly smiling face, children's educational game style. Full body, side view facing RIGHT. Centered with generous empty space around it. **Background: solid flat pure green (#00FF00), completely uniform, no shadow, no gradient, no ground, no other objects.** No text, no letters, no watermark. Square image 1024×1024.

Phải giữ nền **xanh lá thuần (#00FF00)** để máy tự cắt nền thành sticker trong suốt.

---

## 1. Sticker chạy dưới đất (nhìn từ bên cạnh, quay mặt sang PHẢI)

| Tên file | Prompt (dán thêm “Phần chung” phía sau) |
|---|---|
| `st-trau.png` | A happy little Vietnamese water buffalo running playfully, legs mid-stride. |
| `st-vit.png` | A cheerful yellow duckling waddling quickly, wings slightly open. |
| `st-tho.png` | A white bunny hopping in mid-air, ears flying back, joyful. |
| `st-voi.png` | A small friendly baby elephant (Laos symbol) trotting, trunk raised happily. |
| `st-ga.png` | A plump little rooster running, comb and tail bouncing. |
| `st-rua.png` | A slow happy turtle walking, wearing a tiny backpack like a student. |
| `st-chu-a.png` | A cute mascot made from the Vietnamese letter “ă” with small arms and legs, running, big smile (the letter shape must be clear). |
| `st-but.png` | A cute pencil character with arms and legs, running and waving, eraser as a hat. |

## 2. Sticker bay trên trời

| Tên file | Prompt (dán thêm “Phần chung” phía sau, nhưng đổi “facing RIGHT” thành “flying to the right”) |
|---|---|
| `st-ong.png` | A round fuzzy bee flying, tiny wings blurred, happy face. |
| `st-chuon.png` | A colorful dragonfly flying, transparent-looking wings drawn with light blue fill. |
| `st-sao.png` | A smiling yellow star with tiny sparkles around it (no background, stars only). |
| `st-may-bay.png` | A small paper airplane folded from notebook paper with light blue lines, flying. |

---

## 3. Ảnh nền (2 ảnh)

### `nen-doc.png` (điện thoại, dọc 9:16)
> A dreamy pastel landscape illustration for a children's language-learning game, vertical 9:16 (1080×1920). Top: soft lavender-to-peach sky with a few fluffy clouds and a gentle sun. Middle: calm turquoise bay with green limestone karst islands (like Ha Long Bay, Quang Ninh, Vietnam). Bottom: layered rolling green rice terraces and soft hills, with a small golden Lao stupa (That Luang style) far away on one hill and a few palm trees. Flat vector style, smooth gradients, soft and calm, low detail, no people, no animals, no text. **Keep the center area (from 25% to 75% of the height) simple and light** because a white card will be placed on top. Colors harmonize with purple #4B2A8C.

### `nen-ngang.png` (máy tính, ngang 16:9)
> Same scene and style as above but horizontal 16:9 (1920×1080): pastel sky, Ha Long Bay karst islands on the left, rice terraces and a small golden Lao stupa on the right, rolling hills along the bottom. Flat vector, soft gradients, no people, no animals, no text. **Keep the middle third simple and light** for a white card on top.

---

## Lưu ý
- Nếu Gemini vẽ ra có chữ, viền nền không phải xanh thuần, hoặc có bóng đổ dưới chân → bấm tạo lại.
- Tất cả sticker nên **cùng một phong cách**: tạo xong 1 con ưng ý thì nói với Gemini “make the next one in exactly the same style”.
- Không cần đủ hết: có 4–5 sticker chạy + 2 sticker bay + 1 ảnh nền dọc là đã đẹp.
