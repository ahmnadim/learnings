#!/usr/bin/env python3
"""একবারের coupon, একসাথে ২০টা অনুরোধ: "আগে দেখো, পরে করো" কেন ভাঙে, আর database দিয়ে কীভাবে সারে।
চালান: python3 race_demo.py"""
import sqlite3, tempfile, threading, time
from pathlib import Path


def check_then_act(db):
    if db.execute("SELECT used FROM coupon WHERE code='EID50'").fetchone()[0]: return False
    time.sleep(.005)                                                     # আসল জীবনে: payment API, অন্য query
    db.execute("UPDATE coupon SET used=1 WHERE code='EID50'"); return True


def atomic(db): return db.execute("UPDATE coupon SET used=1 WHERE code='EID50' AND used=0").rowcount == 1


def run(redeem, n=20):
    with tempfile.TemporaryDirectory() as d:
        f = Path(d) / "shop.db"; c = sqlite3.connect(f); c.executescript("CREATE TABLE coupon(code TEXT PRIMARY KEY, used INT); INSERT INTO coupon VALUES('EID50', 0);"); c.close()
        ok, go = [], threading.Barrier(n)
        def one():
            db = sqlite3.connect(f, timeout=10, isolation_level=None); go.wait(); ok.append(redeem(db)); db.close()
        t = [threading.Thread(target=one) for _ in range(n)]; [x.start() for x in t]; [x.join() for x in t]; return sum(ok)


if __name__ == "__main__":
    a, b = run(check_then_act), run(atomic); print(f"আগে দেখো, পরে করো: {a} জন ছাড় পেল{'  <-- ১ হওয়ার কথা' if a > 1 else ''}"); print(f"এক ধাপে UPDATE:    {b} জন ছাড় পেল")
