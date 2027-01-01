#!/usr/bin/env python3
"""Practice-এর জন্য নকল log বানায়। সব নাম, IP আর ঘটনা বানানো।
একই seed, তাই সবার computer-এ একই file তৈরি হয়।
চালান: python3 make_data.py"""
import csv, json, random
from datetime import datetime, timedelta, timezone
from pathlib import Path

R = random.Random(42)
OUT = Path(__file__).parent / "data"
DAY = datetime(2026, 5, 4, tzinfo=timezone.utc)          # সোমবার
iso = lambda t: t.strftime("%Y-%m-%dT%H:%M:%SZ")


def auth_log():
    """Linux SSH log: স্বাভাবিক login + brute force + spraying।"""
    rows = []
    add = lambda t, msg: rows.append((t, f"{iso(t)} web01 sshd[{R.randint(900, 9999)}]: {msg}"))
    for h in range(8, 18):                                # অফিসের সময়ে স্বাভাবিক login
        for u, ip in (("rina", "10.20.4.11"), ("karim", "10.20.4.12")):
            t = DAY + timedelta(hours=h, minutes=R.randint(0, 59), seconds=R.randint(0, 59))
            if R.random() < .15:
                add(t - timedelta(seconds=9), f"Failed password for {u} from {ip} port {R.randint(40000, 60000)} ssh2")
            add(t, f"Accepted publickey for {u} from {ip} port {R.randint(40000, 60000)} ssh2")
    t = DAY + timedelta(hours=2, minutes=11)              # brute force, শেষে সফল
    for i in range(240):
        t += timedelta(seconds=R.choice((1, 1, 2)))
        who = R.choice(("invalid user admin", "invalid user test", "root", "deploy"))
        add(t, f"Failed password for {who} from 203.0.113.50 port {R.randint(40000, 60000)} ssh2")
    add(t + timedelta(seconds=3), "Accepted password for deploy from 203.0.113.50 port 51514 ssh2")
    t = DAY + timedelta(hours=3)                          # spraying: অনেক user, একবার করে
    for i in range(30):
        t += timedelta(seconds=40)
        add(t, f"Failed password for invalid user user{i:02d} from 198.51.100.7 port {R.randint(40000, 60000)} ssh2")
    rows.sort(key=lambda r: r[0])
    (OUT / "auth.log").write_text("\n".join(r[1] for r in rows) + "\n")


