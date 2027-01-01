#!/usr/bin/env python3
"""সবসময়ের admin বনাম দরকারে ১ ঘণ্টার admin। ছোট একটা just-in-time দারোয়ান।
চালান: python3 jit_access.py"""
from dataclasses import dataclass, field


@dataclass
class Broker:
    approvers: set; max_minutes: int = 60; grants: dict = field(default_factory=dict); log: list = field(default_factory=list)

    def note(self, t, *a): self.log.append((t, *a))

    def request(self, t, user, role, ticket, approver, minutes=60):
        why = "ticket নেই" if not ticket else "নিজেই নিজেকে অনুমোদন" if approver == user else "অনুমোদনের অধিকার নেই" if approver not in self.approvers else "সময় বেশি" if minutes > self.max_minutes else ""
        self.note(t, user, role, ticket, "না: " + why if why else f"হ্যাঁ, {minutes} মিনিট")
        if not why: self.grants[user, role] = t + minutes
        return not why

    def allowed(self, t, user, role): return t < self.grants.get((user, role), -1)

    def break_glass(self, t, user, role):
        """Broker বা অনুমোদনকারী না থাকলে: ঢোকা যায়, কিন্তু সবাই জানে"""
        self.grants[user, role] = t + 30; self.note(t, user, role, "BREAK-GLASS", "হ্যাঁ, সবাইকে alert")


def exposure(admins, tasks_per_week, minutes):
    """সপ্তাহে কত admin-ঘণ্টা চুরি হওয়ার জন্য খোলা থাকে"""
    return admins * 7 * 24, admins * tasks_per_week * minutes / 60


if __name__ == "__main__":
    b = Broker({"salma", "karim"})
    b.request(0, "rina", "db-admin", "CHG-101", "salma"); b.request(5, "tuhin", "db-admin", "", "salma")
    b.request(6, "karim", "db-admin", "CHG-102", "karim"); b.request(7, "tuhin", "db-admin", "CHG-103", "salma", 480); b.break_glass(200, "rina", "domain-admin")
    for r in b.log: print(f"{r[0]:>4} মি. {r[1]:6} {r[2]:13} {r[3] or '-':12} {r[4]}")
    print("রিনা ৫৯ মিনিটে:", b.allowed(59, "rina", "db-admin"), "| ৬০ মিনিটে:", b.allowed(60, "rina", "db-admin"))
    a, j = exposure(10, 3, 60); print(f"১০ জন admin: সবসময় {a} ঘণ্টা/সপ্তাহ, দরকারে {j:.0f} ঘণ্টা/সপ্তাহ ({a / j:.0f} গুণ কম)")
