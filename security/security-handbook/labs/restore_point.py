#!/usr/bin/env python3
"""Ransomware-এর পরে কোন backup থেকে ফিরব? Attacker আগে ঢোকে, backup মোছে, তারপর encrypt করে।
চালান: python3 restore_point.py"""
HOUR = 1; DAY = 24


def backups(every, keep, until): return [t for t in range(0, until + 1, every) if t > until - keep]


def choose(points, entry, attack, immutable, tested=True):
    """entry: attacker ঢুকেছে; attack: encrypt। পুরনোটা পরিষ্কার, নতুনটায় attacker-এর দরজা আছে"""
    if not immutable: return None, "backup-ও মুছে দিয়েছে"
    clean = [t for t in points if t < entry]
    if not clean: return None, "সব backup-এই attacker আছে: rebuild + শুধু data ফেরানো"
    if not tested: return max(clean), "আছে, কিন্তু কখনো restore করে দেখা হয়নি"
    return max(clean), f"{(attack - max(clean)) / DAY:.1f} দিনের কাজ আবার করতে হবে"


def restore_hours(tb, mbps, rebuild=0): return tb * 8e6 / mbps / 3600 + rebuild


if __name__ == "__main__":
    attack = 60 * DAY
    print("রোজ backup, attacker কত দিন আগে ঢুকেছে তার ওপর:")
    for name, keep, dwell, imm, tested in (("৭ দিন রাখা, ৩ দিন আগে", 7, 3, True, True), ("৭ দিন রাখা, ২০ দিন আগে", 7, 20, True, True), ("৩০ দিন রাখা, ২০ দিন আগে", 30, 20, True, True),
                                           ("৩০ দিন, domain admin মুছতে পারে", 30, 20, False, True), ("৩০ দিন, restore test নেই", 30, 20, True, False)):
        print(f"  {name:34} -> {choose(backups(DAY, keep * DAY, attack), attack - dwell * DAY, attack, imm, tested)[1]}")
    for tb, mbps in ((2, 1000), (20, 1000), (20, 200)): print(f"  {tb:>2} TB, {mbps:>4} Mbit/s: শুধু copy {restore_hours(tb, mbps):6.1f} ঘণ্টা")
