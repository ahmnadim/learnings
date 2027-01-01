#!/usr/bin/env python3
"""WAF-এর ভেতরটা: আগে একই চেহারায় আনা (normalize), তারপর নম্বর জমানো। চালান: python3 mini_waf.py"""
import html, re
from urllib.parse import unquote_plus

RULES = [("SQL: union select", 5, r"\bunion\b.{0,20}\bselect\b"), ("SQL: সবসময় সত্যি শর্ত", 5, r"'\s*or\s+['\d].{0,10}=" ), ("SQL: comment", 2, r"--\s|/\*|#\s*$"),
         ("XSS: script tag", 5, r"<\s*script"), ("XSS: event handler", 4, r"<[^>]+\bon\w+\s*="), ("Path traversal", 5, r"\.\./"), ("একলা উদ্ধৃতি চিহ্ন", 1, r"'")]


def normalize(s, rounds=3):
    for _ in range(rounds):                                               # double encoding খুলতে একাধিকবার
        t = html.unescape(unquote_plus(s))
        if t == s: break
        s = t
    return re.sub(r"\s+", " ", re.sub(r"/\*.*?\*/", " ", s)).lower()


def score(s, norm=True):
    s = normalize(s) if norm else s
    hits = [(n, p) for n, p, r in RULES if re.search(r, s)]; return sum(p for _, p in hits), [n for n, _ in hits]


if __name__ == "__main__":
    print(f"{'input':52} কাঁচা  normalize-এর পরে")
    for s in ["blue shirt", "O'Brien", "1' OR 1=1 -- ", "1%27%20UNION%20SELECT%20pass", "1%2527%2520uNiOn%2520SeLeCt%2520pass", "1' UN/**/ION SEL/**/ECT pass", "1'/**/UNION/**/SELECT/**/pass",
              "%3Csvg%20onload%3Dalert(1)%3E", "..%252f..%252fetc/passwd", "how to select a union rep"]:
        a, b = score(s, False)[0], score(s)[0]; print(f"{s:52} {a:3}    {b:3}  {'BLOCK' if b >= 5 else 'pass'}")
