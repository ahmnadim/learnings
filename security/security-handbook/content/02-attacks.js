HB.ch({ id: 'kill-chain', part: 2, title: 'আক্রমণের ধাপগুলো', en: 'Attack stages, Kill Chain, MITRE ATT&CK', min: 14,
goals: ['একটা আক্রমণকে ৫টা ধাপে ভাগ করতে', 'MITRE ATT&CK-এর tactic আর technique পড়তে', 'কোন alert কোন ধাপের, তা আন্দাজ করতে'],
body: `
<p>সিনেমায় hacker ১০ সেকেন্ডে সব করে ফেলে। বাস্তবে একটা আক্রমণ অনেক ধাপে হয়, কখনো কয়েক ঘণ্টা, কখনো কয়েক মাস ধরে। এটা আমাদের জন্য সুখবর: <b>প্রতিটা ধাপই ধরার একটা সুযোগ।</b></p>
<h2>চোরের গল্প দিয়ে ৫ ধাপ</h2>
${flow([['প্রথম চেষ্টা', 'Initial attempts: দরজা-জানালা টেনে দেখা, phishing, brute force', 'warn'], ['পাকা আস্তানা', 'Persistent foothold: নকল চাবি বানিয়ে রাখা, backdoor', 'bad'], ['ঘুরে দেখা', 'Exploration: কোন ঘরে কী আছে, কে admin', 'warn'], ['ছড়িয়ে পড়া', 'Propagation: এক ঘর থেকে অন্য ঘরে', 'bad'], ['চুরি ও ক্ষতি', 'Exfiltration & impact: মাল নিয়ে পালানো বা আগুন দেওয়া', 'bad']], { cap: 'অনেক XDR dashboard-এর প্রথম পাতায় alert এই ৫ ধাপে সাজানো থাকে' })}
${xdr('ধাপের সংখ্যা পড়া', 'প্রথম ধাপে অনেক alert স্বাভাবিক, internet-এ সারাদিনই কেউ না কেউ দরজা টানে। কিন্তু ৪ বা ৫ নম্বর ধাপে একটা alert-ও জরুরি, কারণ তার মানে কেউ ইতিমধ্যে <b>ভেতরে</b>। তবে মনে রাখুন, পাশাপাশি ধাপে alert থাকলেই যে সেগুলো একই আক্রমণ, তা নয়। সেটা তদন্ত করে প্রমাণ করতে হয়।')}
<h2>Cyber Kill Chain</h2>
<p>Lockheed Martin-এর বানানো ৭ ধাপের পুরনো, জনপ্রিয় মডেল। মূল কথা: <b>শিকলের যেকোনো একটা কড়া ভাঙলেই আক্রমণ থামে।</b></p>
${tbl(['ধাপ', 'Attacker কী করে', 'আমরা কীভাবে থামাই'], [
  ['১. Reconnaissance', 'খোঁজখবর নেয়', 'বাইরে কম তথ্য রাখা'],
  ['২. Weaponization', 'ফাঁদ বানায়', '(আমরা দেখতে পাই না)'],
  ['৩. Delivery', 'Email বা link পাঠায়', 'Email filter, প্রশিক্ষণ'],
  ['৪. Exploitation', 'দুর্বলতা কাজে লাগায়', 'Patch, WAF'],
  ['৫. Installation', 'Malware বসায়', 'EDR'],
  ['৬. Command & Control', 'দূর থেকে নির্দেশ দেয়', 'Firewall, IDS, DNS filter'],
  ['৭. Actions on objectives', 'চুরি বা ধ্বংস', 'Backup, DLP, segmentation']])}
<h2>MITRE ATT&CK: আক্রমণের অভিধান</h2>
<p>MITRE সত্যিকারের আক্রমণ দেখে দেখে একটা বিশাল তালিকা বানিয়েছে। সারা পৃথিবীর security team এই একই ভাষায় কথা বলে।</p>
${tbl(['শব্দ', 'প্রশ্ন', 'উদাহরণ'], [
  ['<b>Tactic</b>', '<b>কেন</b> করছে? (লক্ষ্য)', 'Lateral Movement (TA0008)'],
  ['<b>Technique</b>', '<b>কীভাবে</b> করছে?', 'Remote Services (T1021)'],
  ['<b>Sub-technique</b>', 'ঠিক কোন পথে?', 'Remote Desktop Protocol (T1021.001)'],
  ['<b>Procedure</b>', 'এই দলটা বাস্তবে কী করল?', '“চুরি করা admin password দিয়ে RDP-তে ঢুকেছে”']])}
<p>Enterprise অংশে এখন ১৫টা tactic। সহজ মানে সহ:</p>
${tbl(['Tactic', 'সহজ মানে'], [
  ['Reconnaissance', 'শিকার সম্পর্কে খোঁজ নেওয়া'], ['Resource Development', 'নকল domain, server জোগাড় করা'], ['Initial Access', 'প্রথমবার ভেতরে ঢোকা'], ['Execution', 'নিজের code চালানো'], ['Persistence', 'Restart হলেও যেন থেকে যায়'], ['Privilege Escalation', 'সাধারণ user থেকে admin হওয়া'], ['Stealth', 'লুকিয়ে থাকা, স্বাভাবিক সাজা'], ['Defense Impairment', 'পাহারাদারকে অচল করা, log মোছা'], ['Credential Access', 'Password চুরি'], ['Discovery', 'ভেতরে কী কী আছে দেখা'], ['Lateral Movement', 'এক যন্ত্র থেকে আরেক যন্ত্রে যাওয়া'], ['Collection', 'দামি data এক জায়গায় জড়ো করা'], ['Command and Control', 'বাইরে থেকে নির্দেশ নেওয়া'], ['Exfiltration', 'Data বাইরে পাঠানো'], ['Impact', 'ধ্বংস, lock বা অচল করা']])}
${tip('পুরনো লেখায় ১৪টা পাবেন', '২০২৬-এর April-এ (v19) “Defense Evasion” ভেঙে দুইটা হয়েছে: <b>Stealth</b> আর <b>Defense Impairment</b>। অনেক tool আর বইয়ে এখনো পুরনো নামটা আছে, তাই দুটোই চিনে রাখুন।')}
<h2>TTP কেন IP-র চেয়ে দামি</h2>
<p>Attacker-এর IP block করলে সে ৫ মিনিটে নতুন IP নেবে। কিন্তু তার <b>কাজের ধরন</b> (TTP: Tactics, Techniques, Procedures) ধরতে পারলে তাকে নতুন করে সব শিখতে হবে। এই ধারণার নাম <b>Pyramid of Pain</b>।</p>
${flow([['Hash', 'বদলানো একদম সহজ', 'neu'], ['IP address', 'সহজ', 'neu'], ['Domain', 'একটু ঝামেলা', 'info'], ['চিহ্ন (artifact)', 'বিরক্তিকর', 'info'], ['Tool', 'কষ্টকর', 'warn'], ['TTP', 'সবচেয়ে কঠিন, এটাই ধরার চেষ্টা করুন', 'good']], { cap: 'Pyramid of Pain: ডানে যত যাবেন, attacker-এর কষ্ট তত বেশি' })}
${lab('', '<a href="https://attack.mitre.org/techniques/T1021/" target="_blank" rel="noopener">attack.mitre.org-এ T1021</a> খুলে দেখুন। প্রতিটা technique-এর পাতায় বাস্তব উদাহরণ, কীভাবে ধরবেন (Detection) আর কীভাবে ঠেকাবেন (Mitigation) লেখা আছে।')}`,
sum: ['আক্রমণ অনেক ধাপে হয়, প্রতিটা ধাপ ধরার সুযোগ', 'Tactic = কেন, Technique = কীভাবে', 'শেষের দিকের ধাপের alert বেশি জরুরি', 'IP নয়, আচরণ (TTP) ধরতে পারাই আসল জয়'],
quiz: [
  { q: 'Alert-এ লেখা T1021। এটা কী?', o: ['একটা CVE নম্বর', 'MITRE-র একটা technique', 'Port নম্বর'], a: 1, why: 'T দিয়ে শুরু চার সংখ্যা মানে technique। T1021 = Remote Services।' },
  { q: 'কোন alert-টা আগে দেখবেন?', o: ['বাইরে থেকে port scan', 'ভেতরের server থেকে অচেনা দেশে বড় data যাচ্ছে', 'একটা ভুল password'], a: 1, why: 'এটা শেষ ধাপের (exfiltration) লক্ষণ। Attacker হয়তো ইতিমধ্যে ভেতরে।' },
  { q: 'Attacker-কে সবচেয়ে বেশি কষ্ট দেয় কোনটা ধরা?', o: ['তার IP', 'File-এর hash', 'তার কাজের ধরন (TTP)'], a: 2, why: 'IP আর hash সহজে বদলানো যায়, অভ্যাস নয়।' }] });

