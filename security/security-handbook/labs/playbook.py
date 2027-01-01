#!/usr/bin/env python3
"""ছোট SOAR: alert-কে তথ্য দিয়ে সাজায়, সিদ্ধান্ত নেয়, কিন্তু সীমার ভেতরে থাকে। আসলে কিছু block করে না।
চালান: python3 playbook.py"""
NEVER = {"dc01", "backup01", "pay-db"}                                     # এগুলো মানুষ ছাড়া কখনো আলাদা হবে না
KNOWN_BAD = {"203.0.113.50"}; SCANNER = {"10.20.0.9"}; MAX_PER_HOUR = 3


class Playbook:
    def __init__(self, enrich=None): self.done, self.recent, self.audit, self.enrich = set(), [], [], enrich or (lambda ip: ip in KNOWN_BAD)

    def run(self, t, a):
        key = (a["host"], a["rule"])
        if a["ip"] in SCANNER: r = "বন্ধ", "নিজেদের scanner, তালিকায় আছে"
        elif key in self.done: r = "পুরনো case-এ জোড়া", "একই ঘটনা"
        else:
            try: bad = self.enrich(a["ip"])
            except Exception as e: bad, r = None, ("মানুষ দেখবে", f"তথ্য আনা যায়নি ({type(e).__name__}), তাই নিজে কিছু করেনি")
            if bad is not None:
                self.recent = [x for x in self.recent if t - x < 60]
                if not bad or a["score"] < 80: r = "মানুষ দেখবে", "যথেষ্ট নিশ্চিত নয়"
                elif a["host"] in NEVER: r = "অনুমোদন চাই", "জরুরি server"
                elif len(self.recent) >= MAX_PER_HOUR: r = "অনুমোদন চাই", "এক ঘণ্টায় অনেক হলো; rule নিজেই ভুল হতে পারে"
                else: r = "host আলাদা (অনুকরণ)", "নিশ্চিত + সাধারণ যন্ত্র"; self.recent.append(t)
            self.done.add(key)
        self.audit.append((t, a["host"], *r)); return r[0]


if __name__ == "__main__":
    A = lambda host, ip="203.0.113.50", score=95, rule="c2": dict(host=host, ip=ip, score=score, rule=rule)
    p = Playbook()
    for t, a in enumerate([A("pc-11"), A("pc-11"), A("dc01"), A("pc-12", "10.20.0.9"), A("pc-13", "198.51.100.8"), A("pc-14"), A("pc-15"), A("pc-16")]): p.run(t, a)
    def down(ip): raise TimeoutError
    q = Playbook(down); q.run(9, A("pc-17"))
    for t, h, what, why in p.audit + q.audit: print(f"{t:>2} {h:7} {what:24} {why}")
