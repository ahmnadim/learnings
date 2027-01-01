#!/usr/bin/env python3
"""Flow log-এ internal scan আর বড় upload খোঁজে।
চালান: python3 flow_hunts.py data/flows.csv"""
import csv, ipaddress, sys
from collections import defaultdict

INTERNAL = [ipaddress.ip_network(n) for n in ("10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16")]
internal = lambda ip: any(ipaddress.ip_address(ip) in n for n in INTERNAL)


def scans(rows, ports=("22", "445", "3389", "5985"), min_targets=8):
    seen = defaultdict(set)
    for r in rows:
        if r["dport"] in ports and internal(r["src"]) and internal(r["dst"]):
            seen[r["src"], r["dport"]].add(r["dst"])
    return [(s, p, len(d)) for (s, p), d in seen.items() if len(d) >= min_targets]


def uploads(rows, min_bytes=5 * 10**9):
    total = defaultdict(int)
    for r in rows:
        if internal(r["src"]) and not internal(r["dst"]):
            total[r["src"], r["dst"]] += int(r["bytes_out"])
    return sorted(((b, s, d) for (s, d), b in total.items() if b >= min_bytes), reverse=True)


if __name__ == "__main__":
    with open(sys.argv[1]) as f:
        rows = list(csv.DictReader(f))
    for s, p, n in scans(rows):
        print(f"[HIGH] internal scan: {s} -> {n} hosts on port {p}")
    for b, s, d in uploads(rows):
        print(f"[HIGH] large upload:  {s} -> {d}  {b / 1e9:.1f} GB")
