HB.ch({ id: 'what-is-security', part: 1, title: 'Security আসলে কী?', en: 'What is cybersecurity', min: 12,
goals: ['Security-র তিনটা মূল লক্ষ্য (CIA) নিজের ভাষায় বলতে', 'Asset, threat, vulnerability আর risk-এর পার্থক্য ধরতে', 'কারা আক্রমণ করে আর কেন, তা বুঝতে'],
body: `
<p>আপনার একটা বাসা আছে। দরজায় তালা, জানালায় গ্রিল, গেটে দারোয়ান। কেন? কারণ ভেতরে দামি জিনিস আছে, আর বাইরে এমন কেউ থাকতে পারে যে সেটা নিতে চায়।</p>
<p><b>Cybersecurity</b> ঠিক এটাই, শুধু বাসার জায়গায় computer, network আর data। কাজটা হলো দামি তথ্য আর system-কে চুরি, বদল আর অচল হওয়া থেকে বাঁচানো।</p>
<h2>তিনটা লক্ষ্য: CIA Triad</h2>
<p>Security-র প্রায় সব কাজ এই তিনটা প্রশ্নের কোনো একটার উত্তর দেয়।</p>
${graph({ h: 300, nodes: {
  c: [360, 50, 'Confidentiality\nগোপনীয়তা: শুধু যার দেখার কথা সে-ই দেখবে', 'info'],
  i: [165, 245, 'Integrity\nসঠিকতা: কেউ চুপিচুপি বদলায়নি', 'good'],
  a: [555, 245, 'Availability\nপ্রাপ্যতা: দরকারের সময় চালু আছে', 'warn'],
  d: [360, 160, 'আপনার data', 'neu', 'round'] },
  edges: [['d', 'c'], ['d', 'i'], ['d', 'a']], cap: 'CIA triad: data-কে তিন দিক থেকে রক্ষা করতে হয়' })}
${tbl(['লক্ষ্য', 'ভাঙলে কী হয়', 'Bank account-এর উদাহরণ'], [
  ['<b>Confidentiality</b>', 'তথ্য ফাঁস', 'অন্য কেউ আপনার balance দেখে ফেলল'],
  ['<b>Integrity</b>', 'তথ্য বদলে যায়', 'কেউ ৫,০০০ টাকাকে ৫০০ করে দিল'],
  ['<b>Availability</b>', 'কাজ বন্ধ', 'ঈদের আগের দিন ATM আর app দুটোই অচল']])}
${tip('', 'যেকোনো ঘটনা শুনলে প্রথমে ভাবুন: C, I, A-র কোনটা ভাঙল? Ransomware যেমন A ভাঙে (file খোলা যায় না), আর data চুরি করলে C-ও ভাঙে।')}
<h2>চারটা শব্দ যা সবাই গুলিয়ে ফেলে</h2>
${flow([['Asset', 'যা রক্ষা করছেন। যেমন: ঘরের গয়না, customer database', 'info'], ['Vulnerability', 'দুর্বল জায়গা। যেমন: ভাঙা জানালা, পুরনো software', 'warn'], ['Threat', 'যে বা যা ক্ষতি করতে পারে। যেমন: চোর, malware', 'bad'], ['Risk', 'ক্ষতি হওয়ার সম্ভাবনা আর ক্ষতির পরিমাণ, দুটো মিলিয়ে', 'neu']], { cap: 'Asset-এ দুর্বলতা আছে, threat সেটা কাজে লাগাতে পারে, তাই risk তৈরি হয়' })}
<p>সহজ সূত্র: <b>Risk = সম্ভাবনা (likelihood) × ক্ষতি (impact)</b>। ভাঙা জানালা আছে কিন্তু ঘর খালি? Risk কম। ভাঙা জানালা, ভেতরে সোনা, আর এলাকায় চোর ঘুরছে? Risk অনেক।</p>
${tbl(['', 'ক্ষতি কম', 'ক্ষতি মাঝারি', 'ক্ষতি বেশি'], [
  ['<b>সম্ভাবনা বেশি</b>', '🟡 Medium', '🟠 High', '🔴 Critical'],
  ['<b>সম্ভাবনা মাঝারি</b>', '🟢 Low', '🟡 Medium', '🟠 High'],
  ['<b>সম্ভাবনা কম</b>', '🟢 Low', '🟢 Low', '🟡 Medium']], 'Risk matrix: কোন সমস্যা আগে ধরবেন, তা ঠিক করার সহজ উপায়')}
<h2>Risk পেলে চারটা পথ</h2>
<ul><li><b>Mitigate (কমানো):</b> জানালা সারিয়ে ফেলুন। বেশির ভাগ কাজ এটাই।</li><li><b>Transfer (অন্যকে দেওয়া):</b> Insurance করুন।</li><li><b>Avoid (এড়ানো):</b> ঝুঁকির কাজটাই বন্ধ করুন।</li><li><b>Accept (মেনে নেওয়া):</b> ক্ষতি খুব কম হলে জেনেশুনে রেখে দিন, তবে লিখে রাখুন কে মেনে নিয়েছে।</li></ul>
<h2>কারা আক্রমণ করে?</h2>
${tbl(['আক্রমণকারী', 'কেন করে', 'কেমন'], [
  ['<b>Cybercriminal</b>', 'টাকা', 'সবচেয়ে বেশি দেখা যায়। Ransomware, card চুরি'],
  ['<b>Nation-state / APT</b>', 'গোয়েন্দাগিরি, যুদ্ধ', 'ধৈর্যশীল, মাসের পর মাস লুকিয়ে থাকে'],
  ['<b>Hacktivist</b>', 'রাজনৈতিক বার্তা', 'Website অচল বা বিকৃত করে'],
  ['<b>Insider</b>', 'রাগ, লোভ বা নিছক ভুল', 'ভেতরের লোক, তাই ধরা কঠিন'],
  ['<b>Script kiddie</b>', 'মজা, নাম কামানো', 'অন্যের বানানো tool চালায়']])}
${story('বাংলাদেশ ব্যাংক, ফেব্রুয়ারি ২০১৬', 'আক্রমণকারীরা ব্যাংকের network-এ ঢুকে SWIFT system দিয়ে প্রায় ৯৫১ million dollar সরানোর নির্দেশ পাঠায়। বেশির ভাগ আটকে যায়, তবু ৮১ million dollar Philippines-এ চলে যায়। একটা নির্দেশে “foundation” বানান ভুল থাকায় সন্দেহ জাগে। ছোট একটা অসঙ্গতি খেয়াল করাই কত বড় পার্থক্য গড়ে, এটা তার সেরা উদাহরণ।')}
${pro('', '“১০০% নিরাপদ” বলে কিছু নেই। Senior-রা প্রশ্ন করেন: “কোন asset সবচেয়ে দামি, আর সীমিত টাকা-সময় দিয়ে কোন risk সবচেয়ে বেশি কমবে?” Security মানে সব আটকানো নয়, ঠিক জিনিস আগে আটকানো।')}`,
sum: ['CIA = গোপনীয়তা, সঠিকতা, প্রাপ্যতা', 'Vulnerability হলো দুর্বল জায়গা, threat হলো যে সেটা কাজে লাগায়', 'Risk = সম্ভাবনা × ক্ষতি', 'সব সমস্যা সমান নয়; অগ্রাধিকার ঠিক করাই আসল দক্ষতা'],
quiz: [
  { q: 'হাসপাতালের সব file ransomware-এ lock হয়ে গেছে, ডাক্তার রোগীর তথ্য খুলতে পারছেন না। সবার আগে কোনটা ভাঙল?', o: ['Confidentiality', 'Availability', 'কোনোটাই না'], a: 1, why: 'দরকারের সময় data পাওয়া যাচ্ছে না, তাই Availability। Data চুরিও হলে Confidentiality-ও ভাঙবে।' },
  { q: '“Server-এর software ৩ বছর update হয়নি।” এটা কী?', o: ['Threat', 'Vulnerability', 'Asset'], a: 1, why: 'এটা দুর্বল জায়গা। যে hacker এটা কাজে লাগাবে, সে threat।' },
  { q: 'কোনটার risk সবচেয়ে বেশি?', o: ['খালি test server-এ বড় দুর্বলতা', 'Internet-এ খোলা payment server-এ বড় দুর্বলতা', 'বন্ধ করে রাখা পুরনো laptop-এ দুর্বলতা'], a: 1, why: 'সম্ভাবনা (internet থেকে পৌঁছানো যায়) আর ক্ষতি (টাকা) দুটোই বেশি।' }] });

