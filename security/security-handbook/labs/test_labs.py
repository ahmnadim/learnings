#!/usr/bin/env python3
"""সব lab ঠিক উত্তর দেয় কি না যাচাই করে।  চালান: python3 -m unittest -v test_labs"""
import csv, http.client, json, shutil, subprocess, threading, unittest, warnings
from pathlib import Path
from urllib.parse import quote, urlencode
import agent_gate, attack_path, correlate, crypto_lab, file_triage, mini_dlp, mini_ids, mini_sca, mini_waf, packet_decode, risk_sim, vuln_shop
import api_inventory, ct_log, durable_playbook, effective_access, signin_hunt
import access_review, authz_matrix, ca_policy, canary, jit_access, playbook, privacy_lab, restore_point
import access_check, carve, detector_eval, iam_eval, log_pipeline, mini_sast, oauth_flow, pod_gate, proc_triage, race_demo, repo_check, rule_quality, tls_hello, workflow_lint
import beacon_hunter, dns_tunnel, flow_hunts, jwt_demo, make_data, mini_sigma, password_hash, query, sqli_demo, ssh_bruteforce, vuln_priority, web_log

D, HERE = Path(__file__).parent / "data", Path(__file__).parent
rows = lambda n: list(csv.DictReader(open(D / n)))



def setUpModule(): warnings.simplefilter("ignore", ResourceWarning)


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


    def test_risk(self):
        now, after = [risk_sim.summary(risk_sim.simulate(f, 10, 200, 4000)) for f in (.25, .1)]; self.assertGreater(now["avg"], after["avg"])

    def test_packet_decode(self):
        d = [packet_decode.decode(*p) for p in packet_decode.packets(D / "capture.pcap")]
        self.assertEqual(len(d), 28); self.assertEqual(d[2]["flags"], ["SYN"]); self.assertTrue(any(b"password=" in x["data"] for x in d))

    def test_crypto(self): a = crypto_lab.dh(23, 5, 6, 15); self.assertEqual(a, (8, 19, 2, 2))

    def test_attack_path(self):
        self.assertEqual(attack_path.path(attack_path.EDGES, "salma")[-1], "Domain Admins")
        self.assertEqual(attack_path.exposed([e for e in attack_path.EDGES if e[:2] != ("FS01", "svc_backup")]), [])

    def test_triage(self):
        import os
        self.assertEqual(file_triage.triage(b"MZ" + os.urandom(4000))["type"], "Windows program"); self.assertGreater(file_triage.entropy(os.urandom(4000)), 7.2); self.assertEqual(file_triage.triage(b"hello")["hints"], {})

    def test_waf(self):
        for bad in ("1%2527%2520UNION%2520SELECT%2520x", "..%252f..%252fetc/passwd"): self.assertGreaterEqual(mini_waf.score(bad)[0], 5)
        for ok in ("O'Brien", "blue shirt", "how to select a union rep"): self.assertLess(mini_waf.score(ok)[0], 5)

    def test_ids(self):
        s = mini_ids.CASES["টুকরো করে"]; self.assertFalse(mini_ids.per_packet(s)); self.assertIn(mini_ids.SIG, mini_ids.reassemble(s))

    def test_dlp(self): self.assertEqual(mini_dlp.scan("Visa 4111 1111 1111 1111"), [("1111", "high")]); self.assertEqual(mini_dlp.scan("no 4111111111111112"), [])

    def test_sca(self): self.assertTrue(all(r[3] for r in mini_sca.check(open(HERE / "configs/60-hardening.conf").read()))); self.assertFalse(all(r[3] for r in mini_sca.check("")))

    def test_correlate(self): self.assertEqual([(i["user"], len(i["alerts"])) for i in correlate.incidents(correlate.alerts())], [("svc_backup", 4), ("old-contractor", 3), ("salma", 3)])

    def test_agent(self): self.assertEqual(agent_gate.run(2, False)[0][2], "allow"); self.assertTrue(agent_gate.run(2, True)[0][2].startswith("deny"))


