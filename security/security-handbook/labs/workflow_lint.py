#!/usr/bin/env python3
"""GitHub Actions workflow-এ চেনা পাঁচটা ভুল খোঁজা।   (লাগবে: PyYAML)
চালান: python3 workflow_lint.py configs/workflow-bad.yml configs/security-pipeline.yml
আসল কাজে: zizmor বা actionlint; এটা ভেতরের ভাবনা বোঝার জন্য।"""
import re, sys
import yaml

UNTRUSTED = re.compile(r"\$\{\{[^}]*github\.(event\.(issue|pull_request|comment|review|discussion|head_commit|commits)[\w.\[\]*]*\.(title|body|message|ref|label|name|email)|head_ref)[^}]*\}\}")


def lint(text):
    w = yaml.safe_load(text); on = w.get("on", w.get(True)) or {}; out = []       # YAML 1.1-এ "on" মানে true!
    names = [on] if isinstance(on, str) else list(on)
    if "permissions" not in w and not all("permissions" in j for j in w["jobs"].values()): out.append(("high", "permissions লেখা নেই: GITHUB_TOKEN repo-র default অধিকার পায়"))
    for jn, j in w["jobs"].items():
        perm = j.get("permissions", w.get("permissions"))
        if perm == "write-all": out.append(("high", f"{jn}: write-all"))
        if j.get("runs-on") == "self-hosted" and "pull_request" in names: out.append(("high", f"{jn}: অচেনা PR নিজেদের runner-এ চলে"))
        for s in j.get("steps", []):
            u, label = s.get("uses", ""), s.get("name") or s.get("uses") or s.get("run", "")[:30].strip()
            if u and not u.startswith("./") and not re.search(r"@[0-9a-f]{40}$", u): out.append(("medium", f"{jn}: {u} commit SHA-তে বাঁধা নয়"))
            if "pull_request_target" in names and "checkout" in u and "head" in str((s.get("with") or {}).get("ref", "")): out.append(("critical", f"{jn}: pull_request_target + PR-এর code checkout"))
            if m := UNTRUSTED.search(s.get("run", "")): out.append(("critical", f"{jn}: \"{label}\" shell-এ বাইরের লেখা বসাচ্ছে: {m[0]}"))
            if re.search(r"(curl|wget)[^|\n]*\|\s*(sudo )?(ba)?sh", s.get("run", "")): out.append(("medium", f"{jn}: \"{label}\" internet থেকে script সরাসরি চালায়"))
            if re.search(r":latest\b", s.get("run", "")): out.append(("low", f"{jn}: \"{label}\" :latest image, কাল বদলে যেতে পারে"))
    return sorted(out, key=lambda x: ["critical", "high", "medium", "low"].index(x[0]))


if __name__ == "__main__":
    bad = 0
    for f in sys.argv[1:]:
        r = lint(open(f).read()); bad |= any(x[0] in ("critical", "high") for x in r); print(f"{f}: {len(r)}টা"); [print(f"   {a:9}{b}") for a, b in r]
    sys.exit(bad)
