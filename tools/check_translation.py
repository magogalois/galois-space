#!/usr/bin/env python3
"""Check that a translated chapter kept the structure of the original.

Usage: python3 tools/check_translation.py <original.md> <translated.md>

Compares widget tags, control-flow blocks, image refs, math and headings, and reports
Korean text left in the translation. Exit code 1 if anything differs.
"""
import re
import sys

CHECKS = {
    "widget tags (in order)": lambda t: re.findall(r"<([A-Za-z][\w-]*)", t),
    "closing tags": lambda t: re.findall(r"</([A-Za-z][\w-]*)>", t),
    "image refs": lambda t: re.findall(r'\bref="([^"]+)"', t),
    "{#each}/{#if}/{@body}": lambda t: re.findall(r"\{[#/:@][a-z]+", t),
    "display math $$": lambda t: [t.count("$$")],
    "display math \\[": lambda t: [t.count("\\[")],
    "inline math \\(": lambda t: [t.count("\\(")],
    "headings": lambda t: re.findall(r"^(#{1,6}) ", t, re.M),
    "table rows": lambda t: [len(re.findall(r"^\s*\|", t, re.M))],
    "useState / setters": lambda t: re.findall(r"useState\(|onChange=\{\w+\}", t),
}


def main(a, b):
    ko, en = open(a).read(), open(b).read()
    bad = 0
    for name, f in CHECKS.items():
        x, y = f(ko), f(en)
        if x != y:
            bad += 1
            print(f"✗ {name}: original {len(x) if len(x) != 1 else x} vs translation {len(y) if len(y) != 1 else y}")
            for i, (p, q) in enumerate(zip(x, y)):
                if p != q:
                    print(f"    first difference at #{i}: {p!r} vs {q!r}")
                    break
    hangul = [ln.strip()[:90] for ln in en.splitlines() if re.search(r"[가-힣]", ln)]
    if hangul:
        bad += 1
        print(f"✗ Korean text left on {len(hangul)} line(s):")
        for ln in hangul[:15]:
            print("    " + ln)
    print("OK" if not bad else f"{bad} problem(s)")
    return 1 if bad else 0


if __name__ == "__main__":
    sys.exit(main(*sys.argv[1:3]))
