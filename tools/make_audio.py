# -*- coding: utf-8 -*-
"""Tạo file giọng đọc tiếng Việt (audio/*.mp3) cho mọi câu cần nghe trong data.js.

Dùng giọng Microsoft "vi-VN-HoaiMyNeural" qua gói edge-tts, nên mọi máy
đều nghe cùng một giọng tiếng Việt chuẩn (không phụ thuộc giọng cài trên máy).

Cách chạy (sau khi chạy tools/build_data.py):
    python tools/make_audio.py
Chỉ tạo file còn thiếu; muốn tạo lại hết thì xoá thư mục audio/.
"""
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "audio"
VOICE = "vi-VN-HoaiMyNeural"
RATE = "-10%"
EXTRA = {"test": "Xin chào! Chúc bạn học tiếng Việt thật vui."}  # nút "Thử giọng đọc"


def texts():
    raw = (ROOT / "data.js").read_text(encoding="utf-8")
    data = json.loads(raw.split("= ", 1)[1].rstrip().rstrip(";"))
    found = dict(EXTRA)
    for ai in data:
        for lesson in ai["lessons"]:
            for q in lesson["qs"]:
                if q.get("au"):
                    found[q["au"]] = q.get("say") or q.get("read")
    return found


def done(k):
    f = OUT / f"{k}.mp3"
    return f.exists() and f.stat().st_size > 1000  # file rỗng = tạo lỗi, cần tạo lại


async def make(k, t):
    """Thử vài lần, vài cách viết tương đương; chỉ giữ file khi thật sự có tiếng."""
    tmp = OUT / f"{k}.part"
    # Dịch vụ đôi khi từ chối một câu ở một tốc độ nhất định; đổi tốc độ một chút là được
    for attempt, rate in enumerate((RATE, "-9%", "-11%", "-12%")):
        for variant in (t, t + " ", t.rstrip(".")):
            try:
                await edge_tts.Communicate(variant, VOICE, rate=rate).save(str(tmp))
                if tmp.stat().st_size > 1000:
                    tmp.replace(OUT / f"{k}.mp3")
                    return True
            except Exception:
                pass
            await asyncio.sleep(1.5 + attempt * 2)
    tmp.unlink(missing_ok=True)
    return False


async def main():
    sys.stdout.reconfigure(encoding="utf-8")
    OUT.mkdir(exist_ok=True)
    todo = {k: t for k, t in texts().items() if not done(k)}
    print(f"Cần tạo {len(todo)} file")
    failed = []
    for i, (k, t) in enumerate(todo.items(), 1):
        ok = await make(k, t)
        print(f"{i}/{len(todo)} {'OK ' if ok else 'LỖI'} {t}", flush=True)
        if not ok:
            failed.append(t)
        await asyncio.sleep(0.8)
    if failed:
        print("Chưa tạo được (chạy lại lệnh này):", *failed, sep="\n  ")


if __name__ == "__main__":
    asyncio.run(main())
