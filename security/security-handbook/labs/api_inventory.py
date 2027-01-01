#!/usr/bin/env python3
"""যে API-র কথা কেউ লেখেনি: OpenAPI-র তালিকা বনাম gateway-র log।
চালান: python3 api_inventory.py"""
import re
from collections import Counter
SPEC = {("GET", "/v2/orders/{id}"): "orders", ("POST", "/v2/orders"): "orders", ("GET", "/v2/me"): "identity", ("DELETE", "/v2/sessions/{id}"): "identity"}
LOG = ([("GET", f"/v2/orders/{i}", 200, "web") for i in range(1000, 1060)] + [("GET", "/v2/me", 200, "web")] * 90 + [("POST", "/v2/orders", 201, "web")] * 12 + [("GET", f"/v1/orders/{i}", 200, "old-app 1.2") for i in range(40, 47)]
       + [("GET", "/v2/internal/export", 200, "curl/8")] * 2 + [("GET", "/admin.php", 404, "scanner")] * 30 + [("GET", "/v2/users/3f2a9c1e-77aa-4b1e-9d55-0c2f3b1a7d10", 200, "web")] * 5)


def template(path):
    """/v2/orders/1001 -> /v2/orders/{id}; সংখ্যা, UUID আর লম্বা hex"""
    return re.sub(r"/(?:\d+|[0-9a-f]{8}-[0-9a-f-]{27}|[0-9a-f]{16,})(?=/|$)", "/{id}", path)


def compare():
    ok = Counter(); who = {}
    for m, p, code, client in LOG:
        if code == 404: continue                                                     # কেউ খুঁজছিল, জিনিসটা নেই
        k = m, template(p); ok[k] += 1; who.setdefault(k, set()).add(client)
    shadow = [(k, n, sorted(who[k])) for k, n in ok.most_common() if k not in SPEC]
    return shadow, [k for k in SPEC if k not in ok]


if __name__ == "__main__":
    shadow, dead = compare()
    for (m, p), n, c in shadow: print(f"লেখা নেই, অথচ চলে: {m:4} {p:22} {n:3} বার  {', '.join(c)}")
    for m, p in dead: print(f"লেখা আছে, কেউ ডাকে না: {m} {p}")