HB.ch({ id: 'phishing', part: 2, title: 'Phishing: মানুষকে ঠকানো', en: 'Phishing & social engineering', min: 12,
goals: ['Phishing-এর ধরনগুলো চিনতে', 'একটা সন্দেহজনক email-এর লক্ষণ ধরতে', 'Click করে ফেললে কী করবেন, জানতে'],
body: `
<p>সবচেয়ে দামি তালাও বেকার, যদি আপনি নিজেই দরজা খুলে দেন। <b>Social engineering</b> হলো মানুষকে ঠকিয়ে কাজ আদায় করা। আর সেটা email বা message দিয়ে হলে তার নাম <b>phishing</b>।</p>
${ex('', '“আমি bKash থেকে বলছি, আপনার account বন্ধ হয়ে যাবে। এখনই OTP-টা বলুন।” এই phone call-টাই social engineering। এখানে কোনো hacking নেই, আছে ভয় আর তাড়া।')}
<h2>ধরনগুলো</h2>
${tbl(['নাম', 'কীভাবে', 'উদাহরণ'], [
  ['<b>Phishing</b>', 'হাজার হাজার মানুষকে একই email', '“আপনার parcel আটকে আছে, এখানে click করুন”'],
  ['<b>Spear phishing</b>', 'একজনকে লক্ষ্য করে, তার তথ্য জেনে', '“করিম ভাই, গতকালের meeting-এর file…”'],
  ['<b>Whaling</b>', 'বড় কর্তাকে লক্ষ্য করে', 'CEO-কে নকল legal notice'],
  ['<b>BEC</b> (Business Email Compromise)', 'Boss বা supplier সেজে টাকা চাওয়া', '“আমাদের bank account বদলেছে, এবার নতুনটায় পাঠান”'],
  ['<b>Smishing / Vishing</b>', 'SMS / phone call', 'নকল bank officer'],
  ['<b>Quishing</b>', 'QR code দিয়ে', 'Poster-এর ওপর নকল QR লাগানো']])}
<h2>একটা phishing email খুঁটিয়ে দেখি</h2>
<pre><code>From:    Bank Support &lt;help@bank-secure-verify.example&gt;   ① নামটা ঠিক, domain অচেনা
Subject: জরুরি! ২৪ ঘণ্টার মধ্যে account বন্ধ হবে          ② ভয় আর তাড়া
প্রিয় গ্রাহক,                                              ③ আপনার নাম নেই
আপনার account যাচাই করতে এখানে click করুন:
https://bank.example.verify-login.test/                    ④ আসল domain শেষের অংশটা
সংযুক্তি: Statement.pdf.exe                                 ⑤ PDF সেজে থাকা program</code></pre>
${tip('Domain পড়ার কৌশল', 'প্রথম একক <code>/</code>-এর ঠিক আগের শেষ দুই অংশ দেখুন। <code>bank.example.verify-login.test</code>-এর আসল মালিক <code>verify-login.test</code>, bank নয়। (<code>.com.bd</code>-র মতো ক্ষেত্রে শেষ তিন অংশ দেখবেন।)')}
<h2>Click করলে পেছনে কী ঘটে</h2>
${seq(['আপনি', 'নকল site', 'আসল site'], [[0, 1, 'Username + password লিখলেন', 'bad'], [1, 2, 'সাথে সাথে সেটা দিয়ে login চেষ্টা', 'bad'], [2, 1, '“MFA code দিন”'], [1, 0, '“MFA code দিন”'], [0, 1, 'Code লিখলেন', 'bad'], [1, 2, 'Login সফল, session চুরি', 'bad']], 'Adversary-in-the-Middle phishing: SMS বা app-এর code-ও চুরি হয়। Passkey থাকলে এটা ব্যর্থ হতো।')}
<h2>প্রতিরোধ: মানুষ + প্রযুক্তি</h2>
<ul><li><b>SPF, DKIM, DMARC:</b> তিনটা DNS setting, যা মিলে বলে “এই domain-এর নামে email আসলে কে পাঠাতে পারে।” অন্য কেউ আপনার domain সেজে পাঠালে ধরা পড়ে।</li><li><b>Email gateway:</b> সন্দেহজনক link আর attachment আগেই ছেঁকে ফেলে।</li><li><b>Phishing-resistant MFA:</b> passkey বা FIDO2 key।</li><li><b>অন্য পথে যাচাই:</b> টাকা বা account বদলের কথা থাকলে পুরনো চেনা নম্বরে phone করুন, email-এর নম্বরে নয়।</li></ul>
<h2>Click করে ফেলেছেন? ঘাবড়াবেন না</h2>
${flow([['সাথে সাথে জানান', 'IT/SOC-কে বলুন। লুকাবেন না, সময়ই সব', 'warn'], ['Password বদলান', 'অন্য পরিষ্কার যন্ত্র থেকে', 'info'], ['সব session বন্ধ', '“Sign out everywhere”, নতুন MFA device আছে কি না দেখুন', 'info'], ['যন্ত্র পরীক্ষা', 'File চালিয়ে থাকলে network থেকে আলাদা করুন', 'bad'], ['নজর রাখুন', 'Mail forwarding rule, অচেনা login', 'good']])}
${pro('', 'যে কর্মী click করে নিজে জানায়, তাকে বকা দেবেন না। ভয়ের পরিবেশে মানুষ লুকায়, আর তখন আপনি জানতে পারেন তিন সপ্তাহ পরে। ভালো মাপকাঠি “কতজন click করল” নয়, <b>“কত দ্রুত কেউ জানাল”</b>।')}`,
sum: ['ভয় + তাড়া + লোভ = থামুন আর ভাবুন', 'Display name নয়, আসল domain দেখুন', 'টাকার অনুরোধ অন্য পথে যাচাই করুন', 'ভুল হলে সাথে সাথে জানানোই সেরা কাজ'],
quiz: [
  { q: '<code>https://paypal.com.account-check.test/login</code> কার site?', o: ['PayPal-এর', 'account-check.test-এর মালিকের', 'বোঝার উপায় নেই'], a: 1, why: 'প্রথম / এর আগের শেষ অংশটাই আসল domain। বাকিটা সাজানো।' },
  { q: 'CEO-র নামে email: “মিটিংয়ে আছি, phone কোরো না, এখনই ৫ লাখ টাকা পাঠাও।” কী করবেন?', o: ['দ্রুত পাঠাবেন', 'Email-এ reply করে জিজ্ঞেস করবেন', 'চেনা নম্বরে phone করে যাচাই করবেন'], a: 2, why: 'এটা BEC-র চেনা ছাঁচ। Email চুরি হয়ে থাকলে reply-ও চোরের কাছেই যাবে।' },
  { q: 'কোন MFA নকল site-এ কাজই করে না?', o: ['SMS code', 'Passkey / FIDO2', 'Authenticator app code'], a: 1, why: 'Passkey আসল domain-এর সাথে বাঁধা থাকে।' }] });

