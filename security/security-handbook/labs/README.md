# Labs

বইয়ের সব হাতে-কলমে কাজ এখানে। Python 3.10+ লাগবে; শুধু `mini_sigma.py`-এর জন্য `pip install pyyaml`।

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
| `configs/` | Firewall, SSH, auditd, Docker, Kubernetes, IAM, Terraform, CI |
| `templates/` | Incident report, threat model, pentest finding |

এগুলো শেখার জন্য। অন্যের system-এ অনুমতি ছাড়া কিছু চালাবেন না।
