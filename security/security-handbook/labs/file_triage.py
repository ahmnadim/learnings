#!/usr/bin/env python3
"""File না চালিয়ে দেখা: hash, আসল ধরন, entropy, লেখা, ইঙ্গিত। চালান: python3 file_triage.py FILE..."""
import hashlib, math, re, sys
from collections import Counter

MAGIC = [(b"MZ", "Windows program"), (b"\x7fELF", "Linux program"), (b"PK\x03\x04", "ZIP / Office / JAR"), (b"%PDF", "PDF"), (b"\xd0\xcf\x11\xe0", "পুরনো Office (OLE)"), (b"\x1f\x8b", "gzip"), (b"#!", "script")]
HINTS = {"network": rb"https?://[\w./:-]+|\b(?:\d{1,3}\.){3}\d{1,3}\b", "চালানো": rb"(?i)powershell|cmd\.exe|/bin/sh|WScript\.Shell|CreateRemoteThread|VirtualAlloc",
         "থেকে যাওয়া": rb"(?i)CurrentVersion\\Run|schtasks|crontab|/etc/systemd", "ransom": rb"(?i)vssadmin|shadowcopy|\.locked|decrypt your files"}


def entropy(b): n = len(b); return -sum(c / n * math.log2(c / n) for c in Counter(b).values()) if n else 0


def triage(b):
    flat = b.replace(b"\0", b"")                                          # UTF-16 লেখাও ধরা পড়ে
    return {"sha256": hashlib.sha256(b).hexdigest(), "type": next((t for m, t in MAGIC if b.startswith(m)), "অজানা / text"), "entropy": round(entropy(b), 2),
            "hints": {k: sorted({m.decode("latin1")[:60] for m in re.findall(p, flat)})[:5] for k, p in HINTS.items() if re.search(p, flat)}}


if __name__ == "__main__":
    for f in sys.argv[1:]:
        r = triage(open(f, "rb").read()); print(f"{f}\n  sha256  {r['sha256']}\n  ধরন     {r['type']}\n  entropy {r['entropy']} / 8" + ("   <- packed বা encrypted হতে পারে" if r["entropy"] > 7.2 else ""))
        for k, v in r["hints"].items(): print(f"  {k}: {', '.join(v)}")
