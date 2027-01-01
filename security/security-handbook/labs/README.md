# Labs

বইয়ের সব হাতে-কলমে কাজ এখানে। Python 3.10+ লাগবে; YAML পড়া lab-গুলোর জন্য (`mini_sigma.py`, `correlate.py`, `rule_quality.py`, `pod_gate.py`, `workflow_lint.py`) `pip install pyyaml`, আর বইয়ের সই ও passkey-র উদাহরণে `pip install cryptography`।

```bash
git clone https://github.com/ahmnadim/learnings.git
cd learnings/security/security-handbook/labs
python3 make_data.py && python3 make_pcap.py
python3 -m unittest test_labs
```

| File | কী শেখায় |
|---|---|
| `make_data.py`, `make_pcap.py` | নকল log ও packet বানায় (সব নাম, IP, CVE বানানো) |
| `ssh_bruteforce.py` | Brute force, spraying, ব্যর্থতার পরে সফল login |
| `web_log.py` | Web log-এ SQLi, traversal, directory scan |
| `beacon_hunter.py`, `flow_hunts.py`, `dns_tunnel.py` | C2, internal scan, exfiltration |
| `mini_sigma.py` + `rules/` | ১০টা Sigma rule আর সেগুলো চালানোর ছোট engine |
| `query.py` | একই log-এ SQL query, SIEM ছাড়াই অনুশীলন |
| `vuln_priority.py` | ৬০টা finding-কে কাজের ক্রমে সাজানো |
| `sqli_demo.py`, `password_hash.py`, `jwt_demo.py` | ভাঙা আর ঠিক code পাশাপাশি |
| `packet_decode.py`, `crypto_lab.py` | Packet-এর byte হাতে পড়া; TOTP, DH, hash chain, nonce-এর ভুল |
| `risk_sim.py` | ঝুঁকিকে টাকায় মাপা (Monte Carlo) |
| `mini_waf.py`, `mini_ids.py`, `mini_dlp.py` | WAF, IDS আর DLP ভেতরে কীভাবে সিদ্ধান্ত নেয়, কোথায় ভুল করে |
| `file_triage.py` | File না চালিয়ে প্রাথমিক পরীক্ষা |
| `attack_path.py` | AD-র মতো graph-এ বিপজ্জনক পথ, আর কোনটা কাটলে সবচেয়ে লাভ |
| `mini_sca.py` | SSH config-কে CIS-এর মতো নম্বর দেওয়া |
| `correlate.py` | ১০টা alert জুড়ে ৩টা incident |
| `agent_gate.py` | AI agent-এর tool-এর সামনে policy gate |
| `firewall_lab.sh` | আলাদা network namespace-এ আসল nftables (Linux) |
| `overflow.c` | Memory ভুল, আর compiler-এর পাহারা (gcc) |
| `port_scan.py`, `vuln_shop.py` | শুধু নিজের যন্ত্রে (127.0.0.1): port-এর অবস্থা, আর ইচ্ছা করে দুর্বল দোকান; `--safe` দিলে সারানোটা |
| `proc_triage.py` | `/proc` থেকে অদ্ভুত process খোঁজা, মোছা program উদ্ধার (Linux) |
| `access_check.py` | Windows-এর ACL, UAC আর integrity level কীভাবে সিদ্ধান্ত নেয় |
| `tls_hello.py` | TLS ClientHello হাতে পড়া, JA4 বানানো |
| `log_pipeline.py` | মাঝখানে crash করেও log না হারানো, দুবার না লেখা |
| `rule_quality.py` | একটা rule-এর চার সংস্করণের precision ও recall |
| `carve.py` | মোছা file শুধু byte দেখে ফেরানো |
| `oauth_flow.py` | পুরো OAuth/OIDC flow: PKCE, state, refresh rotation |
| `iam_eval.py` | AWS IAM-এর সিদ্ধান্তের ক্রম, ছোট করে |
| `mini_container.sh`, `pod_gate.py` | Docker ছাড়া হাতে container (Linux); Kubernetes-এর দারোয়ান |
| `workflow_lint.py` | GitHub Actions-এর চেনা ভুল |
| `mini_sast.py`, `race_demo.py` | Code-এ বাইরের লেখার পথ ধরা; race condition চোখে দেখা |
| `detector_eval.py` | একই detector-এর ৪ সংস্করণ, ৮ পরিস্থিতিতে: কে কী ধরে, কত memory লাগে |
| `repo_check.py` | Portfolio repo public করার আগে: README, test, আর Git ইতিহাসে secret (`--demo` আছে) |
| `mini_ca.sh` | নিজের root, intermediate, server certificate, আর ৪টা চেনা ভুল (openssl) |
| `authz_matrix.py` | API-র কে-কী-পারে: সব জোড়া চালিয়ে নিয়মের সাথে মেলানো |
| `jit_access.py`, `access_review.py` | দরকারে সাময়িক admin; কার access থাকার কথা নয় |
| `ca_policy.py` | Conditional Access-এর মতো নিয়মে ফাঁক খোঁজা (সরল মডেল) |
| `canary.py` | ফাঁদ: নকল account, file আর key |
| `playbook.py` | সীমাসহ ছোট SOAR; সত্যি কিছু block করে না |
| `restore_point.py` | Ransomware-এর পরে কোন backup, কত ঘণ্টা |
| `privacy_lab.py` | k-anonymity, আর hash কেন বেনামি নয় |
| `wg_lab.sh` | আসল WireGuard দুটো আলাদা network-এ: নকল IP, MTU, অচেনা key (Linux, root ছাড়া) |
| `ct_log.py` | Certificate Transparency-র Merkle tree আর প্রমাণ |
| `effective_access.py` | কাগজের admin বনাম আসল admin: ক্ষমতার পথ আর choke point |
| `api_inventory.py` | OpenAPI তালিকা বনাম log: অলেখা API খোঁজা |
| `signin_hunt.py` | বানানো sign-in log-এ চুরি করা session |
| `durable_playbook.py` | Playbook মাঝপথে মরলে আবার চালানো, দুবার কাজ না করে |
| `configs/` | Firewall, SSH, auditd, Docker, Kubernetes, IAM, Terraform, CI |
| `templates/` | Incident report, threat model, pentest finding |

`vuln_shop.py` ইচ্ছা করেই ভাঙা; কখনো internet-এ চালাবেন না। এগুলো শেখার জন্য। অন্যের system-এ অনুমতি ছাড়া কিছু চালাবেন না।
