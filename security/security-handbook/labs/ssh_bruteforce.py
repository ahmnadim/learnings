#!/usr/bin/env python3
"""SSH log থেকে brute force, spraying আর 'ব্যর্থতার পরে সফল' login খোঁজে।
চালান: python3 ssh_bruteforce.py data/auth.log"""
import re, sys
from collections import defaultdict

LINE = re.compile(r"^(\S+) \S+ sshd\[\d+\]: (Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+) port")


def analyze(lines, threshold=10):
    fails, users, success = defaultdict(int), defaultdict(set), []
    for line in lines:
        m = LINE.match(line)
        if not m:
            continue                                   # অচেনা লাইন: চুপচাপ বাদ
        ts, result, user, ip = m.groups()
        if result == "Failed":
            fails[ip] += 1
            users[ip].add(user)
        elif fails[ip] >= threshold:                   # আগে অনেক ব্যর্থতা, এখন সফল!
            success.append((ts, ip, user, fails[ip]))
    out = []
    for ip, n in sorted(fails.items(), key=lambda x: -x[1]):
        if n < threshold:
            continue
        per_user = n / len(users[ip])
        out.append((ip, n, len(users[ip]), "SPRAYING" if per_user < 3 else "BRUTE FORCE"))
    return out, success


if __name__ == "__main__":
    with open(sys.argv[1]) as f:
        attacks, success = analyze(f)
    print(f"{'IP':16} {'fails':>6} {'users':>6}  type")
    for ip, n, u, kind in attacks:
        print(f"{ip:16} {n:6} {u:6}  {kind}")
    for ts, ip, user, n in success:
        print(f"\n[CRITICAL] {ts} {ip} logged in as '{user}' after {n} failures")
