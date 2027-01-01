#!/usr/bin/env python3
"""AWS IAM-এর সিদ্ধান্তের সরল রূপ: explicit deny, SCP, boundary, identity ও resource policy।
NotAction, NotPrincipal, session policy, RCP আর কিছু ব্যতিক্রম নেই। আসল যাচাই: IAM Policy Simulator ও Access Analyzer।
চালান: python3 iam_eval.py"""
from fnmatch import fnmatchcase

as_list = lambda x: x if isinstance(x, list) else [x]
OPS = {"StringEquals": lambda v, w: v in w, "StringNotEquals": lambda v, w: v not in w, "StringLike": lambda v, w: any(fnmatchcase(v or "", p) for p in w), "Bool": lambda v, w: str(v).lower() in [str(x).lower() for x in w]}


def hit(st, rq):
    if not any(fnmatchcase(rq["action"].lower(), a.lower()) for a in as_list(st["Action"])) or not any(fnmatchcase(rq["resource"], r) for r in as_list(st["Resource"])): return False
    if "Principal" in st and st["Principal"] != "*" and rq["principal"] not in as_list(st["Principal"]["AWS"]): return False
    for op, kv in st.get("Condition", {}).items():
        for k, want in kv.items():
            v = rq.get("ctx", {}).get(k); loose = op.endswith("IfExists")
            if v is None and loose: continue
            if v is None and op != "StringNotEquals": return False                       # key না থাকলে মেলে না...
            if not OPS[op.removesuffix("IfExists")](v, as_list(want)): return False      # ...কিন্তু "Not" ধরনেরগুলো মেলে!
    return True


def evaluate(rq, identity, resource=None, scp=None, boundary=None, same_account=True):
    layers = {"SCP": scp, "boundary": boundary, "identity": identity, "resource": resource}
    for n, p in layers.items():
        for s in p or []:
            if s["Effect"] == "Deny" and hit(s, rq): return "DENY", f"{n}: explicit deny ({s.get('Sid', '-')})"
    ok = {n: p is not None and any(s["Effect"] == "Allow" and hit(s, rq) for s in p) for n, p in layers.items()}
    for n in ("SCP", "boundary"):
        if layers[n] is not None and not ok[n]: return "DENY", f"{n} এটার ছাদ দেয়নি"
    if same_account and (ok["identity"] or ok["resource"]): return "ALLOW", "identity" if ok["identity"] else "resource policy একাই যথেষ্ট (একই account)"
    if not same_account and ok["identity"] and ok["resource"]: return "ALLOW", "দুই account-ই রাজি"
    return "DENY", "কেউ allow দেয়নি (implicit deny)" if not (ok["identity"] or ok["resource"]) else "অন্য account: দুদিকের allow লাগে"


S3 = "arn:aws:s3:::shop-data/"; ROLE = "arn:aws:iam::111122223333:role/shop"
A = lambda action, res="*", **k: {"Effect": "Allow", "Action": action, "Resource": res, **k}
D = lambda action, res="*", **k: {"Effect": "Deny", "Action": action, "Resource": res, **k}
rq = lambda action, res=S3 + "a.csv", **ctx: {"principal": ROLE, "action": action, "resource": res, "ctx": {"aws:" + k: v for k, v in ctx.items()}}
FULL, READ = [A("*")], [A("s3:GetObject", S3 + "*")]
REGION = [A("*"), D("*", Sid="OnlyMumbai", Condition={"StringNotEquals": {"aws:RequestedRegion": ["ap-south-1"]}})]
TLS = [D("s3:*", S3 + "*", Principal="*", Sid="NeedTLS", Condition={"Bool": {"aws:SecureTransport": "false"}})]
MFA_BAD = [A("*"), D("iam:*", Sid="NeedMFA", Condition={"Bool": {"aws:MultiFactorAuthPresent": "false"}})]
MFA_OK = [A("*"), D("iam:*", Sid="NeedMFA", Condition={"BoolIfExists": {"aws:MultiFactorAuthPresent": "false"}})]

CASES = [("পড়া, policy আছে", evaluate(rq("s3:GetObject"), READ)), ("মোছা, policy নেই", evaluate(rq("s3:DeleteObject"), READ)),
         ("admin, কিন্তু boundary শুধু পড়া", evaluate(rq("s3:DeleteObject"), FULL, boundary=READ)),
         ("admin, অন্য region", evaluate(rq("ec2:RunInstances", "*", RequestedRegion="us-east-1"), FULL, scp=REGION)),
         ("http দিয়ে পড়া", evaluate(rq("s3:GetObject", SecureTransport="false"), READ, resource=TLS)),
         ("অন্য account, শুধু bucket রাজি", evaluate(rq("s3:GetObject"), [], resource=[A("s3:GetObject", S3 + "*", Principal={"AWS": ROLE})], same_account=False)),
         ("access key, MFA নেই: Bool", evaluate(rq("iam:CreateUser", "*"), MFA_BAD)), ("access key, MFA নেই: BoolIfExists", evaluate(rq("iam:CreateUser", "*"), MFA_OK))]

if __name__ == "__main__":
    for n, (r, why) in CASES: print(f"{r:6} {n:36} {why}")
