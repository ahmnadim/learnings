#!/usr/bin/env python3
"""সব lab ঠিক উত্তর দেয় কি না যাচাই করে।  চালান: python3 -m unittest -v test_labs"""
import csv, json, unittest
from pathlib import Path
import beacon_hunter, dns_tunnel, flow_hunts, jwt_demo, make_data, mini_sigma, password_hash, query, sqli_demo, ssh_bruteforce, vuln_priority, web_log

D, HERE = Path(__file__).parent / "data", Path(__file__).parent
rows = lambda n: list(csv.DictReader(open(D / n)))


class Labs(unittest.TestCase):
    def test_ssh(self):
        attacks, ok = ssh_bruteforce.analyze(open(D / "auth.log"))
        self.assertEqual([(a[0], a[3]) for a in attacks], [("203.0.113.50", "BRUTE FORCE"), ("198.51.100.7", "SPRAYING")])
        self.assertEqual([(s[1], s[2]) for s in ok], [("203.0.113.50", "deploy")])

    def test_ssh_ignores_one_typo(self):
        line = "2026-05-04T09:00:00Z web01 sshd[1]: Failed password for rina from 10.20.4.11 port 5 ssh2"
        self.assertEqual(ssh_bruteforce.analyze([line]), ([], []))

    def test_beacon(self):
        rare = {(r[2], r[3]) for r in beacon_hunter.hunt(rows("flows.csv")) if r[0] == 1}
        self.assertIn(("10.20.4.31", "203.0.113.77"), rare)

    def test_flows(self):
        f = rows("flows.csv")
        self.assertEqual(flow_hunts.scans(f), [("10.20.4.31", "445", 14)])
        self.assertEqual([u[1:] for u in flow_hunts.uploads(f)], [("10.20.0.12", "203.0.113.99")])

    def test_dns(self): self.assertEqual([h[1] for h in dns_tunnel.hunt(rows("dns.csv"))], ["evil-tunnel.example"])

    def test_web(self):
        hits, nf, _ = web_log.analyze(open(D / "access.log"))
        self.assertEqual(len(hits), 4); self.assertEqual(nf.most_common(1)[0][0], "198.51.100.24")

    def test_every_rule_fires_and_benign_is_quiet(self):
        rules = mini_sigma.load_rules(HERE / "rules")
        ev = [json.loads(l) for n in ("windows.jsonl", "cloudtrail.jsonl") for l in open(D / n)]
        for r in rules: self.assertTrue(any(mini_sigma.matches(r, e) for e in ev), r["title"])
        benign = [e for e in ev if "chrome.exe" in str(e.get("Image")) or "inventory.ps1" in str(e.get("CommandLine")) or e.get("eventName") == "DescribeInstances"]
        self.assertTrue(benign)
        for r in rules:
            for e in benign: self.assertFalse(mini_sigma.matches(r, e), r["title"])

    def test_vuln(self):
        a = {x["host"]: x for x in rows("assets.csv")}
        p = {v["cve"]: vuln_priority.priority(v, a[v["host"]])[0] for v in rows("vulns.csv")}
        self.assertEqual((p["CVE-0000-1001"], p["CVE-0000-1003"]), (1, 4))   # 7.5 আগে, 9.8 পরে!

    def test_sqli(self):
        self.assertEqual(len(sqli_demo.find_bad("' OR '1'='1")[1]), 3); self.assertEqual(sqli_demo.find_good("' OR '1'='1")[1], [])

    def test_query(self):
        r = query.run("SELECT ip, COUNT(DISTINCT user) u FROM auth WHERE result='Failed' GROUP BY ip HAVING u >= 15")[1]
        self.assertEqual(r, [("198.51.100.7", 30)])

    def test_password(self):
        s, h = password_hash.make("x"); self.assertTrue(password_hash.check("x", s, h)); self.assertFalse(password_hash.check("y", s, h))

    def test_jwt(self):
        t = jwt_demo.issue({"sub": "a", "aud": "x", "exp": 1})
        with self.assertRaises(ValueError): jwt_demo.read_good(t, "x")


if __name__ == "__main__": unittest.main()