HB.ch({ id: 'malware', part: 2, title: 'Malware ও Ransomware', en: 'Malware, ransomware, persistence', min: 13,
goals: ['Malware-এর প্রধান ধরনগুলো চিনতে', 'Ransomware আক্রমণের ধাপ বুঝতে', 'Backup-এর ৩-২-১ নিয়ম বলতে'],
body: `
<p><b>Malware</b> = malicious software, মানে খারাপ উদ্দেশ্যে বানানো program। “Virus” তার একটা ধরন মাত্র।</p>
${tbl(['ধরন', 'কী করে', 'তুলনা'], [
  ['<b>Virus</b>', 'অন্য file-এর গায়ে লেগে ছড়ায়, কেউ চালালে জাগে', 'সর্দি: ছোঁয়া লাগলে ছড়ায়'],
  ['<b>Worm</b>', 'কারো সাহায্য ছাড়াই নিজে network-এ ছড়ায়', 'শুকনো বনে আগুন'],
  ['<b>Trojan</b>', 'ভালো program সেজে ঢোকে', 'উপহারের বাক্সে লুকানো চোর'],
  ['<b>Ransomware</b>', 'File lock করে টাকা চায়', 'অপহরণ'],
  ['<b>Spyware / Infostealer</b>', 'Password, cookie, card চুরি করে', 'ঘরে লুকানো camera'],
  ['<b>Rootkit</b>', 'System-এর গভীরে লুকায়', 'দেয়ালের ভেতরে থাকা চোর'],
  ['<b>Backdoor / RAT</b>', 'দূর থেকে ঢোকার গোপন পথ', 'পেছনের দরজার নকল চাবি'],
  ['<b>Botnet</b>', 'হাজারো আক্রান্ত যন্ত্রের সেনাবাহিনী', 'জম্বির দল'],
  ['<b>Cryptominer</b>', 'আপনার বিদ্যুৎ আর CPU দিয়ে crypto বানায়', 'মিটার থেকে বিদ্যুৎ চুরি']])}
<h2>File ছাড়া malware</h2>
<p>অনেক আক্রমণে নতুন কোনো file-ই আসে না। Attacker computer-এ আগে থেকে থাকা বৈধ tool (যেমন PowerShell) ব্যবহার করে। একে বলে <b>Living off the Land</b>। চোর আপনার রান্নাঘরের ছুরিই ব্যবহার করছে, তাই “অস্ত্র আছে কি না” দেখে ধরা যায় না, দেখতে হয় <b>আচরণ</b>।</p>
<pre><code>WINWORD.EXE  →  powershell.exe -enc SQBFAFgA...</code></pre>
<p>Word কেন PowerShell চালাবে? এই মা-সন্তান সম্পর্কটা (<b>parent-child process</b>) অস্বাভাবিক, তাই alert।</p>
<h2>Persistence: থেকে যাওয়ার কৌশল</h2>
<p>Computer restart দিলেও যেন malware আবার চলে, তার জন্য attacker এসব জায়গায় নিজেকে বসায়: startup folder, scheduled task / cron, নতুন service, registry-র Run key, নতুন user account।</p>
<h2>Ransomware কীভাবে হয়</h2>
${flow([['ঢোকা', 'Phishing, খোলা RDP বা VPN-এর দুর্বলতা', 'warn'], ['ক্ষমতা বাড়ানো', 'Admin password চুরি', 'bad'], ['ছড়ানো', 'সব server-এ পৌঁছানো', 'bad'], ['Data চুরি', 'আগে copy করে বাইরে পাঠায়', 'bad'], ['Backup ধ্বংস', 'যেন ফেরার পথ না থাকে', 'bad'], ['Lock ও দাবি', '“টাকা দাও, নইলে data ফাঁস”', 'bad']], { cap: 'শুধু শেষ ধাপটা চোখে পড়ে, কিন্তু আগের পাঁচ ধাপে ধরার সুযোগ ছিল' })}
<p>Data চুরি আর lock দুটো মিলিয়ে চাপ দেওয়াকে বলে <b>double extortion</b>। তাই শুধু backup থাকলেই পুরো সমস্যা মেটে না।</p>
${story('WannaCry, মে ২০১৭', 'কয়েক দিনে ১৫০টির বেশি দেশে ২ লাখের বেশি computer আক্রান্ত হয়, UK-র হাসপাতালে অপারেশন পিছিয়ে যায়। এটা Windows-এর SMB (port 445) দুর্বলতা দিয়ে নিজে নিজে ছড়াত। Microsoft তার <b>প্রায় দুই মাস আগেই</b> patch দিয়েছিল। যারা update করেছিল, তারা এই পথে আক্রান্ত হয়নি।')}
<h2>Backup: ৩-২-১ নিয়ম</h2>
${flow([['৩টা copy', 'মূলটা + আরও দুইটা', 'info'], ['২ রকম জায়গায়', 'যেমন disk আর cloud', 'info'], ['১টা আলাদা', 'Offline বা immutable, যা attacker মুছতে পারে না', 'good']])}
${warn('', 'যে backup কখনো restore করে দেখা হয়নি, সেটা backup নয়, সেটা আশা। নিয়ম করে restore পরীক্ষা করুন।')}
${pro('টাকা দেবেন?', 'টাকা দিলেও data ফেরার নিশ্চয়তা নেই, আর কিছু দেশে নিষিদ্ধ দলকে টাকা দেওয়া বেআইনি। এই সিদ্ধান্ত একা IT-র নয়: আইনজীবী, management আর আইনশৃঙ্খলা বাহিনীকে নিয়ে আগে থেকেই পরিকল্পনা করে রাখুন।')}`,
sum: ['Virus হলো malware-এর একটা ধরন মাত্র', 'আচরণ দেখুন: Word থেকে PowerShell অস্বাভাবিক', 'Ransomware-এর আগে অনেক ধাপ থাকে', '৩-২-১ backup, আর restore পরীক্ষা'],
quiz: [
  { q: 'কোনটা কারো click ছাড়াই network-এ নিজে ছড়ায়?', o: ['Trojan', 'Worm', 'Spyware'], a: 1, why: 'Worm নিজেই ছড়ায়। WannaCry-তে worm-এর ক্ষমতা ছিল।' },
  { q: '<code>excel.exe</code> থেকে <code>powershell.exe</code> চালু হলো। কী ভাববেন?', o: ['স্বাভাবিক', 'সন্দেহজনক, তদন্ত দরকার', 'Excel update হচ্ছে'], a: 1, why: 'Office program সাধারণত PowerShell চালায় না। এটা খারাপ macro-র চেনা লক্ষণ।' },
  { q: 'Ransomware-এর বিরুদ্ধে সবচেয়ে কাজের backup কোনটা?', o: ['একই server-এর আরেক folder', 'সবসময় connected network drive', 'Offline বা immutable copy'], a: 2, why: 'Attacker যেখানে পৌঁছাতে পারে, সেখানের backup-ও নষ্ট করে।' }] });

