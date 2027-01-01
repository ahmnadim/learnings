#!/usr/bin/env python3
"""BloodHound-এর মূল ভাবনা: কে কোথায় যেতে পারে তার graph, আর কোন দাগ কাটলে সবচেয়ে লাভ। চালান: python3 attack_path.py"""
from collections import deque

EDGES = [("salma", "ACC-PC-09", "AdminTo"), ("rina", "ACC-PC-11", "AdminTo"), ("HelpDesk", "ACC-PC-09", "AdminTo"), ("HelpDesk", "ACC-PC-11", "AdminTo"),
         ("HelpDesk", "FS01", "AdminTo"), ("karim", "HelpDesk", "MemberOf"), ("ACC-PC-09", "karim", "HasSession"), ("ACC-PC-11", "karim", "HasSession"),
         ("FS01", "svc_backup", "HasSession"), ("svc_backup", "Domain Admins", "MemberOf"), ("rina", "FS01", "AdminTo"), ("intern", "ACC-PC-11", "AdminTo")]
USERS, GOAL = ["salma", "rina", "karim", "intern"], "Domain Admins"


def path(edges, start, goal=GOAL):
    q, seen = deque([[start]]), {start}
    while q:
        p = q.popleft()
        if p[-1] == goal: return p
        for a, b, _ in edges:
            if a == p[-1] and b not in seen: seen.add(b); q.append(p + [b])


def exposed(edges): return [u for u in USERS if path(edges, u)]


if __name__ == "__main__":
    kind = {(a, b): k for a, b, k in EDGES}; p = path(EDGES, "salma")
    print("salma" + "".join(f" -[{kind[a, b]}]-> {b}" for a, b in zip(p, p[1:])))
    print("Domain Admin হতে পারে:", exposed(EDGES), "\n\nএকটা দাগ কাটলে কয়জন বাকি থাকে:")
    for e in sorted(EDGES, key=lambda e: len(exposed([x for x in EDGES if x != e]))): print(f"  {len(exposed([x for x in EDGES if x != e]))}  {e[0]} -[{e[2]}]-> {e[1]}")
