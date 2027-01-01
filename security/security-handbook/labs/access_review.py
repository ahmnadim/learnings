#!/usr/bin/env python3
"""GRC-র সবচেয়ে সাধারণ প্রমাণ: কার access থাকার কথা নয়, তবু আছে? HR তালিকা বনাম account তালিকা।
চালান: python3 access_review.py"""
from datetime import date
TODAY = date(2026, 5, 4)
HR = {"rina": ("finance", None), "karim": ("it", None), "salma": ("it", None), "tuhin": ("sales", date(2026, 4, 1))}            # দল, চাকরি ছাড়ার দিন
ACCOUNTS = [dict(user="rina", roles={"finance-app", "db-admin"}, mfa=True, last=date(2026, 5, 3)), dict(user="karim", roles={"domain-admin"}, mfa=False, last=date(2026, 5, 4)),
            dict(user="salma", roles={"helpdesk"}, mfa=True, last=date(2026, 5, 2)), dict(user="tuhin", roles={"crm"}, mfa=True, last=date(2026, 4, 20)),
            dict(user="svc-report", roles={"db-read"}, mfa=False, last=date(2025, 9, 1))]
ADMIN = {"domain-admin": {"it"}, "db-admin": {"it"}}                     # কোন ক্ষমতা কোন দলের
SERVICE_OWNER = {}                                                        # service account -> মালিক


def review():
    out = []
    for a in ACCOUNTS:
        u, hr = a["user"], HR.get(a["user"])
        if hr is None:
            if u not in SERVICE_OWNER: out.append(("উঁচু", u, "কোনো মালিক নেই"))
        elif hr[1] and hr[1] < TODAY: out.append(("জরুরি" if a["last"] > hr[1] else "উঁচু", u, f"চাকরি ছেড়েছে {hr[1]}, account চালু" + (f", তার পরেও ব্যবহার {a['last']}" if a["last"] > hr[1] else "")))
        for r in a["roles"] & ADMIN.keys():
            if hr and hr[0] not in ADMIN[r]: out.append(("উঁচু", u, f"{hr[0]} দলের হাতে {r}"))
            if not a["mfa"]: out.append(("জরুরি", u, f"{r}, কিন্তু MFA নেই"))
        if (TODAY - a["last"]).days > 90: out.append(("মাঝারি", u, f"{(TODAY - a['last']).days} দিন অব্যবহৃত"))
    return sorted(out, key=lambda x: ("জরুরি", "উঁচু", "মাঝারি").index(x[0]))


if __name__ == "__main__":
    r = review()
    for sev, u, why in r: print(f"{sev:7} {u:11} {why}")
    print(f"{len(ACCOUNTS)}টা account, {len({u for _, u, _ in r})}টায় সমস্যা")
