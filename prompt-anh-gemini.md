# Prompt ảnh cho Gemini – VietLao (dạng "Nhìn hình đoán chữ")

ในไฟล์ Word มีคำถามแบบ "ดูภาพทายคำ" อยู่ 50 ข้อ แต่หลายข้อใช้รูปเดียวกัน จึงต้องใช้รูปจริงแค่ **41 รูป**
- รูปที่ 1–39 ให้ Gemini สร้าง
- อีก 2 รูปเป็นรูปพิเศษ ดูได้ที่ส่วนท้ายของไฟล์นี้

## วิธีใช้
1. เปิดแชตใหม่ใน Gemini แล้ว **ทำทุกรูปในแชตเดียวกัน** สไตล์ของรูปจะได้ออกมาเหมือนกัน
2. คัดลอก prompt ไปวางทีละข้อ แล้วดาวน์โหลดรูปที่ได้
3. **ตั้งชื่อไฟล์ให้ตรงกับที่เขียนไว้** เช่น `ca-tim.png` จะเป็น .png หรือ .jpg ก็ได้ แล้วเอาไปใส่ในโฟลเดอร์ `images`
4. ถ้ารูปไหน **มีตัวหนังสืออยู่ในภาพ ให้สั่งสร้างใหม่** เพราะตัวหนังสือจะเฉลยคำตอบ หรือไม่ก็สะกดภาษาเวียดนามผิด

---

### 1. quả cà (cà tím) → `ca-tim.png`
Dùng cho: v2-1-1, v2-2-2
```
A single glossy purple eggplant with a green stem. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 2. con cá → `con-ca.png`
Dùng cho: v2-1-2
```
A cute orange fish swimming with a few small bubbles. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 3. con gà (gà mái) → `con-ga.png`
Dùng cho: v2-1-3, v2-3-1
```
A hen (female chicken) with brown feathers and a small red comb, standing, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 4. đôi dép → `doi-dep.png`
Dùng cho: v2-1-4
```
A pair of simple flip-flop sandals seen from above. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 5. quả bưởi → `qua-buoi.png`
Dùng cho: v2-1-5, v2-3-5
```
A whole green pomelo next to a pomelo cut in half showing its pink juicy segments. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 6. bát cơm → `bat-com.png`
Dùng cho: v2-1-6, v2-3-6, v2-4-2
```
A ceramic bowl full of steaming white rice. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 7. quả chuối / nải chuối → `qua-chuoi.png`
Dùng cho: v2-1-7, v2-2-9, v2-4-7
```
A small bunch of ripe yellow bananas. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 8. quả cam → `qua-cam.png`
Dùng cho: v2-1-8
```
A single round orange fruit with one green leaf on top. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 9. học sinh (đeo cặp) → `hoc-sinh.png`
Dùng cho: v2-1-9
```
A cheerful Southeast Asian student in a white school shirt wearing a backpack, standing, full body. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no logos, no watermark.
```

### 10. quyển vở → `quyen-vo.png`
Dùng cho: v2-1-10, v2-5-10
```
An open school notebook with blank lined pages and a pencil lying next to it. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. The pages are empty. No text, no letters, no numbers, no watermark.
```

### 11. má hồng → `ma-hong.png`
Dùng cho: v2-2-1
```
A cute smiling baby face with clearly rosy pink cheeks. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 12. con bò → `con-bo.png`
Dùng cho: v2-2-3
```
A light brown cow standing, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 13. con ngựa → `con-ngua.png`
Dùng cho: v2-2-4
```
A brown horse with a dark mane standing, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 14. mỏ chim → `mo-chim.png`
Dùng cho: v2-2-5
```
Close-up of a small bird's head in profile, the bright yellow beak is large and clearly the focus of the image. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, subject centered, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 15. cái mũ → `cai-mu.png`
Dùng cho: v2-2-6
```
A simple child's sun cap (baseball cap), three-quarter view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no logos, no watermark.
```

### 16. quả mít → `qua-mit.png`
Dùng cho: v2-2-7
```
A whole large jackfruit with bumpy spiky green skin, with a few yellow jackfruit pods beside it. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 17. cây cầu → `cay-cau.png`
Dùng cho: v2-2-8
```
A small arched bridge over a calm blue river, simple scene. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 18. sữa chua → `sua-chua.png`
Dùng cho: v2-2-10
```
A small plain cup of white yogurt with a spoon, the cup has no label. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no logos, no watermark.
```

