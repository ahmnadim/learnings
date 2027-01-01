#!/usr/bin/env python3
"""Packet-এর byte হাতে খুলে পড়া। চালান: python3 packet_decode.py [কত নম্বর packet]"""
import ipaddress, struct, sys
from pathlib import Path


def packets(path):
    b = open(path, "rb").read(); i = 24                                  # pcap-এর নিজের header ২৪ byte
    link = struct.unpack("<I", b[20:24])[0]
    while i < len(b):
        n = struct.unpack("<I", b[i + 8:i + 12])[0]; yield link, b[i + 16:i + 16 + n]; i += 16 + n


def decode(link, p):
    if link == 1: p = p[14:]                                              # Ethernet: ৬ + ৬ + ২ byte
    ihl = (p[0] & 15) * 4
    d = dict(version=p[0] >> 4, ttl=p[8], proto=p[9], src=str(ipaddress.ip_address(p[12:16])), dst=str(ipaddress.ip_address(p[16:20])), raw=p[:ihl])
    t = p[ihl:struct.unpack("!H", p[2:4])[0]]
    d["sport"], d["dport"] = struct.unpack("!HH", t[:4])
    if d["proto"] == 6:
        d["seq"], d["ack"] = struct.unpack("!II", t[4:12]); off = (t[12] >> 4) * 4
        d["flags"] = [n for i, n in enumerate("FIN SYN RST PSH ACK URG".split()) if t[13] >> i & 1]; d["data"] = t[off:]
    else: d["data"] = t[8:]
    return d


if __name__ == "__main__":
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    d = decode(*list(packets(Path(__file__).parent / "data/capture.pcap"))[n - 1])
    print("IP header :", d.pop("raw").hex(" "))
    for k, v in d.items(): print(f"{k:10}: {v}")
