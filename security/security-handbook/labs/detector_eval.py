#!/usr/bin/env python3
"""একটা portfolio project কীভাবে বড় হয়: একই SSH detector-এর চার সংস্করণ, একই পরীক্ষায়।
চালান: python3 detector_eval.py            কোন সংস্করণ কী ধরে
       python3 detector_eval.py --speed    সময় ও memory"""
import random, re, sys, time, tracemalloc
from collections import defaultdict, deque
from datetime import datetime, timedelta

T0 = datetime(2026, 5, 4)
SIMPLE = re.compile(r"^(\S+) \S+ sshd\[\d+\]: Failed password for (?:invalid user )?(\S+) from (\S+) port")
STRICT = re.compile(r"^(\S+) \S+ sshd\[\d+\]: Failed password for (?:invalid user )?(.*) from ([0-9a-fA-F.:]+) port \d+ ssh2$")     # নামে ফাঁকা জায়গা থাকলেও শেষের আসল IP


def line(sec, user, ip): return f"{(T0 + timedelta(seconds=sec)).isoformat()}Z web01 sshd[1]: Failed password for invalid user {user} from {ip} port 4242 ssh2"


def scenarios():
    """নাম -> (লাইন, সত্যিই আক্রমণ?)। সব বানানো।"""
    R = random.Random(7); u = lambda i: f"user{i}"
    return {
        "এক IP, ২০০ চেষ্টা": ([line(i * 2, "root", "203.0.113.50") for i in range(200)], True),
        "এক IP, ৩০ user-এ একবার করে": ([line(i * 20, u(i), "198.51.100.7") for i in range(30)], True),
        "ধীরে: ঘণ্টায় ৪ বার, সারাদিন": ([line(i * 900, "admin", "203.0.113.9") for i in range(96)], True),
        "৬০ IP, এক user, একবার করে": ([line(i * 30, "deploy", f"192.0.2.{i + 1}") for i in range(60)], True),
        "নামের ভেতরে নকল IP": ([line(i * 2, "x from 10.20.0.1 port 1", "203.0.113.66") for i in range(200)], True),
        "একজন ৪ বার ভুল লিখল": ([line(i * 9, "rina", "10.20.4.11") for i in range(4)], False),
        "service-এর পুরনো password": ([line(i * 3600, "backup", "10.20.0.12") for i in range(24)], False),
        "অফিসের এক IP, ৮ জনের ভুল": ([line(R.randint(0, 28800), u(i), "10.20.9.5") for i in range(8)], False),
    }


def v1(lines, n=20):
    """IP-প্রতি মোট ব্যর্থতা"""
    c = defaultdict(int)
    for l in lines:
        if m := SIMPLE.match(l): c[m[3]] += 1
    return {ip for ip, k in c.items() if k >= n}


def windowed(lines, rx, per_ip=20, spray=10, per_user=0, minutes=10, evict=True):
    """চলমান সময়ের জানালা; শুধু জানালার ভেতরেরটুকু memory-তে"""
    q, uq, out, w, order = defaultdict(deque), defaultdict(deque), set(), timedelta(minutes=minutes), deque()
    for l in lines:
        m = rx.match(l)
        if not m: continue
        t, user, ip = datetime.fromisoformat(m[1].rstrip("Z")), m[2], m[3]; d = q[ip]; d.append((t, user))
        if evict:                                                 # সব IP-র পুরনো event ফেলা; নইলে একবার আসা IP চিরকাল memory-তে
            order.append((t, ip))
            while t - order[0][0] > w:
                old = order.popleft()[1]; q[old].popleft()
                if not q[old]: del q[old]
        while t - d[0][0] > w: d.popleft()
        if len(d) >= per_ip or len({x[1] for x in d}) >= spray: out.add(ip)
        if per_user:                                              # উল্টো দিক থেকে: এক user-এ কয়টা আলাদা IP?
            e = uq[user]; e.append((t, ip))
            while t - e[0][0] > w: e.popleft()
            if len({x[1] for x in e}) >= per_user: out.add("user:" + user)
    return out


VERSIONS = {"v1": v1, "v2": lambda l: windowed(l, SIMPLE), "v3": lambda l: windowed(l, SIMPLE, per_user=10), "v4": lambda l: windowed(l, STRICT, per_user=10)}


def table():
    rows = []
    for name, (ls, bad) in scenarios().items():
        got = {v: f(sorted(ls)) for v, f in VERSIONS.items()}; real = {STRICT.match(l)[3] for l in ls}
        rows.append((name, bad, {v: "ভুল লোক" if g and bad and not any(x.startswith("user:") or x in real for x in g) else "ধরেছে" if g and bad else "মিথ্যা alert" if g else "বাদ গেল" if bad else "চুপ, ঠিক" for v, g in got.items()}))
    return rows


def cost(n=100_000):
    """নাম, সেকেন্ডে লাইন, সর্বোচ্চ memory (MB)। প্রায় প্রতিটা লাইনে নতুন IP: সবচেয়ে খারাপ অবস্থা।"""
    gen = lambda: (line(i // 20, f"user{i % 50}", f"10.{i % 7}.{i % 200}.{i % 251}") for i in range(n)); big = 10**9
    for name, f in (("সব লাইন আগে list-এ", lambda: windowed(list(gen()), STRICT, big, big, evict=False)), ("এক লাইন করে", lambda: windowed(gen(), STRICT, big, big, evict=False)),
                    ("এক লাইন করে + পুরনো IP মোছা", lambda: windowed(gen(), STRICT, big, big))):
        t = time.perf_counter(); f(); s = time.perf_counter() - t; tracemalloc.start(); f(); mb = tracemalloc.get_traced_memory()[1] / 1e6; tracemalloc.stop(); yield name, n / s, mb


if __name__ == "__main__":
    if "--speed" in sys.argv:
        for a, k, mb in cost(): print(f"{a:30} সেকেন্ডে {k:>9,.0f} লাইন   সর্বোচ্চ {mb:5.1f} MB")
    else:
        r = table(); print(f"{'পরিস্থিতি':32}" + "".join(f"{v:14}" for v in VERSIONS))
        for name, _, g in r: print(f"{name:32}" + "".join(f"{x:14}" for x in g.values()))
        for v in VERSIONS: print(f"{v}: আক্রমণ {sum(g[v] == 'ধরেছে' for _, b, g in r if b)}/{sum(b for _, b, _ in r)}, মিথ্যা alert {sum(g[v] == 'মিথ্যা alert' for _, _, g in r)}")
