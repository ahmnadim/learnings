#!/usr/bin/env python3
"""Windows কীভাবে ঠিক করে "খোলা যাবে কি না": SID, ACE আর integrity level। (মূল নিয়মের সরল রূপ)
চালান: python3 access_check.py"""
import re

SID = {"SY": "SYSTEM", "BA": "Administrators", "BU": "Users", "AU": "Authenticated Users", "WD": "Everyone"}
RIGHTS = {"R": {"read"}, "W": {"write"}, "X": {"execute"}, "D": {"delete"}, "F": {"read", "write", "execute", "delete", "change-permission"}}
LEVEL = {"low": 1, "medium": 2, "high": 3, "system": 4}


def parse(sddl):
    """D:(D;;W;;;Interns)(A;;F;;;BA) -> [(allow/deny, কোন অধিকার, কে)]; আসল SDDL-এ অধিকার FA, GR বা 0x1200a9-এর মতো"""
    out = []
    for body in re.findall(r"\(([^)]*)\)", sddl):
        kind, _, rights, _, _, who = body.split(";"); out.append(("deny" if kind == "D" else "allow", set().union(*(RIGHTS[c] for c in rights)), SID.get(who, who)))
    return out


def check(token, acl, want, label="medium"):
    want = set(want)
    if want & {"write", "delete"} and LEVEL[token["level"]] < LEVEL[label]: return False, "integrity level কম: লেখা যাবে না (no write-up)"
    if acl is None: return True, "DACL-ই নেই (NULL): সবাই সব পারে!"
    left = set(want)
    for n, (kind, rights, who) in enumerate(acl, 1):                     # ওপর থেকে নিচে, ক্রমটাই নিয়ম
        if who not in token["groups"]: continue
        if who in token.get("deny_only", ()) and kind == "allow": continue   # UAC: admin group শুধু "না"-এর জন্য গোনা হয়
        if kind == "deny" and rights & left: return False, f"ACE {n}: {who} deny"
        if kind == "allow": left -= rights
        if not left: return True, f"ACE {n}: {who} পর্যন্ত এসে সব মিলল"
    return False, "কোনো ACE বাকিটা দেয়নি: " + ", ".join(sorted(left))


SALMA = {"groups": {"salma", "Users", "Everyone"}, "level": "medium"}
KARIM = {"groups": {"karim", "Administrators", "Users", "Everyone"}, "deny_only": {"Administrators"}, "level": "medium"}   # admin, কিন্তু সাধারণভাবে খোলা
KARIM_UP = {"groups": {"karim", "Administrators", "Users", "Everyone"}, "level": "high"}                                # "Run as administrator"
ACL = parse("D:(A;;F;;;SY)(A;;F;;;BA)(A;;RX;;;BU)")

CASES = [("salma পড়ে", SALMA, ACL, ["read"]), ("salma লেখে", SALMA, ACL, ["write"]), ("karim লেখে, সাধারণ", KARIM, ACL, ["write"]), ("karim লেখে, elevated", KARIM_UP, ACL, ["write"]),
         ("খালি DACL", KARIM_UP, [], ["read"]), ("NULL DACL", SALMA, None, ["write"]),
         ("deny আগে", SALMA, parse("D:(D;;W;;;salma)(A;;F;;;BU)"), ["write"]), ("deny পরে (ভুল ক্রম)", SALMA, parse("D:(A;;F;;;BU)(D;;W;;;salma)"), ["write"])]

if __name__ == "__main__":
    for name, tok, acl, want in CASES:
        ok, why = check(tok, acl, want); print(f"{'হ্যাঁ' if ok else 'না':6} {name:24} {why}")
