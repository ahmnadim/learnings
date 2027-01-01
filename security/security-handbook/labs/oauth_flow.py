#!/usr/bin/env python3
"""পুরো OAuth/OIDC code flow এক file-এ: PKCE, state, nonce, একবারের code, refresh rotation। Network নেই।
চালান: python3 oauth_flow.py"""
import base64, hashlib, hmac, json, secrets, time

b64 = lambda b: base64.urlsafe_b64encode(b).rstrip(b"=").decode()
unb = lambda s: base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))
KEY = secrets.token_bytes(32)                                            # lab-এ HMAC; আসল IdP-তে RS256/ES256 আর public JWKS


class Denied(Exception): pass


def need(ok, why):
    if not ok: raise Denied(why)


same = lambda a, b: hmac.compare_digest(a.encode(), b.encode())          # encode না করলে বাংলা লেখা পেলে TypeError, মানে 500


def sign(claims): h = b64(b'{"alg":"HS256"}') + "." + b64(json.dumps(claims).encode()); return h + "." + b64(hmac.digest(KEY, h.encode(), "sha256"))


class IdP:
    CLIENTS = {"shop-web": {"https://shop.example/cb"}}

    def __init__(self): self.codes, self.refresh = {}, {}

    def authorize(self, client_id, redirect_uri, challenge, nonce, user="rina"):
        need(redirect_uri in self.CLIENTS.get(client_id, ()), "redirect_uri হুবহু মেলে না")
        code = secrets.token_urlsafe(24); self.codes[code] = dict(client=client_id, uri=redirect_uri, ch=challenge, nonce=nonce, user=user, exp=time.time() + 60); return code

    def token(self, client_id, code, redirect_uri, verifier):
        c = self.codes.pop(code, None)                                   # pop: সফল হোক বা না হোক, code একবারই
        need(c and c["exp"] > time.time(), "code নেই, পুরনো বা আগে ব্যবহার হয়েছে")
        need((c["client"], c["uri"]) == (client_id, redirect_uri), "অন্য client-এর code")
        need(same(c["ch"], b64(hashlib.sha256(verifier.encode()).digest())), "PKCE মেলে না")
        return self.issue(c["user"], client_id, c["nonce"], secrets.token_hex(4))

    def issue(self, user, client, nonce, family):
        r = secrets.token_urlsafe(24); self.refresh[r] = {"user": user, "client": client, "family": family, "used": False}
        return {"refresh": r, "id_token": sign({"iss": "https://id.example", "aud": client, "sub": user, "nonce": nonce, "exp": int(time.time()) + 300})}

    def rotate(self, old):
        r = self.refresh.get(old); need(r, "refresh token বাতিল")
        if r["used"]:                                                    # একই token দুবার: দুজনের হাতে আছে, কে আসল জানি না
            self.refresh = {k: v for k, v in self.refresh.items() if v["family"] != r["family"]}; raise Denied("পুনর্ব্যবহার! পুরো পরিবার বাতিল")
        r["used"] = True; return self.issue(r["user"], r["client"], None, r["family"])


class App:
    def __init__(self, idp): self.idp = idp

    def start(self):
        self.s = {"state": secrets.token_urlsafe(16), "nonce": secrets.token_urlsafe(16), "verifier": secrets.token_urlsafe(48)}   # user-এর নিজের session-এ
        return self.s["state"], b64(hashlib.sha256(self.s["verifier"].encode()).digest()), self.s["nonce"]

    def callback(self, code, state):
        need(same(state, self.s["state"]), "state মেলে না: এই login আমি শুরু করিনি")
        t = self.idp.token("shop-web", code, "https://shop.example/cb", self.s["verifier"]); return self.verify(t["id_token"]), t

    def verify(self, jwt):
        h, p, s = jwt.split("."); need(json.loads(unb(h)).get("alg") == "HS256", "alg অনুমোদিত নয়")
        need(hmac.compare_digest(unb(s), hmac.digest(KEY, f"{h}.{p}".encode(), "sha256")), "সই ভুল"); c = json.loads(unb(p))
        need(c["iss"] == "https://id.example", "iss"); need(c["aud"] == "shop-web", "aud অন্য app-এর"); need(c["exp"] > time.time(), "মেয়াদ শেষ"); need(c["nonce"] == self.s["nonce"], "nonce মেলে না"); return c["sub"]


def tries():
    """(নাম, ফল): প্রতিটা পরীক্ষা নতুন করে শুরু"""
    def fresh(): i = IdP(); a = App(i); st, ch, no = a.start(); return i, a, st, ch, no
    CB = "https://shop.example/cb"; out = []
    def t(name, f):
        try: out.append((name, "চলল: " + str(f())))
        except Denied as e: out.append((name, "আটকাল: " + str(e)))
    i, a, st, ch, no = fresh(); t("স্বাভাবিক login", lambda: a.callback(i.authorize("shop-web", CB, ch, no), st)[0])
    i, a, st, ch, no = fresh(); t("অচেনা redirect_uri", lambda: i.authorize("shop-web", "https://shop.example.evil.example/cb", ch, no))
    i, a, st, ch, no = fresh(); t("state ছাড়া callback", lambda: a.callback(i.authorize("shop-web", CB, ch, no, "x"), "অন্য"))
    i, a, st, ch, no = fresh(); t("চুরি করা code, verifier নেই", lambda: i.token("shop-web", i.authorize("shop-web", CB, ch, no), CB, "আন্দাজ"))
    i, a, st, ch, no = fresh(); c = i.authorize("shop-web", CB, ch, no); a.callback(c, st); t("একই code দুবার", lambda: a.callback(c, st))
    i, a, st, ch, no = fresh(); t("অন্য app-এর token", lambda: a.verify(sign({"iss": "https://id.example", "aud": "game", "sub": "rina", "nonce": no, "exp": time.time() + 9})))
    i, a, st, ch, no = fresh(); r1 = a.callback(i.authorize("shop-web", CB, ch, no), st)[1]["refresh"]; r2 = i.rotate(r1)["refresh"]
    t("পুরনো refresh token আবার", lambda: i.rotate(r1)); t("তারপর নতুনটাও", lambda: i.rotate(r2)); return out


if __name__ == "__main__":
    for n, r in tries(): print(f"{n:30} {r}")
