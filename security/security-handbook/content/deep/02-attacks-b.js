(() => { const R = String.raw;

HB.deep('lateral-movement', { body: `
<h2>কোন দরজা দিয়ে পাশের ঘরে যায়</h2>
${tbl(['পথ', 'Port', 'Log-এ চিহ্ন', 'বৈধ ব্যবহার', 'ATT&CK'], [
  ['RDP', '3389', '4624 type 10, 1149', 'Admin, দূর থেকে কাজ', 'T1021.001'],
  ['SMB + admin share', '445', '4624 type 3, 5140 (<code>ADMIN$</code>), নতুন service 7045', 'File share, software বিতরণ', 'T1021.002'],
  ['WinRM / PowerShell Remoting', '5985, 5986', '<code>wsmprovhost.exe</code> process', 'Automation', 'T1021.006'],
  ['WMI', '135 + dynamic', '<code>WmiPrvSE.exe</code>-এর নিচে নতুন process', 'Monitoring', 'T1047'],
  ['SSH', '22', '<code>Accepted</code> লাইন', 'Linux admin', 'T1021.004']
])}
<h2>চাবি কোথা থেকে আসে</h2>
<p>একজন admin আপনার PC-তে login করলে তাঁর চাবির একটা রূপ <b>memory</b>-তে থেকে যায় (Windows-এ LSASS process)। সেই PC দখল হলে attacker ওই চাবি তুলে নেয়। Password জানার দরকারও হয় না: <b>pass-the-hash</b>-এ শুধু hash দেখিয়েই ঢোকা যায়।</p>
${graph({ h: 300, nodes: { a: [110, 70, 'PC-09\nদখল হয়েছে', 'bad'], b: [360, 70, 'LSASS memory\nIT admin-এর hash', 'warn'], c: [610, 70, 'FS01\nfile server', 'bad'], d: [360, 220, 'DC01\nপুরো domain', 'bad'], e: [110, 220, 'Domain admin\nFS01-এ login করা', 'warn'] }, edges: [['a', 'b', 'চাবি তোলা', 'bad'], ['b', 'c', 'hash দিয়ে', 'bad'], ['c', 'e', ''], ['e', 'd', 'শেষ চাবি', 'bad']], cap: 'একটা সাধারণ PC থেকে পুরো domain: মাঝে শুধু দুটো ভুলে-রাখা চাবি' })}
<h2>Tiering: চাবিকে নিচে নামতে না দেওয়া</h2>
${tbl(['Tier', 'কী থাকে', 'Login নিয়ম'], [
  ['Tier 0', 'Domain controller, identity server, backup', 'শুধু আলাদা admin যন্ত্র থেকে'],
  ['Tier 1', 'Server, database', 'Server admin account'],
  ['Tier 2', 'সাধারণ PC', 'Helpdesk account']
], 'ওপরের tier-এর account কখনো নিচের tier-এ login করবে না। এই একটা নিয়ম অনেক আক্রমণ থামায়')}
<p>সাথে <b>LAPS</b>: প্রতিটা PC-র local admin password আলাদা আর নিজে নিজে বদলায়। নইলে এক PC-র চাবিতে সব PC খোলে।</p>
<h2>Flow log থেকে ধরা</h2>
<p>একটা সাধারণ PC দিনে কয়টা আলাদা যন্ত্রে port 445-এ যায়? সাধারণত ২-৩টা file server। হঠাৎ ১৪টা মানে সে খুঁজছে।</p>
${code('bash', `python3 flow_hunts.py data/flows.csv`, R`
[HIGH] internal scan: 10.20.4.31 -> 14 hosts on port 445
[HIGH] large upload:  10.20.0.12 -> 203.0.113.99  21.8 GB`)}
${code('KQL: একটা account হঠাৎ অনেক host-এ', R`
SecurityEvent
| where TimeGenerated > ago(1h) and EventID == 4624 and LogonType in (3, 10)
| where TargetUserName !endswith "$"
| summarize hosts = dcount(Computer), list = make_set(Computer, 20) by TargetUserName, IpAddress
| where hosts >= 8
| order by hosts desc`)}
<p><code>$</code> দিয়ে শেষ হওয়া নাম হলো যন্ত্রের নিজের account, সেগুলো বাদ। Vulnerability scanner আর monitoring server-ও এখানে উঠবে; তাদের নাম আর <b>IP দুটো মিলিয়ে</b> ছাড় দিন।</p>
<h2>ঠেকানোর তালিকা, লাভ অনুযায়ী</h2>
<ol><li>PC থেকে PC-তে 445, 3389, 5985 <b>host firewall দিয়ে বন্ধ</b>। কর্মীদের এটা প্রায় কখনোই লাগে না।</li><li>LAPS চালু।</li><li>Tier 0 আলাদা; admin-দের “Protected Users” দলে রাখা।</li><li>Credential Guard চালু, NTLM কমানো।</li><li>Admin-এর জন্য PAM আর bastion, সব session লেখা থাকে।</li></ol>
${lab('নিজে scan ধরুন', '<ol><li><code>labs/flow_hunts.py</code> খুলে <code>min_targets</code> ৮ থেকে ৩ করুন। নতুন কেউ এলো?</li><li><code>data/flows.csv</code>-তে <code>10.20.4.31</code>-এর পুরো দিনটা সময় ধরে পড়ুন: beacon কখন শুরু, scan কখন? মাঝে কত ঘণ্টা?</li><li>একটা বাক্যে সম্পর্কটা লিখুন: “১০:১০-এ beacon, ২০:১৫-তে scan, ২১:৩০-এ অন্য host থেকে upload।” অভিনন্দন, আপনি তিনটা alert-কে একটা incident বানালেন।</li></ol>')}
${oops([
  ['সব কাজে domain admin ব্যবহার', 'চাবি সব PC-তে ছড়িয়ে পড়ে', 'কাজের জন্য সবচেয়ে ছোট account'],
  ['ভেতরের traffic-এ কোনো log নেই', 'Firewall শুধু বাইরের দরজা দেখে', 'Internal flow log, EDR'],
  ['Scanner-এর account পুরো ছাড়', 'Attacker ঠিক সেই account খোঁজে', 'Account + IP + সময়, তিনটা মিললে তবে ছাড়']
])}`, iv: [
  ['Pass-the-hash কী, কীভাবে ঠেকাবেন?', 'Password না জেনে NTLM hash দিয়ে login। ঠেকাতে: LAPS, tiering, Credential Guard, NTLM সীমিত করা, PC-থেকে-PC SMB বন্ধ।'],
  ['Lateral movement ধরতে কোন log লাগবে?', '4624/4625 (type 3, 10), 4648, 7045, process creation, internal flow, আর EDR। মূল সংকেত হলো “এই account বা host আগে কখনো ওখানে যায়নি।”'],
  ['Admin-এর বৈধ remote কাজ আর attacker-এর কাজ কীভাবে আলাদা করবেন?', 'Source যন্ত্র কি admin workstation? সময়, change ticket, স্বাভাবিক পরিধি, আর login-এর পরে কী চালাল। সন্দেহ থাকলে admin-কে অন্য মাধ্যমে জিজ্ঞেস করা।'],
  ['Flat network কেন বিপজ্জনক?', 'একটা যন্ত্র দখল হলেই সব যন্ত্র নাগালে। Segmentation blast radius কমায়, আর সীমানা পেরোনোর চেষ্টাটা নিজেই একটা alert হয়।'],
  ['Logon type 3 আর 10 কী?', '3 হলো network logon (যেমন SMB), 10 হলো RemoteInteractive (RDP)। 2 হলো যন্ত্রের সামনে বসে।']
]});

HB.deep('c2', { body: `
<h2>হৃদস্পন্দন মাপা</h2>
<p>মানুষ এলোমেলো, যন্ত্র নিয়মিত। দুই যোগাযোগের মাঝের সময়গুলো নিয়ে দুটো সংখ্যা বের করুন: গড় আর standard deviation। ভাগ করলে পাওয়া যায় <b>CV</b> (coefficient of variation)। CV শূন্যের কাছে মানে ঘড়ি ধরা।</p>
${code('python: labs/beacon_hunter.py-এর মূল অংশ', R`
gaps = [b - a for a, b in zip(t, t[1:])]
cv = pstdev(gaps) / mean(gaps)
if cv <= 0.2:
    found.append((len(clients[dst]), cv, src, dst, ...))   # কতজন যায়, সেটা আগে`)}
${code('bash', `python3 beacon_hunter.py data/flows.csv`, R`
src          dst            port count   every    CV  clients
10.20.0.12   203.0.113.99    443    22     60s  0.00  1  <-- only this host!
10.20.4.31   203.0.113.77    443   166    300s  0.04  1  <-- only this host!
10.20.4.11   192.0.2.10      443    96    900s  0.00  6
10.20.4.12   192.0.2.10      443    96    900s  0.00  6
...`)}
<p>খেয়াল করুন: <code>192.0.2.10</code>-এর CV আরও নিখুঁত, কিন্তু সেটা software update। তফাতটা শেষ column-এ: সেখানে <b>সবাই</b> যায়। <code>203.0.113.77</code>-এ যায় শুধু একজন। নিয়মিত <b>আর</b> বিরল, দুটো মিললে তবেই সন্দেহ।</p>
<h2>Attacker কীভাবে এটা এড়ায়, আর আপনি কী করবেন</h2>
${tbl(['তাদের কৌশল', 'ফল', 'আপনার পাল্টা'], [
  ['Jitter: ৩০০ সেকেন্ড ± ৩০%', 'CV বাড়ে', 'সীমা শিথিল করে বিরলতার সাথে মেলান'],
  ['দিনে ১-২ বার কথা', 'সংখ্যা কম', 'সপ্তাহ বা মাস ধরে দেখুন'],
  ['Cloud, chat বা GitHub-এর আড়ালে', 'Domain দেখতে বৈধ', 'কোন <b>process</b> কথা বলছে দেখুন (EDR)'],
  ['CDN-এর পেছনে', 'IP কাজে লাগে না', 'SNI, JA4 fingerprint, domain-এর বয়স'],
  ['DNS দিয়ে', 'Proxy দেখে না', 'DNS log']
])}
<h2>DNS tunneling ধরা</h2>
<p>DNS প্রায় সব network-এ খোলা থাকে। তাই কেউ data-কে subdomain বানিয়ে পাঠায়: <code>k3f9x…q7.t.evil-tunnel.example</code>। চেনার তিন চিহ্ন: নাম <b>লম্বা</b>, <b>এলোমেলো</b> (entropy বেশি), আর <b>প্রতিবার নতুন</b>।</p>
${code('bash', `python3 dns_tunnel.py data/dns.csv`, R`
entropy('mail') = 2.00   entropy('a8f3k2zq9x7w') = 3.58
[HIGH] 10.20.4.41 -> *.evil-tunnel.example: 180 unique names, avg length 48, entropy 4.46`)}
${warn('একা entropy যথেষ্ট নয়', 'CDN, antivirus আর tracking-ও লম্বা এলোমেলো নাম ব্যবহার করে। তাই তিনটা চিহ্ন একসাথে দেখুন, আর চেনা বড় সেবাগুলোর তালিকা বাদ দিন।')}
<h2>TLS-এর ভেতর না দেখেও কী জানা যায়</h2>
<ul><li><b>SNI:</b> কোন নামের site চাইছে (ECH চালু থাকলে দেখা যায় না)।</li><li><b>Certificate:</b> নিজে সই করা? গতকাল বানানো?</li><li><b>JA3/JA4:</b> প্রতিটা program TLS-এ একটু আলাদাভাবে “হ্যালো” বলে। সেই ভঙ্গির ছাপ। Chrome-এর user-agent, কিন্তু Go program-এর ছাপ? মিথ্যা বলছে।</li><li><b>আকার ও ছন্দ:</b> প্রতিবার ৫১০ byte গেল, ২০০ byte এলো।</li></ul>
<h2>Egress control: বেরোনোর দরজায় পাহারা</h2>
<p>বেশির ভাগ প্রতিষ্ঠান ঢোকার দরজা পাহারা দেয়, বেরোনোরটা খোলা রাখে। অথচ C2-র জন্য বেরোনোটাই লাগে।</p>
<ol><li>Server-এর জন্য: default <b>deny outbound</b>, শুধু দরকারি গন্তব্য।</li><li>কর্মীদের জন্য: সব web proxy দিয়ে, সব DNS নিজের resolver দিয়ে।</li><li>নতুন নিবন্ধিত domain (৩০ দিনের কম) block বা সতর্কতা।</li><li>সরাসরি IP-তে HTTPS: সন্দেহজনক।</li></ol>
${lab('Beacon শিকার', '<ol><li><code>beacon_hunter.py</code>-তে <code>max_cv</code> ০.২ থেকে ০.০২ করুন। আসল C2 হারিয়ে গেল, update রয়ে গেল! কেন?</li><li><code>make_data.py</code>-তে jitter <code>20</code> থেকে <code>150</code> করে data আবার বানান। এখন কোন <code>max_cv</code>-তে ধরা পড়ে?</li><li>সেই সীমায় কয়টা বাড়তি লাইন এলো? এটাই detection engineer-এর রোজকার টানাপোড়েন: বেশি ধরা বনাম কম বিরক্তি।</li></ol><p>শেষে <code>git checkout make_data.py</code> দিয়ে আগের অবস্থায় ফেরান।</p>')}
${oops([
  ['C2 IP block করে case বন্ধ', 'Malware আছে, অন্য domain-এ যাবে', 'Host isolate, persistence সরান'],
  ['সাথে সাথে block', 'Attacker টের পেয়ে দ্রুত ধ্বংস শুরু করতে পারে', 'ব্যাপ্তি জেনে একসাথে সব কাটুন; তবে data বেরোতে থাকলে অপেক্ষা নয়'],
  ['শুধু HTTP দেখা', 'DNS, ICMP, QUIC দিয়ে পালায়', 'সব বেরোনোর পথ তালিকা করুন']
])}`, iv: [
  ['Beaconing কী, কীভাবে ধরবেন?', 'নির্দিষ্ট সময় পরপর C2-তে ছোট যোগাযোগ। সময়ের ব্যবধানের CV কম, আকার প্রায় সমান, আর গন্তব্যটা খুব কম host ব্যবহার করে। বৈধ update আলাদা করতে বিরলতা জরুরি।'],
  ['HTTPS-এ লুকানো C2 decrypt ছাড়া কীভাবে ধরবেন?', 'SNI, certificate, JA4, ছন্দ, আকার, domain-এর বয়স, আর endpoint-এ কোন process কথা বলছে।'],
  ['DNS tunneling-এর চিহ্ন?', 'লম্বা, উচ্চ entropy, প্রতিবার নতুন subdomain, TXT/NULL record বেশি, একটা domain-এ অস্বাভাবিক সংখ্যক query।'],
  ['C2 পেলে সাথে সাথে block করবেন?', 'Data বেরোচ্ছে বা ransomware-এর ঝুঁকি থাকলে হ্যাঁ। নইলে অল্প সময়ে ব্যাপ্তি জেনে host isolate আর block একসাথে, যাতে বাকি আক্রান্তগুলো পালাতে না পারে।'],
  ['Egress filtering কেন দরকার?', 'C2 আর exfiltration দুটোই বেরোনোর পথ চায়। Server-এ default deny outbound থাকলে exploit সফল হলেও অনেক আক্রমণ ওখানেই থেমে যায়।']
]});

HB.deep('exfiltration', { body: `
<h2>চুরির আগের প্রস্তুতি</h2>
<p>চোর ব্যাগ গোছায়, তারপর বেরোয়। Data চুরিতেও তাই: <b>খোঁজা → জড়ো করা → চাপা (zip, password-সহ) → বের করা</b>। “গোছানো” ধাপেই ধরতে পারলে কিছু হারায় না।</p>
${tbl(['ধাপ', 'চিহ্ন', 'Log', 'ATT&CK'], [
  ['খোঁজা', 'একটা account হঠাৎ হাজার file খুলছে', 'File server 5145, DAM', 'T1083, T1039'],
  ['জড়ো করা', 'অচেনা folder-এ বড় file জমছে', 'EDR', 'T1074'],
  ['চাপা', '<code>7z a -p</code>, <code>rar</code>', 'Process creation', 'T1560.001'],
  ['বের করা', 'বড় upload, নতুন গন্তব্য', 'Flow, proxy, cloud log', 'T1041, T1567.002']
])}
<h2>Baseline বানিয়ে ধরা</h2>
<p>“১০ GB-র বেশি হলে alert” একটা দুর্বল rule: backup server রোজ ৫০০ GB পাঠায়, আর চোর ৯ GB পাঠাবে। ভালো প্রশ্ন হলো: <b>এই host-এর জন্য এটা স্বাভাবিক?</b></p>
${bars([['সোমবার', 0.4], ['মঙ্গলবার', 0.5], ['বুধবার', 0.3], ['বৃহস্পতিবার', 0.6], ['রবিবার', 0.4], ['আজ', 21.8, 'গড়ের প্রায় ৫০ গুণ']], { unit: ' GB', cap: 'FS01 থেকে বাইরে যাওয়া data (নমুনা)' })}
${code('KQL: host-এর নিজের গড়ের সাথে তুলনা', R`
let today = startofday(now());
let daily = CommonSecurityLog
    | where TimeGenerated > ago(30d)
    | where ipv4_is_private(SourceIP) and not(ipv4_is_private(DestinationIP))
    | summarize gb = sum(SentBytes) / 1e9 by SourceIP, day = startofday(TimeGenerated);
let base = daily | where day < today
    | summarize avg_gb = avg(gb), sd = stdev(gb), days = count() by SourceIP
    | where days >= 10;
daily | where day == today
| join kind=inner base on SourceIP
| where gb > 1 and gb > avg_gb + 4 * sd
| project SourceIP, gb, avg_gb, times = gb / avg_gb`)}
<p>দুটো শর্ত একসাথে কেন? শুধু “গড়ের ৪ গুণ” দিলে যে PC দিনে ২ MB পাঠায় সে ২০ MB পাঠালেও alert উঠবে। তাই ন্যূনতম ১ GB-ও চাই।</p>
<h2>Insider: ভেতরের মানুষ</h2>
<p>সব চোর বাইরের নয়। চাকরি ছাড়ার আগের দুই সপ্তাহে বড় download একটা চেনা সংকেত। তবে এখানে মানুষের গোপনীয়তা আর আইনের প্রশ্ন আছে: তদন্ত শুরুর আগে <b>HR আর legal-কে নিন</b>, আর শুধু দরকারটুকু দেখুন।</p>
<h2>DLP কোথায় বসে, কী পারে না</h2>
${tbl(['জায়গা', 'ধরে', 'ধরে না'], [
  ['Endpoint', 'USB, print, upload', 'যে যন্ত্রে agent নেই, phone দিয়ে ছবি তোলা'],
  ['Email', 'Attachment, NID বা card নম্বর', 'Password দেওয়া zip'],
  ['Web / CASB', 'ব্যক্তিগত cloud-এ upload', 'TLS inspection না থাকলে ভেতরটা'],
  ['Data-র ওপর label', 'Label সাথে সাথে যায়', 'যে file-এ কেউ label দেয়নি']
])}
<p>প্রথমে <b>শুধু দেখার mode</b>-এ চালান (block নয়), এক মাস শিখুন, তারপর সবচেয়ে নিশ্চিত নিয়মগুলোতে block দিন। প্রথম দিনেই block দিলে কাজ আটকাবে আর DLP বন্ধ করার চাপ আসবে।</p>
<h2>কতটা গেছে? প্রমাণ করা</h2>
<p>Breach হলে আইন, গ্রাহক আর management একটাই প্রশ্ন করবে: <b>ঠিক কোন data, কতজনের?</b> উত্তর দিতে আগে থেকে লাগে: database audit log, file access log, flow-এ byte গণনা, আর জানা থাকা কোন server-এ কী data। যা প্রমাণ করা যায় না, সেটা “জানি না” লিখুন; “যায়নি” লিখবেন না।</p>
${lab('২১.৮ GB-র তদন্ত', `${code('bash', R`
python3 flow_hunts.py data/flows.csv
grep "203.0.113.99" data/flows.csv | head -3
grep "203.0.113.99" data/flows.csv | wc -l
grep FS01 data/windows.jsonl | python3 -c "
import json, sys
for l in sys.stdin:
    e = json.loads(l); print(e['@timestamp'], e['EventID'], e.get('CommandLine') or e.get('TargetUserName') or '')"`, R`
[HIGH] internal scan: 10.20.4.31 -> 14 hosts on port 445
[HIGH] large upload:  10.20.0.12 -> 203.0.113.99  21.8 GB
...`)}<p>উত্তর দিন: কোন account? কোন folder? Zip কখন, upload কখন? Log কখন মোছা হলো? সব মিলিয়ে ৬ লাইনের সময়রেখা বানান।</p>`)}
${oops([
  ['শুধু আকার দেখা', 'ধীরে ধীরে রোজ ৫০০ MB ধরা পড়ে না', '৩০ দিনের যোগফলও দেখুন'],
  ['Cloud storage চেনা বলে ছাড়', 'চোরও একই সেবা ব্যবহার করে', 'অফিসের tenant আর ব্যক্তিগত tenant আলাদা করুন'],
  ['Encrypted zip দেখে থেমে যাওয়া', 'ভেতরে কী জানা যায় না', 'Zip বানানোর আগের file access log দেখুন']
])}`, iv: [
  ['Data exfiltration কীভাবে ধরবেন?', 'Host-এর নিজের baseline-এর তুলনায় upload, নতুন গন্তব্য, অস্বাভাবিক সময়, আর আগের প্রস্তুতি (অনেক file access, archive)। একটা সংকেত নয়, কয়েকটা মিলিয়ে।'],
  ['DLP চালু করার পরিকল্পনা দিন।', 'আগে কোন data গুরুত্বপূর্ণ ঠিক করা ও label, monitor mode, false positive কমানো, মানুষকে সতর্কবার্তা, তারপর নিশ্চিত ক্ষেত্রে block। মালিক আর ব্যতিক্রমের পদ্ধতি থাকা চাই।'],
  ['২০ GB বেরিয়ে গেছে। কী data ছিল কীভাবে জানবেন?', 'File/DB access log, archive বানানোর process log, ওই host-এর data classification, পাওয়া গেলে archive-এর কপি। যা জানা যায় না তা স্পষ্ট করে “অজানা” লেখা।'],
  ['Insider threat তদন্তে বিশেষ কী খেয়াল রাখবেন?', 'HR ও legal-কে সাথে নেওয়া, গোপনীয়তা, অল্প মানুষ জানবে, প্রমাণের chain of custody, আর ধরে না নেওয়া যে মানুষটা দোষী; account দখলও হতে পারে।'],
  ['ধীরে ধীরে চুরি (low and slow) কীভাবে ধরবেন?', 'দীর্ঘ সময়ের যোগফল, গন্তব্যের বিরলতা, একই role-এর অন্যদের সাথে তুলনা (peer group), আর file access-এর ধরন।']
]});

HB.deep('web-attacks', { body: `
<h2>SQL injection: ভাঙা code আর ঠিক code</h2>
${code('python: labs/sqli_demo.py', R`
def find_bad(name):
    sql = f"SELECT name, role FROM users WHERE name = '{name}'"   # লেখা আর নির্দেশ মিশে গেল
    return db.execute(sql).fetchall()

def find_good(name):
    sql = "SELECT name, role FROM users WHERE name = ?"           # ? জায়গাটা শুধুই তথ্য
    return db.execute(sql, (name,)).fetchall()`, R`
input: ' OR '1'='1
  BAD  SELECT name, role FROM users WHERE name = '' OR '1'='1'
       -> [('rina', 'user'), ('karim', 'admin'), ('salma', 'user')]
  GOOD SELECT name, role FROM users WHERE name = ?
       -> []`)}
<p>দ্বিতীয়টায় database আগে নির্দেশটা বুঝে নেয়, তারপর তথ্য বসায়। তথ্যের ভেতরে যা-ই লেখা থাকুক, সেটা আর নির্দেশ হতে পারে না। এর নাম <b>parameterized query</b>, আর এটাই আসল সমাধান। “খারাপ অক্ষর মুছে ফেলা” সমাধান নয়, সবসময় কোনো না কোনো পথ বাকি থাকে।</p>
<h2>XSS: তিন ধরন আর সারানো</h2>
${tbl(['ধরন', 'লেখাটা কোথায় থাকে', 'উদাহরণ'], [
  ['Stored', 'Database-এ, সবাই দেখে', 'Comment-এর ভেতরে script'],
  ['Reflected', 'Link-এর ভেতরে, যে click করে', 'Search পাতায় লেখা ফেরত আসে'],
  ['DOM', 'শুধু browser-এর JavaScript-এ', '<code>innerHTML = location.hash</code>']
])}
${code('javascript', R`
box.innerHTML   = comment;     // ভাঙা: comment-এর ভেতরের <img onerror=...> চলবে
box.textContent = comment;     // ঠিক: সবসময় শুধু লেখা`)}
<p>নিয়ম: লেখা <b>যেখানে বসছে</b> সেখানকার উপযোগী করে encode করুন। React বা Django নিজে থেকেই করে, যতক্ষণ না কেউ <code>dangerouslySetInnerHTML</code> বা <code>|safe</code> লেখে। সাথে CSP রাখলে ভুল হয়ে গেলেও ক্ষতি কমে।</p>
<h2>Broken Access Control: সবচেয়ে বেশি পাওয়া ভুল</h2>
${code('python', R`
# ভাঙা: যে কেউ id বদলে অন্যের invoice দেখতে পারে (IDOR)
@app.get("/invoice/<int:id>")
def invoice(id):
    return Invoice.get(id).to_json()

# ঠিক: মালিক মেলানো query-র ভেতরেই
@app.get("/invoice/<int:id>")
@login_required
def invoice(id):
    inv = Invoice.query.filter_by(id=id, owner_id=current_user.id).first()
    if inv is None:
        abort(404)                  # 403 নয়: আছে কি নেই, সেটাও বলি না
    return inv.to_json()`)}
<p>এই ভুল scanner-এ সহজে ধরা পড়ে না, কারণ scanner জানে না কোন invoice কার। তাই দুটো test account বানিয়ে একজনের id আরেকজনের session দিয়ে চাইতে হয়।</p>
<h2>SSRF আর CSRF</h2>
${tbl(['', 'SSRF', 'CSRF'], [
  ['কাকে দিয়ে করায়', 'আপনার <b>server</b>-কে', 'User-এর <b>browser</b>-কে'],
  ['উদাহরণ', '“এই URL-এর ছবি আনো” → cloud metadata-র ঠিকানা', 'অন্য site-এর গোপন form আপনার bank-এ জমা পড়ে'],
  ['ক্ষতি', 'ভেতরের সেবা, cloud key', 'User-এর নামে কাজ'],
  ['সমাধান', 'গন্তব্যের allowlist, private IP বন্ধ, IMDSv2', 'SameSite cookie + CSRF token']
])}
<h2>Log থেকে সফল আক্রমণ আলাদা করা</h2>
${code('bash', `python3 web_log.py data/access.log`, R`
[MEDIUM] 198.51.100.24: 150 x 404 (directory scan?)
SQLi           200    4210  /product?id=1' OR '1'='1
SQLi           500     612  /product?id=1' UNION SELECT null,null--
SQLi           200  184320  /product?id=1' UNION SELECT email,password_hash FROM users--  <-- CHECK: 200 and much bigger than normal
Path traversal 403     162  /download?f=../../../../etc/passwd`)}
<p>গল্পটা পড়ুন: প্রথমে 500 (query ভাঙল, মানে ছিদ্র আছে), তারপর চেষ্টা, শেষে <b>200 আর ১৮৪ KB</b>, যেখানে স্বাভাবিক পাতা ৯ KB-র কম। সম্ভবত user table বেরিয়ে গেছে। নিশ্চিত হতে database-এর query log দেখুন।</p>
${lab('নিজের lab-এ আক্রমণ ও মেরামত', `<p><b>OWASP Juice Shop</b> ইচ্ছে করে ভাঙা একটা দোকান। শুধু নিজের computer-এ চালান:</p>${code('bash', `docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop`)}<ol><li><code>http://127.0.0.1:3000</code> খুলুন। DevTools-এর Network tab দেখে login request-টা বুঝুন।</li><li>Login-এর email ঘরে <code>'</code> দিন। Error-এর চেহারা কেমন?</li><li>নিজের basket দেখার request-এ <code>id</code> বদলে দেখুন। কোন OWASP বিভাগ এটা?</li><li>একটা finding <code>labs/templates/pentest-finding.md</code> দিয়ে লিখুন, <b>সমাধানসহ</b>।</li></ol><p><code>127.0.0.1:</code> অংশটা বাদ দেবেন না; বাদ দিলে পুরো Wi-Fi-র সবাই এই ভাঙা app-এ ঢুকতে পারবে।</p>`)}
${oops([
  ['Browser-এ JavaScript দিয়ে যাচাই, server-এ নয়', 'যে কেউ সরাসরি request পাঠায়', 'Server-এ সব যাচাই, আবার'],
  ['লুকানো button মানে নিরাপদ', 'URL জানলেই ঢোকা যায়', 'প্রতিটা request-এ অনুমতি যাচাই'],
  ['WAF আছে, code ঠিক করতে হবে না', 'Bypass পাওয়া সময়ের ব্যাপার', 'WAF সময় কেনে, সমাধান code-এ'],
  ['Production-এ বিস্তারিত error', 'Attacker-কে মানচিত্র দেওয়া', 'User-কে সাধারণ বার্তা, বিস্তারিত log-এ']
])}`, iv: [
  ['SQL injection কী, আর সবচেয়ে ভালো সমাধান?', 'User-এর লেখা query-র অংশ হয়ে যায়। সমাধান parameterized query। সাথে least privilege DB account, input validation, WAF; কিন্তু এগুলো বাড়তি স্তর, মূল সমাধান নয়।'],
  ['Stored ও reflected XSS-এর পার্থক্য আর প্রতিকার?', 'Stored জমা থাকে ও সবাইকে আঘাত করে; reflected link-এ থাকে। প্রতিকার: context অনুযায়ী output encoding, CSP, HttpOnly cookie, নিরাপদ framework।'],
  ['IDOR কীভাবে খুঁজবেন আর ঠেকাবেন?', 'দুই account দিয়ে id বদলে পরীক্ষা। ঠেকাতে প্রতিটা object-এ server-side মালিকানা যাচাই; random UUID সাহায্য করে কিন্তু সমাধান নয়।'],
  ['SSRF cloud-এ এত ভয়ংকর কেন?', 'Server থেকে metadata endpoint-এ পৌঁছে role-এর সাময়িক key পাওয়া যেতে পারে। IMDSv2, egress সীমা, allowlist, আর ছোট role দিয়ে ঠেকানো হয়।'],
  ['Log-এ SQLi দেখলেন, status 200। সফল হয়েছে?', 'শুধু 200 প্রমাণ নয়। Response-এর আকার স্বাভাবিকের সাথে তুলনা, আগের 500-গুলো, DB audit log, আর একই IP-র পরের কাজ দেখতে হবে।']
]});
})();
