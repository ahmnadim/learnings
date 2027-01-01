#!/usr/bin/env python3
"""Vulnerability তালিকাকে কাজের ক্রমে সাজায়: KEV, internet, EPSS, asset-এর দাম মিলিয়ে।
সময়সীমাগুলো উদাহরণ; নিজের প্রতিষ্ঠানের নীতি বসান।
চালান: python3 vuln_priority.py data/vulns.csv data/assets.csv"""
import csv, sys
from collections import Counter


def priority(v, a):
    kev, net, crit = v["kev"] == "1", a["internet_facing"] == "1", int(a["criticality"])
    cvss, epss = float(v["cvss"]), float(v["epss"])
    if kev and net: return 1, "3 days"
    if kev or (net and (cvss >= 9 or epss >= .3)): return 2, "7 days"
    if (net and cvss >= 7) or (crit >= 4 and cvss >= 7): return 3, "30 days"
    return 4, "next patch cycle"


if __name__ == "__main__":
    assets = {a["host"]: a for a in csv.DictReader(open(sys.argv[2]))}
    rows = []
    for v in csv.DictReader(open(sys.argv[1])):
        a = assets[v["host"]]; p, sla = priority(v, a)
        rows.append((p, -float(v["epss"]), v, a, sla))
    rows.sort(key=lambda r: r[:2])
    print("Total:", len(rows), dict(sorted(Counter(f"P{r[0]}" for r in rows).items())), "\n")
    for p, _, v, a, sla in rows[:8]:
        print(f"P{p} {v['host']:9} {v['cve']:14} CVSS {v['cvss']:>4} EPSS {float(v['epss']):.2f} {'KEV' if v['kev'] == '1' else '   '} {sla:17} owner: {a['owner'] or '??? (find one!)'}")
