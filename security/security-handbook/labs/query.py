#!/usr/bin/env python3
"""Lab-এর log-এ SQL দিয়ে query চালানোর ছোট SIEM। কিছু install লাগে না।
চালান: python3 query.py "SELECT src, COUNT(*) AS n FROM flows GROUP BY src ORDER BY n DESC"
Table: auth(time,result,user,ip)  flows(time,src,dst,dport,proto,bytes_out,bytes_in)
       dns(time,client,query,type,rcode)  win(time,host,event_id,user,parent,image,cmd,ip)
       vulns(host,cve,cvss,epss,kev)  assets(host,criticality,internet_facing,owner)"""
import csv, json, re, sqlite3, sys
from pathlib import Path

D = Path(__file__).parent / "data"
SSH = re.compile(r"^(\S+) \S+ sshd\[\d+\]: (Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+) port")


def num(x):
    try: return float(x) if "." in x and x.count(".") == 1 else int(x)
    except ValueError: return x


def load():
    db = sqlite3.connect(":memory:")
    def table(name, cols, rows):
        db.execute(f"CREATE TABLE {name} ({','.join(cols)})")
        db.executemany(f"INSERT INTO {name} VALUES ({','.join('?' * len(cols))})", rows)
    table("auth", ["time", "result", "user", "ip"], [m.groups() for m in map(SSH.match, open(D / "auth.log")) if m])
    for name in ("flows", "dns", "vulns", "assets"):
        r = csv.reader(open(D / f"{name}.csv")); table(name, next(r), [[num(x) for x in row] for row in r])
    ev = [json.loads(l) for l in open(D / "windows.jsonl")]
    table("win", ["time", "host", "event_id", "user", "parent", "image", "cmd", "ip"],
          [(e["@timestamp"], e["Computer"], e["EventID"], e.get("User") or e.get("TargetUserName") or e.get("SubjectUserName"),
            e.get("ParentImage"), e.get("Image"), e.get("CommandLine"), e.get("IpAddress")) for e in ev])
    return db


def run(sql):
    c = load().execute(sql); return [d[0] for d in c.description], c.fetchall()


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    head, rows = run(sys.argv[1])
    w = [min(60, max(len(str(x)) for x in col)) for col in zip(head, *rows)]
    for r in [head, ["-" * n for n in w], *rows[:50]]: print("  ".join(str(x)[:n].ljust(n) for x, n in zip(r, w)).rstrip())
    print(f"({len(rows)} rows)")
