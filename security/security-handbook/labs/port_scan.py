#!/usr/bin/env python3
"""nmap -sT কীভাবে কাজ করে। শুধু নিজের যন্ত্রে। চালান: python3 port_scan.py 127.0.0.1 1-1024"""
import socket, sys
from concurrent.futures import ThreadPoolExecutor


def probe(host, port, timeout=.5):
    with socket.socket() as s:
        s.settimeout(timeout)
        try: s.connect((host, port))
        except ConnectionRefusedError: return port, "closed", ""             # RST এলো
        except OSError: return port, "filtered", ""                         # কোনো উত্তর নেই
        try: banner = s.recv(80).decode("latin1").strip()                   # অনেক service নিজে থেকে নাম বলে
        except OSError: banner = ""
        return port, "open", banner


if __name__ == "__main__":
    host, (a, b) = sys.argv[1], map(int, sys.argv[2].split("-"))
    if host not in ("127.0.0.1", "localhost"): sys.exit("এই অনুশীলন শুধু নিজের যন্ত্রে: 127.0.0.1")
    with ThreadPoolExecutor(64) as ex: r = list(ex.map(lambda p: probe(host, p), range(a, b + 1)))
    for p, s, x in r:
        if s != "closed": print(f"{p}/tcp  {s}  {x}")
    print(f"{len(r)} port, {sum(x[1] == 'closed' for x in r)} closed")