HB.ch({ id: 'brute-force', part: 2, title: 'Brute Force ও Password ফাঁস', en: 'Brute force, credential leakage', min: 13,
goals: ['Brute force, password spraying আর credential stuffing আলাদা করতে', 'একটা brute force alert বিচার করতে', 'Credential ফাঁস হলে কী করবেন, জানতে'],
body: `
<p>Password ভাঙার সবচেয়ে সরল পথ হলো <b>একটার পর একটা চেষ্টা</b>। তিন অঙ্কের তালা হলে ০০০ থেকে ৯৯৯ পর্যন্ত ঘোরালেই একসময় খুলবে। এটাই <b>brute force</b>।</p>
<h2>চার রকম চেষ্টা</h2>
${tbl(['নাম', 'কৌশল', 'Log-এ কেমন দেখায়'], [
  ['<b>Brute force</b>', 'এক account, হাজারো password', 'একজন user, অসংখ্য ব্যর্থতা'],
  ['<b>Dictionary attack</b>', 'প্রচলিত password-এর তালিকা', 'একই, তবে কম সময়ে'],
  ['<b>Password spraying</b>', 'অনেক account, এক-দুইটা সহজ password', 'অনেক user, প্রত্যেকের ১-২টা ব্যর্থতা'],
  ['<b>Credential stuffing</b>', 'অন্য site থেকে ফাঁস হওয়া আসল জোড়া', 'অনেক user, কিছু <b>সফল</b> login']])}
${graph({ h: 250, nodes: {
  a: [110, 70, 'Attacker', 'bad'], u: [330, 70, 'user: admin', 'info'], n: [590, 70, '১০,০০০ password', 'warn'],
  b: [110, 180, 'Attacker', 'bad'], s: [590, 180, '১টা password\nSummer2026!', 'warn'], u1: [330, 135, 'রিনা', 'info'], u2: [330, 180, 'করিম', 'info'], u3: [330, 225, 'সালমা', 'info'] },
  edges: [['a', 'u', '', 'bad'], ['u', 'n'], ['b', 'u1', '', 'bad'], ['b', 'u2', '', 'bad'], ['b', 'u3', '', 'bad'], ['u1', 's'], ['u2', 's'], ['u3', 's']], cap: 'উপরে brute force, নিচে password spraying। Spraying account lock হতে দেয় না, তাই ধরা কঠিন।' })}
<h2>লম্বা password কেন জেতে</h2>
<p>ছোট হাতের অক্ষর (২৬টা) দিয়ে বানানো password-এ প্রতিটা নতুন অক্ষর সম্ভাবনা ২৬ গুণ বাড়ায়। ধরা যাক attacker সেকেন্ডে ১০০০ কোটি (10¹⁰) বার চেষ্টা করতে পারে:</p>
${tbl(['দৈর্ঘ্য', 'সম্ভাবনা', 'সব চেষ্টা করতে সময় (আনুমানিক)'], [
  ['৮ অক্ষর', '২৬⁸ ≈ ২.১ × ১০¹¹', '২১ সেকেন্ড'], ['১২ অক্ষর', '২৬¹² ≈ ৯.৫ × ১০¹⁶', '১১০ দিন'], ['১৫ অক্ষর', '২৬¹⁵ ≈ ১.৭ × ১০²¹', '৫,৩০০ বছর']], 'হিসাবটা শুধু এলোমেলো password-এর জন্য। চেনা শব্দ বা নাম থাকলে অনেক আগেই ভাঙে।')}
<h2>Alert এলে কীভাবে ভাববেন</h2>
${cols([2, 1, 3, 2, 1, 2, 148, 163, 155, 3, 2, 1], { labels: ['১২', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯', '১০', '১১'], hot: [6, 7, 8], y: 'প্রতি ঘণ্টায় ব্যর্থ login', cap: 'বানানো উদাহরণ: মানুষ ভুল করলে ২-৩ বার, আর script করলে হঠাৎ পাহাড়। কমলা অংশটা আক্রমণ।' })}
${graph({ h: 400, nodes: {
  a: [360, 35, 'অনেক ব্যর্থ login', 'info', 'round'], b: [360, 125, 'পরে সফল login হয়েছে?', 'warn', 'diamond'],
  y: [130, 225, 'জরুরি!\nAccount চুরি হয়ে থাকতে পারে', 'bad'], n: [570, 225, 'IP কোথাকার?', 'warn', 'diamond'],
  y2: [130, 340, 'Session বন্ধ, password reset\nলোকটিকে জিজ্ঞেস করুন', 'bad'], o: [445, 340, 'বাইরের: IP block\nport খোলা কেন?', 'info'], i: [625, 340, 'ভেতরের: যন্ত্রটা\nআক্রান্ত কি না দেখুন', 'bad'] },
  edges: [['a', 'b'], ['b', 'y', 'হ্যাঁ', 'bad'], ['b', 'n', 'না'], ['y', 'y2'], ['n', 'o', 'বাইরের'], ['n', 'i', 'ভেতরের', 'bad']], cap: 'সবচেয়ে জরুরি প্রশ্ন একটাই: “এত ব্যর্থতার পরে কি একবার সফল হয়েছে?”' })}
${tip('', 'সব brute force alert আক্রমণ নয়। কেউ password বদলানোর পর phone-এ পুরনো password রয়ে গেলে phone বারবার চেষ্টা করতে থাকে। তাই user, যন্ত্র আর সময় মিলিয়ে দেখুন।')}
<h2>Credential leakage: ফাঁস হওয়া চাবি</h2>
<p>কোনো site hack হলে তার user-দের email-password বাজারে চলে আসে। এরকম হাজারো ফাঁসের (<b>breach</b>) data জমতে জমতে এখন শত শত কোটি record। আপনি এক password সব জায়গায় ব্যবহার করলে একটা ছোট forum-এর ফাঁসই অফিসের দরজা খুলে দিতে পারে।</p>
<p>আরেকটা বড় উৎস <b>infostealer</b> malware, যা browser-এ save করা password <i>আর login cookie</i> একসাথে তুলে নেয়। Cookie চুরি হলে MFA-ও পাশ কাটানো যায়।</p>
${flow([['ফাঁস ধরা পড়ল', 'Monitoring tool অফিসের domain পেয়েছে', 'warn'], ['যাচাই', 'Account এখনো আছে? Password এখনো চলে?', 'info'], ['Reset + session বন্ধ', 'শুধু password বদলানো যথেষ্ট নয়', 'bad'], ['Log দেখা', 'ওই account দিয়ে কেউ ঢুকেছে?', 'warn'], ['উৎস খোঁজা', 'Infostealer হলে যন্ত্রটাও পরিষ্কার করুন', 'good']])}
<h2>প্রতিরোধ</h2>
<ul><li>সব জায়গায় MFA।</li><li>Rate limiting আর account lockout (সাবধানে: বেশি কড়া হলে attacker ইচ্ছে করে সবাইকে lock করে দিতে পারে)।</li><li>RDP আর SSH internet-এ খোলা রাখবেন না, VPN বা ZTNA-র পেছনে রাখুন।</li><li>ফাঁস হওয়া password-এর তালিকা মিলিয়ে সেগুলো আটকান।</li></ul>`,
sum: ['Brute force: এক user, অনেক password। Spraying: অনেক user, এক password', 'Stuffing-এ ফাঁস হওয়া আসল password ব্যবহার হয়', 'প্রথম প্রশ্ন: ব্যর্থতার পর সফল login আছে কি?', 'ফাঁস হলে password + session দুটোই বাতিল করুন'],
quiz: [
  { q: '২০০ জন user, প্রত্যেকের ঠিক ১টা করে ব্যর্থ login, একই IP থেকে। এটা কী?', o: ['সবাই ভুল করেছে', 'Password spraying', 'DDoS'], a: 1, why: 'অনেক user-এর ওপর একটা password চেষ্টা করা হচ্ছে।' },
  { q: '৫০০ ব্যর্থতার পর ১টা সফল login। প্রথম কাজ?', o: ['অপেক্ষা', 'Session বাতিল ও password reset', 'শুধু IP block'], a: 1, why: 'Attacker হয়তো ভেতরে ঢুকে গেছে। IP block করলে সে অন্য IP থেকে আসবে।' },
  { q: 'Credential stuffing ঠেকাতে সবচেয়ে কাজের?', o: ['MFA', 'Antivirus', 'HTTPS'], a: 0, why: 'সঠিক password থাকলেও দ্বিতীয় প্রমাণ ছাড়া ঢোকা যাবে না।' }] });

