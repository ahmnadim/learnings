#!/usr/bin/env python3
"""DNS tunneling খোঁজে: লম্বা, এলোমেলো, প্রতিবার নতুন subdomain।
Entropy যত বেশি, লেখা তত এলোমেলো।
চালান: python3 dns_tunnel.py data/dns.csv"""
import csv, math, sys
from collections import Counter, defaultdict


def entropy(s):
    return -sum(c / len(s) * math.log2(c / len(s)) for c in Counter(s).values())


def hunt(rows, min_unique=50, min_len=25, min_entropy=3.5):
    subs = defaultdict(set)
    for r in rows:
        parts = r["query"].split(".")
        subs[r["client"], ".".join(parts[-2:])].add(parts[0])      # সরল: .com.bd-র জন্য public suffix list লাগে
    for (client, domain), s in subs.items():
        avg_len, avg_ent = sum(map(len, s)) / len(s), sum(map(entropy, s)) / len(s)
        if len(s) >= min_unique and avg_len >= min_len and avg_ent >= min_entropy:
            yield client, domain, len(s), avg_len, avg_ent


if __name__ == "__main__":
    print(f"entropy('mail') = {entropy('mail'):.2f}   entropy('a8f3k2zq9x7w') = {entropy('a8f3k2zq9x7w'):.2f}")
    with open(sys.argv[1]) as f:
        for c, d, n, l, e in hunt(csv.DictReader(f)):
            print(f"[HIGH] {c} -> *.{d}: {n} unique names, avg length {l:.0f}, entropy {e:.2f}")
