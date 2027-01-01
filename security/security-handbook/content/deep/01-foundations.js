(() => { const R = String.raw;

HB.deep('what-is-security', { body: `
<h2>Risk-কে টাকায় মাপা</h2>
<p>“High risk” শুনে management টাকা দেয় না। “বছরে গড়ে ৬ লাখ টাকার ক্ষতি” শুনলে দেয়। এর জন্য তিনটা সংখ্যা লাগে:</p>
${tbl(['সংখ্যা', 'মানে', 'উদাহরণ'], [
  ['<b>SLE</b> (Single Loss Expectancy)', 'একবার ঘটলে কত ক্ষতি', 'Online shop একদিন বন্ধ: ২০ লাখ টাকা'],
  ['<b>ARO</b> (Annual Rate of Occurrence)', 'বছরে গড়ে কতবার ঘটে', '১০ বছরে ৩ বার, মানে ০.৩'],
  ['<b>ALE</b> (Annual Loss Expectancy)', 'SLE × ARO', '২০ লাখ × ০.৩ = বছরে ৬ লাখ টাকা']
])}
<p>এবার সিদ্ধান্ত সহজ। বছরে ২ লাখ টাকার একটা ব্যবস্থা যদি ঘটনার হার ০.৩ থেকে ০.১-এ নামায়, তাহলে ALE হয় ২ লাখ। বাঁচল ৪ লাখ, খরচ ২ লাখ, লাভ বছরে ২ লাখ। কিন্তু একই ব্যবস্থার দাম ১০ লাখ হলে অন্য পথ খুঁজুন।</p>
${warn('', 'এই সংখ্যাগুলো আন্দাজের ওপর দাঁড়ানো। তাই একটা নিখুঁত সংখ্যা না বলে সীমা বলুন: “বছরে ৩ থেকে ১০ লাখ।” আর আন্দাজটা কীভাবে করেছেন সেটা লিখে রাখুন।')}
<h2>Risk register: security দলের খাতা</h2>
<p>সব risk এক জায়গায় লেখা থাকে। প্রতি মাসে বা ত্রৈমাসিকে দেখা হয়। ভালো একটা লাইনে মালিক আর তারিখ থাকবেই:</p>
${tbl(['ID', 'Risk (কারণ → ঘটনা → ক্ষতি)', 'এখন', 'ব্যবস্থা', 'পরে', 'মালিক', 'তারিখ'], [
  ['R-07', 'VPN-এ MFA নেই → চুরি করা password দিয়ে ঢোকা → পুরো network-এ ransomware', '🔴 Critical', 'Phishing-resistant MFA চালু', '🟡 Medium', 'IT Ops প্রধান', '৩০ জুন'],
  ['R-12', 'Backup কখনো restore করে দেখা হয়নি → বিপদের দিন কাজ করবে না → কয়েক সপ্তাহ বন্ধ', '🟠 High', 'প্রতি মাসে restore test', '🟢 Low', 'Infra lead', '১৫ মে'],
  ['R-19', 'পুরনো printer-এ update আসে না → network-এ ঢোকার পথ', '🟡 Medium', 'আলাদা VLAN, internet বন্ধ', '🟢 Low', 'Network দল', '৩০ মে']
], 'ব্যবস্থার পরে যতটুকু বাকি থাকে, তার নাম residual risk')}
${pro('Risk লেখার সূত্র', '<p>“Firewall দুর্বল” কোনো risk নয়, সেটা পর্যবেক্ষণ। Risk হলো <b>কারণ → ঘটনা → ক্ষতি</b>। তিনটা না লিখতে পারলে আপনি এখনো সমস্যাটা পুরো বোঝেননি।</p>')}
<h2>Control: কোন কাজ, কোন ধরনে</h2>
<p>একই বিপদের জন্য আলাদা আলাদা কাজের control লাগে। শুধু ঠেকানোর ওপর ভরসা করলে যেদিন ঠেকানো ব্যর্থ হবে, সেদিন টেরও পাবেন না।</p>
${tbl(['বিপদ: চুরি করা password দিয়ে login', 'Control', 'NIST CSF 2.0-এর কাজ'], [
  ['আগে থেকে জানা', 'কোন app-এ বাইরে থেকে login করা যায় তার তালিকা', 'Identify'],
  ['ঠেকানো', 'MFA, অচেনা device বন্ধ', 'Protect'],
  ['ধরা', 'নতুন দেশ থেকে login হলে alert', 'Detect'],
  ['সামলানো', 'Session বাতিল, password বদলের playbook', 'Respond'],
  ['ফেরা', 'বদলে যাওয়া তথ্য backup থেকে ফেরানো', 'Recover'],
  ['চালানো', 'কে দায়ী, কত risk মানা যাবে, তার নীতি', 'Govern']
])}
<h2>Security Engineer আসলে সারাদিন কী করেন</h2>
${tbl(['পদ', 'মূল কাজ', 'এই বইয়ের কোথায়'], [
  ['SOC Analyst', 'Alert দেখা, তদন্ত, escalate', 'ভাগ ৫'],
  ['Detection Engineer', 'Rule লেখা, test করা, noise কমানো', 'ভাগ ৫ ও ৭'],
  ['Security Engineer', 'Tool বসানো, hardening, automation, access ঠিক করা', 'ভাগ ৩, ৪ ও ৭'],
  ['Application Security', 'Code review, threat modeling, pipeline-এ scan', 'ভাগ ২, ৬ ও ৭'],
  ['Cloud Security', 'IAM, config, log, guardrail', 'ভাগ ৩ ও ৭']
], 'ছোট প্রতিষ্ঠানে একজনই তিন-চারটা কাজ করেন')}
${lab('নিজের risk register', '<p>নিজের জীবন দিয়ে শুরু করুন। ১৫ মিনিট লাগবে।</p><ol><li>আপনার ৫টা দামি জিনিস লিখুন: email, bank app, ছবি, NID-র scan, Facebook।</li><li>প্রতিটার জন্য <b>কারণ → ঘটনা → ক্ষতি</b> এক লাইনে লিখুন।</li><li>সম্ভাবনা আর ক্ষতি দিয়ে রং বসান (ওপরের matrix দেখুন)।</li><li>সবচেয়ে লাল দুটোর ব্যবস্থা আজই নিন। বেশির ভাগের ক্ষেত্রে সেটা হলো email-এ MFA।</li></ol><p>এই একই কাঠামো দিয়ে অফিসের risk register হয়।</p>')}
${oops([
  ['সব risk “High” লেখা', 'কেউ আর গুরুত্ব দেয় না', 'জোর করে ক্রম বানান: কোনটা আগে?'],
  ['Compliance মানেই নিরাপদ ভাবা', 'Audit পাস, তারপরও breach', 'Compliance হলো নিচের সীমা, লক্ষ্য নয়'],
  ['মালিক ছাড়া risk', 'বছরের পর বছর খাতায় পড়ে থাকে', 'প্রতিটায় একজন মানুষের নাম আর তারিখ'],
  ['Risk মেনে নেওয়া security দলের হাতে', 'ক্ষতি হলে দায় কার, বোঝা যায় না', 'ব্যবসার মালিক লিখিতভাবে মানবেন']
])}`, iv: [
  ['CIA triad কী? একটা ঘটনা দিয়ে বোঝান।', 'Confidentiality, Integrity, Availability। Ransomware-এর উদাহরণ দিন: file আটকে যায় (Availability), আগে data চুরি হলে Confidentiality-ও যায়, আর backup বদলে দিলে Integrity। ভালো উত্তরে বলা হয় যে একই ঘটনা একাধিক লক্ষ্য ভাঙতে পারে।'],
  ['Threat, vulnerability আর risk-এর পার্থক্য কী?', 'Vulnerability হলো দুর্বলতা (MFA নেই), threat হলো যে কাজে লাগায় (password চোর), risk হলো দুটো মিলে ক্ষতির সম্ভাবনা আর পরিমাণ। দুর্বলতা থাকলেও asset-এর দাম না থাকলে risk কম।'],
  ['একটা risk কমাতে টাকা চান। Management-কে কীভাবে বোঝাবেন?', 'ব্যবসার ভাষায়: কী ঘটতে পারে, কত টাকার ক্ষতি (ALE-র সীমা), ব্যবস্থার খরচ, আর তারপর কত risk বাকি থাকে। ২-৩টা বিকল্প দিন, নিজের সুপারিশ বলুন। ভয় দেখাবেন না।'],
  ['Residual risk আর risk acceptance কী?', 'ব্যবস্থার পরে যে risk বাকি থাকে সেটা residual। সেটা মানবেন ব্যবসার মালিক, লিখিতভাবে, মেয়াদসহ। Security দল পরামর্শ দেয়, মেনে নেওয়ার সিদ্ধান্ত তাদের নয়।'],
  ['Preventive control থাকলে detective control কেন লাগে?', 'কোনো প্রতিরোধ ১০০% নয়। MFA থাকলেও session token চুরি হতে পারে। Detection না থাকলে ব্যর্থতাটা মাসের পর মাস অজানা থাকে।']
]});

HB.deep('network-basics', { body: `
<h2>স্তরগুলো: OSI আর TCP/IP</h2>
<p>একটা চিঠি খামে ঢোকে, খাম বস্তায়, বস্তা ট্রাকে। Network-ও একই রকম: প্রতিটা স্তর আগেরটাকে নিজের খামে ভরে। একে বলে <b>encapsulation</b>।</p>
${tbl(['OSI স্তর', 'কাজ', 'কী দেখা যায়', 'এই স্তরের আক্রমণ', 'কে পাহারা দেয়'], [
  ['7 Application', 'Program-এর ভাষা', 'HTTP, DNS, SSH', 'SQLi, phishing', 'WAF, proxy'],
  ['6 Presentation, 5 Session', 'Encryption, কথোপকথন ধরে রাখা', 'TLS', 'পুরনো TLS, session চুরি', 'TLS config'],
  ['4 Transport', 'Port, ঠিকঠাক পৌঁছানো', 'TCP, UDP', 'Port scan, SYN flood', 'Firewall'],
  ['3 Network', 'এক network থেকে আরেকটায়', 'IP, ICMP, router', 'IP spoofing', 'Firewall, routing নিয়ম'],
  ['2 Data link', 'একই ঘরের ভেতরে', 'MAC, ARP, switch, VLAN', 'ARP spoofing', 'Switch security, NAC'],
  ['1 Physical', 'তার, বেতার', 'Cable, Wi-Fi', 'তার কাটা, আড়িপাতা', 'তালা, গার্ড']
], 'Interview-এ স্তরের নাম নয়, কোন আক্রমণ কোন স্তরে আর কে ঠেকায়, সেটা বলতে পারা জরুরি')}
<h2>TCP: কথা শুরুর তিন ধাপ</h2>
${seq(['Client', 'Server'], [
  [0, 1, 'SYN: কথা বলতে চাই'], [1, 0, 'SYN-ACK: শুনছি, বলুন', 'good'], [0, 1, 'ACK: ঠিক আছে'], [0, 1, 'Data (PSH, ACK)'], [0, 1, 'FIN: কথা শেষ']
], 'TCP three-way handshake, তারপর data')}
${tbl(['আপনি দেখলেন', 'মানে'], [
  ['SYN → SYN-ACK', 'Port খোলা, কেউ শুনছে'],
  ['SYN → RST', 'যন্ত্র আছে, কিন্তু port বন্ধ'],
  ['SYN → কোনো উত্তর নেই', 'মাঝে firewall চুপচাপ ফেলে দিচ্ছে (filtered), বা যন্ত্র নেই'],
  ['হাজার SYN, কোনো ACK নেই', 'Port scan বা SYN flood']
])}
<p><b>UDP</b>-তে handshake নেই। চিঠি ছুড়ে দেওয়া, পৌঁছাল কি না জানা নেই। DNS, video call আর QUIC এতে চলে। Handshake নেই বলে source IP নকল করা সহজ, আর সেখান থেকেই বড় DDoS amplification হয়।</p>
<h2>Subnet: network ভাগ করা</h2>
<p><code>10.20.4.0/24</code> মানে প্রথম ২৪ bit হলো মহল্লা, বাকি ৮ bit বাসার নম্বর। ঠিকানা মোট ২<sup>৮</sup> = ২৫৬টা। তার মধ্যে প্রথমটা network-এর নাম, শেষটা broadcast, তাই যন্ত্র বসানো যায় ২৫৪টা।</p>
${tbl(['CIDR', 'মোট ঠিকানা', 'যন্ত্র বসে', 'কোথায় দেখবেন'], [
  ['/32', '১', '১', 'Firewall rule-এ একটা মাত্র host'],
  ['/30', '৪', '২', 'দুই router-এর মাঝে'],
  ['/26', '৬৪', '৬২', 'ছোট দলের VLAN'],
  ['/24', '২৫৬', '২৫৪', 'এক তলা বা এক বিভাগ'],
  ['/16', '৬৫,৫৩৬', '৬৫,৫৩৪', 'পুরো cloud network'],
  ['/0', 'সব', '', '<b>পুরো internet।</b> Firewall-এ দেখলে থামুন']
])}
${code('python3', R`
import ipaddress
net = ipaddress.ip_network("10.20.4.0/24")
print(net.num_addresses, net[1], net[-2])
print([str(s) for s in net.subnets(new_prefix=26)])
print(ipaddress.ip_address("10.20.4.77") in ipaddress.ip_network("10.20.4.64/26"))`, R`
256 10.20.4.1 10.20.4.254
['10.20.4.0/26', '10.20.4.64/26', '10.20.4.128/26', '10.20.4.192/26']
True`)}
<h2>DNS-এর ভেতরটা</h2>
<p>আপনার computer প্রথমে নিজের cache দেখে, তারপর <b>resolver</b>-কে জিজ্ঞেস করে। Resolver তিন জায়গায় যায়: root → <code>.com</code> → ওই domain-এর নিজের server।</p>
${tbl(['Record', 'কী বলে', 'Security-তে কেন দরকারি'], [
  ['A / AAAA', 'নাম → IPv4 / IPv6', 'Malware-এর server খুঁজতে'],
  ['CNAME', 'এই নামটা আসলে ওই নাম', 'Subdomain takeover'],
  ['MX', 'Email কোথায় যাবে', 'Phishing তদন্ত'],
  ['TXT', 'যেকোনো লেখা', 'SPF, DKIM, DMARC; আবার DNS tunneling-এও'],
  ['NS', 'কে এই domain চালায়', 'Domain হাতছাড়া হলো কি না'],
  ['PTR', 'IP → নাম', 'Log-এর IP চেনা']
])}
${code('bash', R`
dig +noall +answer example.com A
dig +short example.com TXT
dig +short _dmarc.example.com TXT`, R`
example.com.		193	IN	A	104.20.23.154
example.com.		193	IN	A	172.66.147.243
"v=spf1 -all"
"v=DMARC1;p=reject;sp=reject;adkim=s;aspf=s"`)}
<p>পড়ি: <code>193</code> হলো TTL, উত্তরটা আর ১৯৩ সেকেন্ড cache-এ থাকবে। <code>v=spf1 -all</code> মানে “আমার নামে কেউ email পাঠাতে পারবে না।” <code>p=reject</code> মানে “নকল email ফেলে দাও।”</p>
<h2>NAT: এক ঠিকানায় পুরো অফিস</h2>
<p>অফিসের ৩০০টা computer বাইরে একটাই public IP দেখায়। তাই বাইরের কেউ যদি বলে “আপনাদের IP থেকে আক্রমণ এসেছে,” শুধু IP দিয়ে যন্ত্র চেনা যাবে না। লাগবে <b>সময় (timezone-সহ) + source port</b>, তারপর firewall-এর NAT log মেলাতে হবে। একই কারণে একটা public IP block করলে কখনো কখনো একটা পুরো mobile operator-এর গ্রাহক আটকে যায়।</p>
${lab('নিজের computer-এর দরজা দেখুন', `<p>Linux বা macOS-এ terminal খুলুন। Windows হলে PowerShell-এর command ডান পাশে।</p>${tbl(['কী জানতে চান', 'Linux', 'Windows PowerShell'], [
  ['আমার IP', '<code>ip -br addr</code>', '<code>Get-NetIPAddress</code>'],
  ['কোন port শুনছে', '<code>sudo ss -tulpn</code>', '<code>Get-NetTCPConnection -State Listen</code>'],
  ['এখন কার সাথে কথা', '<code>ss -tunp state established</code>', '<code>Get-NetTCPConnection -State Established</code>'],
  ['পথে কারা আছে', '<code>tracepath example.com</code>', '<code>tracert example.com</code>'],
  ['একটা port খোলা কি না', '<code>nc -zv host 443</code>', '<code>Test-NetConnection host -Port 443</code>']
])}<ol><li><code>ss -tulpn</code> চালিয়ে প্রতিটা লাইনের জন্য লিখুন: কোন program, কোন port, কেন।</li><li><code>127.0.0.1</code>-এ শুনলে শুধু নিজের যন্ত্র পায়। <code>0.0.0.0</code> বা <code>[::]</code> মানে সব দিক থেকে পাওয়া যায়। দ্বিতীয় দলে কোনটা অদরকারি?</li><li>চেনা যায় না এমন একটা port পেলে নামটা খুঁজে বের করুন। ঠিক এই কাজটাই attack surface কমানো।</li></ol>`)}
${oops([
  ['“Port 443, তাই নিরাপদ”', 'Malware-ও 443 ব্যবহার করে', 'Port নয়, গন্তব্য আর আচরণ দেখুন'],
  ['Ping না পেলে “server বন্ধ” ভাবা', 'ICMP আটকানো থাকতে পারে', 'আসল port-এ পরীক্ষা করুন'],
  ['Log-এর সময় না মেলানো', 'ভুল যন্ত্র ধরা পড়ে', 'সব জায়গায় UTC, NTP চালু'],
  ['IPv6 ভুলে যাওয়া', 'IPv4-এ firewall, IPv6-এ সব খোলা', 'দুই দিকেই একই নিয়ম']
])}`, iv: [
  ['Browser-এ <code>https://example.com</code> লিখে Enter চাপলে কী কী ঘটে?', 'DNS থেকে IP, তারপর TCP handshake (বা QUIC), TLS handshake ও certificate যাচাই, HTTP request, server-এর উত্তর, browser আঁকে। বাড়তি নম্বর পেতে প্রতিটা ধাপে একটা আক্রমণ বলুন: DNS spoofing, নকল certificate, XSS।'],
  ['TCP আর UDP-র পার্থক্য, security-র দিক থেকে?', 'TCP-তে handshake আছে, তাই source IP নকল করে পুরো কথোপকথন চালানো কঠিন। UDP-তে নেই, তাই spoofing ও amplification DDoS সম্ভব। Scan করার সময়ও UDP ধীর, কারণ উত্তর না এলে খোলা নাকি আটকানো বোঝা যায় না।'],
  ['একটা port “filtered” দেখালে কী বোঝেন?', 'কোনো উত্তর আসেনি, সম্ভবত firewall চুপচাপ drop করছে। Closed হলে RST আসত।'],
  ['10.1.5.200 কি 10.1.4.0/23-এর ভেতরে?', '/23 মানে ৫১২টা ঠিকানা: 10.1.4.0 থেকে 10.1.5.255। তাই হ্যাঁ।'],
  ['একটা public IP থেকে আক্রমণ আসছে। সাথে সাথে block করবেন?', 'সাধারণত অল্প সময়ের জন্য করা যায়, কিন্তু আগে দেখুন সেটা কোনো CDN, partner বা mobile operator-এর NAT কি না। Block-এ মেয়াদ দিন, কারণ attacker IP বদলায়।']
]});

HB.deep('crypto', { body: `
<h2>কোনটা কখন: বেছে নেওয়ার table</h2>
${tbl(['আপনার দরকার', 'ব্যবহার করুন', 'এড়িয়ে চলুন', 'কেন'], [
  ['File বা data লুকানো', 'AES-256-GCM, ChaCha20-Poly1305', 'DES, 3DES, RC4, ECB mode', 'GCM লুকায়, আবার বদলালে ধরেও ফেলে'],
  ['File বদলেছে কি না', 'SHA-256, SHA-3', 'MD5, SHA-1', 'এগুলোতে দুই আলাদা file-এর একই hash বানানো গেছে'],
  ['Password রাখা', 'Argon2id, scrypt, bcrypt', 'SHA-256 একা, MD5', 'Password hash <b>ধীর</b> হতে হয়'],
  ['বার্তা আসলেই এদের কাছ থেকে?', 'HMAC-SHA256 (একই key), Ed25519 (signature)', 'নিজের বানানো পদ্ধতি', ''],
  ['Key ঠিক করা', 'X25519 (ECDHE)', 'পুরনো static RSA', 'Forward secrecy পাওয়া যায়']
])}
${warn('Encoding, encryption আর hash এক নয়', '<p><b>Base64</b> কোনো তালা নয়, শুধু লেখার আরেক ধরন; যে কেউ খুলতে পারে। Log-এ <code>-enc UABSAE…</code> দেখলে সেটা Base64, “encrypted” নয়। Encryption খুলতে key লাগে। Hash খোলাই যায় না।</p>')}
<h2>Hybrid encryption: দুই জগতের ভালোটা</h2>
<p>Asymmetric ধীর, কিন্তু আগে থেকে key ভাগাভাগি লাগে না। Symmetric খুব দ্রুত, কিন্তু একই key দুজনের কাছে থাকতে হয়। তাই TLS, email encryption, এমনকি ransomware-ও দুটো মেলায়: asymmetric দিয়ে একটা ছোট key ঠিক করে, তারপর সেই key দিয়ে symmetric encryption।</p>
${seq(['Browser', 'Server'], [
  [0, 1, 'ClientHello + আমার key share'], [1, 0, 'ServerHello + আমার key share', 'good'], [1, 1, 'দুজনেই একই গোপন key হিসাব করল'], [1, 0, 'Certificate + সই (encrypted)'], [0, 0, 'Certificate যাচাই: নাম, মেয়াদ, সই'], [0, 1, 'HTTP request (encrypted)', 'good']
], 'TLS 1.3: এক চক্করেই কাজ শেষ')}
<p><b>Forward secrecy:</b> প্রতিবার নতুন অস্থায়ী key। তাই আজকের traffic কেউ জমিয়ে রেখে পাঁচ বছর পরে server-এর private key চুরি করলেও পুরনো কথা খুলতে পারবে না।</p>
<h2>Certificate: বিশ্বাসের শিকল</h2>
<p>Browser কয়েকশ’ root CA-কে আগে থেকে চেনে। Root সই করে intermediate-কে, intermediate সই করে website-এর certificate-কে। যাচাইয়ের সময় চারটা প্রশ্ন:</p>
<ol><li>নাম মেলে কি? (<code>Subject Alternative Name</code>)</li><li>মেয়াদ আছে?</li><li>শিকলটা চেনা root পর্যন্ত যায়?</li><li>বাতিল (revoked) হয়েছে?</li></ol>
${code('bash', R`
echo | openssl s_client -connect example.com:443 -servername example.com 2>/dev/null \
  | grep -E "subject|issuer|^New|Verification"`, R`
subject=CN = example.com
issuer=C = US, O = SSL Corporation, CN = Cloudflare TLS Issuing ECC CA 3
Verification: OK
New, TLSv1.3, Cipher is TLS_AES_256_GCM_SHA384`)}
${tip('তালা চিহ্ন মানে সৎ website নয়', 'Certificate শুধু বলে “আপনি সত্যিই এই নামের site-এর সাথে কথা বলছেন।” Phishing site-ও বিনামূল্যে certificate পায়।')}
<h2>Password কেন ধীর hash চায়</h2>
${code('bash: labs/password_hash.py', R`python3 password_hash.py`, R`
SHA-256:    1,157,963 guesses/second
scrypt:            24 guesses/second   (48,018x slower)
same password, same hash? False | correct? True | wrong? False`)}
<p>এটা একটা সাধারণ laptop, এক core-এ Python-এ মাপা; আপনার সংখ্যা আলাদা হবে, আর GPU-তে SHA-256 আরও বহু গুণ দ্রুত। মূল কথাটা একই: বৈধ user-এর ৪০ millisecond অপেক্ষা টের পায় না, কিন্তু attacker-এর কোটি কোটি আন্দাজ থেমে যায়।</p>
<ul><li><b>Salt:</b> প্রতি user-এর আলাদা এলোমেলো মান। একই password হলেও hash আলাদা, তাই আগে থেকে বানানো তালিকা (rainbow table) অচল।</li><li><b>Pepper:</b> সবার জন্য একটা গোপন মান, database-এর বাইরে রাখা।</li></ul>
<h2>Key সামলানোই আসল কঠিন কাজ</h2>
<p>AES ভেঙে কেউ ঢোকে না। ঢোকে কারণ key-টা code-এর ভেতরে লেখা ছিল। <b>KMS</b> বা <b>HSM</b> key-কে এমন সিন্দুকে রাখে যেখান থেকে key বের হয় না, শুধু কাজ করিয়ে নেওয়া যায়।</p>
${flow([['Data key বানান', 'প্রতি file বা table-এর জন্য আলাদা'], ['Data encrypt', 'Data key দিয়ে, দ্রুত'], ['Data key encrypt', 'KMS-এর master key দিয়ে', 'warn'], ['দুটো একসাথে রাখুন', 'Master key কখনো KMS ছাড়ে না', 'good']], { cap: 'Envelope encryption: cloud-এ প্রায় সব storage এভাবে চলে' })}
${lab('তালা, সই আর certificate নিজের হাতে', `${code('bash', R`
# ১. File-এ তালা (password থেকে key বানায় PBKDF2 দিয়ে)
echo "বেতন: ৫০০০০" > note.txt
openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -in note.txt -out note.enc
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -in note.enc

# ২. সই করা আর যাচাই
openssl genpkey -algorithm ed25519 -out my_private
openssl pkey -in my_private -pubout -out my_public
openssl pkeyutl -sign -inkey my_private -rawin -in note.txt -out note.sig
openssl pkeyutl -verify -pubin -inkey my_public -rawin -in note.txt -sigfile note.sig
echo "বেতন: ৯০০০০" > note.txt      # এবার file বদলান
openssl pkeyutl -verify -pubin -inkey my_public -rawin -in note.txt -sigfile note.sig`, R`
Signature Verified Successfully
Signature Verification Failure`)}<p>একটা অঙ্ক বদলাতেই সই মিথ্যা হয়ে গেল। এভাবেই software update আসল কি না বোঝা যায়। পরীক্ষা শেষে <code>my_private</code> মুছে ফেলুন, কোথাও push করবেন না।</p>`)}
${oops([
  ['<code>verify=False</code> বা <code>curl -k</code> production-এ', 'মাঝখানের যে কেউ সব পড়ে', 'নিজের CA-কে trust store-এ যোগ করুন'],
  ['Certificate-এর মেয়াদ ভুলে যাওয়া', 'রাত ১২টায় site বন্ধ', 'Automatic renewal + ৩০ দিন আগে alert'],
  ['একই nonce/IV দুবার (GCM)', 'Encryption ভেঙে পড়ে', 'Library-কে nonce বানাতে দিন'],
  ['নিজে crypto বানানো', 'প্রায় সবসময় ভাঙা যায়', 'libsodium বা platform-এর library']
])}`, iv: [
  ['Encryption, hashing আর encoding-এর পার্থক্য?', 'Encryption ফেরত আনা যায় key দিয়ে; hash একমুখী; encoding (Base64) শুধু রূপ বদল, কোনো নিরাপত্তা নেই। উদাহরণ: disk, password, email attachment।'],
  ['Password SHA-256 দিয়ে রাখলে সমস্যা কী?', 'খুব দ্রুত, তাই চুরি হলে সেকেন্ডে কোটি কোটি আন্দাজ করা যায়। Argon2id, scrypt বা bcrypt নিন, প্রতি user-এর আলাদা salt-সহ।'],
  ['TLS handshake সংক্ষেপে বলুন।', 'Client ও server key share বদলায়, দুজনে একই গোপন key হিসাব করে, server certificate আর সই দিয়ে পরিচয় প্রমাণ করে, তারপর সব symmetric encryption-এ চলে। TLS 1.3-তে এক round trip, আর forward secrecy বাধ্যতামূলক।'],
  ['Forward secrecy কেন দরকার?', 'পরে private key ফাঁস হলেও আগের জমানো traffic খোলা যায় না, কারণ প্রতিটা session-এর key অস্থায়ী ছিল।'],
  ['Key কোথায় রাখবেন?', 'KMS, HSM বা secret manager-এ। Code, image, log বা git-এ নয়। কে ব্যবহার করল তার audit, নিয়মিত rotation, আর ফাঁস হলে কী করবেন তার লেখা পদ্ধতি থাকবে।']
]});

HB.deep('identity', { body: `
<h2>MFA সব সমান নয়</h2>
${tbl(['পদ্ধতি', 'Phishing site-এ আটকায়?', 'কীভাবে ভাঙে', 'কোথায় রাখবেন'], [
  ['SMS code', '❌', 'SIM swap, code নিয়ে নেওয়া', 'আর কিছু না থাকলে তবেই'],
  ['Authenticator app (TOTP)', '❌', 'নকল site code চেয়ে সাথে সাথে ব্যবহার করে', 'সাধারণ user-এর ন্যূনতম'],
  ['Push: “Approve?”', '❌', 'বারবার push দিয়ে বিরক্ত করা (MFA fatigue)', 'Number matching চালু থাকলে'],
  ['<b>Passkey / FIDO2 key</b>', '✅', 'যন্ত্রটাই হাতে পেতে হয়', 'Admin, finance, পরে সবাই']
])}
<p>Passkey কেন phishing-এ ভাঙে না? কারণ browser নিজে domain-এর নাম দেখে সই করে। <code>faceb00k.example</code>-এর জন্য আপনার যন্ত্রে কোনো key-ই নেই, তাই আপনি ঠকলেও যন্ত্র ঠকে না।</p>
<h2>TOTP code কোথা থেকে আসে</h2>
<p>QR code scan করলে একটা গোপন key দুই জায়গায় জমা হয়: server-এ আর phone-এ। তারপর দুজনেই একই হিসাব করে: <b>HMAC(key, এখনকার সময় ÷ ৩০ সেকেন্ড)</b>। Internet লাগে না, শুধু ঘড়ি মিলতে হয়।</p>
${code('python3', R`
import hmac, hashlib, struct, time

def totp(key, t):
    h = hmac.new(key, struct.pack(">Q", int(t) // 30), hashlib.sha1).digest()
    o = h[-1] & 15
    return "%06d" % ((struct.unpack(">I", h[o:o+4])[0] & 0x7fffffff) % 10**6)

print(totp(b"12345678901234567890", 59))    # RFC 6238-এর পরীক্ষার মান`, R`287082`)}
<h2>Session: login-এর পরে যা আসল চাবি</h2>
<p>Login একবার। তারপর browser প্রতিবার একটা <b>session cookie</b> বা token দেখায়, হোটেলের key card-এর মতো। কেউ card-টা পেলে password বা MFA কিছুই লাগে না। এ জন্যই infostealer malware password-এর চেয়ে cookie বেশি খোঁজে।</p>
${code('http', R`Set-Cookie: session=8f2c...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`)}
${tbl(['অংশ', 'কী ঠেকায়'], [
  ['<code>HttpOnly</code>', 'JavaScript cookie পড়তে পারে না, তাই XSS দিয়ে চুরি কঠিন'],
  ['<code>Secure</code>', 'শুধু HTTPS-এ যায়'],
  ['<code>SameSite=Lax</code>', 'অন্য site থেকে আপনার হয়ে form জমা (CSRF) আটকায়'],
  ['<code>Max-Age</code>', 'চুরি হলেও ৮ ঘণ্টা পরে অচল']
])}
${warn('Account আক্রান্ত হলে শুধু password বদল যথেষ্ট নয়', 'সব session আর refresh token বাতিল করুন, নতুন যোগ হওয়া MFA যন্ত্র দেখুন, mailbox-এর forwarding rule দেখুন, আর অচেনা app-কে দেওয়া অনুমতি সরান।')}
<h2>Account-এর জীবন: Joiner, Mover, Leaver</h2>
${flow([['Joiner', 'যোগ দিলেন: HR থেকে নিজে নিজে account, ভূমিকা অনুযায়ী access', 'good'], ['Mover', 'বিভাগ বদল: নতুন access আসে, <b>পুরনোটা যায় না</b>', 'bad'], ['Review', 'তিন মাসে একবার: এটা কি এখনো লাগে?', 'warn'], ['Leaver', 'শেষ দিনেই সব বন্ধ, session-সহ', 'good']], { cap: 'বেশির ভাগ বাড়তি access জমে Mover ধাপে' })}
<h2>মানুষ নয় এমন account</h2>
<p>Script, server, pipeline, AI agent: এদেরও পরিচয় আছে, আর সংখ্যায় এরা মানুষের চেয়ে অনেক বেশি। এদের সমস্যা হলো MFA দেওয়া যায় না, আর password বছরের পর বছর বদলায় না।</p>
<ul><li>স্থায়ী key-এর বদলে <b>অল্প মেয়াদের token</b> (cloud role, OIDC)।</li><li>প্রতি কাজের আলাদা account, একজন মালিকের নামসহ।</li><li>কোথা থেকে চলতে পারবে তার সীমা (IP, host)।</li><li>মানুষের মতো interactive login করলে alert।</li></ul>
<h2>RBAC, ABAC, আর PAM</h2>
${tbl(['ধারণা', 'সিদ্ধান্ত হয়', 'উদাহরণ'], [
  ['RBAC', 'ভূমিকা দেখে', 'HR দল বেতনের file পড়তে পারে'],
  ['ABAC', 'ভূমিকা + পরিস্থিতি', 'HR দল, অফিসের যন্ত্র থেকে, অফিসের সময়ে'],
  ['JIT (Just-in-Time)', 'দরকারের সময় চেয়ে নেওয়া', 'Admin ক্ষমতা ২ ঘণ্টার জন্য, কারণ লিখে'],
  ['PAM', 'শক্তিশালী account-এর সিন্দুক', 'Password কেউ দেখে না, session record হয়'],
  ['Break-glass', 'জরুরি চাবি', 'SSO অচল হলে ২টা account, ব্যবহার হলেই alert']
])}
${lab('নিজের account audit', '<ol><li>নিজের মূল email-এর security পাতায় যান। “Signed-in devices” তালিকা দেখুন। অচেনা কিছু থাকলে sign out করুন।</li><li>“Third-party access” দেখুন। যে app আর ব্যবহার করেন না, অনুমতি সরান।</li><li>Recovery email আর phone নম্বর এখনো আপনার কি না দেখুন।</li><li>Passkey থাকলে যোগ করুন, recovery code কাগজে লিখে রাখুন।</li><li>এবার লিখুন: এই ৪টা ধাপ ৫০০ কর্মীর জন্য করতে হলে কোন কোন log আর report লাগত? এটাই access review-এর নকশা।</li></ol>')}
${oops([
  ['MFA আছে, কিন্তু পুরনো protocol খোলা', 'POP/IMAP দিয়ে MFA ছাড়াই ঢোকা যায়', 'Legacy authentication বন্ধ'],
  ['সবার জন্য একটা shared admin', 'কে করল জানা যায় না', 'নিজের নামে আলাদা admin account'],
  ['৯০ দিনে password বদলাতে বাধ্য করা', '<code>Summer2026!</code> → <code>Autumn2026!</code>', 'লম্বা password, ফাঁসের প্রমাণ পেলে বদল'],
  ['Helpdesk ফোনে MFA reset করে দেয়', 'মিষ্টি কথায় account দখল', 'পরিচয় যাচাইয়ের কড়া নিয়ম']
])}`, iv: [
  ['Authentication আর authorization-এর পার্থক্য?', 'প্রথমটা “আপনি কে”, দ্বিতীয়টা “আপনি কী পারেন”। HTTP-তে 401 মানে পরিচয় নেই, 403 মানে চিনি কিন্তু অনুমতি নেই।'],
  ['MFA থাকা সত্ত্বেও account দখল হলো। কীভাবে সম্ভব?', 'Session token চুরি, মাঝখানে বসা phishing proxy, MFA fatigue, SIM swap, helpdesk-কে ঠকানো, বা legacy protocol। সমাধান: FIDO2, অল্প মেয়াদের session, চেনা device-এর শর্ত।'],
  ['Least privilege বাস্তবে কীভাবে চালু করবেন?', 'আগে log দেখে কে আসলে কী ব্যবহার করে মাপুন। অব্যবহৃত অনুমতি সরান, admin-কে JIT-তে নিন, ত্রৈমাসিক review বসান। একদিনে সব কাটলে কাজ থেমে যাবে, তাই ধাপে ধাপে।'],
  ['Service account কীভাবে নিরাপদ রাখবেন?', 'মালিক ঠিক করা, সবচেয়ে কম অনুমতি, interactive login বন্ধ, অল্প মেয়াদের credential, secret manager, আর অস্বাভাবিক ব্যবহারে alert।'],
  ['একজন কর্মী আজ চাকরি ছাড়ছেন। কী কী করবেন?', 'SSO account বন্ধ, সব session/token বাতিল, VPN ও cloud key বাতিল, shared secret বদল, device ফেরত, mailbox হস্তান্তর, শেষ কয়েক সপ্তাহের বড় download দেখা। সব কিছু checklist আর ticket-এ।']
]});
})();
