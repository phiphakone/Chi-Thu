from pathlib import Path
D = Path(__file__).parent
src = (D.parent / "video" / "record.js").read_text(encoding="utf-8").splitlines(keepends=True)
head = "".join(src[:124])
head = head.replace('require("puppeteer-core")', 'require(require("path").join(__dirname, "..", "video", "node_modules", "puppeteer-core"))')
(D / "record.js").write_text(head + (D / "scenes-part.js").read_text(encoding="utf-8"), encoding="utf-8")
print("ok")