HB.ch({ id: 'lateral-movement', part: 2, title: 'Lateral Movement ও Remote Admin', en: 'Moving inside the network', min: 13,
goals: ['Lateral movement কেন বিপজ্জনক তা বোঝাতে', 'Remote admin protocol-এর ভালো আর খারাপ ব্যবহার আলাদা করতে', 'Internal scan-এর লক্ষণ চিনতে'],
body: `
<p>চোর রান্নাঘরের জানালা দিয়ে ঢুকেছে। কিন্তু গয়না তো শোবার ঘরে। তাই সে এক ঘর থেকে আরেক ঘরে যাবে। এটাই <b>lateral movement</b>: এক যন্ত্রে ঢুকে সেখান থেকে পাশের যন্ত্রগুলোতে ছড়ানো।</p>
${graph({ h: 290, zones: [[195, 15, 515, 260, 'অফিসের network', '']], nodes: {
  x: [85, 140, 'Attacker', 'bad'], p: [285, 140, 'HR-র PC\nphishing-এ আক্রান্ত', 'bad'], f: [475, 70, 'File server', 'warn'], w: [475, 215, 'Web server', 'warn'], d: [640, 140, 'Domain\nController', 'bad'] },
  edges: [['x', 'p', '১', 'bad'], ['p', 'f', '২ SMB', 'bad'], ['p', 'w', '২ SSH', 'bad'], ['f', 'd', '৩ RDP', 'bad']], cap: 'লক্ষ্য সাধারণত Domain Controller: যেখানে সবার চাবি থাকে' })}
<h2>ধাপ তিনটা</h2>
<ol><li><b>Internal reconnaissance:</b> আশেপাশে কী কী যন্ত্র আছে, কোন port খোলা, কে admin।</li><li><b>Credential চুরি:</b> যন্ত্রের memory থেকে অন্যদের password বা hash তোলা। Admin কখনো এই PC-তে login করে থাকলে তার চিহ্নও থাকতে পারে।</li><li><b>লাফ দেওয়া:</b> সেই পরিচয় দিয়ে পরের যন্ত্রে ঢোকা।</li></ol>
<h2>Remote admin: একই দরজা, দুই রকম মানুষ</h2>
<p>IT-র লোক দূর থেকে server ঠিক করতে যে পথ ব্যবহার করে, attacker-ও সেটাই ব্যবহার করে। তাই এগুলোকে বন্ধ করা যায় না, <b>নজরে</b> রাখতে হয়।</p>
${tbl(['Protocol', 'Port', 'বৈধ ব্যবহার', 'সন্দেহ কখন'], [
  ['<b>RDP</b>', '3389', 'Windows পর্দা দূর থেকে', 'কর্মীর PC থেকে কর্মীর PC'],
  ['<b>SSH</b>', '22', 'Linux server চালানো', 'অচেনা উৎস, রাত ৩টা'],
  ['<b>SMB</b>', '445', 'File share', 'এক যন্ত্র থেকে একসাথে অনেক যন্ত্রে'],
  ['<b>WinRM</b>', '5985/5986', 'PowerShell দিয়ে দূর থেকে', 'IT ছাড়া অন্য কেউ'],
  ['<b>VNC / AnyDesk ইত্যাদি</b>', 'বিভিন্ন', 'Support', 'অফিসের অনুমোদিত তালিকায় নেই']])}
<h2>একটা alert পড়ি</h2>
<pre><code>Rule:      Lateral Movement
Technique: T1021 (Remote Services)
Detail:    10.20.0.73 অল্প সময়ে ৬টা আলাদা internal host-এ SMB দিয়ে যুক্ত হয়েছে
Targets:   10.20.0.10 (DC), .11, .12, .13, .14, .15</code></pre>
<p>সাধারণ কর্মীর PC কেন পরপর ৬টা যন্ত্রে যাবে? IP-গুলোও ক্রমে সাজানো (.10, .11, .12…), মানে কেউ একে একে দরজা টেনে দেখছে। সম্ভাব্য ব্যাখ্যা দুইটা:</p>
<ul><li>🟢 ভালো: অফিসের vulnerability scanner বা IT-র inventory tool।</li><li>🔴 খারাপ: যন্ত্রটা আক্রান্ত।</li></ul>
<p>তফাত করতে যা দেখবেন: <b>(১)</b> এই IP কি অনুমোদিত scanner? <b>(২)</b> সেই সময় কে login ছিল? <b>(৩)</b> কোন program যোগাযোগটা করল? <b>(৪)</b> লক্ষ্য যন্ত্রগুলোতে এরপর login বা নতুন service তৈরি হয়েছে কি?</p>
<h2>ঠেকানোর উপায়</h2>
<ul><li><b>Segmentation:</b> HR-র PC থেকে database-এ যাওয়ার রাস্তাই রাখবেন না।</li><li><b>আলাদা admin account:</b> Email পড়ার account আর server চালানোর account এক হবে না।</li><li><b>LAPS:</b> প্রতি যন্ত্রের local admin password আলাদা, যেন একটা পেলে সব না খোলে।</li><li><b>Jump server / PAM:</b> Admin কাজ শুধু একটা পাহারা দেওয়া পথ দিয়ে।</li></ul>
${story('Target, ২০১৩', 'আমেরিকার দোকান Target থেকে প্রায় ৪ কোটি card-এর তথ্য চুরি হয়। শুরুটা হয়েছিল তাদের একটা <b>HVAC (AC মিস্ত্রি) কোম্পানির</b> চুরি যাওয়া password দিয়ে। সেখান থেকে ভেতরে ঘুরে ঘুরে দোকানের cash machine পর্যন্ত। দুই network ঠিকমতো আলাদা থাকলে গল্পটা অন্যরকম হতে পারত।')}`,
sum: ['ঢোকার জায়গা আর লক্ষ্য এক নয়, মাঝের যাত্রাটাই lateral movement', 'RDP, SSH, SMB, WinRM: বৈধ tool, তাই প্রসঙ্গ দেখে বিচার', 'এক যন্ত্র থেকে হঠাৎ অনেক যন্ত্রে যোগাযোগ = লাল পতাকা', 'Segmentation আর আলাদা admin account সবচেয়ে কাজের'],
quiz: [
  { q: 'Accounts বিভাগের একটা PC ৫ মিনিটে ৪০টা যন্ত্রের port 445-এ গেছে। কী মনে হয়?', o: ['স্বাভাবিক file share', 'Internal scan বা lateral movement', 'Website browsing'], a: 1, why: 'সাধারণ কর্মীর PC এত যন্ত্রে একসাথে SMB করে না।' },
  { q: 'Attacker সাধারণত Domain Controller চায় কেন?', o: ['Disk বড়', 'সেখানে সবার account নিয়ন্ত্রণ হয়', 'Internet দ্রুত'], a: 1, why: 'DC দখল মানে পুরো Windows network-এর চাবি হাতে।' },
  { q: 'একটা যন্ত্র থেকে ছড়ানো ঠেকাতে সবচেয়ে সরাসরি কোনটা?', o: ['Network segmentation', 'লম্বা hostname', 'HTTPS'], a: 0, why: 'রাস্তা না থাকলে attacker যেতেই পারবে না।' }] });