HB.ch({ id: 'network-basics', part: 1, title: 'Computer ও Network-এর ভাষা', en: 'IP, port, protocol, DNS', min: 18,
goals: ['IP, port, protocol আর DNS কী কাজ করে তা বলতে', 'একটা log-এর source আর destination পড়তে', 'Internal আর external IP আলাদা করতে'],
body: `
<p>Security-র বেশির ভাগ alert এরকম: “<code>10.0.5.20</code> থেকে <code>203.0.113.9</code>-এর port <code>443</code>-এ traffic গেছে।” এই এক লাইন পড়তে পারলেই অর্ধেক ভয় কেটে যাবে।</p>
<h2>IP address: computer-এর ঠিকানা</h2>
<p>চিঠি পাঠাতে যেমন বাড়ির ঠিকানা লাগে, network-এ data পাঠাতে লাগে <b>IP address</b>। যেমন <code>192.168.1.10</code> (IPv4)। নতুন ধরনটা লম্বা, যেমন <code>2001:db8::1</code> (IPv6)।</p>
${tbl(['ধরন', 'কোথায়', 'চেনার উপায়'], [
  ['<b>Private / internal IP</b>', 'অফিস বা বাসার ভেতরে', '<code>10.x.x.x</code>, <code>172.16.x.x</code> থেকে <code>172.31.x.x</code>, <code>192.168.x.x</code>'],
  ['<b>Public / external IP</b>', 'Internet-এ', 'বাকি প্রায় সব']], 'এই তিনটা private range মুখস্থ রাখুন, প্রতিদিন কাজে লাগবে')}
${ex('', 'Private IP হলো flat number: “৫-এর বি” অনেক building-এই আছে। Public IP হলো পুরো রাস্তার ঠিকানা, পৃথিবীতে একটাই। Router হলো দারোয়ান, যে ভেতরের flat আর বাইরের রাস্তার মধ্যে চিঠি আদান-প্রদান করে। এই অদলবদলের নাম <b>NAT</b>।')}
<h2>Port: কোন দরজা</h2>
<p>একটা building-এ অনেক দরজা থাকে। একই IP-তে আলাদা আলাদা কাজের জন্য আলাদা নম্বরের দরজা আছে। সেটাই <b>port</b> (০ থেকে ৬৫৫৩৫)।</p>
${tbl(['Port', 'কাজ', 'Security-র চোখে'], [
  ['<b>22</b>', 'SSH: Linux দূর থেকে চালানো', 'Internet-এ খোলা থাকলে দিনরাত brute force আসে'],
  ['<b>25</b>', 'SMTP: email পাঠানো', 'Spam আর phishing-এর পথ'],
  ['<b>53</b>', 'DNS: নাম থেকে IP', 'Data চুরির লুকানো পথ হতে পারে'],
  ['<b>80 / 443</b>', 'HTTP / HTTPS: website', 'সবসময় খোলা, তাই attacker এখানেই লুকায়'],
  ['<b>445</b>', 'SMB: Windows file share', 'Internet-এ কখনো খোলা রাখা যাবে না'],
  ['<b>3306 / 1433</b>', 'MySQL / MS SQL database', 'শুধু application server থেকে পৌঁছানো উচিত'],
  ['<b>3389</b>', 'RDP: Windows দূর থেকে চালানো', 'Ransomware দলের প্রিয় দরজা']])}
<h2>Protocol: কথা বলার নিয়ম</h2>
<p>দুজন মানুষ কথা বলতে একই ভাষা লাগে। Computer-দের সেই নিয়মকে বলে <b>protocol</b>। নিচের দিকে আছে দুইটা পরিবহন:</p>
<ul><li><b>TCP:</b> Courier-এর মতো। পৌঁছাল কি না নিশ্চিত করে। Website, email, login।</li><li><b>UDP:</b> মাইকে ঘোষণার মতো। দ্রুত, কিন্তু কে শুনল তার হিসাব নেই। Video call, DNS।</li></ul>
<p>TCP কথা শুরুর আগে তিন ধাপে হাত মেলায়, একে বলে <b>three-way handshake</b>:</p>
${seq(['আপনার computer', 'Server'], [[0, 1, 'SYN: “কথা বলতে পারি?”'], [1, 0, 'SYN-ACK: “হ্যাঁ, শুনছি। আপনি?”'], [0, 1, 'ACK: “ঠিক আছে, শুরু করি।”', 'good']], 'Port scan আর SYN flood বুঝতে এই তিন ধাপ জানা জরুরি')}
<h2>DNS: Internet-এর phonebook</h2>
<p>আমরা মনে রাখি <code>example.com</code>, computer চেনে IP। <b>DNS</b> নামকে IP-তে বদলে দেয়।</p>
${seq(['আপনি', 'DNS server', 'Website'], [[0, 1, 'example.com-এর IP কত?'], [1, 0, '203.0.113.10'], [0, 2, 'পাতাটা দিন (HTTPS, port 443)'], [2, 0, 'এই নিন পাতা', 'good']], 'প্রতিবার website খোলার পেছনে এটাই ঘটে')}
${tip('', 'প্রায় সব malware-ও DNS ব্যবহার করে। তাই DNS log হলো SOC-এর সোনার খনি: কোন computer কোন সন্দেহজনক নাম খুঁজেছে, সব সেখানে থাকে।')}
<h2>Source আর destination পড়া</h2>
<pre><code>Time      Source IP     Dest IP        Port  Protocol  Action
10:42:07  10.0.5.20  →  203.0.113.9    443   TCP       Allowed</code></pre>
<p>মানে: ভেতরের computer <code>10.0.5.20</code> নিজে থেকে বাইরের একটা server-এর সাথে কথা বলেছে। এবার দিক দেখে ভাবুন:</p>
${graph({ h: 210, zones: [[10, 20, 330, 175, 'ভেতর (internal)', 'good'], [380, 20, 330, 175, 'বাইরে (internet)', 'bad']], nodes: {
  a: [95, 125, 'PC', 'info'], b: [250, 125, 'Server', 'info'], x: [555, 80, 'অচেনা IP', 'bad'], y: [555, 155, 'অচেনা server', 'warn'] },
  edges: [['a', 'b', 'east-west'], ['x', 'b', 'inbound', 'bad'], ['b', 'y', 'outbound', 'dash']], cap: 'Inbound = বাইরে থেকে ভেতরে। Outbound = ভেতর থেকে বাইরে। East-west = ভেতরে ভেতরে।' })}
<ul><li><b>বাইরে → ভেতর:</b> কেউ ঢোকার চেষ্টা করছে? (brute force, web attack)</li><li><b>ভেতর → ভেতর:</b> কেউ ঢুকে এদিক-ওদিক যাচ্ছে? (lateral movement)</li><li><b>ভেতর → বাইরে:</b> Data বেরোচ্ছে, বা malware মালিককে ফোন করছে? (exfiltration, C2)</li></ul>
<h2>আরও কয়েকটা শব্দ</h2>
<ul><li><b>Host / endpoint:</b> Network-এর যেকোনো যন্ত্র: laptop, server, phone।</li><li><b>Hostname:</b> যন্ত্রের নাম, যেমন <code>HR-PC-07</code>।</li><li><b>Subnet:</b> বড় network-কে পাড়ায় পাড়ায় ভাগ করা। <code>10.0.5.0/24</code> মানে <code>10.0.5.0</code> থেকে <code>10.0.5.255</code>।</li><li><b>Packet:</b> Data-র ছোট টুকরা।</li><li><b>Flow:</b> দুই যন্ত্রের একটা পুরো কথোপকথনের সারাংশ: কে, কাকে, কোন port, কত data।</li><li><b>DDoS:</b> হাজার হাজার যন্ত্র থেকে একসাথে ভিড় করে server অচল করা। দোকানে ১০,০০০ নকল খদ্দের ঢুকলে আসল খদ্দের ঢুকতে পারে না।</li></ul>
${lab('নিজের computer-এ', '<p>Terminal খুলে এগুলো চালান। এগুলো শুধু তথ্য দেখায়, কিছু বদলায় না।</p><ul><li>নিজের IP: <code>ip a</code> (Linux), <code>ipconfig</code> (Windows)</li><li>নাম থেকে IP: <code>nslookup example.com</code></li><li>কোন কোন দরজা খোলা: <code>ss -tuln</code> (Linux), <code>netstat -an</code> (Windows)</li></ul>')}`,
sum: ['IP = ঠিকানা, port = দরজা, protocol = ভাষা', '10.x, 172.16-31.x, 192.168.x মানে ভেতরের IP', 'দিক দেখলেই আক্রমণের ধরন আন্দাজ করা যায়', 'DNS নামকে IP-তে বদলায়, আর তার log তদন্তে খুব কাজের'],
quiz: [
  { q: 'কোনটা internal (private) IP?', o: ['8.8.8.8', '192.168.10.5', '203.0.113.50'], a: 1, why: '192.168.x.x সবসময় private।' },
  { q: 'Internet থেকে port 3389-এ হাজার হাজার চেষ্টা আসছে। কোন service?', o: ['Website', 'RDP (Windows দূর থেকে চালানো)', 'Email'], a: 1, why: '3389 হলো RDP। এটা internet-এ খোলা রাখা খুব ঝুঁকির।' },
  { q: 'ভেতরের একটা PC রাত ৩টায় বিদেশি অচেনা IP-তে ৫ GB পাঠিয়েছে। দিকটা কী?', o: ['Inbound', 'East-west', 'Outbound'], a: 2, why: 'ভেতর থেকে বাইরে, অর্থাৎ outbound। এটা data চুরির লক্ষণ হতে পারে।' }] });

