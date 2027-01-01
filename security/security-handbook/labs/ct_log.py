#!/usr/bin/env python3
"""Certificate Transparency-র হৃদয়: Merkle tree (RFC 6962)। পুরো log না নামিয়েই প্রমাণ যে একটা certificate তাতে আছে।
চালান: python3 ct_log.py"""
import hashlib
H = lambda b: hashlib.sha256(b).digest()
leaf = lambda d: H(b"\0" + d)                                   # 0 আর 1: পাতা আর গাঁট যেন গুলিয়ে ফেলানো না যায়
node = lambda a, b: H(b"\1" + a + b)
split = lambda n: 1 << (n - 1).bit_length() - 1                 # n-এর চেয়ে ছোট সবচেয়ে বড় ২-এর ঘাত


def root(ds): return leaf(ds[0]) if len(ds) == 1 else node(root(ds[:split(len(ds))]), root(ds[split(len(ds)):]))


def proof(i, ds):
    """পাতা থেকে মাথা পর্যন্ত পাশের hash-গুলো"""
    if len(ds) == 1: return []
    k = split(len(ds))
    return proof(i, ds[:k]) + [("ডান", root(ds[k:]))] if i < k else proof(i - k, ds[k:]) + [("বাঁ", root(ds[:k]))]


def verify(d, pf, want):
    h = leaf(d)
    for side, s in pf: h = node(h, s) if side == "ডান" else node(s, h)
    return h == want


if __name__ == "__main__":
    certs = [f"CN=site{i}.example".encode() for i in range(1000)]; top = root(certs); pf = proof(613, certs)
    print("log-এর মাথা:", top.hex()[:16], "| প্রমাণে hash লাগে:", len(pf), "টা, মোট", len(pf) * 32, "byte")
    print("site613 আছে:", verify(certs[613], pf, top), "| নকলটা আছে:", verify(b"CN=evil.example", pf, top))
    bad = list(certs); bad[613] = b"CN=site613.example, other key"; print("চুপচাপ একটা বদলালে মাথা মেলে:", root(bad) == top)
    for n in (10**3, 10**6, 10**9): print(f"{n:>13,} certificate -> প্রমাণে সর্বোচ্চ {(n - 1).bit_length()}টা hash")
