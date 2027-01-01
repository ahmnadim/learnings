#!/usr/bin/env python3
"""কাগজে কে admin, আর আসলে কে? দলের ভেতরে দল, আর "বদলানোর ক্ষমতা" ধরে পথ খোঁজা।
চালান: python3 effective_access.py"""
from collections import deque
MEMBER = {"rina": ["finance"], "karim": ["helpdesk"], "nila": ["helpdesk"], "salma": ["server-admins"], "svc-deploy": ["ci"], "helpdesk": ["laptop-admins"], "server-admins": ["it-all"], "it-all": ["server-admins"],   # ইচ্ছে করে চক্র
          "tuhin": ["domain-admins"]}
# কে কাকে বদলাতে পারে: password reset, দলে যোগ, server-এ code চালানো
CONTROL = {"helpdesk": [("password reset", "svc-backup")], "svc-backup": [("backup থেকে পড়া", "dc01")], "ci": [("code চালানো", "deploy01")], "deploy01": [("দলে যোগ", "domain-admins")], "dc01": [("সব", "domain-admins")]}


def paths(target="domain-admins"):
    out = {}
    for who in MEMBER:
        if who in {g for gs in MEMBER.values() for g in gs}: continue          # দল নয়, শুধু মানুষ ও service
        q, seen = deque([(who, [who])]), {who}
        while q:
            x, p = q.popleft()
            if x == target: out[who] = p; break
            for how, y in [("সদস্য", g) for g in MEMBER.get(x, [])] + CONTROL.get(x, []):
                if y not in seen: seen.add(y); q.append((y, p + [f"--{how}-->", y]))
    return out


def choke(ps):
    """কোন একটা সম্পর্ক কাটলে সবচেয়ে বেশি পথ বন্ধ হয়"""
    edges = {}
    for who, p in ps.items():
        for i in range(0, len(p) - 2, 2): edges.setdefault((p[i], p[i + 1], p[i + 2]), set()).add(who)
    return sorted(((len(w), " ".join(e)) for e, w in edges.items()), reverse=True)


if __name__ == "__main__":
    ps = paths(); listed = [u for u, gs in MEMBER.items() if "domain-admins" in gs]
    print("তালিকায় admin:", listed, "| আসলে পৌঁছাতে পারে:", sorted(ps))
    for p in ps.values(): print("  ", " ".join(p))
    c = choke(ps); print("একটা কাটলে সবচেয়ে বেশি পথ বন্ধ:"); [print(f"   {n} জন: {e}") for n, e in c if n == c[0][0]]