class ShopTest(unittest.TestCase):
    """একই আক্রমণ দুই দোকানে: দুর্বলটায় সফল, সারানোটায় ব্যর্থ।"""
    def setUp(self):
        self.s = {}
        for safe in (False, True):
            self.s[safe] = vuln_shop.serve(0, safe); threading.Thread(target=self.s[safe].serve_forever, daemon=True).start()

    def tearDown(self): [(s.shutdown(), s.server_close()) for s in self.s.values()]

    def ask(self, safe, path, form=None, cookie=""):
        c = http.client.HTTPConnection("127.0.0.1", self.s[safe].server_port, timeout=5)
        c.request("POST" if form is not None else "GET", path, urlencode(form) if form is not None else None, {"Cookie": cookie})
        r = c.getresponse(); b = r.read().decode(); self.cookie = (r.getheader("Set-Cookie") or "").split(";")[0]; c.close(); return r.status, b

    def both(self, path, needle, form=None, login=None):
        out = []
        for safe in (False, True):
            k = ""
            if login: self.ask(safe, "/login", {"user": login[0], "password": login[1]}); k = self.cookie
            out.append(needle in self.ask(safe, path, form, k)[1])
        self.assertEqual(out, [True, False], path)

    def test_sqli_union(self): self.both("/search?q=" + quote("zzz' UNION SELECT name, password FROM users -- "), "Admin-lab-pass")
    def test_sqli_login(self): self.both("/login", "স্বাগতম admin", {"user": "admin' -- ", "password": "x"})
    def test_xss(self): self.both("/search?q=" + quote("<script>alert(1)</script>"), "<script>alert")
    def test_idor(self): self.both("/invoice?id=102", "karim", login=("rina", "Rina-lab-pass"))
    def test_traversal(self): self.both("/file?name=../vuln_shop.py", "vuln_shop")
    def test_ssrf(self): self.both("/fetch?url=" + quote(f"http://127.0.0.1:{self.s[False].server_port}/internal"), "db_password")
    def test_csrf(self): self.both("/change-email", "x@evil.example", {"email": "x@evil.example"}, ("rina", "Rina-lab-pass"))
    def test_normal_use_still_works(self):
        for safe in (False, True):
            self.assertIn("blue shirt", self.ask(safe, "/search?q=shirt")[1]); self.assertEqual(self.ask(safe, "/login", {"user": "rina", "password": "Rina-lab-pass"})[0], 200)
            self.assertIn("rina", self.ask(safe, "/invoice?id=101", cookie=self.cookie)[1])

    def test_csrf_token_in_bangla_is_refused_not_crash(self):
        self.ask(True, "/login", {"user": "rina", "password": "Rina-lab-pass"}); self.assertEqual(self.ask(True, "/change-email", {"email": "x", "csrf": "ভুল"}, self.cookie)[0], 403)