HB.ch({ id: 'c2', part: 2, title: 'C&C ও Beaconing', en: 'Command and Control (C2)', min: 11,
goals: ['C2 কী আর কেন লাগে তা বলতে', 'Beaconing-এর ছন্দ চিনতে', 'C2 লুকানোর কৌশলগুলো জানতে'],
body: `
<p>ঘরে ঢোকা গুপ্তচর একা কিছু করে না, বসের কাছ থেকে নির্দেশ নেয়। Malware-ও তাই। যে server থেকে নির্দেশ আসে তাকে বলে <b>Command and Control</b> server, সংক্ষেপে <b>C2</b> বা <b>C&amp;C</b>।</p>
${seq(['আক্রান্ত PC', 'C2 server', 'Attacker'], [[0, 1, '“আমি আছি, কাজ আছে?”', 'bad'], [1, 0, '“না, পরে এসো”'], [2, 1, 'নির্দেশ রেখে দিল: “password তোলো”', 'bad'], [0, 1, '“আমি আছি, কাজ আছে?”', 'bad'], [1, 0, '“password তোলো”', 'bad'], [0, 1, 'চুরি করা password', 'bad']], 'খেয়াল করুন: PC নিজেই বাইরে ফোন করে। তাই বাইরে থেকে ঢোকা আটকানো firewall এটা ধরে না।')}
<h2>Beaconing: হৃদস্পন্দন</h2>
<p>Malware নির্দিষ্ট সময় পরপর খোঁজ নেয়, যেন হৃদস্পন্দন। একে বলে <b>beaconing</b>, আর মাঝের সময়টা <b>beaconing interval</b>। মানুষ website দেখে এলোমেলোভাবে, কিন্তু machine চলে ঘড়ি ধরে।</p>
${cols([12, 0, 0, 31, 7, 0, 0, 0, 22, 0, 4, 18, 0, 0, 0, 9, 27, 0, 0, 3, 0, 0, 14, 0, 0, 0, 0, 20, 2, 0], { y: 'মানুষ: প্রতি মিনিটে request', max: 32, cap: 'মানুষের browsing: এলোমেলো, কখনো ঝড়, কখনো চুপ (বানানো উদাহরণ)' })}
${cols([2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0, 2, 0, 0, 0, 0], { y: 'Malware: প্রতি মিনিটে request', max: 4, hot: [0, 5, 10, 15, 20, 25], cap: 'Beacon: ঠিক ৫ মিনিট পরপর ছোট্ট একই মাপের যোগাযোগ। এই নিয়মিত ছন্দটাই সূত্র।' })}
<p>চালাক malware সময়টা একটু এদিক-ওদিক করে (<b>jitter</b>), যেমন ৫ মিনিট ± ২০%। তবু অনেক ঘণ্টার data দেখলে ছাঁচটা বেরিয়ে আসে।</p>
${warn('নিয়মিত মানেই খারাপ নয়', 'Software update, antivirus, chat app, monitoring agent: এরাও ঘড়ি ধরে যোগাযোগ করে। তাই দেখুন: destination চেনা কি? কোন program করছে? সেই domain কবে তৈরি? অফিসের আর কয়টা যন্ত্র সেখানে যায়?')}
<h2>C2 কীভাবে লুকায়</h2>
${tbl(['কৌশল', 'সহজ মানে', 'ধরার সূত্র'], [
  ['<b>HTTPS C2</b>', 'সাধারণ web traffic সেজে', 'অচেনা বা নতুন domain, অদ্ভুত certificate'],
  ['<b>DNS tunneling</b>', 'DNS প্রশ্নের ভেতরে data লুকানো', '<code>a8f3k2…9x.evil.example</code>-র মতো লম্বা এলোমেলো নাম, বিপুল সংখ্যা'],
  ['<b>DGA</b>', 'প্রতিদিন নতুন নতুন domain নাম বানানো', 'অনেক ব্যর্থ DNS lookup (NXDOMAIN)'],
  ['<b>বৈধ service</b>', 'Cloud drive বা chat app দিয়ে নির্দেশ', 'যে বিভাগের লাগে না, সে কেন ব্যবহার করছে?']])}
<h2>ধরা পড়লে কী করবেন</h2>
${flow([['যন্ত্র আলাদা করুন', 'EDR দিয়ে network isolation। বন্ধ করবেন না, memory-র প্রমাণ হারাবে', 'bad'], ['C2 block', 'Domain আর IP দুটোই', 'warn'], ['আর কে?', 'একই জায়গায় আর কোন যন্ত্র গেছে খুঁজুন', 'info'], ['উৎস', 'কীভাবে ঢুকল? কখন থেকে?', 'info'], ['পরিষ্কার', 'নতুন করে OS বসানো, password বদল', 'good']])}
${pro('Egress filtering', 'বেশির ভাগ অফিস বাইরে থেকে আসা আটকায়, কিন্তু ভেতর থেকে যাওয়া সব খোলা রাখে। Server-এর জন্য উল্টোটা করুন: বাইরে যাওয়া <b>default-এ বন্ধ</b>, শুধু দরকারি গন্তব্য খোলা। একটা database server-এর সারা internet-এ যাওয়ার কোনো কারণ নেই।')}`,
sum: ['C2 = malware-এর নির্দেশ নেওয়ার server', 'আক্রান্ত যন্ত্র নিজেই বাইরে যোগাযোগ করে', 'ঘড়ি ধরা ছন্দ = beaconing, তবে যাচাই লাগবে', 'Server-এর outbound traffic সীমিত রাখুন'],
quiz: [
  { q: 'একটা PC প্রতি ৬০ সেকেন্ডে একই অচেনা domain-এ ৫০০ byte পাঠায়, সারারাত। কী হতে পারে?', o: ['Video দেখা', 'C2 beaconing', 'DDoS'], a: 1, why: 'নিয়মিত সময়, ছোট একই মাপ, রাতেও চলে: beacon-এর চেনা লক্ষণ। তবে কোন program করছে তা যাচাই করবেন।' },
  { q: 'শুধু inbound আটকানো firewall কেন C2 ধরে না?', o: ['C2 খুব দ্রুত', 'যোগাযোগ ভেতর থেকে শুরু হয়', 'C2 IP ব্যবহার করে না'], a: 1, why: 'PC নিজেই বাইরে যায়, তাই outbound-এও নজর লাগে।' },
  { q: 'হাজার হাজার লম্বা এলোমেলো subdomain-এর DNS query মানে?', o: ['DNS tunneling হতে পারে', 'Internet ধীর', 'Website জনপ্রিয়'], a: 0, why: 'DNS প্রশ্নের ভেতরে data লুকিয়ে পাঠানো হতে পারে।' }] });

