#!/usr/bin/env python3
"""Sigma rule কীভাবে কাজ করে তা বোঝার ছোট engine (শেখার জন্য, production-এর জন্য নয়)।
সমর্থন: field মিল, * wildcard, |contains |startswith |endswith |all, একাধিক selection, and/or/not।
লাগবে: PyYAML (pip install pyyaml)
চালান: python3 mini_sigma.py rules data/windows.jsonl data/cloudtrail.jsonl"""
import json, re, sys
from pathlib import Path
import yaml


def get(event, path):
    for k in path.split("."):                          # userIdentity.userName-এর মতো ভেতরের ঘর
        event = event.get(k) if isinstance(event, dict) else None
    return event


def one(value, want, mods):
    if want is None: return value is None
    if value is None: return False
    v, w = str(value).lower(), str(want).lower()       # Sigma সাধারণত ছোট-বড় হাতের পার্থক্য করে না
    if "contains" in mods: return w in v
    if "startswith" in mods: return v.startswith(w)
    if "endswith" in mods: return v.endswith(w)
    return re.fullmatch(".*".join(map(re.escape, w.split("*"))), v) is not None


def selection(event, sel):
    if isinstance(sel, list): return any(selection(event, s) for s in sel)
    for key, want in sel.items():                      # এক selection-এর ভেতরে সব শর্ত AND
        field, *mods = key.split("|")
        wants = want if isinstance(want, list) else [want]
        test = all if "all" in mods else any           # তালিকা মানে OR, |all দিলে AND
        if not test(one(get(event, field), w, mods) for w in wants): return False
    return True


def matches(rule, event):
    src = rule.get("logsource", {})
    is_cloud = "eventName" in event
    if (src.get("product") == "aws") != is_cloud: return False
    if src.get("category") == "process_creation" and event.get("EventID") != 1: return False
    if src.get("service") == "security" and event.get("Channel") != "Security": return False
    det = dict(rule["detection"]); cond = det.pop("condition")
    vals = {name: selection(event, sel) for name, sel in det.items()}
    tokens = re.findall(r"\(|\)|[\w*]+", cond)         # শুধু চেনা শব্দ; eval-এ বাইরের code ঢোকে না
    expr = [t if t in ("and", "or", "not", "(", ")") else str(vals[t]) for t in tokens]
    return eval(" ".join(expr), {"__builtins__": {}})


def load_rules(folder):
    return [yaml.safe_load(p.read_text()) for p in sorted(Path(folder).glob("*.yml"))]


if __name__ == "__main__":
    rules = load_rules(sys.argv[1])
    events = [json.loads(l) for f in sys.argv[2:] for l in open(f)]
    print(f"{len(rules)} rules, {len(events)} events\n")
    for r in rules:
        for e in events:
            if matches(r, e):
                who = e.get("User") or e.get("SubjectUserName") or get(e, "userIdentity.userName") or e.get("TargetUserName")
                print(f"[{r['level'].upper():8}] {e.get('@timestamp') or e.get('eventTime')}  {r['title']}  ({e.get('Computer', 'aws')}, {who})")
