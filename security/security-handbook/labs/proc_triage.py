#!/usr/bin/env python3
"""/proc পড়ে সন্দেহজনক process খোঁজা। শুধু পড়ে, কিছু বদলায় না, কিছু install লাগে না।
চালান: sudo python3 proc_triage.py      (sudo ছাড়া শুধু নিজের process-এর পুরো তথ্য মেলে)
       python3 proc_triage.py --demo   নিরীহ একটা "মুছে ফেলা" program বানিয়ে দেখায়"""
import os, shutil, subprocess, sys, tempfile, time
from pathlib import Path

WRITABLE = ("/tmp/", "/var/tmp/", "/dev/shm/")


def link(p):
    try: return os.readlink(p)
    except OSError: return ""


def sockets():
    """inode -> শোনা port; /proc/net/tcp-র ঠিকানা hex-এ, state 0A মানে LISTEN"""
    out = {}
    for f in ("/proc/net/tcp", "/proc/net/tcp6"):
        try: lines = open(f).read().splitlines()[1:]
        except OSError: continue
        for l in lines:
            c = l.split()
            if c[3] == "0A": out[c[9]] = int(c[1].split(":")[1], 16)
    return out


def info(pid, listen=None):
    p = Path("/proc") / str(pid)
    try: st = dict(l.split(":\t", 1) for l in (p / "status").read_text().splitlines() if ":\t" in l); cmd = (p / "cmdline").read_bytes()
    except (OSError, ValueError): return None
    ports = set()
    try:
        for fd in (p / "fd").iterdir():
            t = link(fd)
            if t.startswith("socket:[") and t[8:-1] in (listen or {}): ports.add(listen[t[8:-1]])
    except OSError: pass
    return {"pid": int(pid), "ppid": int(st["PPid"]), "uid": int(st["Uid"].split()[0]), "name": st["Name"], "exe": link(p / "exe"),
            "cmd": cmd.replace(b"\0", b" ").decode(errors="replace").strip(), "caps": int(st["CapEff"], 16), "ports": sorted(ports)}


def reasons(i):
    r = []
    if i["exe"].endswith(" (deleted)"): r.append("program-টা disk থেকে মোছা")     # update-এর পরেও হয়: package log মেলান
    if i["exe"].startswith(WRITABLE): r.append("সবাই লিখতে পারে এমন folder থেকে চলছে")
    if i["exe"].startswith("/memfd:"): r.append("disk ছাড়া, memory থেকে চলছে")
    if i["cmd"].startswith("[") and i["exe"]: r.append("kernel thread সেজেছে")     # আসল kernel thread-এর exe থাকে না
    return r


def scan():
    s = sockets(); return [(i, r) for d in os.listdir("/proc") if d.isdigit() and (i := info(d, s)) and (r := reasons(i))]


def demo():
    with tempfile.TemporaryDirectory(dir="/tmp") as d:
        f = Path(d) / "updater"; shutil.copy(shutil.which("sleep"), f); f.chmod(0o700)
        p = subprocess.Popen([str(f), "30"])
        try:
            for _ in range(100):
                if link(f"/proc/{p.pid}/exe").startswith(d): break
                time.sleep(.02)
            f.unlink(); i = info(p.pid)
            copy = Path(f"/proc/{p.pid}/exe").read_bytes()                        # মোছা file-ও এখান থেকে ফেরত আসে
            return i, reasons(i), copy == Path(shutil.which("sleep")).read_bytes()
        finally: p.kill(); p.wait()


if __name__ == "__main__":
    if "--demo" in sys.argv:
        i, r, same = demo(); print(i["name"], "->", "; ".join(r)); print("/proc থেকে উদ্ধার করা কপি আসলটার সমান:", same)
    else:
        for i, r in scan(): print(f"{i['pid']:>7} uid={i['uid']:<5} {i['name']:16} {'; '.join(r)}  port={i['ports'] or '-'}  {i['cmd'][:60]}")