HB.ch({ id: 'exfiltration', part: 2, title: 'Data চুরি (Exfiltration)', en: 'Data exfiltration', min: 10,
goals: ['Exfiltration-এর সাধারণ পথগুলো বলতে', 'অস্বাভাবিক data প্রবাহ চিনতে', 'DLP কী করে তা বুঝতে'],
body: `
<p><b>Exfiltration</b> মানে ভেতরের data চুপচাপ বাইরে পাঠানো। চোর ঘরে ঢুকেছে, গয়না খুঁজে পেয়েছে, এখন থলে নিয়ে বেরোচ্ছে। এটাই আটকানোর শেষ সুযোগ।</p>
<h2>সাধারণ চিত্র</h2>
${flow([['খোঁজা', 'কোন server-এ দামি data', 'warn'], ['জড়ো করা (staging)', 'এক folder-এ আনা', 'warn'], ['Zip + password', 'ছোট করা আর লুকানো', 'bad'], ['পাঠানো', 'Cloud, HTTPS, DNS বা email', 'bad']], { cap: 'মাঝরাতে server-এ হঠাৎ বিশাল .zip বা .rar তৈরি হওয়া একটা ভালো সূত্র' })}
<h2>কোন পথে যায়</h2>
${tbl(['পথ', 'কেন পছন্দ', 'কীভাবে ধরবেন'], [
  ['HTTPS / Cloud drive', 'সবাই ব্যবহার করে, ভিড়ে মিশে যায়', 'কোন user কত GB upload করল'],
  ['C2 channel', 'পথ আগে থেকেই তৈরি', 'Beacon হঠাৎ বড় হয়ে যাওয়া'],
  ['DNS', 'প্রায় কেউ দেখে না', 'লম্বা নাম, অনেক query'],
  ['FTP / SFTP', 'বড় file সহজে যায়', 'যে server-এর FTP লাগে না'],
  ['Email', 'সহজ', 'নিজের personal email-এ বড় attachment'],
  ['USB / phone-এ ছবি', 'Network-এ চিহ্ন নেই', 'Device control, নীতি']])}
<h2>স্বাভাবিক জানলে অস্বাভাবিক ধরা যায়</h2>
${bars([['সোমবার', 2], ['মঙ্গলবার', 3], ['বুধবার', 2], ['বৃহস্পতিবার', 3], ['শুক্রবার (ছুটি)', 48, 'ছুটির দিনে, রাত ২টায়, আগে কখনো না যাওয়া IP-তে']], { unit: ' GB', cap: 'বানানো উদাহরণ: একটা file server-এর বাইরে পাঠানো data। এই “স্বাভাবিক মাত্রা”-কে বলে baseline।' })}
<p>চারটা প্রশ্ন করুন: <b>কত</b> (মাপ), <b>কখন</b> (সময়), <b>কোথায়</b> (গন্তব্য), <b>কে</b> (user আর program)। চারটাই অদ্ভুত হলে প্রায় নিশ্চিত।</p>
${tip('Low and slow', 'চালাক attacker একবারে ৫০ GB পাঠায় না, দিনে ২০০ MB করে দুই মাস পাঠায়। তাই শুধু একদিনের সীমা নয়, <b>সপ্তাহ বা মাসের যোগফল</b>-ও দেখুন।')}
<h2>DLP: বেরোনোর পথে তল্লাশি</h2>
<p><b>DLP</b> (Data Loss Prevention) দোকানের দরজার alarm-এর মতো। সে data-র ধরন চেনে (card নম্বর, NID, “Confidential” লেখা file), তারপর সতর্ক করে বা আটকায়। কিন্তু আগে আপনাকে <b>data classification</b> করতে হবে: কোনটা Public, Internal, Confidential, Restricted।</p>
<p>সব চুরি বাইরের লোক করে না। চাকরি ছাড়ার আগে customer list নিয়ে যাওয়া কর্মীও exfiltration করছে। একে বলে <b>insider threat</b>।</p>
${pro('', 'সবচেয়ে নিরাপদ data হলো যে data আপনার কাছে নেই। দরকার না থাকলে জমাবেন না, মেয়াদ শেষে মুছুন। এর নাম <b>data minimization</b>। যা নেই, তা চুরিও হবে না।')}`,
sum: ['জড়ো করা → zip → পাঠানো: চেনা ছাঁচ', 'কত, কখন, কোথায়, কে: এই চার প্রশ্ন', 'Baseline ছাড়া অস্বাভাবিক চেনা যায় না', 'কম data রাখলে কম চুরি হয়'],
quiz: [
  { q: '“Staging” মানে এখানে কী?', o: ['Data এক জায়গায় জড়ো করা', 'Website-এর test', 'Backup নেওয়া'], a: 0, why: 'পাঠানোর আগে attacker data জড়ো করে।' },
  { q: 'Low and slow চুরি ধরতে কী লাগে?', o: ['শুধু আজকের log', 'লম্বা সময়ের মোট হিসাব', 'Antivirus'], a: 1, why: 'প্রতিদিনেরটা ছোট দেখায়, মাসের যোগফলে ধরা পড়ে।' },
  { q: 'DLP চালুর আগে সবচেয়ে দরকারি কাজ?', o: ['Data classification', 'নতুন laptop', 'দ্রুত internet'], a: 0, why: 'কোনটা গোপনীয় না জানলে tool কী আটকাবে?' }] });

