(() => { const R = String.raw;

HB.deep('kill-chain', { body: `
<h2>Matrix পড়ার কৌশল</h2>
<p>ATT&CK-এ তিনটা স্তর। <b>Tactic</b> হলো “কেন” (যেমন Credential Access), <b>technique</b> হলো “কীভাবে” (T1110 Brute Force), আর <b>sub-technique</b> হলো “ঠিক কোনভাবে” (T1110.003 Password Spraying)। একটা technique একাধিক tactic-এ থাকতে পারে। যেমন Scheduled Task দিয়ে চালানোও যায়, থেকে যাওয়াও যায়।</p>
${tbl(['Tactic', 'Attacker-এর প্রশ্ন', 'চেনা technique', 'কোন log-এ ধরা পড়ে'], [
  ['Initial Access', 'ঢুকব কীভাবে?', 'T1566 Phishing, T1190 Exploit Public-Facing App, T1078 Valid Accounts', 'Email, WAF, VPN, SSO'],
  ['Execution', 'Code চালাব কীভাবে?', 'T1059.001 PowerShell, T1204 User Execution', 'Process creation (Sysmon 1, 4688)'],
  ['Persistence', 'Reboot-এর পরেও থাকব কীভাবে?', 'T1053.005 Scheduled Task, T1547.001 Run key', 'Event 4698, Sysmon 13'],
  ['Privilege Escalation', 'Admin হব কীভাবে?', 'T1068 Exploitation, T1078 Valid Accounts', 'Event 4672, EDR'],
  ['Credential Access', 'আরও চাবি কোথায়?', 'T1003.001 LSASS Memory, T1110 Brute Force', 'Sysmon 10, 4625'],
  ['Discovery', 'এখানে কী কী আছে?', 'T1087 Account Discovery, T1046 Network Service Discovery', 'Process, flow log'],
  ['Lateral Movement', 'পাশের ঘরে যাব কীভাবে?', 'T1021.001 RDP, T1021.002 SMB', '4624 type 3/10, flow'],
  ['Command and Control', 'কথা বলব কীভাবে?', 'T1071.001 Web, T1071.004 DNS', 'Proxy, DNS, NDR'],
  ['Exfiltration', 'Data বের করব কীভাবে?', 'T1567.002 To Cloud Storage', 'Proxy, flow, DLP'],
  ['Impact', 'ক্ষতি করব কীভাবে?', 'T1486 Data Encrypted, T1490 Inhibit Recovery', 'EDR, file server']
], 'পুরো matrix-এ ১৫টা tactic; এগুলো সবচেয়ে বেশি দেখবেন')}
<h2>একটা log-কে ATT&CK-এ বসানো</h2>
${code('Sysmon event (সরল করা)', R`
Time:        2026-05-04 10:07:25Z      Host: ACC-PC-09     User: salma
Parent:      C:\Program Files\Microsoft Office\WINWORD.EXE
Image:       C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe
CommandLine: powershell.exe -nop -w hidden -enc UABSAEEAQwBUAEkAQwBFAA==`)}
<ol><li><b>কী ঘটেছে:</b> Word থেকে PowerShell। স্বাভাবিক কাজে Word কখনো PowerShell চালায় না।</li><li><b>Execution:</b> T1059.001 (PowerShell)। User নিজে file খুলেছে, তাই T1204.002-ও।</li><li><b>লুকানো:</b> <code>-w hidden</code> জানালা লুকায়, <code>-enc</code> লেখা আড়াল করে: T1027.010।</li><li><b>আগে কী ছিল?</b> Word কে খুলেছে? Outlook হলে T1566.001 (attachment)।</li><li><b>পরে কী হবে?</b> সম্ভবত persistence আর C2। তাই পরের ৩০ মিনিটের scheduled task আর network দেখুন।</li></ol>
${tip('ATT&CK-এর আসল লাভ', 'একটা টুকরো দেখে আগে-পরের টুকরো আন্দাজ করা যায়। Analyst তখন আর অন্ধকারে খোঁজে না।')}
<h2>Coverage মাপা: কোথায় আমরা অন্ধ?</h2>
<p>প্রতিটা technique-এর জন্য তিনটা প্রশ্ন: <b>log আসে? rule আছে? test করেছি?</b> তিনটাই হ্যাঁ না হলে সেটা “covered” নয়।</p>
${tbl(['Technique', 'Log', 'Rule', 'শেষ test', 'অবস্থা'], [
  ['T1059.001 PowerShell', '✅ Sysmon 1, 4104', '✅ ২টা', 'গত মাসে', '🟢'],
  ['T1003.001 LSASS', '✅ EDR', '✅', 'কখনো না', '🟡 বিশ্বাস আছে, প্রমাণ নেই'],
  ['T1071.004 DNS C2', '❌ DNS log আসে না', '❌', '', '🔴 অন্ধ'],
  ['T1567.002 Cloud upload', '✅ Proxy', '❌', '', '🟠 দেখা যায়, কেউ দেখে না']
])}
<p>সব technique ঢাকা লক্ষ্য নয়, সম্ভবও নয়। আপনার খাতের attacker কোনগুলো বেশি ব্যবহার করে (ATT&CK-এর <b>Groups</b> পাতা), সেখান থেকে শুরু করুন।</p>
${lab('ATT&CK Navigator-এ নিজের ছবি', '<ol><li><code>mitre-attack.github.io/attack-navigator</code> খুলে নতুন Enterprise layer বানান।</li><li>এই বইয়ের <code>labs/rules/</code>-এ ১০টা rule আছে। প্রতিটার <code>tags</code> দেখে technique-এ রং দিন।</li><li>এবার তাকান: কোন tactic পুরো ফাঁকা? (ইঙ্গিত: Discovery আর Exfiltration।)</li><li>সেই ফাঁকা জায়গার একটা technique-এর পাতা খুলে <b>Detection</b> অংশ পড়ুন আর লিখুন কোন log লাগবে।</li></ol><p>Layer-টা JSON হিসেবে রাখুন; portfolio-তে দেখানোর মতো জিনিস।</p>')}
${oops([
  ['শুধু technique-এর নম্বর মুখস্থ', 'Interview-এ আটকে যাবেন', '১০টা technique ভালো করে: log, rule, প্রতিকার-সহ'],
  ['“১০০% coverage” দাবি', 'একটা technique হাজার ভাবে করা যায়', 'কোন ধরনটা ধরে, সেটা লিখুন'],
  ['পুরনো tactic-এর নাম ব্যবহার', '২০২৬-এর v19-এ Defense Evasion ভেঙে Stealth ও Defense Impairment হয়েছে', 'Tool কোন version-এ আছে দেখে নিন']
])}`, iv: [
  ['Cyber Kill Chain আর MITRE ATT&CK-এর পার্থক্য?', 'Kill Chain ৭টা ধাপের সরল রেখা, বোঝাতে ভালো। ATT&CK বাস্তবে দেখা কৌশলের বিস্তারিত তালিকা, detection আর তুলনার জন্য। ATT&CK-এ ক্রম বাধ্যতামূলক নয়।'],
  ['TTP-ভিত্তিক detection কেন IOC-র চেয়ে ভালো?', 'IP বা hash মিনিটে বদলানো যায়, অভ্যাস বদলানো কঠিন (Pyramid of Pain)। “Office থেকে shell চালু” ধরলে নতুন malware-ও ধরা পড়ে।'],
  ['আপনার দলের detection coverage কীভাবে মাপবেন?', 'প্রাসঙ্গিক technique বাছুন, প্রতিটার log, rule, আর শেষ test লিখুন। তারপর ফাঁকগুলো ঝুঁকি অনুযায়ী সাজান। Test ছাড়া coverage দাবি করবেন না।'],
  ['একটা technique বেছে বিস্তারিত বলুন।', 'T1053.005 নিন: schtasks দিয়ে task বানায়; log হলো 4698 আর process creation; rule হলো user-writable path থেকে চলা task; false positive হলো installer; প্রতিকার হলো admin অধিকার কমানো।'],
  ['Attacker ঢুকে পড়েছে। কোন ধাপে ধরলে সবচেয়ে লাভ?', 'যত আগে তত ভালো, কিন্তু বাস্তবে Lateral Movement-এর আগে ধরতে পারলে ঘটনা একটা যন্ত্রে সীমাবদ্ধ থাকে।']
]});

HB.deep('phishing', { body: `
<h2>Email header খুঁটিয়ে পড়া</h2>
<p>“From” লেখাটা যে কেউ যা খুশি লিখতে পারে। সত্যি জানতে পুরো header লাগে (Gmail-এ “Show original”)।</p>
${code('নমুনা header (সব নাম বানানো)', R`
Return-Path: <bounce@mailer-77.example.net>
Received: from mx.demobank.example (mx.demobank.example [192.0.2.5])
        by mail.office.example; Mon, 4 May 2026 10:01:12 +0000
Received: from mailer-77.example.net (unknown [203.0.113.60])
        by mx.demobank.example; Mon, 4 May 2026 10:01:09 +0000
Authentication-Results: mail.office.example;
        spf=pass smtp.mailfrom=mailer-77.example.net;
        dkim=none; dmarc=fail header.from=demobank.example
From: "Demo Bank Support" <support@demobank.example>
Reply-To: demobank.help@freemail.example
Subject: জরুরি: আপনার account বন্ধ হয়ে যাবে`)}
<ol><li><b>Received লাইন নিচ থেকে ওপরে পড়ুন।</b> সবচেয়ে নিচেরটা শুরু। এখানে শুরু <code>203.0.113.60</code>। নিজের server-এর বসানো লাইনগুলোই শুধু বিশ্বাস করুন; আগেরগুলো নকল হতে পারে।</li><li><b>SPF pass দেখে খুশি হবেন না।</b> সেটা <code>mailer-77.example.net</code>-এর জন্য pass, bank-এর জন্য নয়।</li><li><b>DMARC fail:</b> From-এর domain-এর সাথে SPF বা DKIM-এর domain মেলেনি। এটাই আসল খবর।</li><li><b>Reply-To</b> আলাদা, তাও বিনামূল্যের mail-এ।</li></ol>
<h2>SPF, DKIM, DMARC একসাথে কীভাবে কাজ করে</h2>
${tbl(['', 'কী পরীক্ষা করে', 'DNS-এ কোথায়', 'একা যা পারে না'], [
  ['SPF', 'এই IP কি এই domain-এর হয়ে পাঠাতে পারে?', 'TXT, domain-এ', 'Forward হলে ভাঙে; দৃশ্যমান From দেখে না'],
  ['DKIM', 'চিঠির গায়ের সই ঠিক আছে?', 'TXT, <code>selector._domainkey</code>', 'অন্য domain-ও সই করতে পারে'],
  ['DMARC', 'ওপরের একটা কি From-এর সাথে মেলে? না মিললে কী করব?', 'TXT, <code>_dmarc</code>', 'দেখতে একই রকম অন্য domain ধরে না']
])}
${code('dns: নিরাপদে চালু করার ক্রম', R`
সপ্তাহ ১:   v=DMARC1; p=none; rua=mailto:dmarc@office.example         শুধু report নাও
সপ্তাহ ৪:   v=DMARC1; p=quarantine; pct=25; rua=mailto:...            ২৫% spam-এ
সপ্তাহ ৮:   v=DMARC1; p=quarantine; rua=mailto:...
সপ্তাহ ১২:  v=DMARC1; p=reject; rua=mailto:...                        নকল সব ফেরত`)}
<p>সরাসরি <code>p=reject</code> দিলে newsletter, invoice software আর HR tool-এর বৈধ email-ও হারিয়ে যায়। আগে report পড়ে সব বৈধ প্রেরক ধরুন।</p>
<h2>নতুন কৌশল যেগুলো MFA-ও পেরোয়</h2>
${tbl(['কৌশল', 'কীভাবে', 'ধরার উপায়'], [
  ['Adversary-in-the-Middle', 'নকল site আসল site-এর সাথে কথা বলিয়ে দেয়, শেষে session cookie রেখে দেয়', 'অচেনা IP/ASN থেকে session; FIDO2-তে আটকায়'],
  ['Consent phishing', '“এই app-কে mail পড়তে দিন” → Allow', 'নতুন OAuth grant-এর log'],
  ['Device code phishing', '“এই code-টা microsoft.com/devicelogin-এ লিখুন”', 'Device code flow বন্ধ রাখুন'],
  ['QR phishing', 'Link ছবির ভেতরে, phone-এ খোলে', 'Mail gateway-তে QR পড়া'],
  ['ClickFix', '“Error সারাতে এই লেখা Run-এ paste করুন”', 'Explorer থেকে PowerShell চালু'],
  ['BEC', 'কোনো link নেই, শুধু “নতুন bank account-এ টাকা পাঠান”', 'ফোনে দ্বিতীয়বার যাচাইয়ের নিয়ম']
])}
<h2>User report এলে: analyst-এর playbook</h2>
${flow([['যাচাই', 'Header, domain-এর বয়স, link sandbox-এ'], ['ব্যাপ্তি', 'আর কে পেয়েছে? একই sender, subject, URL দিয়ে খোঁজ', 'warn'], ['সরান', 'সবার mailbox থেকে মুছুন, URL block', 'good'], ['কে click করল?', 'Proxy/DNS log-এ ওই domain', 'bad'], ['Account সামলান', 'যারা তথ্য দিয়েছে: session বাতিল, password, MFA, forwarding rule', 'bad'], ['উত্তর দিন', 'যিনি জানিয়েছেন তাঁকে ধন্যবাদ', 'good']], { cap: 'শেষ ধাপটা বাদ দেবেন না। ধন্যবাদ না পেলে মানুষ পরের বার আর জানায় না' })}
${code('KQL: কে ওই domain-এ গিয়েছিল আর তারপর কোথা থেকে login হলো (Microsoft Sentinel)', R`
let bad = "demobank-secure.example";
let clicked = DeviceNetworkEvents
    | where TimeGenerated > ago(2d) and RemoteUrl has bad
    | distinct InitiatingProcessAccountUpn;
SigninLogs
| where TimeGenerated > ago(2d) and ResultType == 0
| where UserPrincipalName in~ (clicked)
| summarize ips = make_set(IPAddress), countries = make_set(Location) by UserPrincipalName`)}
${lab('তিনটা domain-এর email নিরাপত্তা মাপুন', `${code('bash', R`
for d in example.com আপনার-domain.com অফিসের-domain.com; do
  echo "== $d"
  dig +short "$d" TXT | grep -i spf
  dig +short "_dmarc.$d" TXT
done`)}<p>প্রতিটার জন্য লিখুন: SPF শেষ হয়েছে <code>-all</code>, <code>~all</code>, নাকি নেই? DMARC <code>none</code>, <code>quarantine</code> নাকি <code>reject</code>? এবার নিজের inbox-এর একটা spam-এর header খুলে ওপরের ৪টা প্রশ্নের উত্তর দিন। Link-এ click করবেন না।</p>`)}
${oops([
  ['Phishing test-এ ধরা পড়লে শাস্তি', 'মানুষ আসল ঘটনাও লুকায়', 'জানানোর হার মাপুন, click-এর হার নয়'],
  ['সন্দেহজনক link নিজের browser-এ খোলা', 'আপনিই আক্রান্ত', 'Sandbox বা আলাদা VM'],
  ['শুধু একজনের mailbox থেকে মুছে case বন্ধ', 'বাকি ৪০ জন এখনো click করতে পারে', 'সব সময় ব্যাপ্তি খুঁজুন']
])}`, iv: [
  ['একটা সন্দেহজনক email হাতে পেলেন। ধাপে ধাপে কী করবেন?', 'Header আর domain যাচাই, link/attachment sandbox-এ, একই email আর কে পেয়েছে খোঁজা, সরানো ও block, কে click করেছে log-এ দেখা, আক্রান্ত account সামলানো, লিখে রাখা, আর reporter-কে জানানো।'],
  ['SPF, DKIM, DMARC সংক্ষেপে বোঝান।', 'SPF: কোন IP পাঠাতে পারে। DKIM: চিঠির সই। DMARC: দুটোর অন্তত একটা দৃশ্যমান From-এর সাথে মেলে কি না, আর না মিললে কী হবে। SPF একা যথেষ্ট নয়, কারণ সেটা From দেখে না।'],
  ['SPF pass, তবু phishing। কীভাবে?', 'Attacker নিজের domain থেকে পাঠিয়েছে, সেটার SPF ঠিক। অথবা একটা বৈধ account দখল করেছে। তাই alignment (DMARC) আর বিষয়বস্তু দুটোই দেখতে হয়।'],
  ['MFA পেরিয়ে যাওয়া phishing কীভাবে ঠেকাবেন?', 'Passkey/FIDO2, শুধু চেনা device থেকে login, অল্প মেয়াদের session, OAuth consent সীমিত করা, আর নতুন session-এর অস্বাভাবিক IP-তে alert।'],
  ['DMARC p=reject কীভাবে নিরাপদে চালু করবেন?', 'p=none দিয়ে report নিয়ে সব বৈধ প্রেরক ধরা, তাদের SPF/DKIM ঠিক করা, তারপর ধীরে quarantine ও reject।']
]});

HB.deep('malware', { body: `
<h2>Malware-এর পুরো যাত্রা</h2>
${flow([['Loader', 'ছোট file, কাজ শুধু পরেরটা আনা', 'warn'], ['Unpack', 'Memory-র ভেতরে নিজেকে খোলে, disk-এ প্রায় কিছু নেই'], ['Inject', 'চেনা process-এর ভেতরে ঢুকে বসে', 'bad'], ['Persist', 'Task, service বা Run key', 'bad'], ['C2', 'নির্দেশ নেয়', 'bad'], ['Payload', 'Stealer, ransomware', 'bad']], { cap: 'প্রতিটা তীরে ধরার একটা সুযোগ আছে' })}
<h2>Persistence কোথায় খুঁজবেন</h2>
${tbl(['জায়গা', 'দেখার command', 'সন্দেহ কখন', 'ATT&CK'], [
  ['Scheduled task (Windows)', '<code>Get-ScheduledTask | Get-ScheduledTaskInfo</code>', 'Path-এ <code>Users\\Public</code>, <code>AppData</code>, <code>Temp</code>', 'T1053.005'],
  ['Run key (Windows)', '<code>reg query HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run</code>', 'অচেনা নাম, encoded command', 'T1547.001'],
  ['Service (Windows)', 'Event 7045, <code>Get-CimInstance Win32_Service</code>', 'নতুন service, এলোমেলো নাম', 'T1543.003'],
  ['cron (Linux)', '<code>crontab -l; ls /etc/cron.*</code>', '<code>curl … | bash</code>', 'T1053.003'],
  ['systemd (Linux)', '<code>systemctl list-unit-files --state=enabled</code>', 'সম্প্রতি বদলানো unit file', 'T1543.002'],
  ['SSH key (Linux)', '<code>~/.ssh/authorized_keys</code>', 'অচেনা key', 'T1098.004']
])}
<h2>File পেলে: নিরাপদ triage</h2>
<p>প্রথম নিয়ম: <b>নিজের computer-এ চালাবেন না।</b> দ্বিতীয় নিয়ম: গোপন হতে পারে এমন file public sandbox-এ upload করবেন না, কারণ সবাই দেখতে পায়; আগে শুধু <b>hash</b> দিয়ে খুঁজুন।</p>
${code('bash: না চালিয়ে যা জানা যায়', R`
sha256sum sample.bin              # এই hash দিয়ে VirusTotal-এ খুঁজুন
file sample.bin                   # নাম .pdf, কিন্তু আসলে কী?
strings -n 8 sample.bin | grep -Ei 'https?://|\.onion|cmd|powershell|HKEY' | head`)}
${tbl(['ধরন', 'কী করেন', 'কী পান', 'সীমা'], [
  ['Static', 'না চালিয়ে দেখা', 'Hash, string, import', 'Packed হলে কিছুই দেখা যায় না'],
  ['Dynamic', 'আলাদা VM-এ চালিয়ে দেখা', 'Process, file, network', 'কিছু malware VM চিনে চুপ থাকে'],
  ['Reverse engineering', 'Code খুলে পড়া', 'সব', 'দিন বা সপ্তাহ লাগে, বিশেষজ্ঞের কাজ']
])}
<h2>YARA: malware-এর জন্য খোঁজার ভাষা</h2>
${code('yara', R`
rule Ransom_Note_Generic
{
    meta:
        description = "শেখার উদাহরণ: মুক্তিপণের নোটের চেনা ভাষা"
    strings:
        $a = "your files have been encrypted" nocase
        $b = "decrypt" nocase
        $c = ".onion" nocase
        $d = "bitcoin" nocase
    condition:
        filesize < 50KB and $a and 2 of ($b, $c, $d)
}`)}
<p>শুধু <code>"decrypt"</code> খুঁজলে হাজারটা বৈধ file মিলত। তাই কয়েকটা চিহ্ন একসাথে আর file-এর আকারের সীমা দেওয়া হয়েছে।</p>
<h2>Ransomware: encrypt হওয়ার আগের ৬টা সংকেত</h2>
${tbl(['সংকেত', 'কোথায় দেখবেন', 'কত আগে পাওয়া যায়'], [
  ['Backup বা shadow copy মোছা (<code>vssadmin delete shadows</code>)', 'Process log', 'কয়েক মিনিট'],
  ['EDR বা antivirus বন্ধ করার চেষ্টা', 'EDR health, Event 7036', 'মিনিট থেকে ঘণ্টা'],
  ['একটা account থেকে অনেক host-এ login', '4624 type 3', 'ঘণ্টা থেকে দিন'],
  ['বড় outbound upload', 'Flow, proxy', 'ঘণ্টা থেকে দিন'],
  ['নতুন Group Policy বা সব host-এ একই task', 'DC log', 'মিনিট'],
  ['এক process হাজার file বদলাচ্ছে', 'EDR, file server', 'এখনই ঘটছে']
])}
${pro('প্রথম ৩০ মিনিটে কী করবেন', '<p>আক্রান্ত host-কে network থেকে আলাদা করুন, কিন্তু <b>বন্ধ করবেন না</b>: memory-তে প্রমাণ, কখনো কখনো key-ও থাকে। Backup system-কে সাথে সাথে network থেকে সরান। Domain admin session বাতিল করুন। তারপর ভাবুন “আর কোথায়?” মুক্তিপণের সিদ্ধান্ত আইনজীবী আর management-এর, আপনার নয়।</p>')}
${lab('নিরাপদ malware দিয়ে alert ওঠানো', '<p><b>EICAR</b> হলো antivirus পরীক্ষার জন্য বানানো ৬৮ অক্ষরের সম্পূর্ণ নিরীহ লেখা। সব antivirus এটাকে malware বলে ধরে।</p><ol><li>নিজের lab VM-এ <code>eicar.org</code>-এর official পাতা থেকে test file নামান।</li><li>Defender বা EDR ধরল? কত সেকেন্ডে? Alert-এ কোন কোন তথ্য আছে?</li><li>File-টা zip করে আবার নামান। এবার কখন ধরল: নামানোর সময়, না খোলার সময়?</li><li>ফল লিখুন। এটাই একটা ছোট <b>detection test report</b>।</li></ol><p>অফিসের যন্ত্রে করার আগে SOC-কে জানান, নইলে আপনার নামে case খুলবে।</p>')}
${oops([
  ['আক্রান্ত host সাথে সাথে reinstall', 'প্রমাণ শেষ, ঢোকার পথ অজানা, আবার আক্রান্ত', 'আগে প্রমাণ, তারপর মূল কারণ, তারপর reinstall'],
  ['“Antivirus মুছে ফেলেছে, শেষ”', 'Loader গেছে, কিন্তু persistence আছে', 'কীভাবে এলো আর কী করল, দেখুন'],
  ['Backup একই domain-এ', 'Attacker আগে backup মোছে', 'আলাদা credential, একটা copy immutable']
])}`, iv: [
  ['Virus, worm আর trojan-এর পার্থক্য?', 'Virus অন্য file-এ জোড়া লাগে আর মানুষ চালায়; worm নিজে নিজে network-এ ছড়ায়; trojan ভালো program সেজে আসে। বাস্তবে আধুনিক malware একাধিক আচরণ মেলায়।'],
  ['একটা host-এ ransomware শুরু হয়েছে। প্রথম কী করবেন?', 'Network থেকে isolate (বন্ধ নয়), backup আলাদা করা, ব্যাপ্তি খোঁজা (একই account, hash, task), privileged session বাতিল, IR plan চালু ও জানানো। তারপর মূল কারণ।'],
  ['Fileless malware কীভাবে ধরবেন?', 'File scan-এ ধরা পড়ে না, তাই আচরণ: process tree, PowerShell script block log (4104), memory scan, অস্বাভাবিক parent-child।'],
  ['Static আর dynamic analysis কখন কোনটা?', 'প্রথমে static: দ্রুত ও নিরাপদ। যথেষ্ট না হলে sandbox-এ dynamic। গোপন file public sandbox-এ নয়।'],
  ['Backup থাকলেও ransomware কেন ভয়ংকর?', 'Data আগেই চুরি হয় (double extortion), backup নিজেও আক্রান্ত হতে পারে, আর শত শত server ফেরাতে সপ্তাহ লাগে। তাই restore test আর RTO জানা জরুরি।']
]});

HB.deep('brute-force', { body: `
<h2>চার ধরনের আক্রমণ, চার রকম চেহারা</h2>
${tbl(['ধরন', 'কত user', 'প্রতি user-এ চেষ্টা', 'Lockout ধরে?', 'ATT&CK'], [
  ['Password guessing', '১', 'শত শত', '✅', 'T1110.001'],
  ['Password spraying', 'শত শত', '১-২', '❌', 'T1110.003'],
  ['Credential stuffing', 'হাজার হাজার', '১', '❌', 'T1110.004'],
  ['Offline cracking', 'চুরি করা hash', 'কোটি কোটি', '❌ আপনার server-এ আসেই না', 'T1110.002']
], 'Lockout শুধু প্রথমটা ধরে। তাই detection-এ IP-প্রতি user-এর সংখ্যা গুনতে হয়')}
<h2>Log-এ আসল চেহারা</h2>
${code('/var/log/auth.log', R`
2026-05-04T02:16:14Z web01 sshd[7202]: Failed password for root from 203.0.113.50 port 46527 ssh2
2026-05-04T02:16:15Z web01 sshd[7148]: Failed password for invalid user admin from 203.0.113.50 port 47772 ssh2
2026-05-04T02:16:18Z web01 sshd[6781]: Accepted password for deploy from 203.0.113.50 port 51514 ssh2`)}
<p><code>invalid user</code> মানে ওই নামে কোনো account-ই নেই, attacker আন্দাজ করছে। তৃতীয় লাইনটা সবচেয়ে ভয়ংকর: একই IP থেকে <b>Accepted</b>।</p>
${tbl(['Windows logon', 'মানে'], [
  ['Event 4625 + <code>0xC0000064</code>', 'এই নামে user নেই'],
  ['Event 4625 + <code>0xC000006A</code>', 'User আছে, password ভুল'],
  ['Event 4625 + <code>0xC0000234</code>', 'Account lock হয়ে আছে'],
  ['Event 4740', 'Account এইমাত্র lock হলো'],
  ['Event 4624', 'সফল login; Logon Type 3 network, 10 RDP'],
  ['Event 4771 + <code>0x18</code>', 'Kerberos-এ password ভুল; 4625 না-ও উঠতে পারে']
])}
<h2>নিজের detector বানাই</h2>
<p>মূল ভাবনা মাত্র তিন লাইন: IP-প্রতি ব্যর্থতা গোনো, কতজন আলাদা user তা গোনো, আর অনেক ব্যর্থতার পরে সফল হলে চিৎকার করো।</p>
${code('python: labs/ssh_bruteforce.py-এর মূল অংশ', R`
if result == "Failed":
    fails[ip] += 1
    users[ip].add(user)
elif fails[ip] >= threshold:          # আগে অনেক ব্যর্থতা, এখন সফল!
    success.append((ts, ip, user, fails[ip]))
...
per_user = n / len(users[ip])
kind = "SPRAYING" if per_user < 3 else "BRUTE FORCE"`)}
${code('bash', `python3 ssh_bruteforce.py data/auth.log`, R`
IP                fails  users  type
203.0.113.50        240      4  BRUTE FORCE
198.51.100.7         30     30  SPRAYING

[CRITICAL] 2026-05-04T02:16:18Z 203.0.113.50 logged in as 'deploy' after 240 failures`)}
<h2>একই জিনিস SIEM-এ</h2>
${code('Splunk SPL: spraying', R`
index=wineventlog EventCode=4625 earliest=-1h
| bin _time span=10m
| stats dc(TargetUserName) AS users count BY _time, IpAddress
| where users >= 15 AND count / users < 3`)}
${code('KQL: ব্যর্থতার পরে সফল (Sentinel)', R`
let window = 1h;
let noisy = SigninLogs
    | where TimeGenerated > ago(window) and ResultType == 50126     // ভুল password
    | summarize fails = count(), users = dcount(UserPrincipalName) by IPAddress
    | where fails >= 20;
SigninLogs
| where TimeGenerated > ago(window) and ResultType == 0
| join kind=inner noisy on IPAddress
| project TimeGenerated, UserPrincipalName, IPAddress, fails, users`)}
<h2>সীমা (threshold) ঠিক করা</h2>
<p>“১০ বার ব্যর্থ” সংখ্যাটা কোথা থেকে এলো? আন্দাজে নয়, নিজের data থেকে নিন। গত ৩০ দিনে একজন সাধারণ মানুষ ১০ মিনিটে সর্বোচ্চ কতবার ভুল করে দেখুন। ধরুন ৯৯% ক্ষেত্রে ৪ বারের কম। তাহলে ১০ একটা ভালো শুরু। তারপর দুই সপ্তাহ চালিয়ে দেখুন কয়টা মিথ্যা alert আসে।</p>
<h2>প্রতিরোধের স্তর</h2>
${flow([['দরজা কমান', 'SSH, RDP internet থেকে সরান; VPN বা bastion'], ['Password সরান', 'SSH key, SSO, passkey', 'good'], ['MFA', 'যা বাকি থাকে সবকিছুতে', 'good'], ['ধীর করুন', 'প্রতি account আর IP-তে rate limit', 'warn'], ['ফাঁস হওয়া password বন্ধ', 'বদলানোর সময় তালিকার সাথে মেলান', 'good'], ['ধরুন', 'ওপরের তিনটা rule']], { dir: 'col' })}
${warn('Hard lockout নিজেই একটা অস্ত্র', '৫ বার ভুলে স্থায়ী lock রাখলে attacker ইচ্ছে করে পুরো অফিসের account lock করে দিতে পারে। বরং অল্প সময়ের lock আর ক্রমে বাড়তে থাকা অপেক্ষা ব্যবহার করুন।')}
${lab('পুরোটা নিজে চালান', `${code('bash', R`
git clone https://github.com/ahmnadim/learnings.git
cd learnings/security/security-handbook/labs
python3 make_data.py
python3 ssh_bruteforce.py data/auth.log
grep "203.0.113.50" data/auth.log | tail -3`)}<ol><li><code>threshold</code> ১০ থেকে ৩০০ করুন। কী হারাল? ২ করলে?</li><li>Script-এ যোগ করুন: প্রথম আর শেষ ব্যর্থতার সময়।</li><li>একটা attacker যদি ২০০টা IP থেকে ১ বার করে চেষ্টা করে, এই script ধরবে? কী দিয়ে গুনলে ধরত? (ইঙ্গিত: user-প্রতি কত আলাদা IP।)</li><li>৫ লাইনের একটা incident নোট লিখুন: কী, কখন, কোন account, কী করা দরকার।</li></ol>`)}
${oops([
  ['শুধু ব্যর্থ login দেখা', 'আসল ক্ষতি সফলটায়', 'ব্যর্থতার পরে সফল: আলাদা, বেশি severity'],
  ['শুধু IP দিয়ে গোনা', 'Botnet ধরা পড়ে না', 'User, ASN, user-agent দিয়েও গুনুন'],
  ['প্রতিটা বাইরের SSH চেষ্টায় alert', 'দিনে হাজার alert, কেউ দেখে না', 'Port সরান, শুধু সফল বা লক্ষ্য করা আক্রমণে alert']
])}`, iv: [
  ['Brute force আর password spraying-এর পার্থক্য, আর detection কীভাবে আলাদা?', 'Brute force: এক user, বহু password; lockout আর user-প্রতি গণনায় ধরা পড়ে। Spraying: বহু user, এক-দুই password; lockout এড়ায়, তাই IP-প্রতি আলাদা user গুনতে হয়।'],
  ['২৪০টা ব্যর্থতার পর একটা সফল login দেখলেন। এখন?', 'সত্যি ধরে এগোন: account disable ও session বাতিল, host isolate, ওই session-এ কী চলেছে দেখা (process, নতুন user, cron, key), একই IP আর account অন্য কোথায়, তারপর password/key বদল ও মূল কারণ।'],
  ['এই rule-এর threshold কীভাবে ঠিক করবেন?', 'নিজের ৩০ দিনের data থেকে স্বাভাবিক মান মেপে, তারপর পরীক্ষামূলক চালিয়ে। Service account আর NAT-এর পেছনের IP আলাদা করে দেখবেন।'],
  ['Credential stuffing কীভাবে ঠেকাবেন?', 'MFA/passkey, ফাঁস হওয়া password যাচাই, device ও IP reputation, rate limit, bot detection। User password পুনর্ব্যবহার করে ধরে নিয়েই নকশা করতে হয়।'],
  ['SSH server কীভাবে সুরক্ষিত করবেন?', 'Internet থেকে সরানো, শুধু key, root login বন্ধ, নির্দিষ্ট user/IP, MFA-সহ bastion, auditd ও কেন্দ্রীয় log। বদলানোর আগে <code>sshd -t</code> আর দ্বিতীয় session খোলা রাখা।']
]});
})();
