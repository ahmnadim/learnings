#!/usr/bin/env python3
"""Playbook মাঝপথে মরে গেলে? প্রতিটা ধাপ লেখা থাকে, তাই আবার চালালে বাকিটুকুই হয়, আর একই কাজ দুবার হয় না।
চালান: python3 durable_playbook.py"""
import sqlite3


class EDR:
    """নকল EDR। একই key আবার এলে নতুন কিছু করে না; আসল API-তেও এটা খুঁজুন"""
    def __init__(s): s.calls, s.done = 0, {}
    def isolate(s, host, key):
        s.calls += 1
        if key not in s.done: s.done[key] = host
        return "ok"


class Crash(Exception): pass


def run(db, edr, case, host, crash_at=None, keys=True):
    db.execute("CREATE TABLE IF NOT EXISTS step(c TEXT, name TEXT, result TEXT, PRIMARY KEY(c, name))")
    steps = [("তথ্য আনা", lambda: "খারাপ"), ("isolate", lambda: edr.isolate(host, f"{case}:isolate" if keys else object())), ("ticket", lambda: "INC-7"), ("user-কে জানানো", lambda: "পাঠানো")]
    did = []
    for i, (name, f) in enumerate(steps):
        if db.execute("SELECT 1 FROM step WHERE c=? AND name=?", (case, name)).fetchone(): continue
        r = f(); did.append(name)
        if crash_at == i: raise Crash(name)                       # সবচেয়ে খারাপ মুহূর্ত: কাজ হয়েছে, লেখা হয়নি
        with db: db.execute("INSERT INTO step VALUES(?,?,?)", (case, name, r))
    return did


def story(keys):
    db, edr = sqlite3.connect(":memory:"), EDR()
    try: run(db, edr, "case-1", "pc-11", crash_at=1, keys=keys)
    except Crash as e: first = str(e)
    return first, run(db, edr, "case-1", "pc-11", keys=keys), run(db, edr, "case-1", "pc-11", keys=keys), edr.calls, len(edr.done)


if __name__ == "__main__":
    for k in (False, True):
        first, second, third, calls, real = story(k)
        print(f"{'idempotency key সহ' if k else 'key ছাড়া'}: মরল “{first}”-এর পরে | আবার: {second} | তৃতীয়বার: {third} | ডাকা {calls}, সত্যি isolate {real} বার")
