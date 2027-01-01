#!/usr/bin/env python3
"""IDS কেন TCP stream জোড়া লাগায়: একই আক্রমণ, দুভাবে দেখা। চালান: python3 mini_ids.py"""
SIG = b"/etc/passwd"


def per_packet(segs): return any(SIG in d for _, d in segs)


def reassemble(segs, first_wins=True):
    buf = {}
    for seq, d in segs:
        for i, c in enumerate(d):
            if not (first_wins and seq + i in buf): buf[seq + i] = c
    return bytes(buf[k] for k in sorted(buf))


CASES = {"এক packet-এ": [(0, b"GET /view?f=/etc/passwd")], "টুকরো করে": [(0, b"GET /view?f=/etc/pa"), (19, b"sswd")],
         "উল্টো ক্রমে": [(19, b"sswd"), (0, b"GET /view?f=/etc/pa")], "একই জায়গায় দুবার": [(0, b"GET /view?f=/etc/"), (17, b"motd__"), (17, b"passwd")]}
if __name__ == "__main__":
    print(f"{'ঘটনা':20} packet ধরে   stream (প্রথমটা নেয়)   stream (শেষেরটা নেয়)")
    for n, s in CASES.items(): print(f"{n:20} {str(per_packet(s)):12} {str(SIG in reassemble(s)):22} {SIG in reassemble(s, False)}")
