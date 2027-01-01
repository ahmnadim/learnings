#!/usr/bin/env python3
"""Conditional Access-এর মতো নিয়ম, আর তার ফাঁক খোঁজা। সরল মডেল, Microsoft-এর আসল engine নয়।
চালান: python3 ca_policy.py"""
from itertools import product
DIM = {"user": ("staff", "admin", "guest", "breakglass"), "app": ("mail", "admin-portal"), "client": ("browser", "legacy"), "device": ("managed", "unknown")}
# নাম, কোথায় খাটে, বাদ, কী চায়
POLICY = [("সবার MFA", {"user": {"staff", "admin"}}, {}, "mfa"), ("Admin-এর phishing-resistant MFA", {"user": {"admin"}, "app": {"admin-portal"}}, {}, "strong-mfa"),
          ("Admin portal-এ চেনা যন্ত্র", {"app": {"admin-portal"}}, {"user": {"breakglass"}}, "managed")]
FIX = [("পুরনো protocol বন্ধ", {"client": {"legacy"}}, {}, "block"), ("অতিথিরও MFA", {"user": {"guest"}}, {}, "mfa")]


def decide(policies, s):
    """যতগুলো নিয়ম খাটে, সবগুলোর দাবি একসাথে; block সবার আগে"""
    need = {want for _, on, skip, want in policies if all(s[k] in v for k, v in on.items()) and not any(s[k] in v for k, v in skip.items())}
    return "block" if "block" in need or ("managed" in need and s["device"] != "managed") or ("mfa" in need and s["client"] == "legacy") else "+".join(sorted(need - {"managed"})) or "শুধু password"


def gaps(policies): return [s for v in product(*DIM.values()) if decide(policies, s := dict(zip(DIM, v))) == "শুধু password"]


if __name__ == "__main__":
    for name, p in (("এখন", POLICY), ("ঠিক করার পরে", POLICY + FIX)):
        g = gaps(p); print(f"{name}: {len(list(product(*DIM.values())))}টা অবস্থার মধ্যে {len(g)}টায় শুধু password যথেষ্ট")
        for u in DIM["user"]:
            n = [f"{s['app']}/{s['client']}/{s['device']}" for s in g if s["user"] == u]
            if n: print(f"   {u:10} {len(n)}টা, যেমন {n[0]}")
