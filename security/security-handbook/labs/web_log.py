#!/usr/bin/env python3
"""Web log থেকে আক্রমণের চেষ্টা খোঁজে আর 'সফল হয়ে থাকতে পারে' আলাদা করে।
চালান: python3 web_log.py data/access.log"""
import re, sys
from collections import Counter, defaultdict
from urllib.parse import unquote_plus

LINE = re.compile(r'^(\S+) \S+ \S+ \[([^\]]+)\] "(\S+) (.*?) HTTP/[\d.]+" (\d{3}) (\d+)')
SIGNS = {"SQLi": re.compile(r"union\s+(all\s+)?select|'\s*or\s+'?\d|--\s*$|information_schema", re.I),
         "Path traversal": re.compile(r"\.\./|/etc/passwd", re.I),
         "XSS": re.compile(r"<script|javascript:|onerror\s*=", re.I)}


def parse(lines):
    for line in lines:
        m = LINE.match(line)
        if m:
            ip, ts, method, uri, code, size = m.groups()
            yield ip, ts, method, unquote_plus(uri), int(code), int(size)   # আগে decode, তারপর মেলানো


def analyze(lines):
    hits, notfound, sizes = [], Counter(), defaultdict(list)
    for ip, ts, method, uri, code, size in parse(lines):
        kind = next((k for k, rx in SIGNS.items() if rx.search(uri)), None)
        if kind:
            hits.append((ts, ip, kind, code, size, uri))
        elif code == 200:
            sizes[uri.split("?")[0]].append(size)
        if code == 404:
            notfound[ip] += 1
    return hits, notfound, sizes


if __name__ == "__main__":
    with open(sys.argv[1]) as f:
        hits, nf, sizes = analyze(f)
    for ip, n in nf.most_common(1):
        print(f"[MEDIUM] {ip}: {n} x 404 (directory scan?)")
    for ts, ip, kind, code, size, uri in hits:
        normal = max(sizes.get(uri.split("?")[0], [0]))
        flag = "  <-- CHECK: 200 and much bigger than normal" if code == 200 and normal and size > 3 * normal else ""
        print(f"{kind:14} {code} {size:7}  {uri[:70]}{flag}")
