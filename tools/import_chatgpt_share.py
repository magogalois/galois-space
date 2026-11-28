#!/usr/bin/env python3
"""Import a public ChatGPT share link into a talk folder under site/talks/<slug>/.

Usage:
    python3 tools/import_chatgpt_share.py <share-url-or-id> <slug> [--title "제목"]

Writes:
    site/talks/<slug>/data.json   conversation (deduplicated) + image map
    site/talks/<slug>/img/*       web-search images referenced by <AsyncImage> widgets
    site/talks/<slug>/index.html  viewer page (only if it does not exist yet)

Images that ChatGPT generated in the chat cannot be downloaded without a login.
Save them as site/talks/<slug>/generated/<file-id>.png and they will show up.
"""
import argparse
import concurrent.futures as cf
import datetime as dt
import hashlib
import json
import pathlib
import re
import sys
import urllib.request

UA = "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36"
ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
CITATION = re.compile(".*?", re.S)
IMG_HOST = "images.openai.com"
MAX_GROUP_IMAGES = 6


def fetch(url: str) -> tuple[bytes, str]:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read(), r.headers.get("Content-Type", "")


def share_id(arg: str) -> str:
    m = re.search(r"([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})", arg)
    if not m:
        sys.exit(f"cannot find a share id in {arg!r}")
    return m.group(1)


def image_triples(urls: list[str]) -> list[dict]:
    """safe_urls come as (source page, fullsize image, inline image) runs."""
    out, source = [], None
    for u in urls:
        if IMG_HOST not in u:
            source = u
            out.append({"source": u, "full": None, "inline": None})
        elif out:
            key = "full" if "purpose=fullsize" in u else "inline"
            out[-1][key] = out[-1][key] or u
    return [t for t in out if t["full"] or t["inline"]]


SANDBOX_LINK_LINE = re.compile(r"^[ \t]*\**!?\[[^\]\n]*\]\(sandbox:[^)\n]*\)\**[ \t]*\n?", re.M)
SANDBOX_BUTTON = re.compile(r"^[ \t]*<button\b[^\n]*sandbox:[^\n]*</button>[ \t]*\n?", re.M)
ROW_BLOCK = re.compile(r"^[ \t]*<row\b[^\n]*>\n(?:(?![ \t]*</?row\b)[^\n]*\n)*?[ \t]*</row>[ \t]*\n?", re.M)
FILE_CARD = re.compile(r'<icon name="file[^"]*"|\.(pptx|html|png|pdf|docx|xlsx)\*\*')


def strip_sandbox_files(text: str) -> str:
    """Drop download links, buttons and file cards for files that only exist inside ChatGPT."""
    text = SANDBOX_LINK_LINE.sub("", text)
    text = SANDBOX_BUTTON.sub("", text)
    text = ROW_BLOCK.sub(lambda m: "" if FILE_CARD.search(m.group(0)) else m.group(0), text)
    return re.sub(r"\n{3,}", "\n\n", text)


def english_fields(folder):
    f = folder / "data.en.json"
    if not f.exists():
        return {}
    e = json.loads(f.read_text())
    return {"title_en": e["title"], "subtitle_en": e.get("subtitle") or "",
            "chapters_en": [c["title"] + (f" — {c['subtitle']}" if c.get("subtitle") else "") for c in e["chapters"]]}