def access_log():
    """Web server log (combined format)।"""
    rows, pages = [], ["/", "/products", "/product?id=7", "/cart", "/search?q=shoes", "/login", "/assets/app.js"]
    ua = '"Mozilla/5.0 (X11; Linux x86_64)"'
    def add(t, ip, req, code, size, agent=ua):
        rows.append((t, f'{ip} - - [{t.strftime("%d/%b/%Y:%H:%M:%S +0000")}] "{req} HTTP/1.1" {code} {size} "-" {agent}'))
    for _ in range(600):
        t = DAY + timedelta(seconds=R.randint(8 * 3600, 20 * 3600))
        add(t, f"192.0.2.{R.randint(1, 80)}", "GET " + R.choice(pages), R.choices((200, 304, 404), (90, 8, 2))[0], R.randint(900, 9000))
    t = DAY + timedelta(hours=13, minutes=40)
    for i in range(150):                                  # লুকানো পাতা খোঁজা
        add(t + timedelta(seconds=i // 3), "198.51.100.24", f"GET /{R.choice(('admin', 'backup', 'old', 'test', 'wp-login.php', '.env', '.git/config'))}{i if i % 4 else ''}", 404, 153, '"gobuster/3.6"')
    t += timedelta(minutes=4)
    for q, code, size in (("1'", 500, 612), ("1'%20OR%20'1'='1", 200, 4210), ("1'%20UNION%20SELECT%20null,null--", 500, 612),
                          ("1'%20UNION%20SELECT%20email,password_hash%20FROM%20users--", 200, 184320)):
        t += timedelta(seconds=25)
        add(t, "198.51.100.24", f"GET /product?id={q}", code, size, '"sqlmap/1.8"')
    add(t + timedelta(seconds=9), "198.51.100.24", "GET /download?f=../../../../etc/passwd", 403, 162)
    rows.sort(key=lambda r: r[0])
    (OUT / "access.log").write_text("\n".join(r[1] for r in rows) + "\n")


def flows():
    """Network flow: browsing, update, beacon, internal scan, exfiltration।"""
    rows = []
    add = lambda t, s, d, p, o, i: rows.append((iso(t), s, d, p, "tcp", o, i))
    hosts = [f"10.20.4.{i}" for i in (11, 12, 21, 31, 41)]
    for h in hosts:                                       # মানুষের browsing: এলোমেলো
        for _ in range(220):
            add(DAY + timedelta(seconds=R.randint(8 * 3600, 18 * 3600)), h, f"192.0.2.{R.randint(100, 180)}", 443, R.randint(400, 9000), R.randint(2000, 900000))
        t = DAY + timedelta(seconds=R.randint(0, 900))    # বৈধ update check: নিয়মিত, কিন্তু সব host করে
        while t < DAY + timedelta(days=1):
            add(t, h, "192.0.2.10", 443, 620, 410); t += timedelta(seconds=900)
    t = DAY + timedelta(hours=10, minutes=10)             # C2 beacon: ~৩০০ সেকেন্ড, সামান্য jitter
    while t < DAY + timedelta(days=1):
        add(t, "10.20.4.31", "203.0.113.77", 443, R.randint(508, 522), R.randint(190, 204)); t += timedelta(seconds=300 + R.randint(-20, 20))
    t = DAY + timedelta(hours=20, minutes=15)             # port 445 দিয়ে internal scan
    for i in range(14):
        add(t + timedelta(seconds=i * 12), "10.20.4.31", f"10.20.0.{10 + i}", 445, 320, 180)
    for i in range(22):                                   # exfiltration: ২২ বার ~১ GB
        add(DAY + timedelta(hours=21, minutes=30 + i), "10.20.0.12", "203.0.113.99", 443, R.randint(950, 1050) * 10**6, 90000)
    for h in ("10.20.0.12",):
        for _ in range(40):
            add(DAY + timedelta(seconds=R.randint(0, 86399)), h, "192.0.2.10", 443, R.randint(2, 9) * 10**5, 5000)
    rows.sort()
    with open(OUT / "flows.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow("time src dst dport proto bytes_out bytes_in".split()); w.writerows(rows)


def dns():
    rows = []
    names = ["www.example.com", "mail.example.com", "cdn.example.net", "update.example.org", "chat.example.net"]
    for _ in range(900):
        rows.append((iso(DAY + timedelta(seconds=R.randint(0, 86399))), f"10.20.4.{R.choice((11, 12, 21, 31, 41))}", R.choice(names), "A", "NOERROR"))
    t = DAY + timedelta(hours=15)
    for i in range(180):                                  # DNS tunneling
        sub = "".join(R.choices("abcdefghijklmnopqrstuvwxyz234567", k=48))
        rows.append((iso(t + timedelta(seconds=i * 2)), "10.20.4.41", f"{sub}.t.evil-tunnel.example", "TXT", "NOERROR"))
    rows.sort()
    with open(OUT / "dns.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow("time client query type rcode".split()); w.writerows(rows)


def windows():
    """Windows Security + Sysmon event (সরল করা JSON)।"""
    ev = []
    def add(h, m, s=0, **k): ev.append({"@timestamp": iso(DAY + timedelta(hours=h, minutes=m, seconds=s)), **k})
    proc = lambda h, m, img, parent, cmd, user="DEMOCORP\\salma", host="ACC-PC-09": add(h, m, R.randint(0, 59), Channel="Sysmon", EventID=1, Computer=host, User=user, Image=img, ParentImage=parent, CommandLine=cmd)
    W, S = "C:\\Windows\\", "C:\\Windows\\System32\\"
    for h in range(9, 17):
        proc(h, R.randint(0, 59), "C:\\Program Files\\Google\\Chrome\\chrome.exe", W + "explorer.exe", "chrome.exe")
        proc(h, R.randint(0, 59), "C:\\Program Files\\Microsoft Office\\EXCEL.EXE", W + "explorer.exe", "EXCEL.EXE report.xlsx", "DEMOCORP\\rina", "HR-PC-07")
        proc(h, R.randint(0, 59), S + "WindowsPowerShell\\v1.0\\powershell.exe", S + "svchost.exe", "powershell.exe -File C:\\IT\\inventory.ps1", "NT AUTHORITY\\SYSTEM", "HR-PC-07")
    proc(10, 5, "C:\\Program Files\\Microsoft Office\\WINWORD.EXE", "C:\\Program Files\\Microsoft Office\\OUTLOOK.EXE", "WINWORD.EXE invoice.docm")
    proc(10, 7, S + "WindowsPowerShell\\v1.0\\powershell.exe", "C:\\Program Files\\Microsoft Office\\WINWORD.EXE", "powershell.exe -nop -w hidden -enc UABSAEEAQwBUAEkAQwBFAA==")
    proc(10, 8, S + "schtasks.exe", S + "WindowsPowerShell\\v1.0\\powershell.exe", "schtasks.exe /create /sc minute /mo 30 /tn Updater /tr C:\\Users\\Public\\u.exe")
    for i in range(3): add(9, 2, i * 4, Channel="Security", EventID=4625, Computer="DC01", TargetUserName="karim", IpAddress="10.20.4.12", LogonType=3)
    add(20, 40, Channel="Security", EventID=4624, Computer="FS01", TargetUserName="svc_backup", IpAddress="10.20.4.31", LogonType=3)
    add(20, 44, Channel="Security", EventID=4720, Computer="DC01", TargetUserName="helpdesk2", SubjectUserName="svc_backup")
    add(20, 45, Channel="Security", EventID=4728, Computer="DC01", TargetUserName="Domain Admins", MemberName="helpdesk2", SubjectUserName="svc_backup")
    proc(21, 10, "C:\\Users\\Public\\7z.exe", S + "cmd.exe", "7z.exe a -p C:\\Users\\Public\\d.7z D:\\Shares\\Customers", "DEMOCORP\\svc_backup", "FS01")
    add(22, 5, Channel="Security", EventID=1102, Computer="FS01", SubjectUserName="svc_backup")
    ev.sort(key=lambda e: e["@timestamp"])
    (OUT / "windows.jsonl").write_text("\n".join(json.dumps(e) for e in ev) + "\n")


def cloudtrail():
    ev = []
    def add(h, m, name, src, user, ip, mfa="true", **k):
        ev.append({"eventTime": iso(DAY + timedelta(hours=h, minutes=m)), "eventName": name, "eventSource": src + ".amazonaws.com", "awsRegion": "ap-southeast-1",
                   "sourceIPAddress": ip, "userIdentity": {"type": "IAMUser", "userName": user}, "additionalEventData": {"MFAUsed": "Yes" if mfa == "true" else "No"}, **k})
    for h in range(9, 18): add(h, R.randint(0, 59), "DescribeInstances", "ec2", "rina", "192.0.2.44")
    add(9, 1, "ConsoleLogin", "signin", "rina", "192.0.2.44", responseElements={"ConsoleLogin": "Success"})
    add(23, 2, "ConsoleLogin", "signin", "old-contractor", "203.0.113.50", "false", responseElements={"ConsoleLogin": "Success"})
    add(23, 4, "ListBuckets", "s3", "old-contractor", "203.0.113.50", "false")
    add(23, 5, "CreateAccessKey", "iam", "old-contractor", "203.0.113.50", "false", requestParameters={"userName": "backup-admin"})
    add(23, 7, "StopLogging", "cloudtrail", "old-contractor", "203.0.113.50", "false", requestParameters={"name": "main-trail"})
    add(23, 9, "AuthorizeSecurityGroupIngress", "ec2", "old-contractor", "203.0.113.50", "false", requestParameters={"groupId": "sg-0example", "cidrIp": "0.0.0.0/0", "fromPort": 22})
    ev.sort(key=lambda e: e["eventTime"])
    (OUT / "cloudtrail.jsonl").write_text("\n".join(json.dumps(e) for e in ev) + "\n")


def vulns():
    """CVE নম্বরগুলো ইচ্ছে করে নকল (CVE-0000-…), যেন আসলের সাথে না মেলে।"""
    assets = [("vpn01", 5, 1, "IT Ops"), ("web01", 4, 1, "Web team"), ("db01", 5, 0, "DBA"), ("hr-pc-07", 2, 0, "IT Ops"), ("test03", 1, 0, "QA"), ("print01", 1, 0, "")]
    with open(OUT / "assets.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow("host criticality internet_facing owner".split()); w.writerows(assets)
    rows = [("vpn01", "CVE-0000-1001", 7.5, .93, 1), ("web01", "CVE-0000-1002", 9.8, .41, 0), ("test03", "CVE-0000-1003", 9.8, .02, 0),
            ("db01", "CVE-0000-1004", 8.1, .12, 0), ("hr-pc-07", "CVE-0000-1005", 7.8, .71, 1), ("print01", "CVE-0000-1006", 5.3, .01, 0)]
    for i in range(54):
        a = R.choice(assets)[0]; rows.append((a, f"CVE-0000-{2000 + i}", round(R.uniform(2.5, 8.9), 1), round(R.random() ** 6 * .3, 3), 0))
    with open(OUT / "vulns.csv", "w", newline="") as f:
        w = csv.writer(f); w.writerow("host cve cvss epss kev".split()); w.writerows(rows)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    for fn in (auth_log, access_log, flows, dns, windows, cloudtrail, vulns): fn()
    for p in sorted(x for x in OUT.iterdir() if x.suffix != ".pcap"): print(f"{p.name:18} {sum(1 for _ in open(p)):6} lines")
