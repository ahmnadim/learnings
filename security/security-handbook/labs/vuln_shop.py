#!/usr/bin/env python3
"""ইচ্ছে করে দুর্বল দোকান: SQLi, XSS, IDOR, path traversal, SSRF, CSRF। শুধু 127.0.0.1-এ চলে।
চালান:  python3 vuln_shop.py          দুর্বল, port 8081
        python3 vuln_shop.py --safe   একই দোকান, সারানো"""
import html, ipaddress, secrets, socket, sqlite3, sys, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

FILES = Path(__file__).parent / "templates"


def make_db():
    db = sqlite3.connect(":memory:", check_same_thread=False)
    db.executescript("""CREATE TABLE products(name, price); INSERT INTO products VALUES('blue shirt',500),('red shirt',550),('mug',200);
      CREATE TABLE users(id INTEGER, name, password); INSERT INTO users VALUES(1,'rina','Rina-lab-pass'),(2,'karim','Karim-lab-pass'),(9,'admin','Admin-lab-pass');
      CREATE TABLE invoices(id INTEGER, user_id INTEGER, text); INSERT INTO invoices VALUES(101,1,'rina: 2 blue shirt'),(102,2,'karim: 1 mug, ঠিকানা: গোপন');""")
    return db


class Shop(BaseHTTPRequestHandler):
    safe = False

    def send(self, code, body, **headers):
        b = body.encode(); self.send_response(code); self.send_header("Content-Type", "text/html; charset=utf-8"); self.send_header("Content-Length", str(len(b)))
        if self.safe: self.send_header("Content-Security-Policy", "default-src 'self'"); self.send_header("X-Content-Type-Options", "nosniff")
        for k, v in headers.items(): self.send_header(k.replace("_", "-"), v)
        self.end_headers(); self.wfile.write(b)

    def me(self):
        c = dict(x.strip().split("=", 1) for x in (self.headers.get("Cookie") or "").split(";") if "=" in x); return self.server.sessions.get(c.get("sid"))

    def route(self, form):
        u = urlsplit(self.path); q = {k: v[0] for k, v in parse_qs(u.query).items()} | form; db = self.server.db
        try:
            f = getattr(self, "p_" + u.path.strip("/").replace("-", "_"), None); return f(db, q) if f else self.send(404, "নেই")
        except (sqlite3.Error, KeyError, ValueError, OSError) as e:
            return self.send(500, "কিছু একটা ভুল হয়েছে" if self.safe else f"{type(e).__name__}: {e}")       # দুর্বলটায় error ফাঁস

    def do_GET(self): self.route({})
    def do_POST(self): self.route({k: v[0] for k, v in parse_qs(self.rfile.read(int(self.headers.get("Content-Length") or 0)).decode()).items()})
    def log_message(self, *a): pass

    def p_search(self, db, q):
        if self.safe: rows = db.execute("SELECT name, price FROM products WHERE name LIKE ?", (f"%{q['q']}%",)).fetchall(); shown = html.escape(q["q"])
        else: rows = db.execute(f"SELECT name, price FROM products WHERE name LIKE '%{q['q']}%'").fetchall(); shown = q["q"]
        self.send(200, f"<p>খুঁজলেন: {shown}</p>" + "".join(f"<li>{n}: {p}</li>" for n, p in rows))

    def p_login(self, db, q):
        if self.safe: r = db.execute("SELECT id, name FROM users WHERE name=? AND password=?", (q["user"], q["password"])).fetchone()
        else: r = db.execute(f"SELECT id, name FROM users WHERE name='{q['user']}' AND password='{q['password']}'").fetchone()
        if not r: return self.send(401, "ভুল")
        sid = secrets.token_urlsafe(24); self.server.sessions[sid] = {"id": r[0], "name": r[1], "csrf": secrets.token_urlsafe(16), "email": r[1] + "@shop.example"}
        self.send(200, f"স্বাগতম {r[1]}", Set_Cookie=f"sid={sid}" + ("; HttpOnly; SameSite=Lax" if self.safe else ""))

    def p_invoice(self, db, q):
        me = self.me()
        if not me: return self.send(401, "login করুন")
        r = db.execute("SELECT user_id, text FROM invoices WHERE id=?", (int(q["id"]),)).fetchone()
        if not r or (self.safe and r[0] != me["id"]): return self.send(404, "নেই")                       # 403 নয়: আছে কি না তাও বলি না
        self.send(200, r[1])

    def p_file(self, db, q):
        p = FILES / q["name"]
        if self.safe:
            p = p.resolve()
            if FILES.resolve() not in p.parents: return self.send(404, "নেই")
        self.send(200, html.escape(p.read_text()[:400]))

    def p_fetch(self, db, q):
        if self.safe:
            h = urlsplit(q["url"]); ip = ipaddress.ip_address(socket.gethostbyname(h.hostname or ""))
            if h.scheme != "https" or not ip.is_global: return self.send(400, "এই ঠিকানা অনুমোদিত নয়")
            return self.send(200, "অনুমোদিত (এই lab-এ বাইরে যাওয়া বন্ধ)")
        h = urlsplit(q["url"])
        if h.hostname not in ("127.0.0.1", "localhost"): return self.send(400, "lab শুধু নিজের যন্ত্রে")
        self.send(200, urllib.request.urlopen(q["url"], timeout=3).read().decode())

    def p_internal(self, db, q):                                                                          # "ভেতরের" পাতা: শুধু localhost-কে বিশ্বাস করে
        self.send(200, "INTERNAL: db_password=lab-only-secret" if self.client_address[0] == "127.0.0.1" and "python" in (self.headers.get("User-Agent") or "").lower() else "নিষেধ")

    def p_change_email(self, db, q):
        me = self.me()
        if not me or self.command != "POST": return self.send(401, "login করুন")
        if self.safe and not secrets.compare_digest(q.get("csrf", "").encode(), me["csrf"].encode()): return self.send(403, "CSRF token নেই")
        me["email"] = q["email"]; self.send(200, "নতুন email: " + html.escape(me["email"]))


def serve(port=8081, safe=False):
    s = ThreadingHTTPServer(("127.0.0.1", port), type("H", (Shop,), {"safe": safe})); s.db, s.sessions = make_db(), {}; return s


if __name__ == "__main__":
    safe = "--safe" in sys.argv; s = serve(safe=safe); print(f"http://127.0.0.1:{s.server_port}  ({'সারানো' if safe else 'দুর্বল'})  থামাতে Ctrl+C")
    try: s.serve_forever()
    except KeyboardInterrupt: pass
