#!/usr/bin/env python3
"""ছোট একটা নকল packet capture বানায়, tcpdump বা Wireshark-এ খোলার জন্য।
ভেতরে: DNS প্রশ্ন, TCP handshake, encrypt না করা HTTP login, আর একটা port scan।
চালান: python3 make_pcap.py   তারপর: tcpdump -nn -r data/capture.pcap"""
import socket, struct
from pathlib import Path

ip4 = socket.inet_aton
out, clock = [], [1777881600.0]                        # 2026-05-04 08:00:00 UTC


def checksum(b):
    b += b"\0" * (len(b) % 2); s = sum(struct.unpack(f"!{len(b) // 2}H", b))
    while s >> 16: s = (s & 0xffff) + (s >> 16)
    return ~s & 0xffff


def packet(src, dst, proto, l4, gap=.01):
    head = lambda c: struct.pack("!BBHHHBBH4s4s", 0x45, 0, 20 + len(l4), len(out) + 1, 0x4000, 64, proto, c, ip4(src), ip4(dst))
    eth = bytes.fromhex("020000000001020000000002") + b"\x08\x00"
    clock[0] += gap; out.append((clock[0], eth + head(checksum(head(0))) + l4))


def l4sum(src, dst, proto, seg): return checksum(ip4(src) + ip4(dst) + struct.pack("!BBH", 0, proto, len(seg)) + seg)


def tcp(src, sp, dst, dp, flags, seq=0, ack=0, data=b"", gap=.01):
    f = sum({"F": 1, "S": 2, "R": 4, "P": 8, "A": 16}[c] for c in flags)
    seg = lambda c: struct.pack("!HHIIBBHHH", sp, dp, seq, ack, 0x50, f, 64240, c, 0) + data
    packet(src, dst, 6, seg(l4sum(src, dst, 6, seg(0))), gap)


def udp(src, sp, dst, dp, data):
    seg = lambda c: struct.pack("!HHHH", sp, dp, 8 + len(data), c) + data
    packet(src, dst, 17, seg(l4sum(src, dst, 17, seg(0))))


PC, DNS, WEB, BAD = "10.20.4.31", "10.20.0.53", "192.0.2.80", "198.51.100.24"
name = b"\x04shop\x07example\x00"
q = name + struct.pack("!HH", 1, 1)
udp(PC, 53124, DNS, 53, struct.pack("!6H", 0x1a2b, 0x0100, 1, 0, 0, 0) + q)
udp(DNS, 53, PC, 53124, struct.pack("!6H", 0x1a2b, 0x8180, 1, 1, 0, 0) + q + b"\xc0\x0c" + struct.pack("!HHIH", 1, 1, 300, 4) + ip4(WEB))
req = b"POST /login HTTP/1.1\r\nHost: shop.example\r\nContent-Type: application/x-www-form-urlencoded\r\nContent-Length: 30\r\n\r\nuser=salma&password=Sundor2024"
res = b"HTTP/1.1 302 Found\r\nLocation: /home\r\nContent-Length: 0\r\n\r\n"
tcp(PC, 49812, WEB, 80, "S", 1000); tcp(WEB, 80, PC, 49812, "SA", 5000, 1001); tcp(PC, 49812, WEB, 80, "A", 1001, 5001)
tcp(PC, 49812, WEB, 80, "PA", 1001, 5001, req); tcp(WEB, 80, PC, 49812, "PA", 5001, 1001 + len(req), res)
tcp(PC, 49812, WEB, 80, "FA", 1001 + len(req), 5001 + len(res))
for i, p in enumerate((21, 22, 23, 25, 80, 443, 445, 3306, 3389, 8080)):      # SYN scan
    tcp(BAD, 40000 + i, WEB, p, "S", 1, gap=.2)
    tcp(WEB, p, BAD, 40000 + i, "SA" if p in (80, 443) else "RA", 9, 2, gap=.001)
OUT = Path(__file__).parent / "data"; OUT.mkdir(exist_ok=True)
with open(OUT / "capture.pcap", "wb") as f:
    f.write(struct.pack("<IHHiIII", 0xa1b2c3d4, 2, 4, 0, 0, 65535, 1))
    for t, b in out: f.write(struct.pack("<IIII", int(t), int(t % 1 * 1e6), len(b), len(b)) + b)
print(len(out), "packets -> data/capture.pcap")
