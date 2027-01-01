#!/usr/bin/env python3
"""API-র কে-কী-পারে পরীক্ষা: প্রতিটা role x object x কাজ চালিয়ে, লেখা নিয়মের সাথে মেলানো।
চালান: python3 authz_matrix.py"""
ORDERS = {1: {"owner": "rina", "total": 900, "paid": False}, 2: {"owner": "karim", "total": 40, "paid": False}}
ROLE = {"rina": "customer", "karim": "customer", "salma": "support", None: "anonymous"}
WHO = ("মালিক", "অন্য customer", "support", "login ছাড়া"); CALLS = ("GET order", "PATCH note", "PATCH paid", "DELETE order")
# নিয়ম আগে লেখা হয়, code দেখে নয়। যা এখানে নেই, তা নিষেধ
ALLOW = {("মালিক", "GET order"), ("মালিক", "PATCH note"), ("support", "GET order")}


def api_bad(user, call, oid, body):
    o = dict(ORDERS[oid])
    if user is None: return 401, None
    if call.startswith("DELETE"): return (200, None) if ROLE[user] == "support" else (403, None)     # support মুছতে পারে? নিয়মে নেই
    if call.startswith("PATCH"): o.update(body)                                                      # যা এলো সব বসাল
    return 200, o                                                                                    # মালিক কি না, কেউ দেখেনি


def api_good(user, call, oid, body):
    o = dict(ORDERS[oid])
    if user is None: return 401, None
    mine = o["owner"] == user
    if call.startswith("GET") and (mine or ROLE[user] == "support"): return 200, o
    if call.startswith("PATCH") and mine and set(body) <= {"note"}: return 200, o | body              # শুধু চেনা ঘর
    return 404 if not mine and ROLE[user] == "customer" else 403, None                                # অন্যের order আছে কি না, সেটাও বলে না


def matrix(api):
    users = dict(zip(WHO, ("rina", "karim", "salma", None))); bad = []
    for who in WHO:
        for call in CALLS:
            body = {"note": "দরজায় রাখুন"} if call.endswith("note") else {"paid": True} if call.endswith("paid") else {}
            code, _ = api(users[who], call, 1, body); ok = code == 200
            if ok != ((who, call) in ALLOW): bad.append((who, call, code))
    return bad


if __name__ == "__main__":
    for name, api in (("api_bad", api_bad), ("api_good", api_good)):
        b = matrix(api); print(f"{name}: {len(WHO) * len(CALLS)}টা পরীক্ষা, নিয়ম ভেঙেছে {len(b)}টা")
        for who, call, code in b: print(f"   ❌ {who:14} {call:13} -> {code}")
