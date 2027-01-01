#!/usr/bin/env python3
"""নাম মুছলেই কি মানুষ লুকায়? k-anonymity আর pseudonym হাতে-কলমে। সব মানুষ বানানো।
চালান: python3 privacy_lab.py"""
import hashlib, hmac, secrets
from collections import Counter
ROWS = [("Dhaka", 34, "F", "asthma"), ("Dhaka", 36, "F", "flu"), ("Dhaka", 31, "F", "diabetes"), ("Khulna", 52, "M", "flu"), ("Khulna", 58, "M", "asthma"),
        ("Khulna", 55, "M", "flu"), ("Sylhet", 41, "F", "cancer"), ("Dhaka", 39, "F", "flu")]
raw = lambda r: r[:3]; decade = lambda r: (r[0], f"{r[1] // 10 * 10}-{r[1] // 10 * 10 + 9}", r[2])


def k(rows, view): return min(Counter(map(view, rows)).values())


def suppress(rows, view, want):
    c = Counter(map(view, rows)); return [r for r in rows if c[view(r)] >= want]


def crack(digest, prefix="01700", digits=4):
    """সাধারণ hash: সব phone number চেষ্টা করলেই মেলে"""
    for i in range(10 ** digits):
        n = f"{prefix}{i:0{digits}}"
        if hashlib.sha256(n.encode()).hexdigest() == digest: return n


if __name__ == "__main__":
    print("নাম মোছা, বাকিটা আসল:   k =", k(ROWS, raw)); print("বয়স দশকে:               k =", k(ROWS, decade))
    s = suppress(ROWS, decade, 3); print(f"একা মানুষটা বাদ:          k = {k(s, decade)}, সারি {len(ROWS)} -> {len(s)}")
    phone = "017001234"; print("hash থেকে ফিরে পাওয়া:    ", crack(hashlib.sha256(phone.encode()).hexdigest()))
    key = secrets.token_bytes(32); p = lambda x: hmac.new(key, x.encode(), hashlib.sha256).hexdigest(); print("গোপন key-সহ HMAC থেকে:   ", crack(p(phone)), "| একই মানুষ মেলে:", p(phone) == p(phone))
