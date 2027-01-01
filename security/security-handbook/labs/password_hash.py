#!/usr/bin/env python3
"""দ্রুত hash আর ধীর hash-এর পার্থক্য মাপে, আর salt কী করে দেখায়।
চালান: python3 password_hash.py"""
import hashlib, hmac, os, time


def make(password):
    salt = os.urandom(16)                              # প্রতি user-এর জন্য আলাদা
    return salt, hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)


def check(password, salt, stored):
    return hmac.compare_digest(hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1), stored)


if __name__ == "__main__":
    t = time.perf_counter()
    for i in range(200_000): hashlib.sha256(b"guess%d" % i).digest()
    fast = 200_000 / (time.perf_counter() - t)
    t = time.perf_counter()
    for i in range(10): hashlib.scrypt(b"guess%d" % i, salt=b"x" * 16, n=2**14, r=8, p=1)
    slow = 10 / (time.perf_counter() - t)
    print(f"SHA-256: {fast:>12,.0f} guesses/second\nscrypt:  {slow:>12,.0f} guesses/second   ({fast / slow:,.0f}x slower)")
    a, b = make("same password"), make("same password")
    print("same password, same hash?", a[1] == b[1], "| correct?", check("same password", *a), "| wrong?", check("Same password", *a))