### 19. con cua → `con-cua.png`
Dùng cho: v2-3-2
```
A red sea crab with two big claws, top view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 20. đôi đũa → `doi-dua.png`
Dùng cho: v2-3-3
```
A pair of wooden chopsticks lying side by side diagonally. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 21. đèn lồng → `den-long.png`
Dùng cho: v2-3-4
```
A traditional round red Vietnamese silk lantern (Hoi An style) with a yellow tassel, nothing written on it. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no characters, no numbers, no watermark.
```

### 22. con trâu → `con-trau.png`
Dùng cho: v2-3-7
```
A grey water buffalo with big curved horns grazing on a patch of green grass. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 23. đĩa xôi → `dia-xoi.png`
Dùng cho: v2-3-8, v2-5-8
```
A round plate of white sticky rice (glutinous rice) on a green banana leaf. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 24. con rùa → `con-rua.png`
Dùng cho: v2-3-9
```
A cute green turtle with a brown shell walking, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 25. ghế gỗ → `ghe-go.png`
Dùng cho: v2-3-10
```
A simple wooden chair with visible wood grain, three-quarter view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 26. quả cân → `qua-can.png`
Dùng cho: v2-4-1
```
A dark grey cast-iron weight with a round handle on top, the kind placed on an old balance scale, with no numbers or markings. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 27. con chuồn chuồn → `chuon-chuon.png`
Dùng cho: v2-4-3
```
A dragonfly with long transparent wings, top view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 28. quả xoài → `qua-xoai.png`
Dùng cho: v2-4-4
```
A ripe yellow mango with one green leaf. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 29. con thỏ → `con-tho.png`
Dùng cho: v2-4-5
```
A cute white rabbit with long ears sitting. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 30. con dê → `con-de.png`
Dùng cho: v2-4-6
```
A goat with small horns and a little beard standing, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 31. con ong → `con-ong.png`
Dùng cho: v2-4-8
```
A cute honeybee with yellow and black stripes flying. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 32. con vịt → `con-vit.png`
Dùng cho: v2-4-9
```
A white duck with an orange beak and orange feet standing, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 33. con voi → `con-voi.png`
Dùng cho: v2-4-10
```
A grey elephant with a long trunk standing, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 34. con mèo đang ngủ → `meo-ngu.png`
Dùng cho: v2-5-1
```
An orange cat sleeping curled up with eyes closed. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no "Zzz", no watermark.
```

### 35. xe đạp → `xe-dap.png`
Dùng cho: v2-5-3
```
A simple bicycle, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no logos, no watermark.
```

### 36. sao lấp lánh → `sao-lap-lanh.png`
Dùng cho: v2-5-4
```
Many bright yellow stars twinkling and sparkling in a dark blue night sky. Cute flat vector illustration for a language-learning app, soft colors, gentle glow, clean rounded shapes, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 37. ô tô → `o-to.png`
Dùng cho: v2-5-5
```
A small red car, side view. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no license plate, no logos, no watermark.
```

### 38. lạc luộc → `lac-luoc.png`
Dùng cho: v2-5-6
```
A plate of boiled peanuts still in their shells. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no watermark.
```

### 39. cái bảng (bảng lớp học) → `bang-lop.png`
Dùng cho: v2-5-7
```
A blank green classroom chalkboard with a wooden frame and a piece of white chalk on its ledge, nothing written on the board. Cute flat vector illustration for a language-learning app, soft pastel colors, gentle shading, clean rounded shapes, single subject centered and fully visible, plain white background, square 1:1 image. No text, no letters, no numbers, no drawings on the board, no watermark.
```

---

## 2 รูปพิเศษ (ไม่ต้องให้ Gemini ทำ)

### 40. cờ Lào → `co-lao` (v2-5-9)
**ผมจะวาดธงลาวเองด้วยโค้ด** ให้สีและสัดส่วนถูกต้องตามจริง เพราะ AI มักวาดธงชาติผิด

### 41. bản đồ Việt Nam → `ban-do-viet-nam.png` (v2-5-2)
**ห้ามให้ AI สร้างรูปนี้** เพราะแผนที่ที่ AI ทำมักผิด และมักไม่มีหมู่เกาะ Hoàng Sa กับ Trường Sa ซึ่งเป็นเรื่องอ่อนไหวมากในเวียดนาม
ให้ใช้แผนที่ทางการจากตำราเรียนหรือจากอาจารย์แทน
