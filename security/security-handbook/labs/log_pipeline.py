#!/usr/bin/env python3
"""Crash হলেও লাইন হারায় না, দুবারও যায় না: checkpoint + idempotent লেখা।
চালান: python3 log_pipeline.py"""
import hashlib, json, os, sqlite3, tempfile
from pathlib import Path


class Collector:
    def __init__(self, log, db, state, safe=True):
        self.log, self.state, self.safe = Path(log), Path(state), safe; self.db = sqlite3.connect(db)
        self.db.execute("CREATE TABLE IF NOT EXISTS events(id TEXT PRIMARY KEY, line TEXT)" if safe else "CREATE TABLE IF NOT EXISTS events(id TEXT, line TEXT)")

    def load(self):
        try: return json.loads(self.state.read_text())
        except FileNotFoundError: return {"inode": None, "pos": 0}

    def save(self, s):                                               # আধা লেখা checkpoint কখনো না: আগে temp, পরে এক ধাপে বদল
        t = self.state.with_suffix(".tmp")
        with open(t, "w") as f: f.write(json.dumps(s)); f.flush(); os.fsync(f.fileno())
        os.replace(t, self.state)

    def run(self, batch=3, crash_after=None):
        s, st = self.load(), self.log.stat()
        if s["inode"] != st.st_ino or st.st_size < s["pos"]: s = {"inode": st.st_ino, "pos": 0}   # logrotate হয়েছে
        done = 0
        with open(self.log, "rb") as f:
            f.seek(s["pos"])
            while True:
                rows, pos = [], f.tell()
                while len(rows) < batch and (l := f.readline()).endswith(b"\n"):                 # শেষের আধা লাইন পরেরবার
                    rows.append((hashlib.sha256(f"{st.st_ino}:{pos}:".encode() + l).hexdigest(), l.decode(errors="replace").rstrip())); pos = f.tell()
                if not rows: return done
                self.db.executemany(f"INSERT {'OR IGNORE ' if self.safe else ''}INTO events VALUES(?,?)", rows); self.db.commit(); done += len(rows)
                if crash_after and done >= crash_after: raise RuntimeError("বিদ্যুৎ গেল: লেখা হয়েছে, checkpoint হয়নি")
                self.save({"inode": st.st_ino, "pos": pos})

    def count(self): return self.db.execute("SELECT COUNT(*), COUNT(DISTINCT line) FROM events").fetchone()


def demo(safe):
    with tempfile.TemporaryDirectory() as d:
        log = Path(d) / "app.log"; log.write_text("".join(f"event {i}\n" for i in range(10)) + "আধা লাই")
        c = Collector(log, Path(d) / "e.db", Path(d) / "state.json", safe)
        try: c.run(crash_after=6)
        except RuntimeError as e: print("  ", e)
        c.run(); r = c.count(); c.db.close(); return r


if __name__ == "__main__":
    for safe in (False, True): print("PRIMARY KEY সহ" if safe else "সাধারণ INSERT"); n, u = demo(safe); print(f"   ১০ লাইনের জায়গায় {n} সারি, আলাদা {u}")
