# Ghép video hướng dẫn: nền tím + khung điện thoại + tiêu đề + phụ đề Lào + giọng đọc
import json, subprocess, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter

D = Path(__file__).parent
W, H = 1080, 1920
PH_H = 1390                      # chiều cao màn hình điện thoại trong video
PH_W = round(PH_H * 390 / 844)   # = 642
PX, PY = (W - PH_W) // 2, 175
R = 46
FONTS = Path("C:/Windows/Fonts")
F_TITLE = ImageFont.truetype(str(FONTS / "arialbd.ttf"), 50)
F_STEP = ImageFont.truetype(str(FONTS / "arialbd.ttf"), 30)
F_LO = ImageFont.truetype(str(FONTS / "LeelawUI.ttf"), 36)
F_LO_B = ImageFont.truetype(str(FONTS / "LeelaUIb.ttf") if (FONTS / "LeelaUIb.ttf").exists() else str(FONTS / "LeelawUI.ttf"), 36)
scenes = json.loads((D / "scenes.json").read_text(encoding="utf-8"))
dur = json.loads((D / "durations.json").read_text(encoding="utf-8"))
OUT = D / "frames"; OUT.mkdir(exist_ok=True)
PARTS = D / "parts"; PARTS.mkdir(exist_ok=True)


def wrap(draw, text, font, width):
    lines, cur = [], ""
    for word in text.split(" "):
        t = (cur + " " + word).strip()
        if draw.textlength(t, font=font) <= width: cur = t
        else:
            if cur: lines.append(cur)
            cur = word
    if cur: lines.append(cur)
    return lines


def frame(i, s):
    # nền gradient tím
    bg = Image.new("RGB", (W, H))
    top, bot = (75, 42, 140), (124, 92, 214)
    for y in range(H):
        k = y / H
        ImageDraw.Draw(bg).line([(0, y), (W, y)], fill=tuple(int(top[c] + (bot[c] - top[c]) * k) for c in range(3)))
    d = ImageDraw.Draw(bg, "RGBA")
    for cx, cy, rr in [(120, 260, 160), (980, 520, 210), (90, 1400, 190), (1000, 1760, 150)]:
        d.ellipse([cx - rr, cy - rr, cx + rr, cy + rr], fill=(255, 255, 255, 16))
    # bóng + viền điện thoại
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle([PX - 10, PY - 2, PX + PH_W + 10, PY + PH_H + 22], R + 10, fill=(20, 8, 50, 140))
    bg.paste(sh.filter(ImageFilter.GaussianBlur(18)), (0, 0), sh.filter(ImageFilter.GaussianBlur(18)))
    d = ImageDraw.Draw(bg, "RGBA")
    d.rounded_rectangle([PX - 12, PY - 12, PX + PH_W + 12, PY + PH_H + 12], R + 12, fill=(255, 255, 255))
    # tiêu đề
    step = f"BƯỚC {i}/{len(scenes)}" if 1 < i < len(scenes) else "VIETLAO"
    tw = d.textlength(step, font=F_STEP)
    d.rounded_rectangle([(W - tw) / 2 - 22, 28, (W + tw) / 2 + 22, 76], 24, fill=(242, 183, 5))
    d.text((W / 2, 52), step, font=F_STEP, fill=(43, 20, 90), anchor="mm")
    d.text((W / 2, 122), s["title"], font=F_TITLE, fill="white", anchor="mm")
    # phụ đề tiếng Lào
    lines = wrap(d, s["lo"], F_LO, W - 140)[:4]
    lh = 50
    box_h = 40 + lh * len(lines)
    by = PY + PH_H + 32
    by = min(by, H - box_h - 20)
    d.rounded_rectangle([40, by, W - 40, by + box_h], 28, fill=(255, 255, 255, 240))
    for k, ln in enumerate(lines):
        d.text((W / 2, by + 20 + lh * k + lh / 2), ln, font=F_LO, fill=(43, 20, 90), anchor="mm")
    # khoét lỗ cho video (trong suốt)
    rgba = bg.convert("RGBA")
    hole = Image.new("L", (W, H), 0)
    ImageDraw.Draw(hole).rounded_rectangle([PX, PY, PX + PH_W, PY + PH_H], R, fill=255)
    a = rgba.getchannel("A"); a.paste(0, (0, 0), hole); rgba.putalpha(a)
    f = OUT / f"{s['id']}.png"; rgba.save(f); return f


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode: print(r.stderr[-1500:]); sys.exit(1)


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    parts = []
    for i, s in enumerate(scenes, 1):
        clip = D / "clips" / f"{s['id']}.mp4"
        voice = D / "voice" / f"{s['id']}.mp3"
        if not clip.exists(): print("thiếu clip", s["id"]); continue
        fr = frame(i, s)
        cd = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(clip)], capture_output=True, text=True).stdout.strip() or 0)
        sp = min(1.6, cd / (dur[s["id"]] + 2.5)) if cd > dur[s["id"]] + 3 else 1.0
        T = round(max(dur[s["id"]] + 1.1, cd / sp), 2)
        out = PARTS / f"{i:02d}.mp4"
        run(["ffmpeg", "-y", "-loglevel", "error",
             "-f", "lavfi", "-i", f"color=c=#4B2A8C:s={W}x{H}:r=30:d={T}",
             "-i", str(clip), "-loop", "1", "-i", str(fr), "-i", str(voice),
             "-filter_complex",
             f"[1:v]setpts=PTS/{sp:.3f},fps=30,scale={PH_W}:{PH_H}:flags=lanczos,setsar=1,tpad=stop_mode=clone:stop_duration=5[ph];"
             f"[0:v][ph]overlay={PX}:{PY}:shortest=0[a];[a][2:v]overlay=0:0,trim=duration={T},format=yuv420p[v];"
             f"[3:a]adelay=300|300,apad=whole_dur={T}[au]",
             "-map", "[v]", "-map", "[au]", "-t", f"{T}",
             "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-c:a", "aac", "-b:a", "160k", "-ar", "48000", str(out)])
        parts.append(out); print("xong", out.name, s["id"])
    lst = D / "parts.txt"
    lst.write_text("".join(f"file '{p.as_posix()}'\n" for p in parts), encoding="utf-8")
    final = D / "VietLao-huong-dan-phan-2.mp4"
    run(["ffmpeg", "-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", str(lst), "-c", "copy", "-movflags", "+faststart", str(final)])
    print("VIDEO:", final)


if __name__ == "__main__":
    main()
