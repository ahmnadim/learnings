#!/usr/bin/env python3
"""একই login, দুইভাবে লেখা: একটা ভাঙা, একটা নিরাপদ। সব কিছু memory-র ভেতরে।
চালান: python3 sqli_demo.py"""
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE users(name TEXT, role TEXT)")
db.executemany("INSERT INTO users VALUES(?, ?)", [("rina", "user"), ("karim", "admin"), ("salma", "user")])


def find_bad(name):
    sql = f"SELECT name, role FROM users WHERE name = '{name}'"       # লেখা আর নির্দেশ মিশে গেল
    return sql, db.execute(sql).fetchall()


def find_good(name):
    sql = "SELECT name, role FROM users WHERE name = ?"               # ? জায়গাটা শুধুই তথ্য
    return sql, db.execute(sql, (name,)).fetchall()


if __name__ == "__main__":
    for text in ("rina", "' OR '1'='1"):
        print(f"input: {text}")
        for label, fn in (("BAD ", find_bad), ("GOOD", find_good)):
            sql, rows = fn(text); print(f"  {label} {sql}\n       -> {rows}")
