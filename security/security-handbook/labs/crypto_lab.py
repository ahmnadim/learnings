#!/usr/bin/env python3
"""Crypto-র ভেতরটা ছোট সংখ্যায়। শেখার জন্য; আসল কাজে পরীক্ষিত library। চালান: python3 crypto_lab.py"""
import hashlib, hmac, secrets


def dh(p, g, a, b):
    A, B = pow(g, a, p), pow(g, b, p); return A, B, pow(B, a, p), pow(A, b, p)


def xor(a, b): return bytes(x ^ y for x, y in zip(a, b))


if __name__ == "__main__":
    A, B, k1, k2 = dh(23, 5, 6, 15)
    print(f"Diffie-Hellman: রিনা পাঠাল {A}, করিম পাঠাল {B}; রিনার গোপন {k1}, করিমের গোপন {k2}")
    h = [hashlib.sha256(m).hexdigest() for m in (b"pay 100", b"pay 900")]
    print("SHA-256 'pay 100':", h[0][:24]); print("SHA-256 'pay 900':", h[1][:24])
    print("কত bit বদলাল    :", bin(int(h[0], 16) ^ int(h[1], 16)).count("1"), "/ 256")
    ks = secrets.token_bytes(32)                                          # একই keystream দুবার: nonce reuse
    m1, m2 = b"TRANSFER 0500 TAKA TO RINA", b"TRANSFER 9000 TAKA TO KARI"
    c1, c2 = xor(m1, ks), xor(m2, ks)
    print("Nonce দুবার     :", xor(xor(c1, c2), m1), "<- key ছাড়াই দ্বিতীয় বার্তা")
    forged = xor(c1, xor(b"TRANSFER 0500", b"TRANSFER 9999") + bytes(13))
    print("MAC ছাড়া        :", xor(forged, ks), "<- না পড়েই বদলানো গেল")
    tag = hmac.new(b"k" * 32, c1, "sha256").digest()
    print("MAC থাকলে       :", "ধরা পড়ল" if not hmac.compare_digest(tag, hmac.new(b"k" * 32, forged, "sha256").digest()) else "মেনে নিল")
