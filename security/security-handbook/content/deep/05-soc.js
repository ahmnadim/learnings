(() => { const R = String.raw;

HB.deep('siem-xdr', { body: `
<h2>একটা log line-এর যাত্রা</h2>
${flow([['Collect', 'Agent, syslog, API'], ['Parse', 'লেখা থেকে ঘর আলাদা'], ['Normalize', 'সব উৎসে একই নাম', 'good'], ['Enrich', 'দেশ, মালিক, গুরুত্ব যোগ', 'good'], ['Store', 'Hot ৩০ দিন, cold ১ বছর'], ['Detect', 'Rule চলে', 'warn']])}
${code('আগে: raw', R`2026-05-04T02:16:18Z web01 sshd[6781]: Accepted password for deploy from 203.0.113.50 port 51514 ssh2`)}
${code('পরে: json (ECS-এর মতো নাম)', R`
{ "@timestamp": "2026-05-04T02:16:18Z",
  "host.name": "web01",            "service.name": "sshd",
  "event.category": "authentication", "event.outcome": "success",
  "user.name": "deploy",           "source.ip": "203.0.113.50",
  "source.geo.country": "??",      "host.criticality": 4,   "host.owner": "Web team" }`)}
<p>শেষ দুটো ঘর raw log-এ ছিল না, <b>enrichment</b>-এ এসেছে। Analyst এখন জানে কাকে ফোন করবে।</p>
<p>Normalize কেন এত জরুরি? একই IP-র নাম firewall-এ <code>src</code>, Windows-এ <code>IpAddress</code>, Linux-এ শুধু বাক্যের ভেতরে। এক নামে না আনলে “এই IP আর কোথায় দেখা গেছে?” প্রশ্নের জন্য ১২টা আলাদা query লাগে।</p>
${code('python: parser লেখা', R`
import re
LINE = re.compile(r"^(?P<ts>\S+) (?P<host>\S+) sshd\[\d+\]: (?P<result>Failed|Accepted) \w+ "
                  r"for (?:invalid user )?(?P<user>\S+) from (?P<ip>\S+) port")
m = LINE.match(raw)
event = m.groupdict() if m else {"parse_error": True, "raw": raw}   # বাদ পড়লে গুনুন!`)}
<h2>খরচের হিসাব</h2>
<p>SIEM-এর দাম সাধারণত দিনে কত GB তার ওপর। হিসাব: <b>EPS × গড় আকার × ৮৬,৪০০</b>।</p>
${tbl(['উৎস', 'EPS (নমুনা)', 'গড় আকার', 'দিনে'], [
  ['Firewall', '২,০০০', '৪০০ byte', '২,০০০ × ৪০০ × ৮৬,৪০০ ≈ <b>৬৯ GB</b>'],
  ['Windows Security', '৩০০', '১,৫০০ byte', '≈ ৩৯ GB'],
  ['SSO login', '৫', '২,০০০ byte', '≈ ০.৯ GB']
])}
<p>SSO-র ০.৯ GB সম্ভবত firewall-এর ৬৯ GB-র চেয়ে বেশি আক্রমণ ধরবে। তাই প্রশ্ন “কত log?” নয়, “<b>কোন detection-এর জন্য কোন log?</b>” Firewall-এর allow log সস্তা storage-এ রাখুন, শুধু deny আর সারাংশ SIEM-এ।</p>
<h2>Log আসা বন্ধ হলে কে জানবে?</h2>
<p>সবচেয়ে ভয়ংকর alert হলো যেটা কোনোদিন আসে না, কারণ log আসাই বন্ধ। প্রতিটা উৎসের জন্য এটা বসান:</p>
${code('KQL: চুপ হয়ে যাওয়া উৎস', R`
Heartbeat
| summarize last_seen = max(TimeGenerated) by Computer
| where last_seen < ago(1h)
| extend silent_for = now() - last_seen
| order by silent_for desc`)}
${code('Splunk SPL', R`
| tstats latest(_time) AS last WHERE index=* BY index, sourcetype, host
| where last < relative_time(now(), "-1h")
| convert ctime(last)`)}
<h2>SOAR: কী automate করবেন</h2>
${tbl(['কাজ', 'Automate?', 'কারণ'], [
  ['IP/hash-এর তথ্য আনা', '✅ সবসময়', 'ক্ষতি নেই, প্রতি alert-এ ৫ মিনিট বাঁচে'],
  ['Phishing email সব mailbox থেকে সরানো', '✅ নিশ্চিত হলে', 'ফেরানো যায়'],
  ['সাধারণ user-এর session বাতিল', '🟡 উচ্চ নিশ্চয়তায়', 'বিরক্তি, কিন্তু ক্ষতি কম'],
  ['Production server isolate', '❌ মানুষ চাপবে', 'ভুল হলে ব্যবসা বন্ধ']
])}
${lab('নিজের ছোট SOC', `<p><b>Wazuh</b> বিনামূল্যের open source SIEM/XDR। ৪ CPU, ৮ GB RAM আর ৫০ GB জায়গার VM লাগবে।</p><ol><li>Official <b>Quickstart</b> পাতা (<code>documentation.wazuh.com</code>) থেকে সেই দিনের install command নিন। Version বদলায়, তাই পুরনো blog থেকে নেবেন না।</li><li>আরেকটা Linux VM-এ agent বসান, dashboard-এ “Active” দেখুন।</li><li>সেই VM-এ ইচ্ছে করে ১০ বার ভুল password দিয়ে SSH করুন। কোন rule উঠল, level কত?</li><li><code>/etc/passwd</code>-এ একটা test user যোগ করুন। FIM বা user-তৈরির alert এলো?</li><li>Agent বন্ধ করুন। কতক্ষণে জানতে পারলেন?</li></ol><p>৫টা ছবি আর ৫টা বাক্য: এটাই project ১-এর শুরু।</p>`)}
${oops([
  ['আগে সব log, পরে ভাবব', 'বিল বাড়ে, কেউ ব্যবহার করে না', 'Detection আগে, তারপর তার log'],
  ['Local time-এ log', 'সময়রেখা মেলে না', 'সব UTC'],
  ['Parse error চুপচাপ ফেলে দেওয়া', 'Version বদলে rule অন্ধ', 'Parse error-এর হার-এ alert']
])}`, iv: [
  ['SIEM, SOAR, EDR, XDR-এর পার্থক্য?', 'SIEM সব উৎসের log জমা ও correlation; SOAR কাজ automate; EDR endpoint-এর গভীর দৃষ্টি ও response; XDR একাধিক স্তর (endpoint, network, identity, cloud) আগে থেকে জুড়ে দেয়।'],
  ['নতুন SIEM-এ কোন log আগে আনবেন?', 'Identity/SSO, EDR, DC, cloud control plane, VPN/email, DNS/proxy। প্রতিটার পেছনে নির্দিষ্ট detection থাকবে।'],
  ['SIEM-এর খরচ কমাবেন কীভাবে?', 'কোন log-এ কোন rule আছে দেখা, শব্দ source-এই ছাঁকা, অব্যবহৃত ঘর বাদ, বড় log সস্তা storage-এ, সারাংশ বানিয়ে রাখা। তদন্তের জন্য raw কোথাও থাকবে।'],
  ['Log normalization কেন দরকার?', 'সব উৎসে একই ঘরের নাম হলে এক query ও এক rule সব জায়গায় চলে, correlation সম্ভব হয়।'],
  ['একটা log source বন্ধ হয়ে গেছে, কেউ জানে না। কীভাবে ঠেকাবেন?', 'প্রতি source-এর heartbeat ও পরিমাণের baseline, হঠাৎ কমলে alert, মালিক ঠিক করা, আর নিয়মিত কৃত্রিম event দিয়ে শুরু থেকে শেষ পর্যন্ত পরীক্ষা।']
]});

HB.deep('alert-triage', { body: `
<h2>একটা alert, শুরু থেকে শেষ</h2>
<p>নিচের alert-টা এসেছে। ঘড়ি চলছে। চলুন একসাথে করি।</p>
${code('alert', R`
[HIGH] Office Application Spawns Shell
Time: 2026-05-04 10:07:25Z   Host: ACC-PC-09   User: DEMOCORP\salma
Parent: WINWORD.EXE   Child: powershell.exe -nop -w hidden -enc UABSAEEAQwBUAEkAQwBFAA==`)}
<p><b>মিনিট ১: বুঝি।</b> Word থেকে লুকানো PowerShell। বৈধ হওয়ার সম্ভাবনা কম। ACC মানে accounts বিভাগ, টাকার কাছাকাছি।</p>
<p><b>মিনিট ৩: লেখাটা খুলি।</b> PowerShell-এর <code>-enc</code> হলো UTF-16LE, তারপর Base64:</p>
${code('bash', R`echo 'UABSAEEAQwBUAEkAQwBFAA==' | base64 -d | iconv -f UTF-16LE -t UTF-8`, R`PRACTICE`)}
<p>(এটা অনুশীলনের data, তাই নিরীহ। আসল ঘটনায় এখানে download-এর URL থাকে।)</p>
<p><b>মিনিট ৫: আগে-পরে দেখি।</b></p>
${code('bash', R`grep ACC-PC-09 data/windows.jsonl | jq -r '[.["@timestamp"], .ParentImage, .Image, .CommandLine] | map(split("\\") | last) | @tsv' | sed -n '2,4p'`, R`
2026-05-04T10:05:27Z	OUTLOOK.EXE	WINWORD.EXE	WINWORD.EXE invoice.docm
2026-05-04T10:07:25Z	WINWORD.EXE	powershell.exe	powershell.exe -nop -w hidden -enc UABSAEEAQwBUAEkAQwBFAA==
2026-05-04T10:08:21Z	powershell.exe	schtasks.exe	u.exe`)}
<p>Email → Word → PowerShell → scheduled task। তিন মিনিটে পুরো শিকল। আর সন্দেহ নেই: <b>True Positive</b>।</p>
<p><b>মিনিট ৮: ব্যাপ্তি।</b> <code>invoice.docm</code> আর কে পেয়েছে? একই task নামে আর কোথাও? এই host আর কোথায় কথা বলেছে?</p>
<p><b>মিনিট ১০: সিদ্ধান্ত।</b> Severity Critical-এ তুলি, host isolate-এর সুপারিশ, L2-কে দিই।</p>
<h2>যে নোটটা লিখবেন</h2>
${code('ticket', R`
সিদ্ধান্ত: TRUE POSITIVE, severity HIGH → CRITICAL
কী:       salma ১০:০৫-এ Outlook থেকে invoice.docm খোলেন; Word লুকানো PowerShell চালায়;
          ১০:০৮-এ "Updater" নামে task তৈরি, C:\Users\Public\u.exe প্রতি ৩০ মিনিটে
প্রমাণ:    Sysmon EID 1 ×৩ (সময় ওপরে), ACC-PC-09
ব্যাপ্তি:   এখনো শুধু ১টা host; mail search চলছে (INC-204)
করা হলো:   host isolate ১০:১৯, user-কে ফোন ১০:২১ (email-টা তিনি চেনেন না)
বাকি:      u.exe-র hash, outbound connection ১০:০৮-এর পর, salma-র session বাতিল
জানি না:   u.exe চলেছে কি না
`)}
<p>শেষ লাইনটা খেয়াল করুন। ভালো analyst কী জানেন না, সেটাও লেখেন।</p>
<h2>Severity নিজে ঠিক করা</h2>
<p>Tool-এর severity হলো শুরু। আপনি তিনটা জিনিস যোগ করেন:</p>
${tbl(['প্রশ্ন', 'বাড়ায়', 'কমায়'], [
  ['যন্ত্রটা কী?', 'DC, payment server', 'আলাদা test VM'],
  ['সফল হয়েছে?', 'হ্যাঁ, বা জানা নেই', 'Block হয়েছে, আর কোনো চিহ্ন নেই'],
  ['এখনো চলছে?', 'হ্যাঁ', 'তিন মাস আগের'],
  ['কয়টা?', 'অনেক host', 'একটা']
])}
<h2>Alert fatigue-এর হিসাব</h2>
<p>একজন analyst ৮ ঘণ্টার shift-এ, প্রতিটায় ১৫ মিনিট ধরে, বিরতি ও অন্য কাজ বাদে প্রায় ২৪টা alert ভালো করে দেখতে পারেন। দিনে ৪০০ alert আর ৪ জন analyst মানে ৩০০-র বেশি alert কেউ দেখছে না। সমাধান বেশি মানুষ নয়, <b>ভালো rule</b>। প্রতি সপ্তাহে সবচেয়ে বেশি বাজা ৫টা rule নিয়ে বসুন।</p>
${code('bash: কোন rule-এর true positive হার কত', R`
# alerts.csv: rule,verdict   (verdict: TP / FP / BTP)
awk -F, 'NR>1 {n[$1]++; if ($2=="TP") t[$1]++}
  END {for (r in n) printf "%5d  %3d%%  %s\n", n[r], 100*t[r]/n[r], r}' alerts.csv | sort -rn | head`)}
${lab('১০টা alert, ৬০ মিনিট', `${code('bash', `python3 mini_sigma.py rules data/windows.jsonl data/cloudtrail.jsonl`)}<ol><li>১০টা alert আসবে। সময় ধরে সাজান।</li><li>প্রতিটার জন্য এক লাইন: TP, FP, নাকি benign TP? কেন?</li><li>কোনগুলো একই incident? (ইঙ্গিত: <code>svc_backup</code>।) কয়টা incident দাঁড়াল?</li><li>সবচেয়ে জরুরিটার পুরো নোট লিখুন, ওপরের ছাঁচে।</li><li>পাশের কাউকে নোটটা পড়তে দিন। সে কি বুঝল কী করতে হবে?</li></ol>`)}
${oops([
  ['Alert-এর শিরোনাম পড়ে সিদ্ধান্ত', 'ভুল দুই দিকেই হয়', 'Raw event দেখুন'],
  ['“Blocked” দেখলেই বন্ধ', 'আগের ধাপ সফল ছিল', 'এটা কেন ঘটল?'],
  ['User-কে email-এ জিজ্ঞেস করা', 'Attacker হয়তো mailbox-এ বসে', 'ফোনে'],
  ['FP বন্ধ করা, কারণ না লেখা', 'কাল আবার একই alert', 'কারণ + tuning-এর অনুরোধ']
])}`, iv: [
  ['একটা alert কীভাবে triage করেন, ধাপে ধাপে?', 'Rule কী ধরে বোঝা, raw event, asset ও user-এর পরিচয়, আগে-পরের কাজ, অন্য উৎসে মেলানো, ব্যাপ্তি, সিদ্ধান্ত ও severity, নোট ও পরের পদক্ষেপ।'],
  ['False positive আর benign true positive?', 'FP: rule ভুল ধরেছে। Benign TP: rule ঠিকই ধরেছে, কিন্তু কাজটা অনুমোদিত (যেমন pentest)। দ্বিতীয়টায় rule ভাঙা নয়, নির্দিষ্ট ছাড় লাগে।'],
  ['দুটো Critical alert একসাথে। কোনটা আগে?', 'চলমান ক্ষতি, asset-এর গুরুত্ব আর ছড়ানোর সম্ভাবনা দেখে। ৬০ সেকেন্ডে দুটোই এক নজর দেখা, একটা ধরা, অন্যটা সাথে সাথে সহকর্মীকে দেওয়া; চুপ করে রাখা নয়।'],
  ['আপনি একটা TP ভুল করে FP বন্ধ করেছেন, পরে বুঝলেন। কী করবেন?', 'সাথে সাথে জানানো ও case আবার খোলা, এর মধ্যে কী ঘটেছে দেখা, তারপর কেন ভুল হলো লিখে playbook ঠিক করা। লুকানো সবচেয়ে বড় ভুল।'],
  ['কখন escalate করবেন?', 'সফল আক্রমণ নিশ্চিত বা বাতিল করা যাচ্ছে না, critical asset, একাধিক host, privileged account, বা playbook-এর সময়সীমা শেষ। সন্দেহ থাকলে আগেই।']
]});

HB.deep('threat-intel', { body: `
<h2>Intelligence তৈরি হয় প্রশ্ন থেকে</h2>
<p>Feed কেনা মানেই intel নয়। শুরু হয় একটা <b>প্রশ্ন</b> দিয়ে (Priority Intelligence Requirement): “বাংলাদেশের bank-গুলোতে এখন কোন দল, কীভাবে ঢুকছে?”</p>
${flow([['প্রশ্ন', 'কার কোন সিদ্ধান্তের জন্য?'], ['সংগ্রহ', 'Report, ISAC/CERT, নিজের incident'], ['যাচাই', 'উৎস কেমন? আর কেউ বলেছে?', 'warn'], ['বিশ্লেষণ', 'আমাদের জন্য মানে কী?'], ['কাজ', 'Rule, block, hunt, patch', 'good'], ['মতামত', 'কাজে লেগেছে?']])}
<h2>একটা report থেকে detection</h2>
<p>ধরুন একটা report বলছে: “দলটা invoice-এর ISO file পাঠায়, ভেতরের LNK চালালে <code>rundll32</code> দিয়ে DLL চলে, তারপর <code>update-cdn[.]example</code>-এ HTTPS, প্রতি ৬০ সেকেন্ডে।”</p>
${tbl(['লেখা', 'ধরন', 'কতদিন টেকে', 'কী করবেন'], [
  ['<code>update-cdn[.]example</code>', 'Domain', 'কয়েক দিন', 'Block, আর গত ৯০ দিনের DNS log-এ খোঁজ'],
  ['DLL-এর hash', 'Hash', 'কয়েক ঘণ্টা', 'EDR-এ খোঁজ'],
  ['৬০ সেকেন্ডের beacon', 'আচরণ', 'মাস', 'Beacon hunt-এ যোগ'],
  ['ISO → LNK → <code>rundll32</code>', 'TTP', 'মাস থেকে বছর', '<b>Sigma rule লিখুন; এটাই আসল লাভ</b>'],
  ['Email-এ ISO', 'TTP', 'মাস', 'Gateway-তে ISO/IMG block']
], 'একই report, পাঁচটা আলাদা কাজ')}
<h2>একটা IP-র পুরো তদন্ত</h2>
<ol><li><b>নিজের log আগে:</b> আমাদের কেউ কথা বলেছে? কে, কতবার, কত byte, প্রথম কবে?</li><li><b>কার:</b> <code>whois</code>, ASN। বাসার internet, hosting, নাকি Tor?</li><li><b>Passive DNS:</b> এই IP-তে আগে কোন কোন domain ছিল?</li><li><b>Reputation:</b> VirusTotal, AbuseIPDB, GreyNoise। শেষেরটা বলে এটা পুরো internet scan করা bot, নাকি শুধু আপনাকেই লক্ষ্য করছে।</li><li><b>সিদ্ধান্ত ও নিশ্চয়তা:</b> Low / Medium / High, আর কেন।</li></ol>
${code('bash', R`
IP=203.0.113.77
grep "$IP" data/flows.csv | awk -F, '{n++; o+=$6; h[$2]=1} END {print n" flows, "o" bytes out"; for (x in h) print "host:", x}'
grep "$IP" data/flows.csv | sed -n '1p;$p' | cut -d, -f1`, R`
166 flows, 85563 bytes out
host: 10.20.4.31
2026-05-04T10:10:00Z
2026-05-04T23:56:08Z`)}
${warn('OPSEC', 'Attacker-এর domain নিজের browser-এ খুলবেন না, আর গোপন file public site-এ upload করবেন না। তারাও VirusTotal দেখে; নিজেদের file সেখানে উঠলে বোঝে ধরা পড়েছে।')}
<h2>ভাগাভাগির ভাষা</h2>
${tbl(['TLP', 'কাকে দেওয়া যায়'], [
  ['<b>TLP:RED</b>', 'শুধু এই ঘরের মানুষ'],
  ['<b>TLP:AMBER+STRICT</b>', 'শুধু নিজের প্রতিষ্ঠান'],
  ['<b>TLP:AMBER</b>', 'প্রতিষ্ঠান ও তার client, দরকার অনুযায়ী'],
  ['<b>TLP:GREEN</b>', 'নিজের community'],
  ['<b>TLP:CLEAR</b>', 'সবাই']
])}
<p>যন্ত্রে যন্ত্রে আদান-প্রদানের ভাষা <b>STIX</b>, আর পাঠানোর নিয়ম <b>TAXII</b>। বিনামূল্যের platform: <b>MISP</b>, <b>OpenCTI</b>।</p>
<h2>Feed ভালো কি না, মাপুন</h2>
<ul><li>৩০ দিনে এই feed থেকে কয়টা alert, তার কয়টা সত্যি?</li><li>কয়টা IOC অন্য feed-এও আছে? (৯৫% হলে টাকা দিচ্ছেন কেন?)</li><li>গড়ে কত পুরনো?</li><li>CDN বা Google-এর IP আছে? থাকলে একদিন নিজের ব্যবসা নিজেই block করবেন।</li></ul>
${lab('Report থেকে কাজ', '<ol><li><code>thedfirreport.com</code> বা CISA-র যেকোনো একটা advisory খুলুন।</li><li>ওপরের table-এর মতো সাজান: IOC আলাদা, TTP আলাদা।</li><li>৩টা TTP-র ATT&CK ID বসান।</li><li>একটা TTP বেছে লিখুন: কোন log লাগবে, আর <code>labs/rules/</code>-এর ছাঁচে একটা Sigma rule।</li><li>Management-এর জন্য ৩ লাইন: এটা কি আমাদের চিন্তার বিষয়? কেন?</li></ol>')}
${oops([
  ['হাজার IOC সরাসরি block list-এ', 'বৈধ সেবা বন্ধ', 'যাচাই, মেয়াদ, আগে শুধু alert'],
  ['IOC না পেলে “আমরা নিরাপদ”', 'Attacker IP বদলেছে', 'TTP দিয়েও খুঁজুন'],
  ['“অমুক দেশ করেছে” বলে দেওয়া', 'Attribution খুব কঠিন, false flag থাকে', 'কী করেছে সেটা লিখুন, নিশ্চয়তার মাত্রাসহ']
])}`, iv: [
  ['IOC আর TTP-র পার্থক্য?', 'IOC নির্দিষ্ট চিহ্ন (IP, hash), দ্রুত বাসি হয়। TTP আচরণ, বদলানো কঠিন, detection হিসেবে বেশি টেকসই।'],
  ['একটা সন্দেহজনক IP পেলেন। কীভাবে তদন্ত করবেন?', 'আগে নিজের log-এ কে কথা বলেছে; তারপর whois/ASN, passive DNS, reputation, GreyNoise; পুরোটা মিলিয়ে নিশ্চয়তার মাত্রাসহ সিদ্ধান্ত।'],
  ['Strategic, operational, tactical intel?', 'Strategic: management-এর জন্য প্রবণতা ও ঝুঁকি। Operational: চলমান campaign ও দলের কৌশল। Tactical: IOC ও TTP, SOC-এর জন্য।'],
  ['Threat report পেলে কী করেন?', 'প্রাসঙ্গিকতা যাচাই, IOC দিয়ে পেছনের log খোঁজা, TTP থেকে detection ফাঁক খোঁজা ও rule লেখা, exploit হওয়া CVE আমাদের আছে কি না, তারপর ছোট সারাংশ।'],
  ['Feed-এর মান কীভাবে মাপবেন?', 'True positive হার, অন্য feed-এর সাথে মিল, সময়োপযোগিতা, context আছে কি না, আর কোনো সিদ্ধান্ত বদলেছে কি না।']
]});

HB.deep('threat-hunting', { body: `
<h2>ভালো hypothesis-এর ব্যাকরণ</h2>
<p>“দেখি খারাপ কিছু আছে কি না” কোনো hunt নয়। ছাঁচটা হলো:</p>
<p><b>যদি</b> [attacker এই technique ব্যবহার করে থাকে], <b>তাহলে</b> [এই log-এ] <b>দেখব</b> [এই চিহ্ন], <b>আর</b> [এটা দিয়ে] বৈধ কাজ আলাদা করব।</p>
${tbl(['খারাপ', 'ভালো'], [
  ['PowerShell দেখি', 'যদি কেউ scheduled task দিয়ে থেকে গিয়ে থাকে (T1053.005), তাহলে process log-এ এমন <code>schtasks /create</code> দেখব যার path user-writable; software deploy-এর account বাদ দিয়ে'],
  ['DNS দেখি', 'যদি DNS tunneling চলে (T1071.004), তাহলে একটা domain-এর নিচে ৫০টার বেশি আলাদা লম্বা subdomain দেখব, চেনা CDN বাদে']
])}
<h2>Stacking: বিরলকে ওপরে আনা</h2>
${code('KQL: কোন parent-child জোড়া ৫০০ যন্ত্রের মাত্র ১-২টায়', R`
DeviceProcessEvents
| where TimeGenerated > ago(14d)
| extend pair = strcat(tolower(InitiatingProcessFileName), " -> ", tolower(FileName))
| summarize hosts = dcount(DeviceName), n = count(), sample = any(ProcessCommandLine) by pair
| where hosts <= 2
| order by n asc`)}
${code('bash: একই ভাবনা, lab data-তে', R`
jq -r 'select(.EventID==1) | (.ParentImage | split("\\") | last) + " -> " + (.Image | split("\\") | last)' \
  data/windows.jsonl | sort | uniq -c | sort -n`, R`
      1 cmd.exe -> 7z.exe
      1 OUTLOOK.EXE -> WINWORD.EXE
      1 powershell.exe -> schtasks.exe
      1 WINWORD.EXE -> powershell.exe
      8 explorer.exe -> chrome.exe
      8 explorer.exe -> EXCEL.EXE
      8 svchost.exe -> powershell.exe`)}
<p>কোনো rule নেই, কোনো IOC নেই; শুধু গুনেই পুরো আক্রমণটা ওপরের চার লাইনে।</p>
<h2>পুরো একটা hunt: আমাদের lab-এর দিন</h2>
${flow([['Hypothesis', 'কারও PC থেকে C2 চলছে'], ['Beacon', '10.20.4.31 → 203.0.113.77, ৩০০ সেকেন্ড', 'bad'], ['Pivot: host', 'একই host থেকে ১৪টা যন্ত্রে 445', 'bad'], ['Pivot: account', '<code>svc_backup</code> FS01-এ ঢুকেছে', 'bad'], ['Pivot: data', 'FS01 থেকে ২১.৮ GB বাইরে', 'bad'], ['ফল', 'Incident + ৩টা নতুন rule', 'good']], { cap: 'প্রতিটা উত্তর পরের প্রশ্নটা দেয়' })}
<h2>Hunt-এর ফল কখনো শূন্য নয়</h2>
<p>কিছু না পেলেও তিনটা জিনিস পাওয়া যায়: (১) একটা নতুন automated rule, (২) একটা log-এর ফাঁক ধরা পড়া, (৩) “স্বাভাবিক” কেমন তার লেখা বর্ণনা। এগুলো না লিখলে hunt-টা নষ্ট।</p>
${code('hunt report-এর ছাঁচ', R`
Hunt:        H-014  Scheduled task persistence (T1053.005)
Hypothesis:  যদি ... তাহলে ...
Data:        Sysmon 1, 4698; ৩০ দিন; ৪১২/৪৭০ host (৫৮টায় log নেই! → ticket)
Query:       git link
ফল:          ১,২০৪টা task; ৩৮টা user-writable path; ৩৭টা বৈধ updater; ১টা সন্দেহজনক → INC-211
নতুন rule:   win_schtasks_user_path.yml
পরের বার:    Linux cron-এ একই hunt`)}
<h2>Hunting maturity</h2>
${tbl(['স্তর', 'কেমন'], [
  ['০', 'শুধু alert এলে নড়ি'],
  ['১', 'Report-এর IOC দিয়ে খুঁজি'],
  ['২', 'অন্যের লেখা hunt চালাই'],
  ['৩', 'নিজেরা hypothesis ও data analysis করি'],
  ['৪', 'সফল hunt নিজে নিজে automated detection হয়']
])}
${lab('তিনটা hunt', `<ol><li><b>Beacon:</b> <code>beacon_hunter.py</code>-এর ফলে “only this host” দুটো লাইন। কোনটা C2, কোনটা নয়? দ্বিতীয়টা তাহলে কী? (ইঙ্গিত: বের হওয়া byte দেখুন।)</li><li><b>Stacking:</b> ওপরের <code>jq</code> command চালান। Parent-child-এর বদলে <code>User</code> + <code>Image</code> দিয়ে করুন।</li><li><b>নিজের:</b> <code>data/dns.csv</code>-তে এমন domain খুঁজুন যেখানে মাত্র একটা client যায়। Query নিজে লিখুন।</li></ol><p>যেকোনো একটার পুরো report ওপরের ছাঁচে লিখে GitHub-এ রাখুন।</p>`)}
${oops([
  ['যত ইচ্ছা data, কোনো প্রশ্ন নেই', 'তিন দিন পর ক্লান্তি, ফল নেই', 'Hypothesis + সময়সীমা (যেমন ৪ ঘণ্টা)'],
  ['Log আছে ধরে নেওয়া', '“পাইনি” আসলে “দেখিইনি”', 'আগে data coverage মাপুন'],
  ['সন্দেহজনক পেয়ে একাই চালিয়ে যাওয়া', 'IR দেরি হয়', 'সীমা পেরোলে incident খুলুন']
])}`, iv: [
  ['Threat hunting আর alert দেখার পার্থক্য?', 'Alert reactive: rule ডাকে। Hunting proactive: ধরে নেওয়া হয় কেউ ভেতরে আছে, hypothesis নিয়ে খোঁজা হয় যা কোনো rule ধরেনি।'],
  ['একটা hunt-এর উদাহরণ দিন, শুরু থেকে শেষ।', 'Lab-এর beacon hunt বলুন: hypothesis, CV ও বিরলতা, পাওয়া host, scan ও account-এ pivot, exfiltration, তারপর incident ও নতুন rule। সংখ্যাসহ বললে বিশ্বাসযোগ্য হয়।'],
  ['Hunt-এ কিছু না পেলে সময় নষ্ট?', 'না: coverage-এর ফাঁক, baseline, আর automated rule পাওয়া যায়। তবে “পাইনি” আর “দেখার মতো log ছিল না” আলাদা করে লিখতে হবে।'],
  ['Stacking কী?', 'একটা বৈশিষ্ট্য গুনে সাজানো; হাজার যন্ত্রে যা সাধারণ সেটা বাদ, যা বিরল সেটা আগে দেখা। বড়, একই রকম environment-এ সবচেয়ে ভালো কাজ করে।'],
  ['কোন hunt আগে করবেন কীভাবে ঠিক করেন?', 'আপনার খাতের attacker-এর technique, সবচেয়ে দামি asset, যেখানে detection নেই, আর যেখানে log আছে: এই চারের মিল যেখানে।']
]});

HB.deep('incident-response', { body: `
<h2>প্রথম ঘণ্টা: কে কী করবে</h2>
${tbl(['ভূমিকা', 'কাজ', 'যা করবে না'], [
  ['Incident Commander', 'সিদ্ধান্ত, ক্রম, সময় ধরা', 'নিজে log ঘাঁটা'],
  ['Technical lead', 'তদন্ত ও containment-এর পরিকল্পনা', 'Management-কে ফোন'],
  ['Scribe', 'সব কিছু সময়সহ লেখা', ''],
  ['Communications', 'Management, গ্রাহক, legal', 'না জেনে আন্দাজ বলা']
], 'ছোট দলে একজন দুটো ভূমিকা নিতে পারে, কিন্তু Commander আর তদন্তকারী এক হলে দুটোই খারাপ হয়')}
<p>আগে থেকে ঠিক করা চাই: <b>অফিসের chat আক্রান্ত হলে কোথায় কথা হবে?</b> Attacker আপনার Teams পড়তে পারলে সব পরিকল্পনা জেনে যাবে।</p>
<h2>Containment: দ্রুত, না সম্পূর্ণ?</h2>
${tbl(['পরিস্থিতি', 'সিদ্ধান্ত'], [
  ['Encryption চলছে, বা data বেরোচ্ছে', '<b>এখনই কাটুন।</b> নিখুঁত হওয়ার সময় নেই'],
  ['একটা PC-তে সাধারণ malware', 'Isolate, তারপর ব্যাপ্তি'],
  ['ধৈর্যশীল attacker, অনেক জায়গায়', 'সংক্ষিপ্ত নজরদারি, সব পথ জেনে <b>একসাথে</b> কাটা; সিদ্ধান্ত Commander ও management-এর']
])}
<h2>প্রমাণ সংগ্রহের ক্রম (order of volatility)</h2>
<p>যেটা আগে হারায় সেটা আগে: <b>memory → চলমান process ও network → disk → log → backup</b>।</p>
${code('bash: Linux host থেকে দ্রুত সংগ্রহ (বদলায় না, শুধু পড়ে)', R`
OUT=/mnt/evidence/$(hostname)-$(date -u +%Y%m%dT%H%M%SZ); mkdir -p "$OUT"   # আলাদা disk-এ, আক্রান্ত disk-এ নয়
date -u               > "$OUT/time.txt"
ps auxwwf             > "$OUT/ps.txt"
ss -tunap             > "$OUT/net.txt"
last -Faiw            > "$OUT/logins.txt"
find / -xdev -mtime -3 -type f -ls 2>/dev/null > "$OUT/changed-3d.txt"
for u in $(cut -d: -f1 /etc/passwd); do crontab -l -u "$u" 2>/dev/null | sed "s/^/$u: /"; done > "$OUT/cron.txt"
systemctl list-unit-files --state=enabled > "$OUT/units.txt"
cp -a /var/log "$OUT/log"
cd "$OUT" && find . -type f ! -name SHA256SUMS -exec sha256sum {} + > SHA256SUMS`)}
<p>শেষ লাইনের hash প্রমাণ করে পরে কেউ বদলায়নি। সাথে <b>chain of custody</b>: কে, কখন, কোথা থেকে নিল, কাকে দিল।</p>
<h2>Playbook: ransomware</h2>
${flow([['আটকান', 'আক্রান্ত host isolate; backup আলাদা; file share বন্ধ', 'bad'], ['চাবি', 'Privileged session বাতিল, সন্দেহজনক account disable', 'bad'], ['ব্যাপ্তি', 'Note, extension, hash, task দিয়ে খোঁজ', 'warn'], ['ঢোকার পথ', 'VPN? phishing? খোলা RDP? এটা বন্ধ না করে restore নয়', 'warn'], ['জানান', 'Legal, management, নিয়ন্ত্রক; আইনি সময়সীমা দেখুন'], ['ফেরান', 'পরিষ্কার image, backup যাচাই, AD আগে', 'good'], ['নজর', '৩০ দিন বাড়তি monitoring', 'good']], { dir: 'col' })}
<h2>“শেষ” কখন?</h2>
<ol><li>ঢোকার পথ জানা ও বন্ধ।</li><li>সব persistence সরানো, প্রমাণসহ।</li><li>সব আক্রান্ত credential বদলানো।</li><li>একই আচরণ ধরার rule চালু ও পরীক্ষিত।</li><li>১৪-৩০ দিন নতুন চিহ্ন নেই।</li></ol>
<h2>Post-incident review: দোষ নয়, কারণ</h2>
<p>“salma click করেছেন” মূল কারণ নয়। ৫ বার “কেন” জিজ্ঞেস করুন:</p>
<p>Malware চলল কেন? → Macro চালু ছিল। <b>কেন?</b> → Accounts-এর পুরনো file-এর জন্য ছাড়। <b>কেন?</b> → মেয়াদ ছাড়া exception। <b>কেন?</b> → Exception review-এর নিয়ম নেই। <b>সমাধান: সব exception-এ মেয়াদ।</b></p>
<h2>Tabletop: কাগজে মহড়া</h2>
<p>বছরে অন্তত দুবার, ৯০ মিনিট, কোনো computer ছাড়া। একজন গল্প বলে: “শুক্রবার রাত ১১টা, file server-এর file খুলছে না। কে ফোন পায়?” সবচেয়ে দামি ফল হলো যেসব প্রশ্নের উত্তর কেউ জানে না।</p>
${lab('একটা পুরো incident report', `<ol><li><code>labs/</code>-এর সব tool চালিয়ে ৪ মে-র পুরো ঘটনা জোগাড় করুন।</li><li><code>templates/incident-report.md</code> ভরুন। সময়রেখায় অন্তত ১০টা লাইন, প্রতিটায় প্রমাণ।</li><li>সারাংশ এমন হবে যেন আপনার মা পড়েও বোঝেন।</li><li>“যা জানি না” অংশ খালি রাখা যাবে না।</li><li>৩টা উন্নতি লিখুন, প্রতিটায় মালিক ও তারিখ।</li></ol><p>Interview-এ “একটা incident-এর কথা বলুন” প্রশ্নের উত্তর তৈরি হয়ে গেল; শুধু সৎভাবে বলবেন যে এটা lab।</p>`)}
${oops([
  ['আক্রান্ত যন্ত্রে domain admin দিয়ে login', 'Attacker-কে চাবি উপহার', 'Local বা আলাদা IR account, EDR দিয়ে দূর থেকে'],
  ['মূল কারণ না জেনে restore', 'এক সপ্তাহে আবার', 'আগে ঢোকার পথ বন্ধ'],
  ['সময়রেখা পরে লিখব', 'কেউ মনে রাখতে পারে না', 'Scribe, প্রথম মিনিট থেকে']
])}`, iv: [
  ['IR-এর ধাপগুলো বলুন।', 'Preparation, Detection & Analysis, Containment, Eradication, Recovery, Lessons learned। NIST SP 800-61r3 এখন এটাকে CSF 2.0-এর চলমান কাজের সাথে মেলায়; ধাপগুলো সোজা রেখা নয়, ঘুরে ঘুরে চলে।'],
  ['আক্রান্ত server বন্ধ করবেন, নাকি চালু রাখবেন?', 'সাধারণত network থেকে আলাদা করে চালু রাখা, কারণ memory-তে প্রমাণ। তবে encryption চলতে থাকলে আর isolate না করা গেলে বন্ধ করাও ঠিক সিদ্ধান্ত।'],
  ['Order of volatility কী?', 'যে প্রমাণ আগে হারায় তা আগে নেওয়া: memory, network/process, disk, log, archive।'],
  ['Containment আর eradication-এর পার্থক্য?', 'Containment ছড়ানো থামায় (isolate, block, disable)। Eradication কারণ ও চিহ্ন সরায় (persistence, দুর্বলতা, চুরি হওয়া credential)।'],
  ['CEO জিজ্ঞেস করলেন “data গেছে?”, আপনি নিশ্চিত নন। কী বলবেন?', 'যা জানি, যা জানি না, আর কখন জানব। যেমন: “২১.৮ GB একটা অচেনা ঠিকানায় গেছে, এটা নিশ্চিত। ভেতরে গ্রাহকের তথ্য ছিল কি না বিকেল ৪টার মধ্যে জানাব।” আন্দাজ নয়।']
]});

HB.deep('governance', { body: `
<h2>Policy, Standard, Procedure: তিনটা আলাদা কাগজ</h2>
${tbl(['দলিল', 'বলে', 'উদাহরণ', 'কে সই করে'], [
  ['Policy', 'কী চাই', '“সব remote access-এ শক্ত authentication লাগবে”', 'Management'],
  ['Standard', 'ঠিক কতটা', '“FIDO2 বা number-matching push; SMS নয়”', 'Security প্রধান'],
  ['Procedure', 'কীভাবে করব', 'নতুন কর্মীর MFA বসানোর ১২টা ধাপ', 'IT দল'],
  ['Guideline', 'পরামর্শ', 'ভালো passphrase বানানোর উপায়', '']
])}
<h2>একটা control, অনেক framework</h2>
<p>ISO, SOC 2, PCI: প্রতিটার জন্য আলাদা কাজ নয়। একবার ভালো করে করুন, তারপর মিলিয়ে দিন:</p>
${tbl(['আপনার control', 'NIST CSF 2.0', 'ISO 27001:2022 Annex A', 'PCI DSS 4'], [
  ['Admin access-এ MFA', 'PR.AA', 'A.8.5', 'Req. 8'],
  ['কেন্দ্রীয় log ও নজর', 'DE.CM', 'A.8.15, A.8.16', 'Req. 10'],
  ['Vulnerability ব্যবস্থাপনা', 'ID.RA', 'A.8.8', 'Req. 6, 11'],
  ['Backup ও restore test', 'PR.DS, RC.RP', 'A.8.13', ''],
  ['Access review', 'PR.AA', 'A.5.18', 'Req. 7']
], 'Interview-এ নম্বর মুখস্থ বলতে হয় না; “একবার করে বহু জায়গায় মেলানো” ভাবনাটা বলতে হয়')}
<h2>Audit-এর জন্য প্রমাণ (evidence)</h2>
<p>Auditor “আমরা করি” শোনেন না, দেখতে চান। ভালো প্রমাণে <b>কী, কখন, কে, কোন system থেকে</b> থাকে:</p>
<ul><li>❌ “সবার MFA আছে” লেখা email</li><li>🟡 একটা screenshot, তারিখ নেই</li><li>✅ IdP থেকে export করা তালিকা, তারিখসহ, query-টাও, আর ৩ জন ব্যতিক্রমের অনুমোদন</li></ul>
<p>সবচেয়ে ভালো: প্রতি মাসে নিজে নিজে এই export জমা হয়। তাহলে audit-এর আগের সপ্তাহে কেউ রাত জাগে না।</p>
<h2>যে সংখ্যা management-কে দেখাবেন</h2>
${tbl(['দেখাবেন না', 'দেখাবেন', 'কেন'], [
  ['“১২ লাখ আক্রমণ আটকেছি”', 'Critical দুর্বলতা SLA-র মধ্যে ঠিক হওয়ার হার: ৭৮% → ৯১%', 'প্রথমটা সিদ্ধান্ত বদলায় না'],
  ['“৪৫,০০০ alert”', 'আসল incident ৬টা; ধরতে গড়ে ৪ ঘণ্টা, আটকাতে ২ ঘণ্টা', 'উন্নতি মাপা যায়'],
  ['“Phishing click ৮%”', 'Phishing <b>জানানোর</b> হার: ১২% → ৪১%', 'ভালো আচরণ দেখায়'],
  ['৩০টা graph', '৩টা সংখ্যা + ১টা সিদ্ধান্তের অনুরোধ', 'মানুষের সময় কম']
])}
<h2>Vendor-এর ঝুঁকি</h2>
<ol><li>আমাদের কোন data পাবে? কিছু না হলে ছোট যাচাই।</li><li>SOC 2 Type II বা ISO certificate আছে? <b>Scope আর exception</b> অংশ পড়ুন, শুধু logo নয়।</li><li>Breach হলে কত ঘণ্টায় জানাবে? চুক্তিতে?</li><li>আমাদের network-এ ঢোকে? কীভাবে, কতক্ষণ?</li><li>চুক্তি শেষে data মুছবে, প্রমাণ দেবে?</li></ol>
<h2>BCP/DR: দুটো সংখ্যা আর একটা পরীক্ষা</h2>
<p><b>RPO ৪ ঘণ্টা</b> মানে সর্বোচ্চ ৪ ঘণ্টার কাজ হারাতে রাজি, তাই backup ৪ ঘণ্টা পরপর। <b>RTO ৮ ঘণ্টা</b> মানে ৮ ঘণ্টায় চালু। এবার আসল প্রশ্ন: ৫ TB restore করতে আপনার network-এ কত সময় লাগে? ১ Gbps-এ তত্ত্বে প্রায় ১১ ঘণ্টা। অর্থাৎ RTO আজই মিথ্যা। এটা কাগজে নয়, <b>পরীক্ষায়</b> ধরা পড়ে।</p>
${lab('এক পাতার মাসিক report', '<ol><li>এই বইয়ের lab-এর ফল থেকে সংখ্যা নিন: ৬০টা vulnerability, ১০টা alert, ১টা বড় incident।</li><li>এক পাতায়: ৩টা সংখ্যা, ১টা ছোট গল্প, ১টা অনুরোধ (“VPN-এ FIDO2-র জন্য X টাকা, কারণ …”)।</li><li>কোনো সংক্ষিপ্ত নাম ব্যাখ্যা ছাড়া নয়।</li><li>প্রযুক্তি জানেন না এমন কাউকে ২ মিনিটে পড়ান। তিনি যদি বলতে পারেন আপনি কী চাইছেন, পাস।</li></ol>')}
${oops([
  ['Internet থেকে policy কপি', 'কেউ মানে না, audit-এ ধরা', 'যা আসলে করেন বা করবেন, শুধু তাই লিখুন'],
  ['DR plan আছে, পরীক্ষা নেই', 'বিপদের দিন জানা যায় password কোথায় কেউ জানে না', 'বছরে অন্তত একবার আসল restore'],
  ['Audit log admin নিজেই মুছতে পারে', 'প্রমাণ নেই', 'আলাদা, শুধু-যোগ-করা-যায় storage']
])}`, iv: [
  ['Policy, standard আর procedure-এর পার্থক্য?', 'Policy কী ও কেন, standard মাপা যায় এমন শর্ত, procedure ধাপে ধাপে কীভাবে।'],
  ['ISO 27001 আর SOC 2-এর পার্থক্য?', 'ISO 27001 হলো ISMS-এর আন্তর্জাতিক মান, certificate দেয়। SOC 2 হলো auditor-এর report, Trust Services Criteria অনুযায়ী; Type I একদিনের ছবি, Type II কয়েক মাস ধরে control চলেছে কি না।'],
  ['RTO আর RPO?', 'RTO: কত সময়ে ফিরতে হবে। RPO: কতটা data হারানো মানা যায়। RPO ঠিক করে backup-এর ঘনত্ব, RTO ঠিক করে restore-এর নকশা।'],
  ['Security-র কোন metric ভালো?', 'যেটা সিদ্ধান্ত বদলায়: MTTD/MTTR, SLA-র মধ্যে ঠিক হওয়ার হার, MFA/EDR coverage, phishing জানানোর হার। “কত আটকালাম” প্রায় অর্থহীন।'],
  ['Compliance থাকলে কি নিরাপদ?', 'না। Compliance নির্দিষ্ট scope-এ ন্যূনতম মান প্রমাণ করে। আসল ঝুঁকি scope-এর বাইরে থাকতে পারে। তবে শৃঙ্খলা আর budget আনতে কাজে লাগে।']
]});
})();
