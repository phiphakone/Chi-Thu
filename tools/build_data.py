# -*- coding: utf-8 -*-
"""Đọc file Word học liệu VietLao và xuất ra data.js cho website.

Cách chạy (trong thư mục dự án):
    python tools/build_data.py "VietLao_Hoc_lieu_goc (1).docx"
"""
import hashlib
import html
import json
import re
import sys
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

# Mô tả ảnh trong file Word -> tên file ảnh trong thư mục images/ + emoji dự phòng
IMAGES = {
    "một quả cà tím": ("ca-tim", "🍆"), "quả cà tím": ("ca-tim", "🍆"),
    "con cá đang bơi": ("con-ca", "🐟"),
    "con gà mái": ("con-ga", "🐔"), "một con gà mái": ("con-ga", "🐔"),
    "đôi dép": ("doi-dep", "🩴"),
    "một quả bưởi nguyên và một múi bưởi": ("qua-buoi", ""), "một quả bưởi cắt đôi": ("qua-buoi", ""),
    "bát cơm trắng": ("bat-com", "🍚"),
    "một quả chuối": ("qua-chuoi", "🍌"), "nải chuối": ("qua-chuoi", "🍌"),
    "quả cam": ("qua-cam", "🍊"),
    "học sinh đeo cặp": ("hoc-sinh", "🎒"),
    "quyển vở học sinh": ("quyen-vo", "📓"), "quyển vở mở": ("quyen-vo", "📓"),
    "một em bé có hai má hồng": ("ma-hong", "😊"),
    "con bò": ("con-bo", "🐄"),
    "một con ngựa": ("con-ngua", "🐎"),
    "mỏ của một con chim": ("mo-chim", "🐦"),
    "chiếc mũ": ("cai-mu", "🧢"),
    "một quả mít": ("qua-mit", ""),
    "cây cầu": ("cay-cau", "🌉"),
    "hộp sữa chua": ("sua-chua", ""),
    "con cua biển": ("con-cua", "🦀"),
    "đôi đũa": ("doi-dua", "🥢"),
    "đèn lồng": ("den-long", "🏮"),
    "con trâu đang ăn cỏ": ("con-trau", "🐃"),
    "đĩa xôi nếp trắng": ("dia-xoi", ""), "đĩa xôi": ("dia-xoi", ""),
    "một con rùa": ("con-rua", "🐢"),
    "chiếc ghế gỗ": ("ghe-go", "🪑"),
    "quả cân kim loại": ("qua-can", ""),
    "con chuồn chuồn": ("chuon-chuon", ""),
    "một quả xoài": ("qua-xoai", "🥭"),
    "một con thỏ": ("con-tho", "🐇"),
    "một con dê": ("con-de", "🐐"),
    "con ong": ("con-ong", "🐝"),
    "con vịt": ("con-vit", "🦆"),
    "một con voi": ("con-voi", "🐘"),
    "con mèo đang ngủ": ("meo-ngu", "🐈"),
    "bản đồ Việt Nam": ("ban-do-viet-nam", ""),
    "chiếc xe đạp": ("xe-dap", "🚲"),
    "ánh sao lấp lánh": ("sao-lap-lanh", "✨"),
    "một chiếc ô tô": ("o-to", "🚗"),
    "đĩa lạc luộc": ("lac-luoc", "🥜"),
    "bảng lớp học": ("bang-lop", ""),
    "quốc kỳ Lào": ("co-lao", ""),
}

TYPES = {
    "Trắc nghiệm – Chọn đáp án": "mc",
    "Nhìn hình đoán chữ": "img",
    "Điền từ vào câu/đoạn": "fill",
    "Flashcard – Match": "match",
    "Nghe – Chép (Audio Quiz)": "dict",
    "Bác sĩ chính tả": "fix",
    "Điền chữ / Tự viết": "write",
    "AI – Đọc đối chiếu": "read",
    "AI – Luyện đối chiếu âm": "read",
    "AI – Tự kiểm tra": "read",
    "AI – Đọc và đối chiếu văn bản": "read",
    "AI – Đọc đoạn và tự sửa": "read",
    "AI – Nghe và nhắc lại": "repeat",
    "Nghe – Chép – Đọc": "dictread",
    "AI – Nghe, viết và đọc câu dài": "dictread",
    "Sửa lỗi và đọc thành tiếng": "fixread",
}

LEVELS = {"Nhận biết": 1, "Thông hiểu": 2, "Vận dụng": 3, "Vận dụng cao": 4}


def read_paragraphs(docx):
    xml = zipfile.ZipFile(docx).read("word/document.xml").decode("utf-8")
    out = []
    for p in re.findall(r"<w:p[ >].*?</w:p>", xml, re.S):
        p = p.replace("<w:br/>", "<w:t>\n</w:t>")
        text = "".join(re.findall(r"<w:t(?: [^>]*)?>([^<]*)</w:t>", p))
        out.append(html.unescape(text).strip())
    return out


def quoted(s):
    m = re.search(r"“(.+)”", s)
    return m.group(1) if m else None