class EngineerLabs(unittest.TestCase):
    @unittest.skipUnless(Path("/proc/self/exe").exists(), "Linux লাগে")
    def test_proc(self):
        i, r, same = proc_triage.demo(); self.assertEqual(len(r), 2); self.assertTrue(same)
        base = {"exe": "/usr/bin/sleep", "cmd": "sleep 5"}; self.assertEqual(proc_triage.reasons(base), [])
        self.assertTrue(proc_triage.reasons(base | {"cmd": "[kworker/0:1]"})); self.assertEqual(proc_triage.reasons({"exe": "", "cmd": ""}), [])

    def test_windows_access(self): self.assertEqual([access_check.check(t, a, w)[0] for _, t, a, w in access_check.CASES], [True, False, False, True, False, True, False, True])
    def test_low_integrity_cannot_write(self): self.assertFalse(access_check.check({"groups": {"Users"}, "level": "low"}, access_check.parse("D:(A;;F;;;BU)"), ["write"])[0])

    def test_ja4(self):
        self.assertEqual(tls_hello.h12("002f,0035,009c,009d,1301,1302,1303,c013,c014,c02b,c02c,c02f,c030,cca8,cca9"), "8daaf6152771")     # FoxIO-র প্রকাশিত উদাহরণ
        a, b = (tls_hello.parse(tls_hello.hello(sni=s)) for s in ("a.example", "b.example")); self.assertEqual((a["sni"], b["sni"]), ("a.example", "b.example")); self.assertEqual(tls_hello.ja4(a), tls_hello.ja4(b))

    def test_pipeline(self):
        import contextlib, io
        with contextlib.redirect_stdout(io.StringIO()): self.assertEqual([log_pipeline.demo(s) for s in (False, True)], [(13, 10), (10, 10)])

    def test_rule_quality(self):
        g = [rule_quality.grade(d) for d in rule_quality.V.values()]; self.assertEqual(g[0][:3], (2, 340, 2)); self.assertEqual(g[-1][:3], (4, 0, 0))

    def test_carve(self):
        d, known = carve.demo(); r = [(known.get(carve.sha(x)), ok) for _, x, ok in carve.carve(d.raw)]; self.assertEqual(r, [("a.png", True), (None, False)])

    def test_oauth(self): r = [x[1][:3] for x in oauth_flow.tries()]; self.assertEqual((r[0], set(r[1:]), len(r)), ("চলল"[:3], {"আটকাল"[:3]}, 8))
    def test_iam(self): self.assertEqual([c[1][0] for c in iam_eval.CASES], ["ALLOW", "DENY", "DENY", "DENY", "DENY", "DENY", "ALLOW", "DENY"])

    def test_pod(self):
        g = lambda f: [len(pod_gate.check(p)) for _, p in pod_gate.pods((HERE / "configs" / f).read_text())]; self.assertEqual(g("k8s-secure-pod.yaml"), [0]); self.assertEqual(g("k8s-bad-pod.yaml"), [10])
        p = next(pod_gate.pods((HERE / "configs/k8s-secure-pod.yaml").read_text()))[1]; p["spec"]["initContainers"] = [{"name": "init", "image": "x"}]; self.assertTrue(pod_gate.check(p))

    def test_workflow(self):
        g = lambda f: [x[0] for x in workflow_lint.lint((HERE / "configs" / f).read_text())]; self.assertEqual(g("workflow-bad.yml").count("critical"), 2); self.assertNotIn("high", g("security-pipeline.yml"))

    def test_sast(self):
        got = {(f, c) for _, f, c, _ in mini_sast.scan((HERE / "vuln_shop.py").read_text(), ["q"])}
        for want in (("p_search", "CWE-89"), ("p_search", "CWE-79"), ("p_file", "CWE-22"), ("p_fetch", "CWE-918")): self.assertIn(want, got)
        self.assertFalse([x for x in got if x[0] == "p_invoice"])                                     # IDOR ধরতে পারে না: এটাই সীমা
        self.assertEqual(mini_sast.scan("def f(q):\n c.execute('SELECT ?', (q,))\n n=int(q)\n eval(n)", ["q"]), [])

    def test_race(self): self.assertEqual(race_demo.run(race_demo.atomic), 1); self.assertGreater(race_demo.run(race_demo.check_then_act), 1)


class CareerLabs(unittest.TestCase):
    def test_detector_versions(self):
        r = detector_eval.table(); score = lambda v: (sum(g[v] == "ধরেছে" for *_, g in r), sum(g[v] == "মিথ্যা alert" for *_, g in r))
        self.assertEqual([score(v) for v in detector_eval.VERSIONS], [(3, 1), (2, 0), (3, 0), (4, 0)])

    def test_evicting_old_ips_changes_memory_not_answers(self):
        for ls, _ in detector_eval.scenarios().values(): self.assertEqual(*(detector_eval.windowed(sorted(ls), detector_eval.STRICT, per_user=10, evict=e) for e in (False, True)))
        mb = [m for *_, m in detector_eval.cost(20_000)]; self.assertLess(mb[2], mb[1])

    def test_repo_check_finds_secret_removed_later(self):
        r = repo_check.demo(); self.assertTrue(any(not ok and "ইতিহাসে আছে" in m for ok, m in r)); self.assertIn((True, "README আছে"), r); self.assertFalse(any("not-real" in m for _, m in r))

