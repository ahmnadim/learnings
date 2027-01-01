#!/usr/bin/env python3
"""JWT-র ভেতরটা দেখা, আর যাচাইয়ে দুইটা চেনা ভুল। শুধু standard library।
আসল কাজে নিজে না লিখে পরীক্ষিত library ব্যবহার করুন।
চালান: python3 jwt_demo.py"""
import base64, hashlib, hmac, json, time

KEY = b"lab-only-key-change-me"
enc = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
dec = lambda s: base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
sign = lambda msg: enc(hmac.new(KEY, msg.encode(), hashlib.sha256).digest())


def issue(claims):
    body = enc(json.dumps({"alg": "HS256", "typ": "JWT"}).encode()) + "." + enc(json.dumps(claims).encode())
    return body + "." + sign(body)


def read_bad(token):
    """ভুল: সই না দেখেই ভেতরের কথা বিশ্বাস।"""
    return json.loads(dec(token.split(".")[1]))


def read_good(token, aud):
    head, body, sig = token.split(".")
    if json.loads(dec(head)).get("alg") != "HS256": raise ValueError("unexpected alg")       # token নিজে alg ঠিক করবে না
    if not hmac.compare_digest(sign(head + "." + body), sig): raise ValueError("bad signature")
    c = json.loads(dec(body))
    if c["exp"] < time.time(): raise ValueError("expired")
    if c["aud"] != aud: raise ValueError("wrong audience")
    return c


if __name__ == "__main__":
    tok = issue({"sub": "rina", "role": "user", "aud": "shop-api", "exp": int(time.time()) + 900})
    h, b, s = tok.split(".")
    print("header :", dec(h).decode()); print("payload:", dec(b).decode(), " <- encrypted নয়, সবাই পড়তে পারে!")
    forged = h + "." + enc(json.dumps({**json.loads(dec(b)), "role": "admin"}).encode()) + "." + s
    print("BAD  check on forged token :", read_bad(forged)["role"])
    for name, t, aud in (("forged", forged, "shop-api"), ("other app", tok, "hr-api"), ("real", tok, "shop-api")):
        try: print(f"GOOD check on {name:9}:", "accepted, role =", read_good(t, aud)["role"])
        except ValueError as e: print(f"GOOD check on {name:9}: rejected,", e)
