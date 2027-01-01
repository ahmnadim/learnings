#!/usr/bin/env python3
"""একটা detection-এর তিন সংস্করণকে নম্বর দেওয়া: precision, recall, আর দিনে কয়টা মিথ্যা alert।
চালান: python3 rule_quality.py"""
from mini_sigma import matches

OFFICE = "C:\\Program Files\\Microsoft Office\\WINWORD.EXE"; PS = "C:\\Windows\\System32\\WindowsPowerShell\\v1.0\\powershell.exe"
ev = lambda parent, image, cmd, bad: ({"EventID": 1, "ParentImage": parent, "Image": image, "CommandLine": cmd}, bad)
EVENTS = [ev(OFFICE, PS, "powershell.exe -w hidden -enc UABSAEEA", True), ev(OFFICE, "C:\\Windows\\System32\\cmd.exe", "cmd.exe /c whoami", True),
          ev(OFFICE, "C:\\Windows\\System32\\wscript.exe", "wscript.exe a.vbs", True), ev("C:\\Windows\\explorer.exe", PS, "powershell.exe -EncodedCommand UABSAEEA", True)]
EVENTS += [ev("C:\\Program Files\\ManagementAgent\\agent.exe", PS, "powershell.exe -enc UwBDAEMATQA=", False)] * 40           # বৈধ management tool
EVENTS += [ev("C:\\Windows\\explorer.exe", PS, "powershell.exe -File C:\\IT\\inventory.ps1", False)] * 300
EVENTS += [ev(OFFICE, "C:\\Windows\\splwow64.exe", "splwow64.exe 12288", False)] * 120                                        # Office থেকে print
EVENTS += [ev("C:\\Windows\\explorer.exe", "C:\\Program Files\\Google\\Chrome\\chrome.exe", "chrome.exe", False)] * 4000

enc = {"Image|endswith": "\\powershell.exe", "CommandLine|contains": [" -enc", " -EncodedCommand"]}
agent = {"ParentImage|startswith": "C:\\Program Files\\ManagementAgent\\"}
child = {"ParentImage|endswith": ["\\WINWORD.EXE", "\\EXCEL.EXE"], "Image|endswith": ["\\powershell.exe", "\\cmd.exe", "\\wscript.exe", "\\mshta.exe"]}
V = {"v1: powershell মানেই alert": {"a": {"Image|endswith": "\\powershell.exe"}, "condition": "a"},
     "v2: encoded": {"a": enc, "condition": "a"},
     "v3: encoded, agent বাদ": {"a": enc, "f": agent, "condition": "a and not f"},
     "v4: v3 বা Office থেকে shell": {"a": enc, "f": agent, "o": child, "condition": "(a and not f) or o"}}


def grade(det):
    rule = {"logsource": {"product": "windows", "category": "process_creation"}, "detection": det}
    hit = [(matches(rule, e), bad) for e, bad in EVENTS]
    tp, fp, fn = sum(h and b for h, b in hit), sum(h and not b for h, b in hit), sum(b and not h for h, b in hit)
    return tp, fp, fn, tp / (tp + fp) if tp + fp else 0, tp / (tp + fn)


if __name__ == "__main__":
    print(f"{'সংস্করণ':34} ধরেছে মিথ্যা বাদ  precision recall")
    for n, d in V.items(): tp, fp, fn, p, r = grade(d); print(f"{n:34} {tp:5} {fp:6} {fn:3}  {p:8.0%} {r:6.0%}")