def fill_variants(sentence, answer):
    """Với câu có '...', tạo các cách trả lời tương đương (chỉ phần thiếu / cả câu)."""
    sentence = re.sub(r"\s*\([^)]*/[^)]*\)", "", sentence).strip()  # bỏ gợi ý kiểu (a/ă/â)
    toks = sentence.split(" ")
    holes = [i for i, t in enumerate(toks) if "..." in t]
    alts = []
    words = answer.split(" ")
    if holes and len(words) == len(holes):
        full = toks[:]
        for i, w in zip(holes, words):
            m = re.search(r"[.,;:!?]+$", full[i].replace("...", ""))
            full[i] = w.rstrip(".,;:!?") + (m.group(0) if m else "")
        alts.append(" ".join(full))
    if holes and len(words) == len(toks):
        alts.append(" ".join(words[i].rstrip(".,;:!?") for i in holes))
    return [a for a in alts if a != answer]


def parse_question(text):
    lines = text.split("\n")
    m = re.match(r"Câu (\d+)\. \[([^|\]]+)\|([^\]]+)\]\s*(.*)", lines[0])
    kind_vi, level, prompt = m.group(2).strip(), m.group(3).strip(), m.group(4).strip()
    f = {}
    for line in lines[1:]:
        k, _, v = line.partition(":")
        f[k.strip()] = v.strip()
    q = {"t": TYPES[kind_vi], "k": kind_vi, "lv": LEVELS.get(level, 1), "a": f["Đáp án"]}
    t = q["t"]

    if "Lựa chọn" in f:
        q["o"] = [re.sub(r"^[A-D]\.\s*", "", o.strip()) for o in f["Lựa chọn"].split(" | ")]
        assert q["a"] in q["o"], (prompt, q["a"], q["o"])
    if "Cặp nối" in f:
        q["pairs"] = [[x.strip() for x in pr.split("→")] for pr in f["Cặp nối"].split(" | ")]
        q["a"] = json.loads(q["a"])
    if "Lời đọc mẫu" in f:
        q["say"] = f["Lời đọc mẫu"]
    if t == "img":
        desc = f.get("Mô tả ảnh", "")
        name, emoji = IMAGES[desc]
        q["img"], q["emo"], q["alt"] = name, emoji, desc
        if "câu mô tả" in prompt:
            q["p"] = "Chọn câu mô tả đúng chính tả."

    if t in ("mc", "fill"):
        q["p"] = prompt
    elif t in ("fix", "fixread"):
        wrong = quoted(prompt)
        hm = re.match(r"^(.*?)\s*(\([^)]*\))$", wrong)
        if hm and "(" not in q["a"]:
            wrong, q["hint"] = hm.group(1), hm.group(2)
        q["pre"] = wrong
    elif t == "write":
        p = prompt.replace(" (Viết lại phần hoặc câu cần hoàn thành.)", "").strip()
        q["p"] = p
        head, sep, tail = p.partition(": ")
        if sep and "..." not in tail and "“" not in head:
            # câu cần sửa: điền sẵn vào ô để người học sửa trực tiếp
            pre = tail.strip()
            if not q["a"].endswith(".") and pre.endswith("."):
                pre = pre[:-1]  # dấu chấm thuộc câu lệnh, không thuộc cụm từ
            q["p"], q["pre"] = head + ":", pre
        alts = fill_variants(tail if sep else p, q["a"]) if "..." in p else []
        if alts:
            q["alts"] = alts
    elif t == "read":
        q["read"] = q["a"]
    spoken = q.get("say") or q.get("read")
    if spoken:
        q["au"] = audio_id(spoken)  # file audio/<au>.mp3 do tools/make_audio.py tạo
    return q


def audio_id(text):
    return hashlib.sha1(text.encode("utf-8")).hexdigest()[:10]


def build(docx):
    paras = read_paragraphs(docx)
    levels, ai, lesson = [], None, None
    for p in paras:
        if not p:
            continue
        m = re.match(r"^ẢI (\d+) – (.+?) \| Ngưỡng (\d+)%$", p)
        if m:
            ai = {"n": int(m.group(1)), "title": m.group(2), "pass": int(m.group(3)), "lessons": []}
            levels.append(ai)
            continue
        if p.startswith("PHỤ LỤC A") and levels:
            break
        if ai is None:
            continue
        m = re.match(r"^Bài (\d+) – (.+)$", p)
        if m and "\n" not in p:
            lesson = {"n": int(m.group(1)), "title": m.group(2), "qs": []}
            ai["lessons"].append(lesson)
            continue
        m = re.match(r"^Mã: (\S+) \|", p)
        if m:
            lesson["id"] = m.group(1)
            lesson["diag"] = p.rstrip().endswith("Chẩn đoán")
            continue
        if p.startswith("Câu "):
            lesson["qs"].append(parse_question(p))
    return levels


def main():
    sys.stdout.reconfigure(encoding="utf-8")
    docx = sys.argv[1] if len(sys.argv) > 1 else str(ROOT / "VietLao_Hoc_lieu_goc (1).docx")
    levels = build(docx)
    total = sum(len(l["qs"]) for a in levels for l in a["lessons"])
    js = "// Tạo tự động từ file Word bằng tools/build_data.py — không sửa tay.\n"
    js += "window.VL_DATA = " + json.dumps(levels, ensure_ascii=False, separators=(",", ":")) + ";\n"
    (ROOT / "data.js").write_text(js, encoding="utf-8")
    print(f"{len(levels)} ải, {sum(len(a['lessons']) for a in levels)} bài, {total} câu -> data.js")


if __name__ == "__main__":
    main()