HB.ch({ id: 'web-attacks', part: 2, title: 'Web Attack ও OWASP Top 10', en: 'SQLi, XSS, RCE, SSRF, OWASP', min: 18,
goals: ['SQL injection আর XSS সহজ ভাষায় বোঝাতে', 'OWASP Top 10:2025 চিনতে', 'Developer হিসেবে মূল প্রতিকারগুলো জানতে'],
body: `
<p>Website সারা পৃথিবীর জন্য খোলা দোকান। যে কেউ ঢুকতে পারে, form-এ যা খুশি লিখতে পারে। বেশির ভাগ web attack-এর মূল একটাই: <b>application user-এর লেখাকে বিশ্বাস করে ফেলেছে।</b></p>
<h2>SQL Injection (SQLi)</h2>
<p>ধরুন login-এর পেছনের code এরকম:</p>
<pre><code>query = "SELECT * FROM users WHERE name = '" + name + "'"</code></pre>
<p>সাধারণ মানুষ লেখে <code>rina</code>। Attacker লেখে <code>' OR '1'='1</code>। এখন query হয়ে যায়:</p>
<pre><code>SELECT * FROM users WHERE name = '' OR '1'='1'</code></pre>
<p>“১ = ১” সবসময় সত্য, তাই <b>সব user</b> চলে আসে।</p>
${ex('', 'Form-এ লেখা আছে “নাম: ____ কে ১০০ টাকা দিন।” কেউ নামের ঘরে লিখল “রহিমকে, আর করিমকে ১ লাখ”। আপনি না ভেবে পুরোটা মেনে নিলেন। Application-ও ঠিক এই ভুলটা করে: <b>তথ্যকে নির্দেশ ভেবে ফেলে</b>।')}
<p><b>প্রতিকার: parameterized query।</b> এতে লেখা যা-ই হোক, সেটা শুধু তথ্য হিসেবেই থাকে।</p>
<pre><code>db.execute("SELECT * FROM users WHERE name = ?", [name])   ✅</code></pre>
<h2>Cross-Site Scripting (XSS)</h2>
<p>Attacker comment-এর ঘরে লেখার বদলে JavaScript রেখে যায়। অন্য কেউ পাতাটা খুললে সেই script <b>তার browser-এ</b> চলে, আর তার হয়ে কাজ করতে পারে।</p>
${seq(['Attacker', 'Website', 'সাধারণ user'], [[0, 1, 'Comment: &lt;script&gt;…'.replace(/&lt;/g, '<').replace(/&gt;/g, '>'), 'bad'], [2, 1, 'Comment পড়তে চাই'], [1, 2, 'Comment + লুকানো script', 'bad'], [2, 2, 'User-এর browser-এ script চলে গেল']], 'Stored XSS: একবার রেখে গেলে যে-ই খুলবে সে-ই শিকার')}
<p><b>প্রতিকার:</b> দেখানোর সময় output encoding (React-এর মতো framework নিজেই করে), Content-Security-Policy header, আর cookie-তে <code>HttpOnly</code>।</p>
<h2>আরও কয়েকটা বড় নাম</h2>
${tbl(['নাম', 'সহজ মানে', 'প্রতিকার'], [
  ['<b>RCE</b> (Remote Code Execution)', 'দূর থেকে server-এ নিজের নির্দেশ চালানো। সবচেয়ে ভয়ংকর', 'Patch, input যাচাই, কম অনুমতিতে চালানো'],
  ['<b>IDOR / Broken Access Control</b>', '<code>/invoice/101</code> বদলে <code>/invoice/102</code> লিখলে অন্যের bill দেখা যায়', 'প্রতিটা request-এ server-এ মালিকানা যাচাই'],
  ['<b>CSRF</b>', 'আপনি login থাকা অবস্থায় অন্য site আপনার হয়ে request পাঠায়', 'CSRF token, SameSite cookie'],
  ['<b>SSRF</b>', 'Server-কে দিয়ে ভেতরের ঠিকানায় request করানো', 'গন্তব্যের allowlist, network সীমা'],
  ['<b>Path traversal</b>', '<code>../../etc/passwd</code> দিয়ে অন্য file পড়া', 'Path যাচাই, নির্দিষ্ট folder'],
  ['<b>Command injection</b>', 'Input-এর ভেতরে system command', 'Shell ব্যবহার না করা, allowlist']])}
<h2>OWASP Top 10:2025</h2>
<p><b>OWASP</b> একটা অলাভজনক সংস্থা। তারা web application-এর সবচেয়ে গুরুতর ১০ ধরনের ঝুঁকির তালিকা দেয়।</p>
${tbl(['#', 'নাম', 'সহজ মানে'], [
  ['A01', '<b>Broken Access Control</b>', 'যার দেখার কথা নয়, সে দেখতে পারে (SSRF-ও এখন এখানে)'],
  ['A02', '<b>Security Misconfiguration</b>', 'ভুল setting: default password, খোলা admin পাতা'],
  ['A03', '<b>Software Supply Chain Failures</b>', 'অন্যের library বা build-এর পথে বিষ'],
  ['A04', '<b>Cryptographic Failures</b>', 'Encryption নেই বা দুর্বল'],
  ['A05', '<b>Injection</b>', 'SQLi, XSS, command injection'],
  ['A06', '<b>Insecure Design</b>', 'নকশাতেই ভুল, code ঠিক করেও লাভ নেই'],
  ['A07', '<b>Authentication Failures</b>', 'দুর্বল login, session'],
  ['A08', '<b>Software or Data Integrity Failures</b>', 'যাচাই না করে update বা data মেনে নেওয়া'],
  ['A09', '<b>Security Logging &amp; Alerting Failures</b>', 'আক্রমণ হলো, কেউ টেরই পেল না'],
  ['A10', '<b>Mishandling of Exceptional Conditions</b>', 'Error হলে ভুল আচরণ, যেমন যাচাই ব্যর্থ হলে ঢুকতে দেওয়া']])}
${story('Equifax, ২০১৭', 'প্রায় ১৪ কোটি ৭০ লাখ মানুষের তথ্য চুরি হয়। কারণ: একটা web framework-এর (Apache Struts) RCE দুর্বলতা, যার patch <b>দুই মাস আগেই</b> বেরিয়েছিল। একটা server বাদ পড়ে গিয়েছিল।')}
<h2>Attack না ভুল? Log দেখে বোঝা</h2>
<pre><code>GET /product?id=5                                  ✅ স্বাভাবিক
GET /product?id=5'%20OR%20'1'='1                    🔴 SQLi চেষ্টা
GET /../../../etc/passwd                            🔴 path traversal
GET /wp-login.php   (আপনার site WordPress নয়)       🟡 এলোমেলো bot</code></pre>
<p>এরপর দেখুন server কী উত্তর দিল। <code>403</code> বা <code>404</code> মানে সম্ভবত ব্যর্থ। <code>200</code> আর বড় আকারের response মানে <b>সফল হয়ে থাকতে পারে</b>, গভীরে দেখুন।</p>
${warn('অনুমতি ছাড়া কখনো নয়', 'অন্যের website-এ এসব চেষ্টা করা অপরাধ, “শুধু দেখছিলাম” বললেও। শিখতে চাইলে নিজের computer-এ OWASP Juice Shop চালান, অথবা PortSwigger Web Security Academy-র বিনামূল্যের lab ব্যবহার করুন।')}`,
sum: ['মূল ভুল: user-এর input-কে বিশ্বাস করা', 'SQLi-র ওষুধ parameterized query, XSS-এর ওষুধ output encoding', 'OWASP 2025-এ এক নম্বর: Broken Access Control', 'চেষ্টা আর সফলতা আলাদা: response দেখুন'],
quiz: [
  { q: 'URL-এ <code>?order=1001</code> বদলে <code>1002</code> দিলে অন্যের order দেখা গেল। কোন সমস্যা?', o: ['XSS', 'Broken Access Control (IDOR)', 'DDoS'], a: 1, why: 'Server যাচাই করেনি order টা আপনার কি না।' },
  { q: 'SQL injection-এর আসল প্রতিকার?', o: ['Parameterized query', 'লম্বা password', 'HTTPS'], a: 0, why: 'এতে input কখনো নির্দেশ হয়ে যায় না। WAF বাড়তি সাহায্য, মূল ওষুধ নয়।' },
  { q: 'কোনটা সবচেয়ে বিপজ্জনক?', o: ['একটা header নেই', 'RCE', 'পুরনো logo'], a: 1, why: 'RCE মানে attacker আপনার server-এ নিজের code চালাতে পারে।' }] });
