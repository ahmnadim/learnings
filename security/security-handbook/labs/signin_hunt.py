#!/usr/bin/env python3
"""Entra-র মতো sign-in আর audit log থেকে account দখল খোঁজা। সব data বানানো, ঘরের নাম সরল করা।
চালান: python3 signin_hunt.py"""
from datetime import datetime as D
from math import asin, cos, radians, sin, sqrt
T = lambda s: D.fromisoformat("2026-05-04T" + s)
CITY = {"Dhaka": (23.8, 90.4), "Chattogram": (22.3, 91.8), "Amsterdam": (52.4, 4.9)}
SIGNIN = [dict(t=T("08:55"), user="rina", city="Dhaka", device="pc-11", session="s1", mfa="এখন দিল"), dict(t=T("09:30"), user="rina", city="Amsterdam", device=None, session="s1", mfa="token-এ আগে থেকে"),
          dict(t=T("09:00"), user="karim", city="Dhaka", device="pc-12", session="s2", mfa="এখন দিল"), dict(t=T("13:10"), user="karim", city="Chattogram", device="pc-12", session="s3", mfa="এখন দিল"),
          dict(t=T("10:00"), user="salma", city="Dhaka", device="pc-13", session="s4", mfa="এখন দিল"), dict(t=T("10:20"), user="salma", city="Amsterdam", device="pc-13", session="s4", mfa="token-এ আগে থেকে")]
AUDIT = [(T("09:34"), "rina", "নতুন MFA phone"), (T("09:36"), "rina", "inbox rule: invoice -> Archive"), (T("11:00"), "karim", "নতুন MFA phone")]


def km(a, b):
    (p, l), (q, m) = (map(radians, CITY[x]) for x in (a, b)); return 12742 * asin(sqrt(sin((q - p) / 2) ** 2 + cos(p) * cos(q) * sin((m - l) / 2) ** 2))


def hunt():
    out = []
    for u in dict.fromkeys(s["user"] for s in SIGNIN):
        ev = sorted((s for s in SIGNIN if s["user"] == u), key=lambda s: s["t"]); score, why, t0 = 0, [], None
        for a, b in zip(ev, ev[1:]):
            h = (b["t"] - a["t"]).total_seconds() / 3600; v = km(a["city"], b["city"]) / h
            if v > 1000: score += 30; why.append(f"{v:,.0f} km/ঘণ্টা"); t0 = b["t"]
            if a["session"] == b["session"] and a["device"] != b["device"]: score += 40; why.append("একই session, অন্য যন্ত্র"); t0 = b["t"]
        if t0:
            for t, who, what in AUDIT:
                if who == u and 0 <= (t - t0).total_seconds() <= 3600: score += 20; why.append(what)
        out.append((score, u, why))
    return sorted(out, reverse=True)


if __name__ == "__main__":
    for s, u, why in hunt(): print(f"{s:>3} {u:6} {'; '.join(why) or 'স্বাভাবিক'}")
