# Tạo giọng đọc cho từng cảnh + ghi độ dài (giây) vào durations.json
import asyncio, json, subprocess, sys
from pathlib import Path
import edge_tts

D = Path(__file__).parent
OUT = D / "voice"; OUT.mkdir(exist_ok=True)
scenes = json.loads((D / "scenes.json").read_text(encoding="utf-8"))


def dur(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)], capture_output=True, text=True)
    return float(r.stdout.strip())


async def main():
    sys.stdout.reconfigure(encoding="utf-8")
    out = {}
    for s in scenes:
        f = OUT / f"{s['id']}.mp3"
        if not f.exists() or f.stat().st_size < 1000:
            for rate in ("-4%", "-5%", "-3%", "-6%", "-2%", "-7%", "-8%"):
                try:
                    await asyncio.wait_for(edge_tts.Communicate(s["vi"], "vi-VN-HoaiMyNeural", rate=rate).save(str(f)), 60)
                    if f.stat().st_size > 1000: break
                except Exception as e:
                    print("retry", s["id"], e); await asyncio.sleep(2)
        if not f.exists() or f.stat().st_size < 1000: print("FAILED", s["id"]); continue
        out[s["id"]] = round(dur(f), 2)
        print(s["id"], out[s["id"]])
    (D / "durations.json").write_text(json.dumps(out, indent=1), encoding="utf-8")
    print("total", round(sum(out.values()), 1))

asyncio.run(main())
