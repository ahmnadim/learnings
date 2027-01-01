#!/usr/bin/env python3
"""ছোট SCA scanner: sshd config পড়ে নম্বর দেয়। চালান: python3 mini_sca.py configs/60-hardening.conf"""
import sys

DEFAULT = {"permitrootlogin": "prohibit-password", "passwordauthentication": "yes", "maxauthtries": "6", "x11forwarding": "no", "permitemptypasswords": "no", "clientaliveinterval": "0", "allowtcpforwarding": "yes"}
CHECKS = [("Root সরাসরি ঢুকতে পারে না", "permitrootlogin", lambda v: v == "no"), ("Password login বন্ধ", "passwordauthentication", lambda v: v == "no"), ("চেষ্টা সর্বোচ্চ ৪", "maxauthtries", lambda v: int(v) <= 4),
          ("X11 বন্ধ", "x11forwarding", lambda v: v == "no"), ("খালি password নয়", "permitemptypasswords", lambda v: v == "no"), ("অলস session কাটে", "clientaliveinterval", lambda v: v != "0")]


def effective(text):
    conf = {}
    for l in text.splitlines():
        p = l.split("#")[0].split(None, 1)
        if len(p) == 2: conf.setdefault(p[0].lower(), p[1].strip().lower())     # sshd-তে প্রথমটা জেতে
    return {**DEFAULT, **conf}


def check(text): c = effective(text); return [(n, k, c[k], f(c[k])) for n, k, f in CHECKS]


if __name__ == "__main__":
    r = check(open(sys.argv[1]).read() if len(sys.argv) > 1 else "")
    for n, k, v, ok in r: print(f"{'PASS' if ok else 'FAIL'}  {n}  ({k} = {v})")
    print(f"নম্বর: {sum(x[3] for x in r)}/{len(r)}")