HB.ch({ id: 'crypto', part: 1, title: 'Encryption, Hash আর TLS', en: 'Cryptography in plain words', min: 14,
goals: ['Encryption আর hashing-এর পার্থক্য বলতে', 'Public/private key-র ধারণা বুঝতে', 'HTTPS কী রক্ষা করে আর কী করে না, জানতে'],
body: `
<p>অঙ্ক লাগবে না। শুধু তিনটা ধারণা: <b>তালা দেওয়া</b>, <b>আঙুলের ছাপ নেওয়া</b>, আর <b>সই করা</b>।</p>
<h2>Encryption: তালা দেওয়া বাক্স</h2>
<p>লেখাকে এমনভাবে এলোমেলো করা যেন <b>key</b> (চাবি) ছাড়া কেউ পড়তে না পারে। চাবি থাকলে আবার আগের লেখা ফিরে আসে।</p>
${flow([['Plaintext', '“কাল ৫টায় দেখা”', 'info'], ['Encrypt 🔑', 'চাবি দিয়ে তালা', 'warn'], ['Ciphertext', '<code>x8#kQ2…</code>', 'neu'], ['Decrypt 🔑', 'চাবি দিয়ে খোলা', 'warn'], ['Plaintext', '“কাল ৫টায় দেখা”', 'good']])}
${tbl(['ধরন', 'কেমন', 'সুবিধা-অসুবিধা'], [
  ['<b>Symmetric</b> (যেমন AES)', 'একই চাবি দিয়ে তালা দেওয়া আর খোলা', 'দ্রুত। কিন্তু চাবিটা নিরাপদে অন্যের কাছে পৌঁছাবে কীভাবে?'],
  ['<b>Asymmetric</b> (যেমন RSA, ECC)', 'দুইটা চাবি: public আর private', 'চাবি দেওয়ার সমস্যা নেই, কিন্তু ধীর']])}
${ex('Public key মানে ডাকবাক্স', 'আপনার বাড়ির সামনে ডাকবাক্স। যে কেউ চিঠি ফেলতে পারে (public key দিয়ে encrypt)। কিন্তু খুলতে পারেন শুধু আপনি, কারণ চাবি আপনার কাছে (private key)।')}
<h2>Hash: আঙুলের ছাপ</h2>
<p><b>Hash</b> যেকোনো file থেকে একটা নির্দিষ্ট দৈর্ঘ্যের ছাপ বানায়। এটা একমুখী: ছাপ থেকে মানুষ বানানো যায় না, hash থেকেও আসল লেখা বের করা যায় না।</p>
<pre><code>SHA-256("hello") = 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824
SHA-256("Hello") = 185f8db32271fe25f561a6fc938b2e264306ec304eda518007d1764826381969</code></pre>
<p>একটা অক্ষর বদলালেই পুরো ছাপ বদলে যায়। তাই hash দিয়ে:</p>
<ul><li><b>File বদলেছে কি না</b> ধরা যায় (integrity)।</li><li><b>Malware চেনা যায়:</b> threat intelligence-এ খারাপ file-এর hash-এর তালিকা থাকে।</li><li><b>Password রাখা যায়:</b> ভালো system আসল password রাখে না, রাখে hash।</li></ul>
${warn('Password-এর জন্য সাধারণ hash যথেষ্ট নয়', 'SHA-256 খুব দ্রুত, তাই attacker সেকেন্ডে কোটি কোটি অনুমান মিলিয়ে দেখতে পারে। Password-এর জন্য ইচ্ছে করে ধীর করা পদ্ধতি লাগে (Argon2, bcrypt), সাথে প্রতি user-এর জন্য আলাদা এলোমেলো টুকরা, যার নাম <b>salt</b>।')}
${tbl(['', 'Encryption', 'Hashing'], [['ফেরত আনা যায়?', 'হ্যাঁ, চাবি থাকলে', 'না'], ['চাবি লাগে?', 'হ্যাঁ', 'না'], ['কাজ', 'গোপন রাখা (C)', 'বদলেছে কি না দেখা (I)']])}
<h2>Digital signature: সই</h2>
<p>আপনি private key দিয়ে সই করেন, আর সবাই public key দিয়ে মিলিয়ে দেখে। এতে দুটো জিনিস প্রমাণ হয়: <b>আপনিই পাঠিয়েছেন</b>, আর <b>মাঝপথে বদলায়নি</b>। Software update আসল কি না, এভাবেই ধরা হয়।</p>
<h2>TLS ও HTTPS</h2>
<p>Website-এর ঠিকানায় <code>https://</code> থাকলে বুঝবেন <b>TLS</b> চলছে। Browser প্রথমে certificate দেখে নিশ্চিত হয় server আসল, তারপর দুজনে মিলে একটা গোপন চাবি বানায়।</p>
${seq(['Browser', 'Website'], [[0, 1, 'হ্যালো, নিরাপদে কথা বলি?'], [1, 0, 'এই নিন আমার certificate (পরিচয়পত্র)'], [0, 0, 'Certificate যাচাই: নাম, মেয়াদ, কে দিয়েছে'], [0, 1, 'দুজনে মিলে session key বানানো'], [1, 0, 'এখন থেকে সব encrypted', 'good']], 'TLS handshake-এর সহজ রূপ। ধীর asymmetric দিয়ে শুরু, তারপর দ্রুত symmetric।')}
${warn('তালা চিহ্ন মানে website ভালো, তা নয়', 'HTTPS শুধু বলে “মাঝপথে কেউ পড়তে পারছে না।” চোরের website-ও HTTPS নিতে পারে। এখন বেশির ভাগ phishing site-এই তালা চিহ্ন থাকে।')}
<h2>Data-র তিন অবস্থা</h2>
<ul><li><b>In transit:</b> পথে চলছে → TLS</li><li><b>At rest:</b> Disk-এ জমা → disk বা database encryption</li><li><b>In use:</b> Memory-তে কাজ চলছে → রক্ষা করা সবচেয়ে কঠিন</li></ul>
${pro('', 'Crypto নিজে সাধারণত ভাঙে না, ভাঙে <b>চাবির ব্যবস্থাপনা</b>। Code-এর ভেতরে চাবি লেখা, সবার জন্য একই চাবি, মেয়াদ শেষ certificate: বাস্তবে এগুলোই দেখবেন। আর কখনো নিজে নতুন encryption পদ্ধতি বানাবেন না।')}`,
sum: ['Encryption ফেরানো যায়, hash ফেরানো যায় না', 'Public key সবাইকে দিন, private key কাউকে না', 'HTTPS পথটা নিরাপদ করে, ওপারের মানুষটাকে নয়', 'দুর্বল জায়গা সাধারণত চাবির ব্যবস্থাপনা'],
quiz: [
  { q: 'Download করা file কেউ বদলেছে কি না, কী দিয়ে দেখবেন?', o: ['Hash মিলিয়ে', 'File size দেখে', 'File-এর নাম দেখে'], a: 0, why: 'এক bit বদলালেও hash পুরো বদলে যায়।' },
  { q: 'একটা site-এ HTTPS আছে। এর মানে?', o: ['Site টা বিশ্বাসযোগ্য', 'যোগাযোগটা encrypted', 'Site-এ কোনো malware নেই'], a: 1, why: 'HTTPS শুধু পথ নিরাপদ করে। Site নিজে প্রতারক হতেই পারে।' },
  { q: 'Website-এর password কীভাবে রাখা উচিত?', o: ['Plaintext', 'Encrypt করে', 'Salt সহ ধীর hash (bcrypt/Argon2)'], a: 2, why: 'Database চুরি হলেও যেন আসল password বের করা খুব কঠিন হয়।' }] });

