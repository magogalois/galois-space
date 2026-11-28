#!/usr/bin/env python3
"""Build a hand-written document (e.g. site/ai/signal-processing/) into data.json.

Usage:
    python3 tools/build_doc.py site/ai/signal-processing

The folder holds doc.json (title, subtitle, part, chapters[] with id/title/en/subtitle/file)
and one Markdown file per chapter. Chapter files may use the same widget markup as imported
talks (<card>, <svg>, <slider>, <Chart>, <figure-image>, {@body …}) plus $$…$$ / \\(…\\) math.
"""
import datetime as dt
import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from import_chatgpt_share import SITE, write_manifest  # noqa: E402


def build(folder: pathlib.Path) -> dict:
    spec = json.loads((folder / "doc.json").read_text())
    chapters = []
    for ch in spec["chapters"]:
        text = (folder / ch["file"]).read_text().strip()
        chapters.append({k: ch.get(k) for k in ("id", "title", "en", "subtitle", "source")} | {"text": text, "images": {}})
    data = {"format": "document", "part": spec.get("part", "seminar"), "title": spec["title"],
            "en": spec.get("en"), "subtitle": spec.get("subtitle"),
            "imported": dt.datetime.now().isoformat(timespec="seconds"), "chapters": chapters}
    (folder / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    if all(ch.get("file_en") and (folder / ch["file_en"]).exists() for ch in spec["chapters"]):
        en_ch = [c | {"title": ch.get("title_en") or c["title"], "subtitle": ch.get("subtitle_en") or c["subtitle"], "en": None,
                      "text": (folder / ch["file_en"]).read_text().strip()} for c, ch in zip(chapters, spec["chapters"])]
        en = data | {"lang": "en", "title": spec.get("title_en") or data["title"],
                     "subtitle": spec.get("subtitle_en") or data["subtitle"], "chapters": en_ch}
        (folder / "data.en.json").write_text(json.dumps(en, ensure_ascii=False, indent=1))
    page = folder / "index.html"
    if not page.exists():
        page.write_text((SITE / "assets" / "talk-template.html").read_text())
    return data


if __name__ == "__main__":
    d = build(pathlib.Path(sys.argv[1]).resolve())
    write_manifest()
    print(f"{d['title']}: {len(d['chapters'])} chapters")
