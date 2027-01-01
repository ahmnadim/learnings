#!/usr/bin/env python3
"""ফাঁদ: এমন নকল account, file আর key, যা কোনো সৎ মানুষ কখনো ছোঁবে না। ছুঁলেই alert।
চালান: python3 canary.py"""
import hashlib, hmac
KEY = b"lab-only"


def token(place):
    """কোথায় রাখা হয়েছে সেটা token থেকেই বোঝা যায়; আলাদা তালিকা চুরি হলেও নতুন token বানানো যায় না"""
    return f"{place}-{hmac.new(KEY, place.encode(), hashlib.sha256).hexdigest()[:10]}"


def owner(tok):
    place = tok.rpartition("-")[0]
    return place if hmac.compare_digest(token(place).encode(), tok.encode()) else None


DECOYS = {"svc-backup-old": "AD-তে রাখা নকল service account", "passwords-2024.xlsx": "file server-এ নকল file", token("wiki"): "wiki-র পাতায় নকল key", token("laptop-rina"): "রিনার laptop-এ নকল key"}
LOG = ["09:01 logon user=rina host=pc-11", "09:02 open user=karim file=budget.xlsx", "09:40 logon user=svc-backup-old host=pc-11",
       "09:41 open user=rina file=passwords-2024.xlsx", f"09:44 api key={token('laptop-rina')} ip=203.0.113.50", "09:50 logon user=salma host=pc-12"]


def hits(log): return [(l, why) for l in log for d, why in DECOYS.items() if d in l]


if __name__ == "__main__":
    for l, why in hits(LOG): print("🚨", l, "\n     ", why)
    print(f"{len(LOG)}টা event, {len(hits(LOG))}টা alert"); print("token কোথাকার:", owner(token("laptop-rina")), "| বানানো token:", owner("wiki-0000000000"))
