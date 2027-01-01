#!/usr/bin/env python3
"""DLP-র ভেতরটা: ধরন + checksum + প্রসঙ্গ। চালান: python3 mini_dlp.py"""
import re

CARD, WORDS = re.compile(r"\b(?:\d[ -]?){15}\d\b"), re.compile(r"(?i)card|কার্ড|visa|cvv|expiry|মেয়াদ")


def luhn(s):
    d = [int(c) for c in s if c.isdigit()][::-1]
    return sum(x if i % 2 == 0 else sum(divmod(2 * x, 10)) for i, x in enumerate(d)) % 10 == 0


def scan(text):
    hits = []
    for m in CARD.finditer(text):
        if not luhn(m[0]): continue
        near = text[max(0, m.start() - 40):m.end() + 40]; hits.append((re.sub(r"\D", "", m[0])[-4:], "high" if WORDS.search(near) else "low"))
    return hits


if __name__ == "__main__":
    for t in ["Visa card 4111 1111 1111 1111, expiry 04/29", "Order no 4111111111111112 পাঠানো হয়েছে", "ref 5555-5555-5555-4444", "card in base64: NDExMTExMTExMTExMTExMQ=="]: print(f"{str(scan(t)):24} {t}")
