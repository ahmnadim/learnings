/* একটা লাইন = একটা শব্দ
   শব্দ | পুরো নাম | বিষয় | XDR dashboard-এ আছে কি (x) | অধ্যায়ের id | সহজ মানে | উদাহরণ
   নতুন শব্দ যোগ করতে শুধু একটা লাইন বাড়ান। */
HB.glossary = `
Asset||base|x|what-is-security|যা রক্ষা করতে চান: যন্ত্র, data, software, সুনাম।|গ্রাহকের database
Threat||base|x|what-is-security|যে বা যা ক্ষতি করতে পারে।|Ransomware দল
Risk||base|x|what-is-security|ক্ষতি হওয়ার সম্ভাবনা আর ক্ষতির পরিমাণ, দুটো মিলিয়ে।|দরজা ভাঙা + ভেতরে সোনা = বড় risk
CIA Triad|Confidentiality, Integrity, Availability|base||what-is-security|Security-র তিন লক্ষ্য: গোপন, সঠিক, চালু।|Bank balance গোপন, ঠিক আর দেখা যায়
Threat Actor||base||what-is-security|যে আক্রমণ করে: ব্যক্তি বা দল।|টাকার জন্য কাজ করা অপরাধী দল
APT|Advanced Persistent Threat|atk||what-is-security|দক্ষ, ধৈর্যশীল আক্রমণকারী দল, যারা মাসের পর মাস লুকিয়ে থাকে।|রাষ্ট্রের সমর্থনে গোয়েন্দাগিরি
Insider Threat||atk||what-is-security|ভেতরের মানুষ থেকে আসা বিপদ, ইচ্ছে করে বা ভুলে।|চাকরি ছাড়ার আগে customer list নেওয়া
Mitigation||base|x|what-is-security|ঝুঁকি কমানোর ব্যবস্থা।|Patch দেওয়া, port বন্ধ করা
IP Address|Internet Protocol Address|net|x|network-basics|Network-এ যন্ত্রের ঠিকানা।|192.168.1.10
Source IP||net|x|network-basics|যোগাযোগটা যে ঠিকানা থেকে শুরু হয়েছে।|চিঠির প্রেরক
Destination IP||net|x|network-basics|যোগাযোগটা যে ঠিকানায় যাচ্ছে।|চিঠির প্রাপক
Port||net|x|network-basics|একই যন্ত্রে আলাদা কাজের আলাদা নম্বরের দরজা।|443 = HTTPS
Protocol||net|x|network-basics|যন্ত্রদের কথা বলার নিয়ম।|TCP, UDP, HTTP
TCP|Transmission Control Protocol|net||network-basics|পৌঁছানো নিশ্চিত করে data পাঠায়।|Courier, সই নিয়ে দেয়
UDP|User Datagram Protocol|net||network-basics|দ্রুত পাঠায়, পৌঁছাল কি না দেখে না।|মাইকে ঘোষণা
DNS|Domain Name System|net||network-basics|নামকে IP-তে বদলায়।|Internet-এর phonebook
NAT|Network Address Translation|net||network-basics|ভেতরের অনেক private IP-কে একটা public IP দিয়ে বাইরে পাঠায়।|পুরো বাসার এক ঠিকানা
Subnet||net||network-basics|বড় network-এর ছোট ভাগ।|10.0.5.0/24
Hostname||net|x|network-basics|যন্ত্রের নাম।|HR-PC-07
Packet||net||network-basics|Data-র ছোট টুকরা।|বড় চিঠি ভাগ করে অনেক খামে
Flow Log||net|x|network-basics|কে কার সাথে কত data আদান-প্রদান করল তার সারাংশ।|Phone-এর call list, কথা নয়
Inbound / Outbound||net||network-basics|বাইরে থেকে ভেতরে / ভেতর থেকে বাইরে যাওয়া traffic।|অতিথি আসা / আপনি বেরোনো
DDoS|Distributed Denial of Service|atk||network-basics|অনেক যন্ত্র থেকে ভিড় করে service অচল করা।|দোকানে ১০,০০০ নকল খদ্দের
Encryption||base||crypto|চাবি ছাড়া পড়া যায় না এমনভাবে data বদলানো।|তালা দেওয়া বাক্স
Hash||base||crypto|Data-র একমুখী আঙুলের ছাপ।|SHA-256
Salt||base||crypto|Password hash করার আগে মেশানো এলোমেলো টুকরা, যেন একই password-এর ছাপ আলাদা হয়।|দুজনের password এক, hash আলাদা
TLS|Transport Layer Security|base||crypto|দুই যন্ত্রের মাঝের পথ encrypted রাখে।|https://
Digital Certificate||base||crypto|Website-এর পরিচয়পত্র, বিশ্বস্ত প্রতিষ্ঠান (CA) সই করে দেয়।|Passport
Public / Private Key||base||crypto|জোড়া চাবি: একটা সবার জন্য, একটা শুধু আপনার।|ডাকবাক্স আর তার চাবি
Digital Signature||base||crypto|কে পাঠিয়েছে আর বদলায়নি, তার প্রমাণ।|Software update-এর সই
Authentication|AuthN|id|x|identity|আপনি যে আপনিই, তার প্রমাণ।|Password + আঙুলের ছাপ
Authorization|AuthZ|id||identity|প্রমাণের পর আপনি কী কী পারবেন।|Key card শুধু আপনার ঘর খোলে
MFA|Multi-Factor Authentication|id||identity|দুই বা বেশি আলাদা ধরনের প্রমাণ।|Password + phone app
2FA|Two-Factor Authentication|id|x|identity|ঠিক দুইটা প্রমাণ, MFA-র একটা রূপ।|ATM card + PIN
TOTP|Time-based One-Time Password|id|x|identity|৩০ সেকেন্ডে বদলানো code।|Authenticator app
Passkey|FIDO2 / WebAuthn|id||identity|Password ছাড়া login, আসল site-এর সাথে বাঁধা, তাই phishing-এ চুরি হয় না।|Phone-এর আঙুলের ছাপে login
SSO|Single Sign-On|id||identity|একবার login করে অনেক app।|অফিসের এক account-এ সব
RBAC|Role-Based Access Control|id|x|identity|ভূমিকা অনুযায়ী অনুমতি।|SOC Analyst role
Least Privilege||id||identity|কাজের জন্য যতটুকু লাগে শুধু ততটুকু অনুমতি।|Cashier-এর কাছে ভল্টের চাবি নেই
Service Account||id||identity|মানুষের নয়, software-এর account।|svc_backup
PAM|Privileged Access Management|id||lateral-movement|ক্ষমতাবান account-এর ব্যবহার পাহারা দেওয়া আর record করা।|Admin password ধার নিতে হয়, কাজ শেষে বদলে যায়
Kill Chain|Cyber Kill Chain|atk|x|kill-chain|আক্রমণের ধাপগুলোর মডেল। একটা কড়া ভাঙলেই আক্রমণ থামে।|Recon → … → Exfiltration
MITRE ATT&CK||atk|x|kill-chain|সত্যিকারের আক্রমণের কৌশলের অভিধান।|attack.mitre.org
Tactic||atk|x|kill-chain|Attacker কেন করছে, তার লক্ষ্য।|Lateral Movement
Technique||atk|x|kill-chain|Attacker কীভাবে করছে।|T1021 Remote Services
TTP|Tactics, Techniques, Procedures|atk||kill-chain|Attacker-এর কাজের ধরন বা অভ্যাস।|চোরের হাতের কাজ চেনা
Initial Access||atk|x|kill-chain|প্রথমবার ভেতরে ঢোকা।|Phishing link-এ click
Persistence|Persistent Foothold|atk|x|kill-chain|Restart বা password বদলের পরও থেকে যাওয়ার ব্যবস্থা।|নকল চাবি বানিয়ে রাখা
Privilege Escalation||atk||kill-chain|সাধারণ user থেকে admin হওয়া।|দারোয়ানের চাবি চুরি
Discovery||atk|x|kill-chain|ভেতরে কী কী আছে ঘুরে দেখা। Dashboard-এ আবার বাইরের asset খোঁজা বোঝাতেও শব্দটা ব্যবহার হয়।|কোন ঘরে কী আছে দেখা
Impact||atk|x|kill-chain|শেষ ক্ষতি: ধ্বংস, lock, অচল করা।|Ransomware-এ file lock
Reconnaissance|Recon|atk|x|kill-chain|আক্রমণের আগে খোঁজখবর নেওয়া।|বাড়ির চারপাশে ঘুরে দেখা
Phishing||atk||phishing|ভুয়া message দিয়ে ঠকিয়ে তথ্য নেওয়া।|“আপনার account বন্ধ হবে” email
Spear Phishing||atk||phishing|একজন নির্দিষ্ট মানুষকে লক্ষ্য করে বানানো phishing।|নাম আর project উল্লেখ করা email
BEC|Business Email Compromise|atk||phishing|Boss বা supplier সেজে টাকা চাওয়া।|“Bank account বদলেছে”
Social Engineering||atk||phishing|মানুষের বিশ্বাস কাজে লাগিয়ে ঠকানো।|নকল bank officer-এর phone
SPF / DKIM / DMARC||def||phishing|Email সত্যিই ওই domain থেকে এসেছে কি না যাচাইয়ের তিন ব্যবস্থা।|নকল সিল ধরা
MFA Fatigue||atk||identity|বারবার push পাঠিয়ে বিরক্ত করে “Yes” চাপানো।|রাত ২টায় ৩০টা notification
Malware||atk|x|malware|খারাপ উদ্দেশ্যে বানানো software।|Virus, trojan, ransomware
Ransomware||atk||malware|File lock করে টাকা চায়।|WannaCry
Trojan||atk||malware|ভালো program সেজে ঢোকা malware।|নকল “free game”
Worm||atk||malware|নিজে নিজে network-এ ছড়ায়।|WannaCry-র ছড়ানোর ক্ষমতা
Backdoor||atk|x|malware|গোপনে আবার ঢোকার পথ।|পেছনের দরজার নকল চাবি
Infostealer||atk||malware|Password, cookie, card চুরি করা malware।|Browser-এ save করা password নেওয়া
Botnet||atk||malware|এক মালিকের হাতে থাকা হাজারো আক্রান্ত যন্ত্র।|Mirai
Rootkit||atk||malware|System-এর গভীরে লুকিয়ে থাকা malware।|দেয়ালের ভেতরের চোর
Living off the Land|LOLBins|atk||malware|আগে থেকে থাকা বৈধ tool দিয়ে আক্রমণ।|PowerShell দিয়ে
Immutable Backup||def||malware|নির্দিষ্ট সময় কেউ মুছতে বা বদলাতে পারে না এমন backup।|সিল করা সিন্দুক
Brute Force||atk|x|brute-force|একটার পর একটা password চেষ্টা।|০০০ থেকে ৯৯৯
Password Spraying||atk||brute-force|অনেক user-এ একটাই সহজ password চেষ্টা।|সবার ওপর Summer2026!
Credential Stuffing||atk||brute-force|অন্য জায়গায় ফাঁস হওয়া password দিয়ে চেষ্টা।|পুরনো forum-এর password অফিসে
Credential Leakage||atk|x|brute-force|Username-password ফাঁস হয়ে বাইরে চলে যাওয়া।|Dark web-এ অফিসের email তালিকা
Breach|Data Breach|atk|x|brute-force|অনুমতি ছাড়া কেউ data পেয়ে যাওয়ার ঘটনা।|কোনো site-এর user তালিকা চুরি
Failed Authentication||id|x|brute-force|ব্যর্থ login।|Windows Event 4625
Account Lockout||def||brute-force|কয়েকবার ভুলের পর account কিছুক্ষণ বন্ধ।|৫ বার ভুলে ১৫ মিনিট
Rate Limiting||def||brute-force|নির্দিষ্ট সময়ে কতবার চেষ্টা করা যাবে তার সীমা।|মিনিটে ৫ বার
Lateral Movement||atk|x|lateral-movement|এক যন্ত্র থেকে ভেতরের অন্য যন্ত্রে ছড়ানো।|এক ঘর থেকে আরেক ঘরে
Remote Admin||net|x|lateral-movement|দূর থেকে যন্ত্র চালানো। বৈধ আর অবৈধ দুই কাজেই লাগে।|RDP, SSH
RDP|Remote Desktop Protocol|net|x|lateral-movement|দূর থেকে Windows পর্দা চালানো, port 3389।|বাসা থেকে অফিসের PC
SSH|Secure Shell|net|x|lateral-movement|দূর থেকে নিরাপদে command চালানো, port 22।|Linux server চালানো
SMB|Server Message Block|net|x|lateral-movement|Windows file share-এর protocol, port 445।|অফিসের shared folder
Internal Scan||atk|x|lateral-movement|ভেতরের এক যন্ত্র থেকে অনেক যন্ত্রের দরজা পরীক্ষা।|করিডোরে সব দরজা টেনে দেখা
C2|Command and Control, C&C|atk|x|c2|যে server থেকে malware নির্দেশ নেয়।|গুপ্তচরের বস
Beaconing||atk|x|c2|নির্দিষ্ট সময় পরপর C2-তে খোঁজ নেওয়া।|প্রতি ৫ মিনিটে “কাজ আছে?”
Beaconing Interval||atk|x|c2|দুই beacon-এর মাঝের সময়।|৩০০ সেকেন্ড
Jitter||atk||c2|Beacon-এর সময় একটু এলোমেলো করা, যেন ধরা না পড়ে।|৫ মিনিট ± ২০%
DNS Tunneling||atk||c2|DNS প্রশ্নের ভেতরে data লুকিয়ে পাঠানো।|ঠিকানার ঘরে গোপন চিঠি
DGA|Domain Generation Algorithm|atk||c2|Malware-এর নিজে নিজে বানানো অসংখ্য domain নাম।|xk3f9q.example
Egress Filtering||def||c2|ভেতর থেকে বাইরে যাওয়া traffic নিয়ন্ত্রণ।|Server শুধু update site-এ যেতে পারে
Data Exfiltration||atk|x|exfiltration|Data চুরি করে বাইরে পাঠানো।|রাত ৩টায় ২০ GB upload
DLP|Data Loss Prevention|def||exfiltration|গোপন data বেরোনো ধরা ও আটকানো।|দোকানের দরজার alarm
Baseline||soc||exfiltration|স্বাভাবিক অবস্থা কেমন, তার মাপ।|রোজ ২-৩ GB upload
Data Classification||gov||exfiltration|Data-কে গোপনীয়তা অনুযায়ী ভাগ করা।|Public, Internal, Confidential
OWASP|Open Worldwide Application Security Project|gov||web-attacks|Web security-র অলাভজনক সংস্থা, Top 10 তালিকার জন্য বিখ্যাত।|OWASP Top 10:2025
SQL Injection|SQLi|atk|x|web-attacks|Input-এর ভেতরে SQL ঢুকিয়ে database-কে ঠকানো।|' OR '1'='1
XSS|Cross-Site Scripting|atk|x|web-attacks|অন্যের browser-এ নিজের script চালানো।|Comment-এ লুকানো script
RCE|Remote Code Execution|atk|x|web-attacks|দূর থেকে server-এ নিজের code চালানো।|Log4Shell
SSRF|Server-Side Request Forgery|atk||web-attacks|Server-কে দিয়ে ভেতরের ঠিকানায় request করানো।|কর্মচারীকে দিয়ে নিষিদ্ধ ঘর খোলানো
CSRF|Cross-Site Request Forgery|atk||web-attacks|আপনার login ব্যবহার করে অন্য site থেকে কাজ করানো।|না জেনেই password বদলের request
IDOR|Insecure Direct Object Reference|atk||web-attacks|URL-এর নম্বর বদলে অন্যের তথ্য দেখা।|/invoice/101 → 102
Path Traversal||atk||web-attacks|../ দিয়ে নিষিদ্ধ folder-এর file পড়া।|../../etc/passwd
Exploit Public-Facing Application||atk|x|web-attacks|Internet-এ খোলা app-এর দুর্বলতা দিয়ে ঢোকা (T1190)।|পুরনো website দিয়ে ঢোকা
Payload||atk||web-attacks|আক্রমণের যে অংশটা আসল ক্ষতি করে।|খামের ভেতরের বিষ
Defense in Depth||def||defense-in-depth|স্তরে স্তরে অনেক রকম রক্ষা।|পরিখা + দেয়াল + পাহারাদার
Zero Trust||def||defense-in-depth|কাউকে এমনি বিশ্বাস নয়, প্রতিবার যাচাই।|ভেতরের লোককেও card দেখাতে হয়
Segmentation|Network Segmentation|def||defense-in-depth|Network-কে আলাদা কামরায় ভাগ করা।|জাহাজের কামরা
DMZ|Demilitarized Zone|net||defense-in-depth|Internet আর ভেতরের network-এর মাঝের এলাকা।|বৈঠকখানা
VPN|Virtual Private Network|net||defense-in-depth|Internet-এর ভেতর দিয়ে encrypted ব্যক্তিগত পথ।|গোপন সুড়ঙ্গ
ZTNA|Zero Trust Network Access|def||defense-in-depth|পুরো network নয়, শুধু নির্দিষ্ট app-এ ঢোকার অনুমতি।|এক ঘরের চাবি
Firewall||def|x|firewall|নিয়ম দেখে traffic ঢুকতে বা বেরোতে দেয়।|গেটের দারোয়ান
Default Deny||def||firewall|যা স্পষ্ট করে অনুমতি দেওয়া নেই, সব বন্ধ।|তালিকায় নাম না থাকলে ঢোকা নেই
NGFW|Next-Generation Firewall|def||firewall|App, user আর ভেতরের লেখা বুঝে সিদ্ধান্ত নেয়।|খাম খুলে দেখা দারোয়ান
Blocked / Allowed|Action|def|x|firewall|Traffic আটকানো হয়েছে নাকি যেতে দেওয়া হয়েছে।|Allowed + Critical = আগে দেখুন
IDS|Intrusion Detection System|def|x|ids-ips|সন্দেহজনক traffic দেখে জানায়।|CCTV + alarm
IPS|Intrusion Prevention System|def||ids-ips|সন্দেহজনক traffic দেখে আটকায়।|Bodyguard
IDS Rule|Signature|def|x|ids-ips|কোন ছাঁচ মিললে alert হবে তার নিয়ম।|“৬০ সেকেন্ডে ১০ বার SSH”
Anomaly Detection||def||ids-ips|স্বাভাবিকের বাইরে গেলে জানানো।|রোজ ৯টায় আসে, আজ রাত ৩টায়
NDR|Network Detection and Response|def||ids-ips|পুরো network traffic দেখে হুমকি ধরা।|রাস্তার camera
WAF|Web Application Firewall|def|x|waf|HTTP request পড়ে web attack আটকায়।|Website-এর দেহরক্ষী
HTTP Method||net|x|waf|Website-কে কী করতে বলা হচ্ছে।|GET পড়া, POST পাঠানো
URI|Uniform Resource Identifier|net|x|waf|Website-এর কোন পাতা বা জিনিস।|/login
Block Rate||def|x|waf|মোট alert-এর কত ভাগ আটকানো হয়েছে।|১০০-তে ৯৫ = ৯৫%
Virtual Patching||def||waf|আসল patch আসার আগে WAF/IPS দিয়ে সাময়িক রক্ষা।|ভাঙা জানালায় তক্তা
User-Agent||net|x|waf|Browser বা program নিজের যে পরিচয় দেয়, মিথ্যাও হতে পারে।|Mozilla/5.0
Endpoint||def|x|edr|শেষ মাথার যন্ত্র: laptop, server, phone।|আপনার laptop
EDR|Endpoint Detection and Response|def|x|edr|যন্ত্রের আচরণ দেখে হুমকি ধরে ও থামায়।|ঘরের CCTV + পাহারাদার
Agent|Sensor|def|x|edr|যন্ত্রে বসানো ছোট program যে খবর পাঠায়।|সংবাদদাতা
Antivirus|AV|def||edr|চেনা খারাপ file খুঁজে সরায়।|চেনা চোরের ছবি
Sysmon|System Monitor|def|x|edr|Windows-এ কী ঘটছে তার বিস্তারিত log।|Event 1 = process চালু
Process||base|x|edr|চলমান program।|chrome.exe
Isolation|Host Isolation|def||edr|আক্রান্ত যন্ত্রকে network থেকে আলাদা করা।|রোগীকে আলাদা ঘরে
Quarantine||def|x|edr|সন্দেহজনক file নিরাপদ বাক্সে আটকে রাখা।|জব্দ করা মাল
MDR|Managed Detection and Response|soc||edr|বাইরের দল আপনার হয়ে ২৪ ঘণ্টা নজর রাখে।|ভাড়া করা নিরাপত্তা দল
Active Directory|AD|id|x|active-directory|অফিসের সব user আর যন্ত্রের কেন্দ্রীয় খাতা।|কে কোন folder খুলতে পারে
Domain Controller|DC|id|x|active-directory|যে server-এ AD থাকে।|খাতা রাখার ঘর
Domain Admin||id|x|active-directory|পুরো domain-এর সর্বোচ্চ ক্ষমতার account।|Building-এর master key
Enterprise Admin||id|x|active-directory|পুরো forest-এর ক্ষমতা, domain admin-এর চেয়েও বেশি।|সব building-এর master key
Inactive Account||id|x|active-directory|অনেক দিন ব্যবহার হয়নি এমন চালু account।|চাকরি ছাড়া কর্মীর login
Distinguished Name|DN|id|x|active-directory|AD-তে কোনো জিনিসের পুরো ঠিকানা।|CN=Karim,OU=IT,DC=corp
OU|Organizational Unit|id|x|active-directory|AD-র ভেতরে গুছিয়ে রাখার তাক।|HR, IT
Kerberos||id||active-directory|AD-র ticket-ভিত্তিক login পদ্ধতি।|মেলার হাতের band
Pass-the-Hash||atk||active-directory|আসল password না জেনে hash দিয়ে login।|চাবির ছাঁচ দিয়ে তালা খোলা
DAM|Database Activity Monitoring|def|x|database-security|Database-এ কে কী করল তা দেখা।|ভল্টের CCTV
Data Masking||def||database-security|Data-র অংশ লুকিয়ে দেখানো।|**** 4821
Separation of Duties||gov||database-security|এক জনের হাতে পুরো ক্ষমতা না রাখা।|যে টাকা চায়, সে অনুমোদন দেয় না
CSPM|Cloud Security Posture Management|cloud|x|cloud-cspm|Cloud-এর ভুল setting খোঁজে।|Public storage ধরা
Security Posture||gov|x|cloud-cspm|এই মুহূর্তে আপনি কতটা প্রস্তুত, তার সামগ্রিক অবস্থা।|সব তালা ঠিক আছে তো?
Shared Responsibility||cloud||cloud-cspm|Cloud-এ কোনটা provider-এর কাজ, কোনটা আপনার।|গেট মালিকের, ঘরের তালা আপনার
IAM|Identity and Access Management|id||cloud-cspm|কে কী করতে পারে, তা চালানোর ব্যবস্থা।|AWS IAM role
Container||cloud||cloud-cspm|App আর তার দরকারি সব কিছু ভরা হালকা বাক্স।|Docker
IaC|Infrastructure as Code|cloud||cloud-cspm|Code লিখে server ও network বানানো।|Terraform
OT|Operational Technology|cloud|x|ot-iot|বাস্তব যন্ত্র চালানোর computer ব্যবস্থা।|কারখানা, বিদ্যুৎকেন্দ্র
IoT|Internet of Things|cloud|x|ot-iot|Internet-এ যুক্ত ছোট যন্ত্র।|CCTV, smart TV
ICS / SCADA|Industrial Control System|cloud|x|ot-iot|শিল্প-কারখানার নিয়ন্ত্রণ ব্যবস্থা।|পানির পাম্প দূর থেকে চালানো
PLC|Programmable Logic Controller|cloud||ot-iot|যন্ত্রকে সরাসরি নির্দেশ দেওয়া শক্ত ছোট computer।|Conveyor belt চালানো
Modbus||cloud|x|ot-iot|কারখানার পুরনো protocol, port 502, নিজের কোনো password নেই।|PLC-র ভাষা
Vulnerability||vuln|x|vulnerability|দুর্বল জায়গা, যা কাজে লাগিয়ে ক্ষতি করা যায়।|ভাঙা তালা
CVE|Common Vulnerabilities and Exposures|vuln|x|vulnerability|প্রতিটা জানা দুর্বলতার নিজস্ব নম্বর।|CVE-2021-44228
CVSS|Common Vulnerability Scoring System|vuln|x|vulnerability|দুর্বলতা কত গুরুতর, ০-১০ নম্বরে।|9.0+ = Critical
CWE|Common Weakness Enumeration|vuln||vulnerability|ভুলের ধরনের তালিকা।|CWE-89 = SQL injection
EPSS|Exploit Prediction Scoring System|vuln||vulnerability|আগামী ৩০ দিনে আক্রমণে ব্যবহারের সম্ভাবনা।|০.৯৪ = ৯৪%
KEV|Known Exploited Vulnerabilities|vuln||vulnerability|সত্যিই আক্রমণে ব্যবহার হয়েছে এমন দুর্বলতার CISA তালিকা।|এতে থাকলে আগে patch
Exploit||vuln|x|vulnerability|দুর্বলতা কাজে লাগানোর কৌশল বা code।|ভাঙা তালা খোলার কায়দা
Zero-day||vuln||vulnerability|Patch আসার আগেই আক্রমণে ব্যবহৃত দুর্বলতা।|ঠিক করার সময় শূন্য দিন
Patch||vuln||vulnerability|ভুল সারানোর update।|ছেঁড়া জায়গায় তালি
Finding||vuln|x|vulnerability|Scan-এ পাওয়া একটা সমস্যা। একই CVE থেকে অনেক finding হতে পারে।|এক CVE, ৩ যন্ত্র = ৩ finding
Remediation||vuln|x|vulnerability|সমস্যা পুরোপুরি সারানো।|Patch বসানো
Compensating Control||vuln||vulnerability|আসল সমাধান সম্ভব না হলে বিকল্প রক্ষা।|Patch নেই, তাই port বন্ধ
SBOM|Software Bill of Materials|vuln||vulnerability|Software-এর ভেতরের সব উপাদানের তালিকা।|খাবারের প্যাকেটের উপাদান
Hardening||vuln||hardening|অদরকারি জিনিস বন্ধ করে system শক্ত করা।|বাড়তি দরজা বন্ধ
Misconfiguration||vuln|x|hardening|ভুল setting।|Default password রেখে দেওয়া
SCA (Configuration)|Security Configuration Assessment|vuln|x|hardening|যন্ত্রের setting নিরাপদ মানের সাথে মেলানো।|৭৫% passed
CIS Benchmark||gov||hardening|নিরাপদ setting-এর বিশেষজ্ঞ-তালিকা।|Ubuntu-র জন্য ২০০+ নিয়ম
Security Headers|HTTP Security Headers|vuln|x|hardening|Website browser-কে যে নিরাপত্তা-নির্দেশ দেয়।|HSTS, CSP
HSTS|Strict-Transport-Security|vuln|x|hardening|Browser-কে সবসময় HTTPS ব্যবহার করতে বলে।|HTTP-তে নামা বন্ধ
Configuration Drift||vuln||hardening|সময়ের সাথে setting নষ্ট হয়ে যাওয়া।|“একটু test” করতে খুলে ভুলে যাওয়া
Vulnerability Scan||vuln|x|scanning-pentest|যন্ত্র দিয়ে জানা দুর্বলতা খোঁজা।|রাতের দারোয়ানের টহল
Penetration Test|Pentest|vuln|x|scanning-pentest|অনুমতি নিয়ে সত্যিই ঢোকার চেষ্টা।|ভাড়া করা ভালো চোর
SAST|Static Application Security Testing|vuln||scanning-pentest|Code না চালিয়ে পড়ে ভুল খোঁজা।|রেসিপি পড়ে ভুল ধরা
DAST|Dynamic Application Security Testing|vuln|x|scanning-pentest|চালু app-কে বাইরে থেকে পরীক্ষা।|রান্না চেখে ভুল ধরা
Fuzzing||vuln|x|scanning-pentest|এলোমেলো input দিয়ে দেখা কোথায় ভাঙে।|সব রকম চাবি ঢুকিয়ে দেখা
Red / Blue / Purple Team||soc||scanning-pentest|আক্রমণ সাজা দল / রক্ষার দল / একসাথে কাজ।|প্রস্তুতি ম্যাচ
Attack Surface||vuln|x|attack-surface|Attacker যত জায়গায় হাত দিতে পারে, সব মিলিয়ে।|বাড়ির সব দরজা-জানালা
ASM / EASM|(External) Attack Surface Management|vuln|x|attack-surface|বাইরে থেকে নিজের খোলা জায়গা নিয়মিত খোঁজা।|ভুলে যাওয়া subdomain পাওয়া
Asset Inventory||gov|x|attack-surface|সব যন্ত্র, software আর মালিকের তালিকা।|বাসার জিনিসের খাতা
Shadow IT||gov||attack-surface|IT-কে না জানিয়ে ব্যবহার করা app বা যন্ত্র।|নিজের কেনা online tool
OSINT|Open Source Intelligence|soc||attack-surface|সবার জন্য খোলা তথ্য থেকে খোঁজ।|চাকরির বিজ্ঞাপন থেকে firewall-এর নাম
Subdomain||net|x|attack-surface|মূল domain-এর নিচের ভাগ।|mail.example.com
Log||soc|x|siem-xdr|কী ঘটেছে তার লিখিত হিসাব।|যন্ত্রের ডায়েরি
Event||soc|x|siem-xdr|যেকোনো ঘটনা, ভালো বা খারাপ।|কেউ login করল
Alert||soc|x|siem-xdr|সন্দেহজনক নিয়মে মেলা ঘটনা।|রাত ৩টায় admin login
SIEM|Security Information and Event Management|soc||siem-xdr|সব log এক জায়গায় জমিয়ে খোঁজে ও নিয়ম মেলায়।|বিশাল লাইব্রেরি
SOAR|Security Orchestration, Automation and Response|soc||siem-xdr|চেনা response নিজে নিজে করে।|Robot সহকারী
XDR|Extended Detection and Response|soc|x|siem-xdr|Endpoint, network, cloud, identity মিলিয়ে দেখে ও ব্যবস্থা নেয়।|Control room
SOC|Security Operations Center|soc|x|siem-xdr|২৪ ঘণ্টা নিরাপত্তা দেখা মানুষের দল।|Control room-এর লোকজন
Correlation||soc|x|siem-xdr|আলাদা ঘটনা জুড়ে বড় ছবি বানানো।|তিন সূত্র মিলিয়ে চোর ধরা
Telemetry||soc|x|siem-xdr|যন্ত্র থেকে নিয়মিত আসা তথ্যের স্রোত।|গাড়ির dashboard-এর মাপ
Triage||soc||alert-triage|কোন alert আগে দেখবেন, তার বাছাই।|হাসপাতালের জরুরি বিভাগ
Severity||soc|x|alert-triage|সত্যি হলে কত খারাপ।|Critical, High, Medium, Low
Confidence||soc|x|alert-triage|Rule কতটা নিশ্চিত।|৮০%
Verdict||soc|x|alert-triage|তদন্তের শেষ সিদ্ধান্ত।|True positive
Evidence||soc|x|alert-triage|সিদ্ধান্তের পেছনের মূল ঘটনা।|৫টা SMB সংযোগের log
Entity||soc|x|alert-triage|ঘটনায় জড়িত জিনিস: host, IP, user।|web01
False Positive||soc||alert-triage|Alert এসেছে, কিন্তু আক্রমণ নয়।|বিড়ালে alarm বাজাল
False Negative||soc||alert-triage|আক্রমণ হয়েছে, কিন্তু alert আসেনি।|চোর ঢুকল, alarm চুপ
Acknowledge||soc|x|alert-triage|“আমি এটা দেখছি” জানানো। শেষ করা নয়।|Ticket নিজের নামে নেওয়া
MTTD / MTTR|Mean Time to Detect / Respond|soc||alert-triage|গড়ে কতক্ষণে ধরা পড়ে / সামলানো হয়।|ধরা ২ ঘণ্টা, সামলানো ৫ ঘণ্টা
Threat Intelligence|Threat Intel|soc|x|threat-intel|হুমকি সম্পর্কে যাচাই করা, কাজে লাগানোর মতো তথ্য।|পাশের পাড়ার চোরের বর্ণনা
IOC|Indicator of Compromise|soc|x|threat-intel|আক্রমণের ফেলে যাওয়া চিহ্ন।|খারাপ IP, hash
IOA|Indicator of Attack|soc||threat-intel|আক্রমণ চলছে এমন আচরণ।|Word থেকে PowerShell
Defang||soc||threat-intel|খারাপ link ভেঙে লেখা যেন click না হয়।|hxxp://bad[.]example
TLP|Traffic Light Protocol|soc||threat-intel|তথ্য কার সাথে ভাগ করা যাবে তার রং।|TLP:RED = শুধু আপনি
Threat Hunting||soc|x|threat-hunting|Alert ছাড়াই নিজে থেকে হুমকি খোঁজা।|Torch হাতে ঘুরে দেখা
Hypothesis||soc||threat-hunting|পরীক্ষা করা যায় এমন ধারণা।|“চুরি করা password হলে দুই দেশ থেকে login দেখব”
Pivot||soc||threat-hunting|একটা সূত্র ধরে পরেরটায় যাওয়া।|IP → host → process
UTC|Coordinated Universal Time|base|x|threat-hunting|পৃথিবীর মান সময়। Log সাধারণত এতেই থাকে।|ঢাকা = UTC+6
Incident||soc|x|incident-response|যাচাই করা সত্যিকারের নিরাপত্তা-ঘটনা।|Server-এ malware নিশ্চিত
Incident Response|IR|soc|x|incident-response|ঘটনা সামলানোর পরিকল্পিত প্রক্রিয়া।|আগুন লাগলে কে কী করবে
Containment||soc||incident-response|ছড়ানো থামানো।|আগুনের ঘরের দরজা বন্ধ
Eradication||soc||incident-response|মূল কারণসহ হুমকি সরানো।|অঙ্গার পর্যন্ত নেভানো
Playbook||soc||incident-response|কোন ঘটনায় কী কী ধাপ, তার লেখা নির্দেশ।|Phishing playbook
Root Cause||soc||incident-response|ঘটনার আসল কারণ।|Patch না দেওয়া VPN
Chain of Custody||soc||incident-response|প্রমাণ কার হাতে কখন ছিল তার হিসাব।|পুলিশের সিল করা প্যাকেট
Tabletop Exercise||soc||incident-response|টেবিলে বসে আক্রমণের মহড়া।|Fire drill, কথায় কথায়
Tenant|Multi-tenancy|gov|x|governance|এক platform-এ আলাদা আলাদা প্রতিষ্ঠান।|এক building, অনেক ভাড়াটে
MSSP|Managed Security Service Provider|gov||governance|অনেক গ্রাহকের নিরাপত্তা চালানো কোম্পানি।|ভাড়ার security কোম্পানি
Audit Log||gov|x|governance|System-এ কে কখন কী করল তার হিসাব।|দারোয়ানের খাতা
Compliance||gov||governance|আইন বা মান মেনে চলা।|PCI DSS, ISO 27001
NIST CSF|Cybersecurity Framework 2.0|gov||governance|নিরাপত্তা গোছানোর ৬ কাজের কাঠামো।|Govern, Identify, Protect, Detect, Respond, Recover
RTO|Recovery Time Objective|gov||governance|কত দ্রুত আবার চালু হতে হবে।|৪ ঘণ্টার মধ্যে
RPO|Recovery Point Objective|gov||governance|সর্বোচ্চ কত সময়ের data হারানো চলে।|১ ঘণ্টা
Threat Modeling||gov||secure-architecture|বানানোর আগে কী ভুল হতে পারে ভাবা।|নকশা দেখে চোরের পথ খোঁজা
STRIDE||gov||secure-architecture|ছয় ধরনের হুমকির তালিকা, threat modeling-এ লাগে।|Spoofing, Tampering…
Trust Boundary||gov||secure-architecture|যে সীমানা পেরোলে বিশ্বাসের মাত্রা বদলায়।|Internet → আপনার API
Shift Left||gov||secure-architecture|নিরাপত্তার কাজ আগের ধাপে আনা।|নকশাতেই ভুল ধরা
DevSecOps||gov||secure-architecture|Development, security আর operations একসাথে।|প্রতি build-এ নিজে নিজে পরীক্ষা
Supply Chain Attack||atk||secure-architecture|আপনার ব্যবহার করা অন্যের software দিয়ে আক্রমণ।|SolarWinds
LLM|Large Language Model|cloud|x|ai-security|বিপুল লেখা থেকে শেখা AI, যা ভাষা বোঝে ও লেখে।|Chat assistant
Prompt Injection||atk||ai-security|লুকানো নির্দেশ দিয়ে AI-কে ঠকানো।|PDF-এ সাদা রঙে নির্দেশ
Hallucination||cloud||ai-security|AI-র আত্মবিশ্বাসী ভুল উত্তর।|যে CVE নেই তার নম্বর
Deepfake||atk||ai-security|AI দিয়ে বানানো নকল গলা বা মুখ।|Boss-এর গলায় phone
Responsible Disclosure||gov||roadmap|দুর্বলতা পেলে আগে মালিককে গোপনে জানানো।|খোলা দরজা দেখে মালিককে বলা
GRC|Governance, Risk, Compliance|gov||roadmap|নিয়ম, ঝুঁকি আর আইন মানার দিকটা।|Policy লেখা
Command Line||base||linux|লেখা দিয়ে computer-কে নির্দেশ দেওয়া।|<code>grep Failed auth.log</code>
SUID|Set User ID|id||linux|Program মালিকের ক্ষমতায় চলে, যে-ই চালাক।|<code>passwd</code> command root হিসেবে চলে
sudo|superuser do|id||linux|নিজের পরিচয়ে নির্দিষ্ট admin কাজ করা।|<code>sudo systemctl restart nginx</code>
auditd|Linux Audit Daemon|soc||linux|Linux-এ কে কোন file বদলাল তার খাতা।|<code>/etc/passwd</code>-এ নজর
Cron||base||linux|Linux-এ সময় ধরে নিজে চলা কাজ।|রোজ রাত ২টায় backup
Event ID||soc||windows|Windows log-এ ঘটনার নম্বর।|4625 = ব্যর্থ login
Logon Type||soc||windows|কীভাবে login হলো তার নম্বর।|10 = RDP
Registry||base||windows|Windows-এর সব setting-এর গাছ।|<code>Run</code> key-তে autostart
LSASS|Local Security Authority Subsystem Service|id||windows|Windows-এর login যাচাইয়ের process; এর memory-তে চাবি থাকে।|Mimikatz-এর লক্ষ্য
PowerShell||base||windows|Windows-এর শক্তিশালী command আর script।|<code>Get-WinEvent</code>
Script Block Logging||soc||windows|PowerShell আসলে কী চালাল তা খোলা লেখায় রাখা।|Event 4104
LAPS|Local Administrator Password Solution|id||windows|প্রতি PC-তে আলাদা local admin password।|একটা ফাঁস হলে বাকিগুলো বাঁচে
pcap|Packet Capture|net||packets|ধরা packet-এর file।|<code>out.pcap</code>
Wireshark||net||packets|Packet চোখে দেখার program।|Follow TCP Stream
tcpdump||net||packets|Terminal থেকে packet ধরা।|<code>tcpdump -nn port 53</code>
TCP Flag||net||packets|Packet-এর ছোট চিহ্ন: শুরু, পেলাম, শেষ।|SYN, ACK, RST
Three-way Handshake||net||packets|TCP কথা শুরুর তিন ধাপ।|SYN, SYN-ACK, ACK
Port Scan||atk||packets|কোন দরজা খোলা একে একে দেখা।|এক IP থেকে ১০টা port-এ SYN
SNI|Server Name Indication|net||packets|TLS শুরুর সময় site-এর নাম, সাধারণত খোলা লেখা।|কোন site-এ গেল বোঝা যায়
Regex|Regular Expression|base||scripting|লেখার ভেতরে ধরন খোঁজার ভাষা।|<code>\\d+</code> মানে সংখ্যা
API|Application Programming Interface|base||scripting|এক program-এর আরেকটার সাথে কথা বলার নিয়ম।|IP দিয়ে reputation চাওয়া
Command Injection||atk||scripting|User-এর লেখা shell command হয়ে চলা।|<code>x; rm -rf ~</code>
Git||base||scripting|Code-এর বদলের ইতিহাস রাখা।|Branch, commit, pull request
Query||soc||siem-query|Data-র কাছে করা প্রশ্ন।|কোন IP ১০ বারের বেশি ব্যর্থ?
SPL|Search Processing Language|soc||siem-query|Splunk-এর query ভাষা।|<code>stats count BY ip</code>
KQL|Kusto Query Language|soc||siem-query|Microsoft Sentinel আর Defender-এর query ভাষা।|<code>summarize count() by ip</code>
Aggregation||soc||siem-query|অনেক লাইন দল করে একটা সংখ্যা বানানো।|IP-প্রতি মোট ব্যর্থতা
Detection Engineering||soc||detection-engineering|ভালো alert rule বানানো, test করা আর দেখভাল।|Sigma rule + দুটো নমুনা
Sigma||soc||detection-engineering|সব SIEM-এর জন্য এক ভাষার rule।|<code>selection</code> আর <code>condition</code>
Tuning||soc||detection-engineering|সত্যিটা না হারিয়ে মিথ্যা alert কমানো।|৪১,০০০ থেকে ৩
Backtest||soc||detection-engineering|নতুন rule পুরনো log-এ চালিয়ে দেখা।|৩০ দিনে কয়বার বাজত
Precision / Recall||soc||detection-engineering|Alert-এর কতটা সত্যি / আক্রমণের কতটা ধরা পড়ে।|কড়া rule: precision বাড়ে, recall কমতে পারে
Atomic Red Team||soc||detection-engineering|ছোট ছোট নিরাপদ আক্রমণ-পরীক্ষার সংগ্রহ।|Rule বাজে কি না দেখা
Digital Forensics||soc||forensics|প্রমাণ নষ্ট না করে কী ঘটেছিল বের করা।|Disk-এর কপি থেকে timeline
Disk Image||soc||forensics|Disk-এর হুবহু কপি।|<code>case12.dd</code> আর তার hash
Memory Dump||soc||forensics|চলমান RAM-এর ছবি।|Volatility দিয়ে পড়া
Artifact||soc||forensics|System-এ থেকে যাওয়া চিহ্ন।|Prefetch, LNK, browser history
Timestomping||atk||forensics|File-এর সময় বদলে লুকানো।|নতুন malware-এ ২০১৯ সালের তারিখ
Timeline||soc||forensics|সব ঘটনা সময় ধরে এক তালিকায়।|১০:০৭ macro, ১০:০৮ task
OAuth 2.0||id||web-identity|App-কে সীমিত অনুমতি দেওয়ার নিয়ম।|Canva-কে Drive দেখতে দেওয়া
OIDC|OpenID Connect|id||web-identity|OAuth-এর ওপর “এই মানুষ কে” তার উত্তর।|Google দিয়ে login
SAML|Security Assertion Markup Language|id||web-identity|অফিসের SSO-তে সই করা XML পরিচয়পত্র।|একবার login, সব app
JWT|JSON Web Token|id||web-identity|সই করা ছোট token; সবাই পড়তে পারে, বদলাতে পারে না।|<code>header.payload.signature</code>
PKCE|Proof Key for Code Exchange|id||web-identity|চুরি করা OAuth code অচল করার ব্যবস্থা।|Mobile app-এ login
Scope||id||web-identity|Token দিয়ে কতটুকু করা যাবে।|শুধু calendar পড়া
CloudTrail||cloud||aws-security|AWS-এ কে কোন API ডাকল তার log।|<code>StopLogging</code>
GuardDuty||cloud||aws-security|AWS-এ সন্দেহজনক আচরণ ধরা।|চুরি হওয়া credential
Security Group||cloud||aws-security|AWS-এ যন্ত্রের গায়ের firewall।|শুধু অফিস থেকে ২২
SCP|Service Control Policy|cloud||aws-security|পুরো AWS account-এর সর্বোচ্চ সীমা।|Log বন্ধ করা নিষেধ
IMDSv2|Instance Metadata Service v2|cloud||aws-security|Cloud server-এর চাবি নেওয়ার নিরাপদ পথ।|SSRF কঠিন করে
Terraform||cloud||aws-security|Code লিখে cloud বানানো।|<code>terraform plan</code>
Docker||cloud||containers|Container বানানো ও চালানোর জনপ্রিয় tool।|<code>docker run</code>
Kubernetes||cloud||containers|অনেক container সামলানোর system।|Pod, node, namespace
Pod||cloud||containers|Kubernetes-এ চলার সবচেয়ে ছোট একক।|এক web app-এর container
NetworkPolicy||cloud||containers|কোন pod কার সাথে কথা বলবে।|Default-deny
Container Escape||atk||containers|Container থেকে host-এ বেরিয়ে যাওয়া।|<code>--privileged</code>-এর কারণে
CI/CD|Continuous Integration / Delivery|cloud||cicd|Code নিজে নিজে test হয়ে production-এ যাওয়া।|GitHub Actions
Secret Scanning||vuln||cicd|Code-এ ভুলে রাখা key খোঁজা।|Gitleaks
Dependency||base||cicd|আপনার app যে অন্যের library ব্যবহার করে।|<code>requests</code>
Typosquatting||atk||cicd|প্রায় একই নামের নকল package বা domain।|<code>reqeusts</code>
Branch Protection||gov||cicd|Review আর test ছাড়া মূল শাখায় code ঢুকতে না দেওয়া।|দ্বিতীয় জনের অনুমোদন
Secure Code Review||vuln||code-review|Code পড়ে দুর্বলতা খোঁজা।|না-থাকা authorization
Source / Sink||vuln||code-review|বাইরের লেখা যেখানে ঢোকে / যেখানে বিপদ ঘটায়।|Request থেকে SQL
Race Condition||vuln||code-review|একসাথে দুটো কাজ এসে যাচাই ফাঁকি দেওয়া।|দুবার refund
Idempotency||base||code-review|একই কাজ দুবার এলেও ফল একবারেরই।|Payment key
Fail Closed||gov||code-review|যাচাই ভাঙলে দরজা বন্ধ থাকা।|Error হলে access নয়
Portfolio||gov||projects|নিজের কাজের প্রমাণের সংগ্রহ।|GitHub-এ ৩টা project
STAR||gov||job-prep|Interview-এ গল্প বলার ছাঁচ: পরিস্থিতি, দায়িত্ব, কাজ, ফল।|একটা ভুল থেকে শেখার গল্প
Kernel||base||computer-basics|OS-এর ভেতরের অংশ, যে সরাসরি যন্ত্র ছোঁয় আর অনুমতি যাচাই করে।|Program file খুলতে kernel-কে বলে
System Call||base||computer-basics|Program থেকে kernel-কে করা অনুরোধ।|open, connect
Hexadecimal||base||computer-basics|১৬টা অঙ্কে সংখ্যা লেখা; দুই অঙ্ক = ১ byte।|255 = ff
Encoding||base||computer-basics|Data-র রূপ বদলানো; গোপন করা নয়।|Base64
Magic Bytes||base||computer-basics|File-এর শুরুর byte, যা আসল ধরন বলে।|PDF শুরু হয় %PDF দিয়ে
Virtual Machine|VM|base||computer-basics|Computer-এর ভেতরে অভিনয় করা আরেকটা computer।|Lab-এর Ubuntu
WireGuard||net||secure-network|ছোট, আধুনিক, দ্রুত VPN।|দুই server-এর সুড়ঙ্গ
IPsec||net||secure-network|পুরনো ও বহুল ব্যবহৃত VPN মান।|দুই অফিস জোড়া
Split Tunnel||net||secure-network|শুধু অফিসের traffic VPN দিয়ে, বাকিটা সরাসরি।|ভিডিও call সরাসরি
802.1X||net||secure-network|তার বা Wi-Fi-তে ঢোকার আগে পরিচয় যাচাই।|Certificate দিয়ে অফিসের Wi-Fi
Evil Twin||atk||secure-network|একই নামের নকল Wi-Fi।|“OfficeWiFi” নামে café-র পাশে
DNSSEC||net||secure-network|DNS উত্তরে সই, যাতে জাল ধরা যায়।|RRSIG record
Certificate Authority|CA|id||pki|যে যাচাই করে certificate-এ সই দেয়।|Let's Encrypt
PKI|Public Key Infrastructure|id||pki|Certificate দেওয়া, যাচাই আর বাতিলের পুরো ব্যবস্থা।|Root থেকে server পর্যন্ত শিকল
ACME||id||pki|Certificate নিজে নিজে নেওয়া ও নবায়নের protocol।|certbot
Certificate Transparency|CT|id||pki|দেওয়া certificate-এর প্রকাশ্য log।|নিজের domain-এ অচেনা certificate ধরা
HSM|Hardware Security Module|id||pki|এমন যন্ত্র, যার ভেতর থেকে key বেরোয় না।|Root CA-র key
Envelope Encryption||id||pki|Data key দিয়ে data, master key দিয়ে data key ঢাকা।|KMS
Post-Quantum Cryptography|PQC|id||pki|Quantum computer-ও ভাঙতে পারবে না বলে আশা করা algorithm।|ML-KEM
MDM|Mobile Device Management|def||endpoint-mobile|দূর থেকে laptop ও phone-এ নিয়ম পাঠানো ও অবস্থা জানা।|হারানো phone মোছা
Secure Boot||def||endpoint-mobile|চালুর সময় শুধু সই করা code চলতে দেওয়া।|OS-এর আগের malware ঠেকানো
Patch Ring||def||endpoint-mobile|Update আগে অল্প যন্ত্রে, পরে সবার কাছে।|IT, ৫%, সবাই
BYOD|Bring Your Own Device|def||endpoint-mobile|নিজের যন্ত্রে অফিসের কাজ।|নিজের phone-এ অফিসের mail
Just-in-Time Access|JIT|id||privileged-access|দরকারের সময়টুকুর জন্য ক্ষমতা।|১ ঘণ্টার db-admin
Break-glass Account||id||privileged-access|সংকটের জন্য রাখা জরুরি account।|MFA service বন্ধ হলে
Joiner-Mover-Leaver|JML|id||privileged-access|যোগ, বদলি আর চাকরি ছাড়ায় access-এর জীবন।|বদলিতে পুরনো access যাওয়া
Tier 0||id||privileged-access|যা দখল হলে সব দখল।|DC, IdP, backup
SCIM||id||privileged-access|App-এ account নিজে নিজে তৈরি ও মোছার protocol।|চাকরি ছাড়লে SaaS বন্ধ
BOLA|Broken Object Level Authorization|vuln||api-security|Login ঠিক, কিন্তু জিনিসটার মালিক যাচাই নেই।|অন্যের order দেখা
Mass Assignment||vuln||api-security|পাঠানো সব ঘর অন্ধভাবে বসানো।|paid: true
Webhook||net||api-security|ঘটনা ঘটলে অন্য system আপনার ঠিকানায় খবর পাঠায়।|Payment সফল
Token Bucket||def||api-security|Rate limit-এর পদ্ধতি: অল্প অল্প ভরে, হঠাৎ চাপ সয়।|সেকেন্ডে ১, জমা ৫
Entra ID||cloud||azure-entra|Microsoft-এর পরিচয় ব্যবস্থা; আগের নাম Azure AD।|M365 login
Conditional Access||cloud||azure-entra|অবস্থা দেখে login-এর শর্ত।|অচেনা যন্ত্র হলে বন্ধ
Managed Identity||cloud||azure-entra|Cloud resource-এর নিজের পরিচয়, secret ছাড়া।|VM থেকে Key Vault
Consent Phishing||atk||azure-entra|ভুয়া app-কে অনুমতি দিতে ঠকানো।|“Mail পড়তে দিন” Accept
Atomic Test||soc||purple-deception|একটা technique-এর ছোট নিরাপদ পরীক্ষা।|নতুন local user বানানো
Honeypot||soc||purple-deception|ফাঁদ হিসেবে রাখা নকল system।|খালি IP-তে নকল server
Honeytoken||soc||purple-deception|ফাঁদ হিসেবে রাখা নকল key, file বা account।|Wiki-তে নকল key
Blast Radius||gov||soar|একটা ভুল বা দখলে সর্বোচ্চ কতটা ক্ষতি।|ঘণ্টায় সর্বোচ্চ ৩টা isolate
Dry Run||soc||soar|কাজ না করে শুধু লিখে দেখানো কী করত।|দুই সপ্তাহ শুধু log
BIA|Business Impact Analysis|gov||resilience|কোন কাজ বন্ধ থাকলে কত ক্ষতি, তার হিসাব।|Payment আগে ফিরবে
Disaster Recovery|DR|gov||resilience|দুর্যোগের পরে IT ফেরানো।|দ্বিতীয় data center
3-2-1 Backup||def||resilience|৩ কপি, ২ ধরনের জায়গা, ১টা দূরে।|সাথে ১টা immutable
Risk Register||gov||grc|ঝুঁকির তালিকা, মালিক ও সিদ্ধান্তসহ।|শীর্ষ ১০ ঝুঁকি
ISO 27001||gov||grc|Security চালানোর ব্যবস্থার আন্তর্জাতিক মান।|Certificate
SOC 2||gov||grc|Service প্রতিষ্ঠানের control নিয়ে auditor-এর report।|Type II
PCI DSS||gov||grc|Card data রক্ষার শর্ত।|Card নিলে লাগে
Control||gov||grc|ঝুঁকি কমানোর যেকোনো ব্যবস্থা।|MFA
Personal Data|PII|gov||privacy-law|যা দিয়ে মানুষ চেনা যায়, একা বা মিলিয়ে।|Phone, NID, location
Data Minimization||gov||privacy-law|যতটুকু লাগে ততটুকুই নেওয়া।|বয়সের বদলে “১৮+”
Pseudonymization||gov||privacy-law|নামের বদলে চিহ্ন; key থাকলে ফেরানো যায়।|HMAC
k-anonymity||gov||privacy-law|অন্তত k জনের ভিড়ে একজন লুকানো।|k = 3
GDPR||gov||privacy-law|EU-র ব্যক্তিগত data আইন।|৭২ ঘণ্টায় জানানো
T-shaped Skill||gov||mastery|সব বিষয়ে ধারণা, একটায় গভীরতা।|Detection-এ গভীর
Capstone||gov||mastery|শেখা সব একসাথে দেখানোর শেষ কাজ।|৩ VM-এর পাহারা
Virtual Memory||base||computer-basics|প্রতিটা process-এর নিজের নকল ঠিকানা, যা kernel আসল RAM-এ মেলায়।|এক tab আরেক tab-এর memory দেখে না
Integer Overflow||vuln||computer-basics|সংখ্যা ঘরে না ধরে ঘুরে ছোট হয়ে যাওয়া।|৪৯০ কোটি হয়ে যায় ৬০ কোটি
Inode||base||computer-basics|File-এর আসল নম্বর; নাম শুধু তার দিকে আঙুল।|মোছা file খোলা থাকলে পড়া যায়
SYN Cookie||net||secure-network|খাতায় না লিখে উত্তরের নম্বরেই সই করা তথ্য রাখা।|SYN flood-এ খাতা ভরে না
Cryptokey Routing||net||secure-network|WireGuard-এ key আর ভেতরের IP একসাথে বাঁধা।|অন্যের IP সাজলে packet বাদ
Merkle Tree||base||pki|জোড়ায় জোড়ায় hash করে এক মাথায় পৌঁছানো গাছ।|শত কোটির মধ্যে আছে, প্রমাণ ৩০টা hash
Key Ceremony||gov||pki|সাক্ষী ও script মেনে সবচেয়ে দামি key বানানোর অনুষ্ঠান।|৫ জনের ৩ জন লাগে
TPM|Trusted Platform Module|def||endpoint-mobile|যন্ত্রের chip; key রাখে, boot-এর hash মনে রাখে।|BitLocker-এর key
Measured Boot||def||endpoint-mobile|Boot-এর প্রতিটা ধাপের hash লিখে রাখা, পরে প্রমাণের জন্য।|PCR বদলালে recovery key চায়
Attestation||def||endpoint-mobile|যন্ত্র বা app নিজের অবস্থা সই করে প্রমাণ দেওয়া।|Play Integrity
Choke Point||id||privileged-access|যে একটা সম্পর্ক কাটলে অনেক আক্রমণ-পথ বন্ধ হয়।|Helpdesk-এর reset ক্ষমতা
Row-Level Security|RLS|def||api-security|Database নিজেই সারি ধরে কে দেখবে ঠিক করে।|WHERE ভুলে গেলেও tenant আলাদা
AiTM|Adversary-in-the-Middle|atk||azure-entra|নকল পাতা মাঝখানে বসে MFA-র পরের session চুরি।|Passkey-তে কাজ করে না
Rule of Three||soc||purple-deception|n বারে একবারও না ফসকালে আসল হার ৩/n পর্যন্ত হতে পারে।|২০ বারে ০ মানে ১৫% পর্যন্ত
Circuit Breaker||soc||soar|বারবার ব্যর্থ হলে কিছুক্ষণ আর না ডাকা।|৫ ব্যর্থতায় ৫ মিনিট বিরতি
Critical Path||gov||resilience|নির্ভরতার সবচেয়ে লম্বা শিকল; মোট সময় এটাই ঠিক করে।|Identity, তারপর database, তারপর app
CUEC|Complementary User Entity Controls|gov||grc|Vendor-এর report-এ গ্রাহকের নিজের করণীয় তালিকা।|“Admin-এ MFA গ্রাহক চালু করবে”
Operating Effectiveness||gov||grc|Control কাগজে নয়, সময় জুড়ে সত্যি চলেছে কি না।|SOC 2 Type II
l-diversity||gov||privacy-law|দলের ভেতরে গোপন মানেও ভিন্নতা থাকা।|তিনজনেরই এক রোগ হলে ফাঁস
Differential Privacy||gov||privacy-law|উত্তরে মাপা গোলমাল, যাতে একজন আছে কি না বোঝা না যায়।|যোগফলে noise
Spaced Repetition||gov||mastery|ফাঁক বাড়িয়ে বাড়িয়ে মনে করার অনুশীলন।|+১, +৭, +২১, +৬০ দিন
Calibration||gov||mastery|যত শতাংশ নিশ্চিত বলি, তত শতাংশই ঠিক হওয়া।|৯০% বলে ৬৭% ঠিক
`.trim().split('\n').map(l => { const [t, f, c, x, ch, d, e] = l.split('|'); return { t, f, c, x: x === 'x', ch, d, e }; });
