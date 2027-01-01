#!/usr/bin/env python3
"""ছোট taint analyzer: বাইরের লেখা (source) ধুয়ে না নিয়ে বিপদের জায়গায় (sink) পৌঁছায় কি না।
Python code পড়ে, চালায় না। এক function-এর ভেতরেই দেখে।
চালান: python3 mini_sast.py vuln_shop.py --source q"""
import ast, sys

SINKS = {"execute": ("CWE-89", "SQL"), "executescript": ("CWE-89", "SQL"), "system": ("CWE-78", "shell"), "popen": ("CWE-78", "shell"), "eval": ("CWE-95", "code"), "exec": ("CWE-95", "code"),
         "loads": ("CWE-502", "pickle/yaml"), "urlopen": ("CWE-918", "URL"), "open": ("CWE-22", "file"), "read_text": ("CWE-22", "file"), "send": ("CWE-79", "HTML")}
CLEAN = {"int", "float", "bool", "len", "escape", "quote", "compare_digest", "ip_address"}
name = lambda f: f.attr if isinstance(f, ast.Attribute) else getattr(f, "id", "")


class Flow(ast.NodeVisitor):
    def __init__(self, sources): self.sources, self.tainted, self.found, self.fn = set(sources), {}, [], "-"

    def dirty(self, n):
        """এই অংশে বাইরের লেখা আছে? থাকলে কোন লাইন থেকে"""
        if isinstance(n, ast.Call):
            if name(n.func) in CLEAN: return None
            return next((d for x in [*n.args, *(k.value for k in n.keywords), n.func] if (d := self.dirty(x))), None)
        if isinstance(n, ast.Name): return self.tainted.get(n.id)
        return next((d for c in ast.iter_child_nodes(n) if (d := self.dirty(c))), None)

    def visit_FunctionDef(self, f):
        keep, self.fn = (dict(self.tainted), self.fn), f.name
        self.tainted = {a.arg: f.lineno for a in f.args.args if a.arg in self.sources}; self.generic_visit(f); self.tainted, self.fn = keep

    def visit_Assign(self, a):
        self.generic_visit(a); d = self.dirty(a.value)
        for t in a.targets:
            for x in ast.walk(t):
                if isinstance(x, ast.Name):
                    if d: self.tainted[x.id] = d
                    else: self.tainted.pop(x.id, None)

    def visit_If(self, i):                                                # দুই শাখাই হতে পারে: যেকোনো একটায় ময়লা হলে ময়লা
        self.visit(i.test); start = dict(self.tainted); ends = []
        for body in (i.body, i.orelse):
            self.tainted = dict(start); [self.visit(s) for s in body]; ends.append(self.tainted)
        self.tainted = ends[0] | ends[1]

    def visit_Call(self, c):
        self.generic_visit(c); k = name(c.func)
        if k not in SINKS: return
        args = c.args[:1] if k.startswith("execute") else [*c.args, *([c.func.value] if k == "read_text" else [])]    # parameter-এর দ্বিতীয় ঘর নিরাপদ
        if any(self.dirty(a) for a in args): self.found.append((c.lineno, self.fn, *SINKS[k]))


def scan(code, sources): f = Flow(sources); f.visit(ast.parse(code)); return sorted(set(f.found))


if __name__ == "__main__":
    src = sys.argv[sys.argv.index("--source") + 1].split(",") if "--source" in sys.argv else ["request"]
    r = scan(open(sys.argv[1]).read(), src); [print(f"{sys.argv[1]}:{l:<4} {fn:16} {cwe:8} {what}") for l, fn, cwe, what in r]; print(len(r), "টা সন্দেহ")
