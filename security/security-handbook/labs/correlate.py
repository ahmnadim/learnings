#!/usr/bin/env python3
"""আলাদা alert থেকে একটা incident: একই entity, কাছাকাছি সময়, ঝুঁকির নম্বর যোগ। চালান: python3 correlate.py"""
import json
from datetime import datetime, timedelta
from pathlib import Path
import mini_sigma

D, POINTS = Path(__file__).parent, {"low": 10, "medium": 25, "high": 50, "critical": 80}


def name(x): return x.split("\\")[-1].lower()


def alerts():
    rules = mini_sigma.load_rules(D / "rules")
    for f in ("windows.jsonl", "cloudtrail.jsonl"):
        for l in open(D / "data" / f):
            e = json.loads(l)
            for r in rules:
                if mini_sigma.matches(r, e):
                    who = e.get("User") or e.get("SubjectUserName") or (e.get("userIdentity") or {}).get("userName") or e.get("userIdentity.userName") or "?"
                    yield {"t": datetime.fromisoformat((e.get("@timestamp") or e["eventTime"]).replace("Z", "+00:00")), "title": r["title"], "level": r["level"], "user": name(who), "tactics": [x[7:] for x in r["tags"] if not x[7:8] == "t" or not x[8:9].isdigit()]}


def incidents(al, gap=timedelta(hours=4)):
    out = []
    for a in sorted(al, key=lambda a: a["t"]):
        i = next((i for i in out if i["user"] == a["user"] and a["t"] - i["last"] <= gap), None)
        if not i: i = {"user": a["user"], "first": a["t"], "alerts": [], "seen": set(), "risk": 0, "tactics": []}; out.append(i)
        i["last"] = a["t"]; i["alerts"].append(a)
        if a["title"] not in i["seen"]: i["seen"].add(a["title"]); i["risk"] += POINTS[a["level"]]        # একই alert বারবার নম্বর বাড়ায় না
        i["tactics"] += [t for t in a["tactics"] if t not in i["tactics"]]
    return sorted(out, key=lambda i: -i["risk"])


if __name__ == "__main__":
    al = list(alerts()); inc = incidents(al); print(f"{len(al)} alert -> {len(inc)} incident\n")
    for i in inc: print(f"risk {i['risk']:3}  {i['user']:15} {i['first']:%H:%M}-{i['last']:%H:%M}  {' > '.join(i['tactics'])}\n" + "\n".join(f"          {a['t']:%H:%M}  {a['title']}" for a in i["alerts"]))
