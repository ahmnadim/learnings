#!/usr/bin/env python3
"""ছোট admission controller: pod-এর YAML পড়ে ঢুকতে দেয় বা ফেরায় (Pod Security "restricted"-এর মূল অংশ, সাথে token, image version আর memory)।
চালান: python3 pod_gate.py configs/k8s-secure-pod.yaml configs/k8s-bad-pod.yaml     (লাগবে: PyYAML)"""
import sys
import yaml


def check(pod):
    s = pod["spec"]; psc = s.get("securityContext") or {}; bad = []
    for k in ("hostNetwork", "hostPID", "hostIPC"):
        if s.get(k): bad.append(f"{k}: node-এর সাথে দেয়াল নেই")
    for v in s.get("volumes") or []:
        if "hostPath" in v: bad.append(f"hostPath {v['hostPath']['path']}: node-এর file")
    if s.get("automountServiceAccountToken", True): bad.append("service account token নিজে থেকে বসছে")
    for c in (s.get("initContainers") or []) + s["containers"]:                       # initContainer ভুলে যাওয়াটাই চেনা ভুল
        sc, n, img = c.get("securityContext") or {}, c["name"], c["image"]
        if sc.get("privileged"): bad.append(f"{n}: privileged, মানে প্রায় node-এর root")
        if sc.get("allowPrivilegeEscalation", True): bad.append(f"{n}: allowPrivilegeEscalation false নয়")
        if not sc.get("runAsNonRoot", psc.get("runAsNonRoot")): bad.append(f"{n}: root হতে পারে")
        if "ALL" not in (sc.get("capabilities") or {}).get("drop", []): bad.append(f"{n}: capability ফেলা হয়নি")
        if (sc.get("seccompProfile") or psc.get("seccompProfile") or {}).get("type") not in ("RuntimeDefault", "Localhost"): bad.append(f"{n}: seccomp নেই")
        if "@sha256:" not in img and img.rpartition(":")[2] in ("latest", img): bad.append(f"{n}: image-এর version নেই")
        if not (c.get("resources") or {}).get("limits", {}).get("memory"): bad.append(f"{n}: memory-র সীমা নেই")
    return bad


def pods(text):
    for d in yaml.safe_load_all(text):
        if not d: continue
        if d["kind"] == "Pod": yield d["metadata"]["name"], d
        elif d["kind"] in ("Deployment", "StatefulSet", "DaemonSet", "Job"): yield d["metadata"]["name"], d["spec"]["template"]


if __name__ == "__main__":
    fail = 0
    for f in sys.argv[1:]:
        for name, p in pods(open(f).read()):
            b = check(p); fail |= bool(b); print(f"{'ফেরত' if b else 'ঢুকল'}  {name}"); [print("   -", x) for x in b]
    sys.exit(fail)
