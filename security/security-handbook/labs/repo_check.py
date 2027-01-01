#!/usr/bin/env python3
"""Portfolio repo public করার আগে পরীক্ষা: README, test, আর পুরো Git ইতিহাসে secret বা ব্যক্তিগত তথ্য।
শুধু পড়ে, কিছু বদলায় না। Secret-এর মান কখনো ছাপায় না।
চালান: python3 repo_check.py ../আমার-repo      বা   python3 repo_check.py --demo
আসল কাজে সাথে gitleaks বা trufflehog-ও চালান।"""
import re, subprocess, sys, tempfile
from pathlib import Path

SECRET = {"AWS access key": r"\bAKIA[0-9A-Z]{16}\b", "GitHub token": r"\bgh[pousr]_[A-Za-z0-9]{36,}\b", "private key": r"-----BEGIN [A-Z ]*PRIVATE KEY-----",
          "password": r"(?i)\b(?:password|passwd|secret|api_key|token)\b\s*[=:]\s*['\"][^'\"\s]{8,}['\"]"}
PERSONAL = {"নিজের folder-এর নাম": r"(?:/home/|/Users/|C:\\Users\\)(?!you\b|user\b|name\b|Public\b)[\w.-]+"}
WANT = {"চালানোর উপায়": r"(?im)^#+.*(run|usage|install|quick ?start|চাল)", "সীমা": r"(?im)^#+.*(limit|সীমা)", "শিক্ষা": r"(?im)^#+.*(learn|lesson|শিখ)"}


def git(repo, *a): return subprocess.run(["git", "-C", str(repo), *a], capture_output=True, text=True, errors="replace")


def history(repo):
    """(commit, file, কী পাওয়া গেল, এখনো আছে কি না)"""
    out, commit, file = {}, "", ""
    for l in git(repo, "log", "--all", "-p", "--unified=0", "--no-color", "--format=commit %h").stdout.splitlines():
        if l.startswith("commit "): commit = l[7:]
        elif l.startswith("+++ "): file = l[6:]
        elif l.startswith("+"):
            for kind, rx in (SECRET | PERSONAL).items():
                if re.search(rx, l): out[file, kind] = commit                                  # সবচেয়ে পুরনোটা থেকে যায়
    def still(f, k): p = Path(repo) / f; return p.is_file() and re.search((SECRET | PERSONAL)[k], p.read_text(errors="replace")) is not None
    return [(c, f, k, still(f, k)) for (f, k), c in out.items()]


def check(repo):
    repo = Path(repo); r = []
    readme = next((p for p in repo.iterdir() if p.name.lower().startswith("readme")), None); text = readme.read_text(errors="replace") if readme else ""
    r.append((bool(readme), "README আছে"))
    for n, rx in WANT.items(): r.append((bool(re.search(rx, text)), f"README-তে “{n}”"))
    r.append((any(re.search(r"(^|/)tests?[/_]|_test\.|\.test\.", f) for f in git(repo, "ls-files").stdout.splitlines()), "Test আছে"))
    r.append(((repo / "LICENSE").exists() or (repo / "LICENSE.md").exists(), "LICENSE আছে"))
    mails = {m for m in git(repo, "log", "--all", "--format=%ae").stdout.split() if not m.endswith("@users.noreply.github.com")}
    r.append((not mails, "Commit-এ ব্যক্তিগত email নেই" if not mails else f"Commit-এ {len(mails)}টা ব্যক্তিগত email, সবাই দেখতে পাবে"))
    h = history(repo)
    for c, f, k, now in h: r.append((False, f"{k}: {f}, commit {c}" + ("" if now else "  <-- এখনকার file-এ নেই, ইতিহাসে আছে!")))
    if not h: r.append((True, "ইতিহাসে চেনা secret বা ব্যক্তিগত path নেই"))
    return r


def demo():
    d = tempfile.TemporaryDirectory(); p = Path(d.name); me = ("-c", "user.name=you", "-c", "user.email=you@mail.example", "-c", "commit.gpgsign=false")
    git(p, "init", "-q"); (p / "README.md").write_text("# Detector\n\n## Usage\npython3 detect.py\n"); (p / "detect.py").write_text('API_KEY = "' + "lab-only-" + 'not-real-1"\n')
    git(p, "add", "."); git(p, *me, "commit", "-qm", "first"); (p / "detect.py").write_text('import os\nAPI_KEY = os.environ["API_KEY"]\n'); git(p, "add", "."); git(p, *me, "commit", "-qm", "remove key")
    r = check(p); d.cleanup(); return r


if __name__ == "__main__":
    if len(sys.argv) < 2: sys.exit(__doc__)
    r = demo() if sys.argv[1] == "--demo" else check(sys.argv[1])
    for ok, m in r: print("✅" if ok else "❌", m)
    sys.exit(not all(ok for ok, _ in r))
