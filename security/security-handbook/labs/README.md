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
| `configs/` | Firewall, SSH, auditd, Docker, Kubernetes, IAM, Terraform, CI |
| `templates/` | Incident report, threat model, pentest finding |

`vuln_shop.py` ইচ্ছা করেই ভাঙা; কখনো internet-এ চালাবেন না। এগুলো শেখার জন্য। অন্যের system-এ অনুমতি ছাড়া কিছু চালাবেন না।
