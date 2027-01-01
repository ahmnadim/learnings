#!/usr/bin/env python3
"""ঝুঁকিকে এক সংখ্যায় নয়, সম্ভাবনায় মাপা (Monte Carlo)। চালান: python3 risk_sim.py"""
import random


def year(rng, freq, low, high):
    """এক বছরে কতবার ঘটল, আর প্রতিবার কত ক্ষতি (কম-বেশি, লম্বা লেজসহ)।"""
    events, t = 0, rng.expovariate(freq)
    while t < 1: events += 1; t += rng.expovariate(freq)
    mid, spread = (low * high) ** .5, (high / low) ** (1 / 3.29)          # ৯০% ক্ষেত্রে low আর high-এর মাঝে
    return sum(mid * spread ** rng.gauss(0, 1) for _ in range(events))


def simulate(freq, low, high, n=20000, seed=7):
    rng = random.Random(seed)
    return sorted(year(rng, freq, low, high) for _ in range(n))


def summary(x):
    n = len(x); return {"avg": sum(x) / n, "p50": x[n // 2], "p95": x[int(n * .95)], "over_50L": sum(v > 50 for v in x) / n}


if __name__ == "__main__":
    print("ক্ষতি লাখ টাকায়। Ransomware: বছরে গড়ে 0.25 বার, প্রতিবার 10 থেকে 200 লাখ")
    for name, f, hi in [("এখন", .25, 200), ("MFA-র পরে", .10, 200), ("MFA + backup", .10, 60)]:
        s = summary(simulate(f, 10, hi)); print(f"{name:14} গড় {s['avg']:5.1f}   মাঝের বছর {s['p50']:4.1f}   ২০ বছরে ১ বার {s['p95']:6.1f}   ৫০ লাখ ছাড়ায় {s['over_50L']:.1%}")