def write_manifest() -> None:
    """site/talks.json lists every talk for the home page (newest first)."""
    talks = []
    for f in sorted([*(SITE / "talks").glob("*/data.json"), *(SITE / "ai").glob("*/data.json")]):
        d = json.loads(f.read_text())
        where = {"path": f.parent.relative_to(SITE).as_posix() + "/"}
        if d.get("format") == "document":
            texts = [c["text"] for c in d["chapters"]]
            talks.append(where | {"part": d.get("part", "seminar"), "en": d.get("en"),
                          "slug": f.parent.name, "title": d["title"], "subtitle": d.get("subtitle") or "",
                          "imported": d["imported"],
                          "chapters": [c["title"] + (f" — {c['subtitle']}" if c.get("subtitle") else "")
                                       for c in d["chapters"]],
                          "chapterIds": [c.get("id") for c in d["chapters"]],
                          **english_fields(f.parent),
                          "sections": sum(len(re.findall(r"^## ", t, re.M)) for t in texts),
                          "formulas": sum(len(re.findall(r"\\\(|\\\[|<math\b", t)) for t in texts),
                          "images": sum(len(v) for c in d["chapters"] for v in c["images"].values())})
            continue
        heads = [m["text"] for m in d["messages"] if m["role"] == "assistant"]
        first = next((re.sub(r"[*_`#]", "", ln).strip() for t in heads for ln in t.splitlines()
                      if ln.startswith("#")), "")
        chapters = []
        for t in heads:
            for ln in t.splitlines():
                if ln.startswith("# "):
                    title = re.sub(r"[*_`]", "", ln[2:]).strip()
                    if title not in chapters:
                        chapters.append(title)
        talks.append(where | {"part": "seminar", "slug": f.parent.name, "title": d["title"], "subtitle": first,
                      "imported": d["imported"],
                      "questions": sum(1 for m in d["messages"] if m["role"] == "user"),
                      "chapters": chapters,
                      "sections": sum(len(re.findall(r"^## ", t, re.M)) for t in heads),
                      "formulas": sum(len(re.findall(r"\\\(|\\\[|<math\b", t)) for t in heads),
                      "images": sum(len(v) for m in d["messages"] for v in (m.get("images") or {}).values())
                      + sum(1 for m in d["messages"] if m["role"] == "generated")})
    talks.sort(key=lambda t: t["imported"], reverse=True)
    (SITE / "talks.json").write_text(json.dumps(talks, ensure_ascii=False, indent=1))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("share")
    ap.add_argument("slug")
    ap.add_argument("--title")
    a = ap.parse_args()

    sid = share_id(a.share)
    raw, _ = fetch(f"https://chatgpt.com/backend-api/share/{sid}")
    conv = json.loads(raw)

    mapping, node, chain = conv["mapping"], conv.get("current_node"), []
    while node:
        chain.append(mapping[node])
        node = mapping[node].get("parent")
    chain.reverse()

    out_dir = SITE / "talks" / a.slug
    (out_dir / "img").mkdir(parents=True, exist_ok=True)
    (out_dir / "generated").mkdir(exist_ok=True)

    messages, downloads = [], {}
    for n in chain:
        msg = n.get("message")
        if not msg:
            continue
        role = msg["author"]["role"]
        content = msg.get("content") or {}
        parts = content.get("parts") or []
        md = msg.get("metadata") or {}

        for p in parts:
            if isinstance(p, dict) and p.get("content_type") == "image_asset_pointer":
                fid = re.search(r"file_[0-9a-f]+", p.get("asset_pointer", ""))
                if fid:
                    messages.append({"role": "generated", "file": fid.group(0),
                                     "width": p.get("width"), "height": p.get("height")})

        if role not in ("user", "assistant") or content.get("content_type") != "text":
            continue
        if md.get("is_message_fragment"):  # long answers arrive as fragments + one merged message
            continue
        text = "".join(p for p in parts if isinstance(p, str))
        if not text.strip() or text.strip() == "The output of this plugin was redacted.":
            continue

        images = {}
        for g in md.get("genui_components") or []:
            if g["type"] not in ("async_image", "async_image_group"):
                continue
            triples = image_triples([u["url"] for u in g.get("safe_urls") or []])
            triples = triples[: 1 if g["type"] == "async_image" else MAX_GROUP_IMAGES]
            items = []
            for t in triples:
                url = t["full"] or t["inline"]
                name = hashlib.sha1(url.encode()).hexdigest()[:16]
                downloads[name] = url
                items.append({"name": name, "source": t["source"]})
            images[str(g["start_index"])] = items

        clean = CITATION.sub("", text)
        if role == "assistant":
            clean = strip_sandbox_files(clean)
            # image components are keyed by their offset in the original text; re-key them
            moved, after = {}, 0
            for k in sorted(images, key=int):
                tag = text[int(k):int(k) + 300].split(">", 1)[0]
                pos = clean.find(tag, after)
                if pos >= 0:
                    moved[str(pos)] = images[k]
                    after = pos + 1
            images = moved
        messages.append({"role": role, "text": clean, "images": images,
                         "time": msg.get("create_time")})

    # ChatGPT streams some answers as a short draft followed by the full answer: keep the full one.
    deduped = []
    for i, m in enumerate(messages):
        nxt = next((x for x in messages[i + 1:] if x["role"] != "generated"), None)
        if (m["role"] == "assistant" and nxt and nxt["role"] == "assistant"
                and nxt["text"].startswith(m["text"][:120]) and len(nxt["text"]) >= len(m["text"])):
            continue
        deduped.append(m)

    def grab(item):
        name, url = item
        existing = list((out_dir / "img").glob(name + ".*"))
        if existing:
            return name, existing[0].name
        try:
            data, ctype = fetch(url)
        except Exception as e:  # noqa: BLE001
            print(f"  ! {url[:80]}: {e}", file=sys.stderr)
            return name, None
        ext = {"image/png": "png", "image/webp": "webp", "image/gif": "gif"}.get(ctype.split(";")[0], "jpg")
        (out_dir / "img" / f"{name}.{ext}").write_bytes(data)
        return name, f"{name}.{ext}"

    with cf.ThreadPoolExecutor(8) as ex:
        files = dict(ex.map(grab, downloads.items()))

    for m in deduped:
        for items in (m.get("images") or {}).values():
            for it in items:
                it["src"] = f"img/{files[it['name']]}" if files.get(it["name"]) else None
                del it["name"]

    data = {
        "format": "conversation",
        "title": a.title or conv.get("title"),
        "source": f"https://chatgpt.com/share/{sid}",
        "imported": dt.datetime.now().isoformat(timespec="seconds"),
        "messages": deduped,
    }
    (out_dir / "conversation.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    if (out_dir / "curation.json").exists():
        from curate_talk import curate  # content-only document
        curate(a.slug)
    else:
        (out_dir / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))

    page = out_dir / "index.html"
    if not page.exists():
        page.write_text((SITE / "assets" / "talk-template.html").read_text())

    write_manifest()

    n_img = sum(1 for v in files.values() if v)
    n_gen = sum(1 for m in deduped if m["role"] == "generated")
    print(f"{data['title']}: {len(deduped)} messages, {n_img}/{len(downloads)} images, "
          f"{n_gen} generated images (place manually in {out_dir / 'generated'})")


if __name__ == "__main__":
    main()