HB.ch({ id: 'identity', part: 1, title: 'পরিচয় ও Access', en: 'Authentication, MFA, least privilege', min: 14,
goals: ['Authentication আর authorization আলাদা করতে', 'MFA কেন এত জরুরি তা বোঝাতে', 'Least privilege আর RBAC প্রয়োগ করতে'],
body: `
<p>আজকের দিনে বেশির ভাগ attacker দেয়াল ভাঙে না, <b>চুরি করা চাবি দিয়ে সোজা দরজা খুলে ঢোকে</b>। তাই পরিচয় (identity) রক্ষা করা এখন security-র কেন্দ্র।</p>
<h2>দুইটা আলাদা প্রশ্ন</h2>
${flow([['Identification', '“আমি রহিম”', 'neu'], ['Authentication (AuthN)', '“প্রমাণ করুন”: password, আঙুলের ছাপ', 'info'], ['Authorization (AuthZ)', '“আপনি কোন ঘরে যেতে পারবেন?”', 'good'], ['Accounting', '“কখন কী করলেন” তার log', 'warn']])}
${ex('হোটেল', 'Reception-এ passport দেখানো হলো authentication। যে key card পেলেন, সেটা শুধু আপনার ঘর আর gym খোলে, রান্নাঘর নয়। এটা authorization।')}
<h2>প্রমাণের তিন ধরন ও MFA</h2>
${tbl(['ধরন', 'উদাহরণ', 'কীভাবে চুরি হয়'], [
  ['<b>যা আপনি জানেন</b>', 'Password, PIN', 'Phishing, অনুমান, ফাঁস হওয়া তালিকা'],
  ['<b>যা আপনার কাছে আছে</b>', 'Phone app, security key', 'Phone চুরি, SIM বদল'],
  ['<b>যা আপনি নিজে</b>', 'আঙুলের ছাপ, মুখ', 'কঠিন, কিন্তু ফাঁস হলে বদলানো যায় না']])}
<p><b>MFA</b> (Multi-Factor Authentication) মানে অন্তত দুই <i>আলাদা ধরনের</i> প্রমাণ। Password আর PIN দিলে MFA হয় না, কারণ দুটোই “যা আপনি জানেন”।</p>
${tbl(['MFA-র ধরন', 'শক্তি', 'মন্তব্য'], [
  ['SMS code', '🟡 চলনসই', 'SIM swap-এ চুরি হয়, তবু না থাকার চেয়ে ভালো'],
  ['Authenticator app (TOTP)', '🟢 ভালো', '৩০ সেকেন্ডে বদলায়, কিন্তু নকল site-এ লিখে দিলে চুরি হয়'],
  ['Push approve', '🟢 ভালো', 'বারবার push পাঠিয়ে বিরক্ত করে “Yes” চাপানো হয় (MFA fatigue)। Number matching চালু রাখুন'],
  ['Passkey / FIDO2 key', '🔵 সবচেয়ে ভালো', 'নকল site-এ কাজই করে না, তাই phishing-resistant']])}
${story('Colonial Pipeline, ২০২১', 'আমেরিকার বড় তেলের pipeline কয়েক দিন বন্ধ ছিল। Attacker ঢুকেছিল একটা পুরনো VPN account-এর ফাঁস হওয়া password দিয়ে। সেই account-এ MFA ছিল না। একটা setting কোটি কোটি টাকার ক্ষতি ঠেকাতে পারত।')}
<h2>ভালো password মানে লম্বা password</h2>
<p>পুরনো নিয়ম ছিল “বড় হাতের অক্ষর, সংখ্যা, চিহ্ন দাও, ৯০ দিন পর বদলাও।” ফল হতো <code>Password@1</code>, তারপর <code>Password@2</code>। এখন NIST-এর নির্দেশিকা (SP 800-63B-4) বলছে:</p>
<ul><li><b>লম্বা</b> হোক: শুধু password দিয়ে login হলে অন্তত ১৫ অক্ষর।</li><li>জোর করে চিহ্ন মেশানোর দরকার নেই।</li><li>নিয়ম করে বদলানোর দরকার নেই, <b>ফাঁস হলে সাথে সাথে</b> বদলাবেন।</li><li>আগে ফাঁস হওয়া password আটকান।</li></ul>
${tip('', 'প্রতিটা site-এ আলাদা password রাখুন, আর মনে রাখার ভার দিন <b>password manager</b>-কে। এক জায়গায় ফাঁস হলে যেন সব দরজা না খোলে।')}
<h2>Least privilege ও RBAC</h2>
<p><b>Least privilege:</b> কাজ করতে যতটুকু লাগে, ঠিক ততটুকু অনুমতি। এর বেশি নয়। <b>RBAC</b> (Role-Based Access Control) মানে মানুষকে নয়, <b>ভূমিকাকে</b> অনুমতি দেওয়া।</p>
${graph({ h: 220, nodes: {
  u1: [85, 45, 'রিনা', 'neu', 'round'], u2: [85, 110, 'করিম', 'neu', 'round'], u3: [85, 175, 'সালমা', 'neu', 'round'],
  r1: [320, 75, 'SOC Analyst\nrole', 'info'], r2: [320, 175, 'Admin\nrole', 'warn'],
  p1: [590, 45, 'Alert দেখা', 'good'], p2: [590, 110, 'Report বানানো', 'good'], p3: [590, 175, 'User তৈরি', 'bad'] },
  edges: [['u1', 'r1'], ['u2', 'r1'], ['u3', 'r2'], ['r1', 'p1'], ['r1', 'p2'], ['r2', 'p3']], cap: 'রিনা চাকরি বদলালে শুধু role বদলালেই সব অনুমতি ঠিক হয়ে যায়' })}
<h2>আরও দুইটা দরকারি শব্দ</h2>
<ul><li><b>SSO (Single Sign-On):</b> একবার login, অনেক app। সুবিধা বেশি, কিন্তু সেই এক account হারালে সব যায়, তাই SSO-তে MFA থাকতেই হবে।</li><li><b>Service account:</b> মানুষের নয়, software-এর account। এদের password কেউ বদলায় না, অনুমতি থাকে বেশি, তাই attacker-এর খুব প্রিয়।</li></ul>
${pro('', 'Joiner-Mover-Leaver প্রক্রিয়া ঠিক আছে কি না দেখুন: নতুন লোক এলে, বিভাগ বদলালে, আর <b>চাকরি ছাড়লে</b> access-এর কী হয়? চাকরি ছাড়া লোকের চালু account হলো সবচেয়ে সাধারণ খোলা দরজা।')}`,
sum: ['AuthN = আপনি কে, AuthZ = আপনি কী পারবেন', 'MFA মানে দুই আলাদা ধরনের প্রমাণ', 'Passkey/FIDO2 phishing ঠেকায়', 'কাজের জন্য যতটুকু লাগে, ততটুকুই অনুমতি'],
quiz: [
  { q: 'Login হলো, কিন্তু “You don’t have permission” দেখাল। কোনটা আটকাল?', o: ['Authentication', 'Authorization', 'Encryption'], a: 1, why: 'পরিচয় প্রমাণ হয়েছে, কিন্তু অনুমতি নেই।' },
  { q: 'কোনটা আসল MFA?', o: ['Password + PIN', 'Password + authenticator app', 'দুইটা আলাদা password'], a: 1, why: '“জানি” আর “আমার কাছে আছে”: দুই আলাদা ধরন।' },
  { q: 'Intern-কে “সুবিধার জন্য” admin access দেওয়া হলো। কোন নীতি ভাঙল?', o: ['Least privilege', 'Availability', 'NAT'], a: 0, why: 'কাজের চেয়ে বেশি অনুমতি মানে account হারালে বেশি ক্ষতি।' }] });
