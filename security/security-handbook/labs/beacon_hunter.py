#!/usr/bin/env python3
"""Flow log-এ ঘড়ি ধরা যোগাযোগ (beacon) খোঁজে।
ভাবনা: পরপর দুই যোগাযোগের মাঝের সময় যত সমান, CV তত শূন্যের কাছে।
CV (coefficient of variation) = standard deviation / mean
চালান: python3 beacon_hunter.py data/flows.csv"""
import csv, sys
from collections import defaultdict
from datetime import datetime
from statistics import mean, pstdev


def hunt(rows, min_count=20, max_cv=0.2):
    times, clients = defaultdict(list), defaultdict(set)
    for r in rows:
        times[r["src"], r["dst"], r["dport"]].append(datetime.fromisoformat(r["time"].replace("Z", "+00:00")).timestamp())
        clients[r["dst"]].add(r["src"])
    found = []
    for (src, dst, port), t in times.items():
        if len(t) < min_count:
            continue
        t.sort()
        gaps = [b - a for a, b in zip(t, t[1:])]
        cv = pstdev(gaps) / mean(gaps) if mean(gaps) else 9
        if cv <= max_cv:
            found.append((len(clients[dst]), cv, src, dst, port, len(t), mean(gaps)))
    return sorted(found)                               # যেখানে কম client যায়, সেটা আগে


if __name__ == "__main__":
    with open(sys.argv[1]) as f:
        res = hunt(csv.DictReader(f))
    print(f"{'src':12} {'dst':14} {'port':>4} {'count':>5} {'every':>7} {'CV':>5}  clients")
    for n, cv, src, dst, port, cnt, gap in res:
        print(f"{src:12} {dst:14} {port:>4} {cnt:5} {gap:6.0f}s {cv:5.2f}  {n}{'  <-- only this host!' if n == 1 else ''}")