class ProgramLabs(unittest.TestCase):
    """Access, API, GRC, privacy, SOAR, recovery"""
    def test_authz_matrix(self): self.assertEqual((len(authz_matrix.matrix(authz_matrix.api_bad)), authz_matrix.matrix(authz_matrix.api_good)), (7, []))

    def test_jit_access(self):
        b = jit_access.Broker({"salma", "karim"}); self.assertTrue(b.request(0, "rina", "db", "CHG-1", "salma"))
        self.assertTrue(b.allowed(59, "rina", "db")); self.assertFalse(b.allowed(60, "rina", "db")); self.assertFalse(b.allowed(1, "rina", "other"))
        for a in (("tuhin", "db", "", "salma"), ("karim", "db", "CHG-2", "karim"), ("tuhin", "db", "CHG-3", "rina"), ("tuhin", "db", "CHG-4", "salma", 480)): self.assertFalse(b.request(1, *a))

    def test_restore_point(self):
        pts = restore_point.backups(24, 30 * 24, 60 * 24); self.assertEqual(restore_point.choose(pts, 40 * 24, 60 * 24, True)[0], 39 * 24)
        self.assertIsNone(restore_point.choose(pts, 40 * 24, 60 * 24, False)[0]); self.assertIsNone(restore_point.choose(restore_point.backups(24, 7 * 24, 60 * 24), 40 * 24, 60 * 24, True)[0])

    def test_playbook_limits(self):
        A = lambda h: dict(host=h, ip="203.0.113.50", score=95, rule="c2"); p = playbook.Playbook()
        self.assertEqual(p.run(0, A("dc01")), "অনুমোদন চাই"); r = [p.run(1, A(f"pc-{i}")) for i in range(5)]; self.assertEqual(sum("আলাদা" in x for x in r), playbook.MAX_PER_HOUR)
        def down(_): raise TimeoutError
        self.assertEqual(playbook.Playbook(down).run(0, A("pc-9")), "মানুষ দেখবে")

    def test_canary(self):
        self.assertEqual(len(canary.hits(canary.LOG)), 3); self.assertEqual(canary.owner(canary.token("wiki")), "wiki"); self.assertIsNone(canary.owner("wiki-0000000000"))

    def test_privacy(self):
        p = privacy_lab; self.assertEqual((p.k(p.ROWS, p.raw), p.k(p.suppress(p.ROWS, p.decade, 3), p.decade)), (1, 3))
        self.assertEqual(p.crack(p.hashlib.sha256(b"017000042").hexdigest()), "017000042"); self.assertIsNone(p.crack("0" * 64))

    def test_access_review(self):
        r = access_review.review(); self.assertNotIn("salma", {u for _, u, _ in r}); self.assertEqual({u for s, u, _ in r if s == "জরুরি"}, {"karim", "tuhin"})

    def test_ca_policy(self):
        c = ca_policy; self.assertEqual({g["user"] for g in c.gaps(c.POLICY + c.FIX)}, {"breakglass"}); self.assertGreater(len(c.gaps(c.POLICY)), len(c.gaps(c.POLICY + c.FIX)))

    @unittest.skipUnless(shutil.which("openssl") and shutil.which("bash"), "openssl লাগে")
    def test_mini_ca(self):
        o = subprocess.run(["bash", str(HERE / "mini_ca.sh")], capture_output=True, text=True).stdout.splitlines(); self.assertEqual(len(o), 5); self.assertTrue(o[0].endswith("OK")); self.assertTrue(all("error" in l for l in o[1:]))

class DeeperProgramLabs(unittest.TestCase):
    """“গভীরে” অংশের lab: certificate log, access-এর পথ, API তালিকা, sign-in, টেকসই playbook"""
    def test_ct_log(self):
        for n in (1, 2, 3, 7, 8, 9, 100):
            ds = [str(i).encode() for i in range(n)]; top = ct_log.root(ds)
            for i in range(n): self.assertTrue(ct_log.verify(ds[i], ct_log.proof(i, ds), top)); self.assertFalse(ct_log.verify(b"x", ct_log.proof(i, ds), top))
        self.assertEqual(ct_log.root([b"", b"\0"]).hex(), "fac54203e7cc696cf0dfcb42c92a1d9dbaf70ad9e621f4bd8d98662f00e3c125")     # Google-এর CT পরীক্ষার পরিচিত মান

    def test_effective_access(self):
        p = effective_access.paths(); self.assertEqual(set(p), {"karim", "nila", "svc-deploy", "tuhin"}); self.assertEqual(effective_access.choke(p)[0][0], 2)

    def test_api_inventory(self):
        s, dead = api_inventory.compare(); self.assertEqual({k[1] for k, *_ in s}, {"/v1/orders/{id}", "/v2/users/{id}", "/v2/internal/export"}); self.assertEqual(dead, [("DELETE", "/v2/sessions/{id}")])

    def test_signin_hunt(self): self.assertEqual([(u, s) for s, u, _ in signin_hunt.hunt()], [("rina", 110), ("salma", 30), ("karim", 0)])

    def test_durable_playbook(self):
        (_, again, third, calls, real), bad = durable_playbook.story(True), durable_playbook.story(False)
        self.assertEqual((again[0], third, calls, real), ("isolate", [], 2, 1)); self.assertEqual(bad[4], 2)

if __name__ == "__main__": unittest.main()
