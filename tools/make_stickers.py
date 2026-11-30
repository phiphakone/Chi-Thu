# -*- coding: utf-8 -*-
"""Tạo sticker trong suốt (images/st-*.webp) và ảnh nền (images/nen-*.webp) cho trang đăng nhập.

- Nếu có ảnh mới trong images/goc/st-*.png (nền xanh #00FF00, theo prompt-anh-dong.md) -> cắt nền xanh.
- Nếu chưa có, dùng tạm ảnh con vật cũ (nền trắng) -> cắt nền trắng từ mép vào.
- images/goc/nen-doc.png, nen-ngang.png -> images/nen-doc.webp, nen-ngang.webp

Chạy:  python tools/make_stickers.py
"""
from collections import deque
from pathlib import Path

from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
IMG, GOC = ROOT / "images", ROOT / "images" / "goc"
SIZE = 320

# tên sticker -> ảnh cũ dùng tạm khi chưa có ảnh mới
FALLBACK = {
    "st-trau": "con-trau", "st-vit": "con-vit", "st-tho": "con-tho", "st-voi": "con-voi",
    "st-ga": "con-ga", "st-rua": "con-rua", "st-ong": "con-ong", "st-chuon": "chuon-chuon",
}


def cut(im, is_bg):
    """Xoá vùng nền nối liền với mép ảnh (flood fill), làm mềm viền."""
    im = im.convert("RGBA")
    w, h = im.size
    px = im.load()
    seen = bytearray(w * h)
    q = deque()
    for x in range(w):
        q.extend([(x, 0), (x, h - 1)])
    for y in range(h):
        q.extend([(0, y), (w - 1, y)])
    while q:
        x, y = q.popleft()
        i = y * w + x
        if seen[i]:
            continue
        seen[i] = 1
        if not is_bg(px[x, y]):
            continue
        px[x, y] = (255, 255, 255, 0)
        if x > 0: q.append((x - 1, y))
        if x < w - 1: q.append((x + 1, y))
        if y > 0: q.append((x, y - 1))
        if y < h - 1: q.append((x, y + 1))
    # làm mềm viền alpha một chút
    a = im.getchannel("A").filter(ImageFilter.GaussianBlur(0.8))
    im.putalpha(a)
    box = im.getbbox()
    return im.crop(box) if box else im


def green(p):
    r, g, b = p[:3]
    return g > 150 and g > r * 1.4 and g > b * 1.4


def white(p):
    r, g, b = p[:3]
    return r > 236 and g > 236 and b > 236


def save_sticker(im, out):
    im.thumbnail((SIZE, SIZE), Image.LANCZOS)
    im.save(out, "WEBP", quality=88, method=6)


def main():
    made = []
    names = {p.stem for p in GOC.glob("st-*.png")} | set(FALLBACK)
    for name in sorted(names):
        src = GOC / f"{name}.png"
        if src.exists():
            im = Image.open(src).convert("RGB")
            w, h = im.size  # xoá dấu ✦ của Gemini ở góc dưới phải
            im.paste((0, 255, 0), (int(w * .88), int(h * .88), w, h))
            save_sticker(cut(im, green), IMG / f"{name}.webp"); made.append(f"{name} (ảnh mới)")
        elif name in FALLBACK and (IMG / f"{FALLBACK[name]}.webp").exists():
            save_sticker(cut(Image.open(IMG / f"{FALLBACK[name]}.webp"), white), IMG / f"{name}.webp"); made.append(f"{name} (tạm)")
    for bg in ("nen-doc", "nen-ngang"):
        src = next((GOC / f"{bg}{e}" for e in (".png", ".jpg", ".jpeg", ".webp") if (GOC / f"{bg}{e}").exists()), None)
        if src:
            im = Image.open(src).convert("RGB")
            im.thumbnail((1080, 1920) if bg == "nen-doc" else (1920, 1080), Image.LANCZOS)
            im.save(IMG / f"{bg}.webp", "WEBP", quality=80, method=6); made.append(bg)
    print("Đã tạo:", ", ".join(made))


if __name__ == "__main__":
    main()
