#!/usr/bin/env python3
"""TLS ClientHello হাতে পড়া আর JA4 বানানো। Network লাগে না: Python নিজের memory-তে hello বানায়।
চালান: python3 tls_hello.py"""
import hashlib, ssl, struct

u16 = lambda b, i=0: struct.unpack_from(">H", b, i)[0]
GREASE = {0x0A0A + 0x1010 * i for i in range(16)}                          # browser-এর ইচ্ছাকৃত এলোমেলো মান, বাদ
VER = {0x0304: "13", 0x0303: "12", 0x0302: "11", 0x0301: "10"}


def hello(sni="shop.example", alpn=("h2", "http/1.1"), min13=False):
    c = ssl.create_default_context(); i, o = ssl.MemoryBIO(), ssl.MemoryBIO()
    if alpn: c.set_alpn_protocols(list(alpn))
    if min13: c.minimum_version = ssl.TLSVersion.TLSv1_3
    s = c.wrap_bio(i, o, server_hostname=sni)
    try: s.do_handshake()
    except ssl.SSLWantReadError: pass                                       # উত্তর নেই, কিন্তু প্রথম message তৈরি
    return o.read()


def parse(raw):
    if raw[0] != 22 or raw[5] != 1: raise ValueError("ClientHello নয়")
    b = raw[9:]; i = 34; i += 1 + b[i]                                      # version 2 + random 32, তারপর session id
    n = u16(b, i); ciphers = [u16(b, i + 2 + k) for k in range(0, n, 2)]; i += 2 + n
    i += 1 + b[i]; end = i + 2 + u16(b, i); i += 2; ext = []
    while i < end: t, l = u16(b, i), u16(b, i + 2); ext.append((t, b[i + 4:i + 4 + l])); i += 4 + l
    d = dict(ext); out = {"ciphers": [c for c in ciphers if c not in GREASE], "ext": [t for t, _ in ext if t not in GREASE], "sni": None, "alpn": [], "sigs": [], "version": u16(b)}
    if 0 in d: out["sni"] = d[0][5:].decode()
    if 16 in d:
        a = d[16][2:]
        while a: out["alpn"].append(a[1:1 + a[0]].decode()); a = a[1 + a[0]:]
    if 13 in d: out["sigs"] = [u16(d[13], k) for k in range(2, len(d[13]), 2)]
    if 43 in d: out["version"] = max(v for k in range(1, len(d[43]), 2) if (v := u16(d[43], k)) not in GREASE)
    return out


def h12(s): return hashlib.sha256(s.encode()).hexdigest()[:12] if s else "0" * 12


def ja4(p):
    a = p["alpn"][0] if p["alpn"] else "00"
    head = f"t{VER.get(p['version'], '00')}{'d' if p['sni'] else 'i'}{min(99, len(p['ciphers'])):02}{min(99, len(p['ext'])):02}{a[0]}{a[-1]}"
    hx = lambda xs: ",".join(f"{x:04x}" for x in xs)
    e = hx(sorted(x for x in p["ext"] if x not in (0, 16)))                 # SNI আর ALPN বাদ: site বদলালেও হাতের ছাপ একই
    return "_".join([head, h12(hx(sorted(p["ciphers"]))), h12(e + ("_" + hx(p["sigs"]) if p["sigs"] else ""))])


if __name__ == "__main__":
    p = parse(hello()); print("SNI   ", p["sni"], "  (খোলা লেখা!)"); print("ALPN  ", p["alpn"]); print("TLS   ", "1." + VER[p["version"]][1], "  cipher", len(p["ciphers"]), " extension", len(p["ext"]))
    for name, kw in (("shop.example", {}), ("অন্য site", {"sni": "evil.example"}), ("ALPN ছাড়া", {"alpn": ()}), ("শুধু TLS 1.3", {"min13": True})): print(f"{ja4(parse(hello(**kw)))}  {name}")
