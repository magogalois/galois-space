#!/usr/bin/env python3
"""Turn an imported conversation into a content-only document.

Reads  site/talks/<slug>/conversation.json   (written by import_chatgpt_share.py)
       site/talks/<slug>/curation.json       (which answers to keep and what to trim)
Writes site/talks/<slug>/data.json           (chapters; rendered by assets/talk.js)

curation.json:
  title, subtitle
  chapters[]: id, title, en, subtitle, and either
      source      prefix of the assistant answer to use (the longest match wins)
      cut_before  drop everything before this text
      cut_from    drop this text and everything after it
      drop[]      drop paragraphs starting with any of these
      replace[]   [old, new] pairs
  or  sections[]: the same keys plus a section title; each becomes a "## title" section.
"""
import json
import pathlib
import re
import sys

SITE = pathlib.Path(__file__).resolve().parent.parent / "site"


def pick(messages, prefix):
    hits = [m for m in messages if m["role"] == "assistant" and m["text"].startswith(prefix)]
    if not hits:
        sys.exit(f"no answer starts with {prefix[:40]!r}")
    return max(hits, key=lambda m: len(m["text"]))


def trim(text, spec):
    if spec.get("cut_before"):
        k = text.find(spec["cut_before"])
        if k < 0:
            sys.exit(f"cut_before not found: {spec['cut_before'][:40]!r}")
        text = text[k:]
    if spec.get("cut_from"):
        k = text.find(spec["cut_from"])
        if k < 0:
            sys.exit(f"cut_from not found: {spec['cut_from'][:40]!r}")
        text = text[:k]
    for old, new in spec.get("replace", []):
        if old not in text:
            sys.exit(f"replace target not found: {old[:40]!r}")
        text = text.replace(old, new)
    drops = tuple(spec.get("drop", []))
    if drops:
        paras = re.split(r"(\n[ \t]*\n)", text)
        text = "".join(p for p in paras if not p.strip().startswith(drops))
    text = re.sub(r"\n{3,}", "\n\n", text).strip()
    return re.sub(r"(\n---\s*)+$", "", text).strip()  # no dangling rule at the end


def rekey(orig, images, new, out, base=0):
    """Image components are keyed by offset; find each tag again in the edited text."""
    after = 0
    for k in sorted(images, key=int):
        tag = orig[int(k):int(k) + 300].split(">", 1)[0]
        pos = new.find(tag, after)
        if pos >= 0:
            out[str(base + pos)] = images[k]
            after = pos + 1


def tag_images(text, images, prefix):
    """Give each <AsyncImage> a ref="…" so images survive translation (offsets would not)."""
    out = {}
    for n, k in enumerate(sorted(images, key=int, reverse=True)):
        pos = int(k)
        m = re.match(r"<AsyncImage(Group)?", text[pos:])
        if not m:
            continue
        ref = f"{prefix}{len(images) - n}"
        end = pos + m.end()
        text = text[:end] + f' ref="{ref}"' + text[end:]
        out[ref] = images[k]
    return text, out


def demote(text):
    return re.sub(r"^(#{1,5}) ", lambda m: "#" + m.group(1) + " ", text, flags=re.M)


def curate(slug):
    folder = SITE / "talks" / slug
    conv = json.loads((folder / "conversation.json").read_text())
    spec = json.loads((folder / "curation.json").read_text())
    msgs = conv["messages"]

    chapters = []
    for ch in spec["chapters"]:
        images = {}
        if "sections" in ch:
            text = ""
            for sec in ch["sections"]:
                m = pick(msgs, sec["source"])
                body = demote(trim(m["text"], sec))
                head = f"## {sec['title']}\n\n"
                if text:
                    text += "\n\n"
                start = len(text) + len(head)
                rekey(m["text"], m.get("images") or {}, body, images, start)
                text += head + body
        else:
            m = pick(msgs, ch["source"])
            text = trim(m["text"], ch)
            rekey(m["text"], m.get("images") or {}, text, images)
        text, images = tag_images(text, images, f"{ch['id']}-")
        chapters.append({k: ch.get(k) for k in ("id", "title", "en", "subtitle")} | {"text": text, "images": images})

    data = {"format": "document", "title": spec["title"], "subtitle": spec.get("subtitle"),
            "source": conv["source"], "imported": conv["imported"], "chapters": chapters}
    (folder / "data.json").write_text(json.dumps(data, ensure_ascii=False, indent=1))
    write_english(folder, spec, data)
    return data


def write_english(folder, spec, data):
    """data.en.json from i18n/en/<chapter id>.md (translations of the curated Korean text)."""
    en_dir = folder / "i18n" / "en"
    if not all((en_dir / f"{c['id']}.md").exists() for c in data["chapters"]):
        return
    specs = {c["id"]: c for c in spec["chapters"]}
    chapters = []
    for c in data["chapters"]:
        sc = specs[c["id"]]
        chapters.append(c | {"title": sc.get("title_en") or c["title"], "subtitle": sc.get("subtitle_en") or c["subtitle"],
                             "en": None, "text": (en_dir / f"{c['id']}.md").read_text().strip()})
    en = data | {"lang": "en", "title": spec.get("title_en") or data["title"],
                 "subtitle": spec.get("subtitle_en") or data["subtitle"], "chapters": chapters}
    (folder / "data.en.json").write_text(json.dumps(en, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    sys.path.insert(0, str(pathlib.Path(__file__).parent))
    d = curate(sys.argv[1])
    from import_chatgpt_share import write_manifest
    write_manifest()
    for c in d["chapters"]:
        print(f"{c['title']}: {len(c['text'])} chars, {sum(len(v) for v in c['images'].values())} images")
