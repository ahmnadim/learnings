(() => { const R = String.raw;

HB.more('what-is-security', { body: `
<h2>Attacker-এর অর্থনীতি: কেন আপনি লক্ষ্য হন</h2>
<p>“আমার কাছে কী আছে যে hack করবে?” সবচেয়ে সাধারণ প্রশ্ন, আর ভুল প্রশ্ন। বেশির ভাগ attacker আপনাকে বেছে নেয় না। তারা পুরো internet-এ জাল ফেলে, যে ধরা পড়ে তার কাছ থেকে টাকা বানায়। তাদের হিসাব ব্যবসার মতো:</p>
<p style="text-align:center"><b>লাভ = (সফলতার সম্ভাবনা × আয়) − (খরচ + ধরা পড়ার ঝুঁকি)</b></p>
<p>আপনার কাজ এই সমীকরণটা খারাপ করা। নিখুঁত হতে হবে না, <b>লাভজনক না হলেই</b> বেশির ভাগ চলে যায়। এখান থেকে বোঝা যায় কেন কিছু ব্যবস্থা এত কাজের:</p>
${tbl(['ব্যবস্থা', 'সমীকরণের কোথায় লাগে'], [
  ['MFA, patch', 'সফলতার সম্ভাবনা কমে'],
  ['পরীক্ষিত backup', 'Ransom দেওয়ার দরকার থাকে না, আয় কমে'],
  ['Data কম রাখা', 'চুরি করার মতো জিনিসই নেই'],
  ['Segmentation', 'খরচ বাড়ে, প্রতিটা ধাপে নতুন কাজ'],
  ['Log আর দ্রুত detection', 'ধরা পড়ার ঝুঁকি বাড়ে']
])}
<h3>অপরাধও এখন কারখানা</h3>
${flow([['Initial access broker', 'শুধু ঢোকার পথ বিক্রি করে', 'bad'], ['Ransomware affiliate', 'সেই পথ কিনে ভেতরে ছড়ায়', 'bad'], ['Ransomware দল', 'Malware, দরকষাকষির site দেয়, ভাগ নেয়', 'bad'], ['টাকা সাদা করার দল', 'Crypto থেকে নগদ', 'bad']])}
<p>এর ব্যবহারিক মানে: আজ আপনার একটা VPN password চুরি হলো, কিছুই ঘটল না। তিন সপ্তাহ পরে অন্য একটা দল সেটা কিনে ঢুকল। তাই <b>“চুরি হয়েছে কিন্তু কিছু হয়নি” মানে নিরাপদ নয়, মানে এখনো বিক্রি হয়নি।</b></p>
<h2>ঝুঁকি একটা সংখ্যা নয়, একটা ছড়ানো সম্ভাবনা</h2>
<p>আগে শিখেছি ALE = একবারের ক্ষতি × বছরে কতবার। সমস্যা হলো এই গড়টা কোনো বছরেই ঘটে না। বেশির ভাগ বছর ক্ষতি শূন্য, আর এক বছর সব শেষ। গড় দেখে সিদ্ধান্ত নেওয়া মানে গড়ে ৩ ফুট গভীর নদী হেঁটে পার হওয়া।</p>
<p>ভালো উপায়: একটা সংখ্যার বদলে <b>সীমা</b> দিন (“কম হলে ১০ লাখ, বেশি হলে ২০০ লাখ, ৯০% নিশ্চিত”), তারপর computer-কে দিয়ে ২০,০০০টা কাল্পনিক বছর চালান। একে বলে Monte Carlo, আর এই পদ্ধতির নাম <b>FAIR</b>।</p>
${code('bash', 'python3 risk_sim.py', R`
ক্ষতি লাখ টাকায়। Ransomware: বছরে গড়ে 0.25 বার, প্রতিবার 10 থেকে 200 লাখ
এখন            গড়  16.9   মাঝের বছর  0.0   ২০ বছরে ১ বার  101.2   ৫০ লাখ ছাড়ায় 11.2%
MFA-র পরে      গড়   6.6   মাঝের বছর  0.0   ২০ বছরে ১ বার   45.2   ৫০ লাখ ছাড়ায় 4.5%
MFA + backup   গড়   2.8   মাঝের বছর  0.0   ২০ বছরে ১ বার   24.8   ৫০ লাখ ছাড়ায় 1.1%`)}
<p>পড়ি: মাঝের বছরে ক্ষতি <b>শূন্য</b>। এজন্যই management বলে “এতদিন তো কিছু হয়নি।” কিন্তু ২০ বছরে একবার ১ কোটির বেশি। এবার কথাটা দাঁড়ায়: “বছরে ৮ লাখ খরচ করলে ৫০ লাখের বেশি হারানোর সম্ভাবনা ১১% থেকে ১%-এ নামে।” এটা একজন CFO বুঝতে পারেন।</p>
${warn('সংখ্যা যত সুন্দর, ভুল তত লুকানো', 'Input আন্দাজ হলে output-ও আন্দাজ। তাই সবসময় লিখুন সীমাগুলো কোথা থেকে এলো, আর কোন input বদলালে সিদ্ধান্ত বদলায়। সেই input-টাই ভালো করে খুঁজুন, বাকিগুলো নয়।')}
<h2>Security property: CIA-র বাইরেও</h2>
${tbl(['গুণ', 'প্রশ্ন', 'ভাঙলে যা হয়', 'কোন যন্ত্র দেয়'], [
  ['Authenticity', 'এটা সত্যিই তার কাছ থেকে?', 'Boss-এর নামে নকল mail', 'Signature, DKIM, certificate'],
  ['Non-repudiation', 'পরে কি অস্বীকার করতে পারবে?', '“আমি transfer করিনি”', 'নিজের key-তে সই, অপরিবর্তনীয় log'],
  ['Accountability', 'কে করেছে জানা যায়?', 'সবাই একই <code>admin</code> ব্যবহার করে', 'আলাদা account, audit log'],
  ['Privacy', 'যতটুকু দরকার, ততটুকুই?', 'বৈধভাবে নেওয়া data অন্য কাজে', 'কম সংগ্রহ, মেয়াদ, উদ্দেশ্যে সীমা']
])}
<p>লক্ষ করুন, এরা কখনো কখনো <b>একে অন্যের বিরুদ্ধে</b> যায়। বেশি log রাখলে accountability বাড়ে, privacy কমে। তিনবার ভুলে account lock করলে confidentiality বাড়ে, কিন্তু attacker ইচ্ছে করে সবার account lock করে availability ভাঙতে পারে। Engineer-এর কাজ এই টানাপোড়েনে সচেতনভাবে বাছাই করা, আর কারণটা লিখে রাখা।</p>
<h2>Saltzer ও Schroeder: ১৯৭৫ সালের নিয়ম, আজও সত্যি</h2>
<p>পঞ্চাশ বছর আগে দুজন গবেষক নিরাপদ system-এর কিছু নীতি লিখেছিলেন। আজকের প্রায় প্রতিটা বড় দুর্ঘটনায় এর অন্তত একটা ভাঙা থাকে:</p>
${tbl(['নীতি', 'সহজ কথায়', 'ভাঙলে'], [
  ['Economy of mechanism', 'যত ছোট, তত ভালো', 'অব্যবহৃত feature-এ ছিদ্র'],
  ['Fail-safe defaults', 'কিছু না বললে উত্তর “না”', 'নতুন bucket public'],
  ['Complete mediation', 'প্রতিবার যাচাই, একবার নয়', 'Login দেখে, কিন্তু order কার তা দেখে না'],
  ['Open design', 'নকশা জানলেও ভাঙবে না, শুধু key গোপন', '“কেউ এই URL জানে না”'],
  ['Separation of privilege', 'বড় কাজে দুই চাবি', 'একজনই ৫ কোটি পাঠাতে পারে'],
  ['Least privilege', 'যতটুকু লাগে', 'Backup account-ই Domain Admin'],
  ['Least common mechanism', 'সবার ভাগ করা জিনিস কম', 'এক জায়গা ভাঙলে সবাই শেষ'],
  ['Psychological acceptability', 'নিরাপদ পথটাই যেন সহজ হয়', 'মানুষ পাশ কাটিয়ে যায়']
])}
<p>শেষেরটা সবচেয়ে অবহেলিত। ৩০ দিনে একবার password বদলাতে বাধ্য করলে মানুষ <code>Dhaka@2026-01</code>, <code>Dhaka@2026-02</code> লেখে। এজন্যই NIST এখন বলে: মেয়াদ দিয়ে বদলাতে বাধ্য করবেন না, শুধু ফাঁসের প্রমাণ পেলে।</p>
${lab('একটা সিদ্ধান্ত, সংখ্যা দিয়ে', `<ol><li><code>risk_sim.py</code>-তে নিজের একটা ঝুঁকি বসান: laptop হারানো, বছরে 0.3 বার, ক্ষতি 1 থেকে 30 লাখ।</li><li>Disk encryption দিলে কোন সংখ্যাটা বদলায়: কতবার ঘটে, না প্রতিবারের ক্ষতি? বসিয়ে চালান।</li><li>সর্বোচ্চ ক্ষতিটা দ্বিগুণ করুন। সিদ্ধান্ত বদলাল? কতবার ঘটে সেটা দ্বিগুণ করলে? কোন আন্দাজটা বেশি গুরুত্বপূর্ণ?</li><li>চার বাক্যে একজন management-এর মানুষকে লিখুন, কোনো technical শব্দ ছাড়া।</li></ol>`)}`,
iv: [
  ['গড় ক্ষতি (ALE) দিয়ে সিদ্ধান্ত নেওয়ার সমস্যা কী?', 'বড় কিন্তু বিরল ক্ষতি গড়ে ঢাকা পড়ে, আর input-এর অনিশ্চয়তা লুকিয়ে যায়। সীমা আর সম্ভাবনা (যেমন ৫% ক্ষেত্রে কত ছাড়ায়) দেখানো ভালো।'],
  ['“Security through obscurity” কি সবসময় খারাপ?', 'একমাত্র ব্যবস্থা হিসেবে খারাপ, কারণ জানাজানি হলেই শেষ। বাড়তি স্তর হিসেবে শব্দ কমাতে পারে, কিন্তু আসল যাচাইয়ের বদলি নয়।'],
  ['Security আর ব্যবহারের সুবিধা মুখোমুখি হলে কী করেন?', 'মানুষ কেন পাশ কাটাচ্ছে বোঝা, নিরাপদ পথটাকে সবচেয়ে সহজ করা (যেমন passkey), আর ঝুঁকি অনুযায়ী বাড়তি ধাপ শুধু দরকারি জায়গায়।']
]});

HB.more('network-basics', { body: `
<h2>একটা packet-কে byte ধরে খোলা</h2>
<p>এতক্ষণ বলেছি “packet-এ source IP থাকে।” এবার নিজের চোখে দেখি কোথায় থাকে। <code>labs/packet_decode.py</code> capture-এর ৩ নম্বর packet খোলে:</p>
${code('bash', 'python3 packet_decode.py 3', R`
IP header : 45 00 00 28 00 03 40 00 40 06 6a 4a 0a 14 04 1f c0 00 02 50
version   : 4
ttl       : 64
proto     : 6
src       : 10.20.4.31
dst       : 192.0.2.80
sport     : 49812
dport     : 80
seq       : 1000
ack       : 0
flags     : ['SYN']`)}
${tbl(['Byte', 'মান', 'মানে'], [
  ['<code>45</code>', '4 আর 5', 'IPv4, header ৫ × ৪ = ২০ byte'],
  ['<code>00 28</code>', '40', 'পুরো packet ৪০ byte: ২০ IP + ২০ TCP, কোনো data নেই'],
  ['<code>40 00</code>', 'DF', 'ভাঙা যাবে না (Don’t Fragment)'],
  ['<code>40</code>', '64', 'TTL: প্রতি router-এ ১ কমে। ৬৪ মানে সাধারণত Linux/macOS, ১২৮ মানে Windows'],
  ['<code>06</code>', '6', 'ভেতরে TCP (১৭ হলে UDP, ১ হলে ICMP)'],
  ['<code>6a 4a</code>', '', 'Checksum: ভুল ধরার জন্য, আক্রমণ ঠেকানোর জন্য নয়'],
  ['<code>0a 14 04 1f</code>', '10.20.4.31', 'Source'],
  ['<code>c0 00 02 50</code>', '192.0.2.80', 'Destination']
])}
<p>লক্ষ করুন, source IP হলো শুধু ৪টা byte যেটা <b>পাঠানো computer নিজে লিখেছে</b>। কেউ যাচাই করে না। এটাই <b>IP spoofing</b>। তাহলে TCP-তে কেন ভরসা করা যায়? কারণ SYN-ACK ফেরত যায় লেখা ঠিকানায়; নকল ঠিকানা দিলে উত্তরটা আপনি পাবেনই না, তাই connection হবে না। UDP-তে handshake নেই, তাই সেখানে spoofing সহজ।</p>
<h2>একই network-এ: ARP আর MAC</h2>
<p>IP হলো শহরের ঠিকানা, MAC হলো দরজার নম্বর। একই switch-এর ভেতরে পাঠাতে হলে MAC লাগে। ARP হলো চিৎকার করে জিজ্ঞেস করা: “10.20.4.1 কার?” যে উত্তর দেয়, তাকেই বিশ্বাস।</p>
${seq(['Salma-র PC', 'Attacker', 'Router'], [
  [0, 2, '10.20.4.1 কার? (সবাইকে)'], [2, 0, 'আমার, MAC aa:aa', 'good'], [1, 0, 'আমার! MAC ee:ee (মিথ্যা)', 'bad'], [0, 1, 'সব traffic এখন এখানে', 'bad'], [1, 2, 'চুপচাপ এগিয়ে দেয়', 'bad']
], 'ARP spoofing: একই LAN-এ থাকলে মাঝখানে বসা যায়')}
<p><b>প্রতিকার:</b> switch-এ DHCP snooping + Dynamic ARP Inspection, network ছোট ভাগ করা, আর সবকিছু TLS-এ, যাতে মাঝে বসলেও পড়তে না পারে। দেখতে: <code>ip neigh</code>। দুটো IP-র MAC এক হলে প্রশ্ন করুন।</p>
<h2>Routing: সবচেয়ে নির্দিষ্ট পথ জেতে</h2>
${code('bash', R`
ip route
ip route get 10.20.9.5        # এই ঠিকানায় যেতে কোন পথ নেবে?`, R`
default via 192.168.1.1 dev eth0
10.0.0.0/8 via 10.8.0.1 dev tun0
10.20.0.0/16 via 10.9.0.1 dev eth1`)}
<p>10.20.9.5 তিনটার সাথেই মেলে। জেতে <code>/16</code>, কারণ সেটা সবচেয়ে নির্দিষ্ট (<b>longest prefix match</b>)। এটা security-তে দুই জায়গায় কাজে লাগে:</p>
<ul><li><b>Split-tunnel VPN:</b> শুধু 10.0.0.0/8 VPN দিয়ে যায়, বাকি সরাসরি। মানে অফিসের firewall ওই বাকিটা দেখে না।</li><li><b>BGP hijack:</b> internet-ও একই নিয়মে চলে। কেউ আপনার <code>/23</code>-এর ভেতরের <code>/24</code> ঘোষণা করলে দুনিয়ার traffic তার কাছে যেতে পারে। প্রতিকার: RPKI/ROA।</li></ul>
<h2>DNS: বিশ্বাসটা কোথায়</h2>
<p>Resolver একটা প্রশ্ন পাঠায়, উত্তরে মেলায়: transaction ID (১৬ bit) আর source port (১৬ bit)। Attacker যদি আসল উত্তরের আগে ঠিক দুটো সংখ্যা আন্দাজ করে নকল উত্তর পাঠায়, resolver সেটা <b>cache</b> করে, আর হাজার মানুষ ভুল site-এ যায়। এটাই <b>cache poisoning</b>।</p>
${tbl(['ব্যবস্থা', 'কী ঠেকায়', 'কী ঠেকায় না'], [
  ['Random source port', 'আন্দাজ ৬৫ হাজার থেকে প্রায় ৪০০ কোটিতে ১', 'মাঝে বসা attacker'],
  ['DNSSEC', 'উত্তর বদলানো (সই থাকে)', 'কেউ দেখে ফেলা; আর অনেক domain সই করে না'],
  ['DoH / DoT', 'পথে দেখা ও বদলানো', 'Resolver নিজে মিথ্যা বললে'],
  ['TLS certificate', 'ভুল IP-তে গেলেও নাম মেলে না, browser থামায়', 'User warning পেরিয়ে গেলে']
])}
${warn('DoH-এর দুই দিক', 'DNS over HTTPS user-এর privacy বাঁচায়, কিন্তু অফিসে আপনার DNS log-ও অন্ধ করে। তাই অফিসে নিজের resolver বাধ্যতামূলক করুন: বাইরে 53 ও 853 বন্ধ, চেনা public DoH ঠিকানা block, browser policy-তে DoH নিয়ন্ত্রণ।')}
<h2>DDoS: তিন স্তরে তিন রকম</h2>
${tbl(['ধরন', 'কী ভরে যায়', 'উদাহরণ', 'প্রতিরক্ষা'], [
  ['Volumetric', 'Internet-এর তার', 'DNS/NTP amplification: ৬০ byte প্রশ্ন, ৩০০০ byte উত্তর, source IP আপনার', 'ISP বা CDN scrubbing; নিজের firewall-এ আসার আগেই'],
  ['Protocol', 'Connection table', 'SYN flood: হাজার SYN, ACK নেই', 'SYN cookie, ছোট timeout'],
  ['Application', 'CPU, database', 'ভারী <code>/search</code> বারবার', 'Cache, rate limit, login-এর পেছনে রাখা']
])}
<p><b>SYN cookie</b> চমৎকার একটা বুদ্ধি: server কিছু মনে না রেখে তথ্যটা নিজের sequence number-এর ভেতরে গুনে পাঠায়। ACK ফিরে এলে সংখ্যাটা থেকে মিলিয়ে নেয়। ফলে attacker-এর অর্ধেক connection-এ কোনো memory খরচ হয় না। দেখুন: <code>sysctl net.ipv4.tcp_syncookies</code>।</p>
<h2>IPv6: যে দরজাটা কেউ পাহারা দেয় না</h2>
<p>অফিসে সবাই বলে “আমরা IPv6 ব্যবহার করি না।” কিন্তু Windows, Linux, macOS সবাই default-এ IPv6 চালু রাখে। Attacker LAN-এ নিজেকে IPv6 router বা DNS বলে ঘোষণা করলে computer-গুলো মেনে নেয় (<code>mitm6</code> নামের tool এটাই করে)। আর server-এর IPv4 firewall শক্ত, কিন্তু IPv6-এ কোনো rule নেই, এটাও খুব সাধারণ।</p>
${code('bash: নিজেরটা দেখুন', R`
ip -6 addr show scope global       # public IPv6 আছে?
ss -tlnp | grep '\[::\]'           # IPv6-এও শুনছে এমন service
sudo nft list ruleset | grep -c "table ip "   # শুধু IPv4-এর table? inet হওয়া উচিত`)}
<h2>সমস্যা খোঁজার ক্রম: নিচ থেকে ওপরে</h2>
${flow([['Link', '<code>ip link</code>: তার লাগানো?'], ['IP', '<code>ip addr</code>, gateway-তে ping'], ['Route', '<code>ip route get</code>'], ['DNS', '<code>dig name</code>'], ['Port', '<code>nc -zv host 443</code>', 'warn'], ['TLS', '<code>openssl s_client</code>', 'warn'], ['App', '<code>curl -v</code>', 'good']])}
<p>এই ক্রমটা মুখস্থ রাখুন। “Firewall block করছে” এই অভিযোগের অর্ধেক আসলে DNS বা app-এর সমস্যা, আর ক্রম ধরে গেলে ৫ মিনিটে প্রমাণ হয়।</p>
${lab('Byte থেকে গল্প', `<ol><li><code>packet_decode.py 6</code> চালান। <code>data</code>-তে কী? কোন byte থেকে TCP শুরু হলো, হাতে গুনে বলুন।</li><li>1 থেকে 28 পর্যন্ত loop চালিয়ে শুধু flags ছাপান। কোন packet-গুলো scan-এর?</li><li>নিজের যন্ত্রে <code>ping -c1</code> করে TTL দেখুন, তারপর দূরের কোনো site-এ। মাঝে কয়টা router আন্দাজ করুন, <code>traceroute</code> দিয়ে মেলান।</li><li><code>python3 -c "import ipaddress as i; n=i.ip_network('10.1.4.0/23'); print(n[0], n[-1], n.num_addresses)"</code>। আগে হাতে করুন, পরে মেলান।</li></ol>`)}`,
iv: [
  ['IP spoofing করে কি TCP connection বানানো যায়?', 'সাধারণত না, কারণ SYN-ACK নকল ঠিকানায় যায় আর sequence number আন্দাজ করা কঠিন। UDP-তে সহজ, তাই amplification attack UDP দিয়ে হয়। ISP-তে BCP 38 filter এটা কমায়।'],
  ['ARP spoofing কী, কীভাবে ঠেকাবেন?', 'LAN-এ নকল ARP উত্তর দিয়ে অন্যের traffic নিজের দিকে আনা। DHCP snooping, Dynamic ARP Inspection, port security, ছোট VLAN, আর TLS।'],
  ['DNS cache poisoning আর DNSSEC বোঝান।', 'নকল উত্তর resolver-এর cache-এ ঢোকানো। DNSSEC উত্তরে সই যোগ করে, root থেকে শিকল ধরে যাচাই হয়। এটা গোপনীয়তা দেয় না, শুধু সত্যতা।']
]});

HB.more('crypto', { body: `
<h2>Key না পাঠিয়ে key ঠিক করা: Diffie-Hellman</h2>
<p>দুজন অচেনা মানুষ সবার সামনে কথা বলে এমন একটা গোপন সংখ্যায় পৌঁছাবে যা শ্রোতারা জানবে না। শুনতে জাদু, আসলে অঙ্ক। ছোট সংখ্যায় করি (p = 23, g = 5 সবার জানা):</p>
${tbl(['', 'রিনা', 'করিম'], [
  ['গোপন সংখ্যা', '6', '15'],
  ['সবার সামনে পাঠাল', '5⁶ mod 23 = <b>8</b>', '5¹⁵ mod 23 = <b>19</b>'],
  ['অন্যেরটা দিয়ে হিসাব', '19⁶ mod 23 = <b>2</b>', '8¹⁵ mod 23 = <b>2</b>']
], 'শ্রোতা 23, 5, 8, 19 জানে। 2-এ পৌঁছাতে তাকে গোপন ঘাতটা বের করতে হবে; বড় সংখ্যায় সেটা অসম্ভব কঠিন')}
<p>কিন্তু একটা ফাঁক: রিনা কীভাবে জানবে 19 করিমই পাঠিয়েছে, মাঝের কেউ নয়? DH গোপনীয়তা দেয়, <b>পরিচয় দেয় না</b>। এজন্যই TLS-এ server তার DH অংশটায় certificate-এর key দিয়ে <b>সই</b> করে। আর প্রতিবার নতুন গোপন সংখ্যা নিলে কাল key চুরি হলেও গতকালের কথা খোলে না: <b>forward secrecy</b>।</p>
<h2>AES ঠিক, mode ভুল: ECB-র ছবি</h2>
<p>AES ১৬ byte-এর টুকরো encrypt করে। ECB mode-এ প্রতিটা টুকরো আলাদা, তাই একই টুকরো সবসময় একই ফল দেয়। চারজনের বেতন encrypt করলাম, প্রথম তিনজনের এক:</p>
${code('bash', R`openssl enc -aes-128-ecb -K 00112233445566778899aabbccddeeff -nopad -in salaries | xxd -c16 -p`, R`
dd51d4f2f6c34aadcdf0a1dfd54390bf
dd51d4f2f6c34aadcdf0a1dfd54390bf
dd51d4f2f6c34aadcdf0a1dfd54390bf
bed942437d60825baf6b9ab43ff28964`)}
<p>Key ছাড়াই বলা যাচ্ছে: প্রথম তিনজনের বেতন সমান, চতুর্থজন আলাদা। <b>Algorithm শক্ত, ব্যবহার ভুল, তাই তথ্য ফাঁস।</b> CBC mode-এ চারটা লাইনই আলাদা হয়, কিন্তু সেটাও যথেষ্ট নয়, কারণ:</p>
<h2>Encryption থাকলেই বদল ঠেকে না</h2>
${code('bash', 'python3 crypto_lab.py', R`
Diffie-Hellman: রিনা পাঠাল 8, করিম পাঠাল 19; রিনার গোপন 2, করিমের গোপন 2
SHA-256 'pay 100': 00ee27a7cebbb049a3bb5d56
SHA-256 'pay 900': bfccbad52beb7ec7cb7642a9
কত bit বদলাল    : 128 / 256
Nonce দুবার     : b'TRANSFER 9000 TAKA TO KARI' <- key ছাড়াই দ্বিতীয় বার্তা
MAC ছাড়া        : b'TRANSFER 9999 TAKA TO RINA' <- না পড়েই বদলানো গেল
MAC থাকলে       : ধরা পড়ল`)}
<p>শেষ তিনটা লাইন এই অধ্যায়ের সবচেয়ে দামি শিক্ষা:</p>
<ol><li><b>Nonce দুবার ব্যবহার = বিপর্যয়।</b> CTR বা GCM mode আসলে একটা লম্বা গোপন ধারা বানিয়ে বার্তার সাথে XOR করে। একই key ও nonce-এ ধারাটা একই থাকে। দুটো ciphertext XOR করলে ধারাটা কেটে যায়, key ছাড়াই।</li><li><b>MAC ছাড়া encryption = খামে তালা, কিন্তু চিঠি বদলানো যায়।</b> Attacker না পড়েই ০৫০০-কে ৯৯৯৯ করে দিল।</li><li><b>সমাধান: AEAD।</b> AES-GCM বা ChaCha20-Poly1305 একসাথে দুটোই দেয়: গোপন রাখা আর বদল ধরা।</li></ol>
${code('python: আসল কাজে (cryptography library)', R`
import os
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

key   = AESGCM.generate_key(bit_length=256)          # KMS থেকে আসবে, code থেকে নয়
nonce = os.urandom(12)                               # প্রতিটা বার্তায় নতুন
aad   = b"customer=42"                               # encrypt নয়, কিন্তু বদলালে ধরা পড়বে
box   = nonce + AESGCM(key).encrypt(nonce, b"01700000042", aad)
plain = AESGCM(key).decrypt(box[:12], box[12:], aad) # বদল হলে InvalidTag`)}
<p><code>aad</code> কেন? ধরুন attacker database-এ ৪২ নম্বরের encrypted phone কপি করে ৪৩ নম্বরের ঘরে বসাল। Encryption ঠিক, খুলেও যাবে। AAD-তে customer-এর নম্বর থাকলে এই অদলবদলও ধরা পড়ে।</p>
<h2>TLS 1.3 handshake, ভেতর থেকে</h2>
${seq(['Browser', 'Server'], [
  [0, 1, 'ClientHello: আমার DH অংশ, cipher, নাম (SNI)'], [1, 0, 'ServerHello: আমার DH অংশ', 'good'], [1, 0, '{Certificate}', 'good'], [1, 0, '{CertificateVerify: সব কথার ওপর সই}', 'good'], [0, 1, '{Finished} + {প্রথম HTTP request}', 'good']
], '{ } মানে এই অংশ থেকেই encrypted। TLS 1.2-র চেয়ে এক পাক কম, আর certificate-ও লুকানো')}
<p>নিজের CA বানিয়ে পুরো শিকলটা হাতে গড়ি। তাহলে certificate আর কখনো রহস্য থাকবে না:</p>
${code('bash', R`
# ১. নিজের root CA
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout ca-key.txt -out ca.crt -days 30 -subj "/CN=Lab Root CA"
# ২. Server-এর key আর আবেদন (CSR)
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -keyout srv-key.txt -out srv.csr -subj "/CN=shop.test"
# ৩. CA সই করল
openssl x509 -req -in srv.csr -CA ca.crt -CAkey ca-key.txt -CAcreateserial -days 7 \
  -extfile <(echo "subjectAltName=DNS:shop.test") -out srv.crt
# ৪. তিনভাবে যাচাই
openssl verify -CAfile ca.crt srv.crt
openssl verify srv.crt
openssl verify -CAfile ca.crt -verify_hostname evil.test srv.crt`, R`
srv.crt: OK
error 20 at 0 depth lookup: unable to get local issuer certificate
error 62 at 0 depth lookup: hostname mismatch`)}
<p>তিনটা ফল, তিনটা আলাদা কারণ। Browser-এর certificate error পেলে এভাবে ভাবুন: <b>শিকল</b> (কে সই করেছে?), <b>নাম</b> (এই site-এর জন্য?), <b>সময়</b> (মেয়াদ?), <b>বাতিল</b> হয়েছে কি না।</p>
${tbl(['Error', 'আসল মানে', 'ঠিক সমাধান'], [
  ['unable to get local issuer', 'মাঝের (intermediate) certificate server পাঠাচ্ছে না, বা অচেনা CA', 'Server-এ পুরো chain বসান'],
  ['hostname mismatch', 'SAN-এ এই নাম নেই', 'ঠিক নামে নতুন certificate'],
  ['certificate has expired', 'Renew হয়নি', 'ACME দিয়ে automatic renew + মেয়াদের alert'],
  ['self-signed in chain', 'মাঝে proxy, বা নিজের CA', 'CA বিশ্বাসযোগ্য হলে trust store-এ; <b>verify=False নয়</b>']
])}
${warn('<code>verify=False</code> মানে TLS নেই', 'Encryption চলবে, কিন্তু কার সাথে, জানা নেই। মাঝে বসা attacker নিজের certificate দিয়ে সব পড়বে। Code review-এ এটা পেলে সবসময় থামান।')}
<h2>Certificate Transparency: বিনামূল্যের পাহারাদার</h2>
<p>সব public CA প্রতিটা নতুন certificate খোলা খাতায় লেখে। তাই আপনার domain-এর নামে কেউ certificate নিলে আপনি জানতে পারেন। <code>crt.sh</code>-এ নিজের domain খুঁজুন। দুটো কাজ হয়: অচেনা certificate ধরা, আর ভুলে যাওয়া subdomain খুঁজে পাওয়া। (Attacker-ও একই খাতা পড়ে।) সাথে DNS-এ <b>CAA</b> record দিয়ে বলে দিন কোন CA আপনাকে certificate দিতে পারবে।</p>
<h2>Envelope encryption: cloud-এ key যেভাবে চলে</h2>
${graph({ h: 220, nodes: { k: [110, 60, 'KMS / HSM\nমূল key (KEK)', 'good'], d: [360, 60, 'Data key\n(প্রতি file নতুন)', 'warn'], f: [600, 60, 'বড় file', 'info'], s: [480, 175, 'জমা থাকে:\nencrypted file +\nencrypted data key', 'vio'] }, edges: [['k', 'd', 'মোড়ায়'], ['d', 'f', 'encrypt করে'], ['d', 's', ''], ['f', 's', '']], cap: 'মূল key কখনো KMS-এর বাইরে আসে না' })}
<p>লাভ: ১০ TB data নতুন করে encrypt না করেই মূল key বদলানো যায় (শুধু ছোট data key-গুলো আবার মোড়ানো), প্রতিবার খোলার log থাকে, আর একটা file-এর key ফাঁস হলে বাকি file বাঁচে। <b>Key মুছে দেওয়াই data মোছা</b>, একে বলে crypto-shredding।</p>
<h2>Quantum computer: এখন কী করার</h2>
<p>বড় quantum computer RSA আর elliptic curve ভাঙতে পারবে; AES-256 আর SHA-256 মোটামুটি টিকে থাকবে। সেটা কবে আসবে কেউ নিশ্চিত নয়, কিন্তু “এখন জমাও, পরে খোলো” আক্রমণ আজই সম্ভব। NIST ২০২৪-এ নতুন মান দিয়েছে: key বিনিময়ে <b>ML-KEM</b> (FIPS 203), সইয়ে <b>ML-DSA</b> (FIPS 204) আর <b>SLH-DSA</b> (FIPS 205)। এখনকার কাজ: কোথায় কোন crypto চলছে তার তালিকা, library হালনাগাদ, আর algorithm বদলানো সহজ রাখা (crypto agility)। ১০+ বছর গোপন রাখতে হবে এমন data আগে।</p>
${lab('ভাঙুন, তারপর গড়ুন', `<ol><li><code>crypto_lab.py</code>-তে দ্বিতীয় বার্তার জন্য আলাদা <code>ks</code> নিন। Nonce-এর আক্রমণ এখনো কাজ করে?</li><li>ওপরের CA বানিয়ে <code>openssl s_server</code> চালান, তারপর <code>curl --cacert ca.crt --resolve shop.test:8443:127.0.0.1 https://shop.test:8443/</code>। <code>--cacert</code> বাদ দিলে কী বলে?</li><li>SAN-এর নাম ইচ্ছে করে ভুল দিন। কোন ধাপে ধরা পড়ল?</li><li>নিজের পছন্দের তিনটা site-এ <code>openssl s_client -connect host:443 -servername host -brief</code> চালিয়ে protocol, cipher আর key exchange-এর table বানান।</li></ol>`)}`,
iv: [
  ['AES-GCM-এ nonce দুবার ব্যবহার করলে কী হয়?', 'একই keystream, তাই দুই plaintext-এর XOR ফাঁস; তার ওপর authentication key-ও বের হতে পারে, ফলে নকল বার্তা বানানো যায়। Counter বা random ৯৬-bit, আর key-প্রতি সীমা মানা।'],
  ['Diffie-Hellman একা যথেষ্ট নয় কেন?', 'মাঝে বসা attacker দুই দিকে আলাদা DH করতে পারে। তাই একটা পক্ষের DH অংশে সই (certificate) বা আগে থেকে জানা key লাগে।'],
  ['Envelope encryption কী, কেন?', 'Data key দিয়ে data, KMS-এর key দিয়ে data key encrypt। মূল key বাইরে আসে না, rotation সস্তা, audit ও আলাদা access, crypto-shredding সম্ভব।']
]});

HB.more('identity', { body: `
<h2>Login-এর পুরো জীবনচক্র, আর প্রতিটা ধাপের আক্রমণ</h2>
${tbl(['ধাপ', 'আক্রমণ', 'প্রতিরক্ষা'], [
  ['Account খোলা', 'নকল মানুষ, bot', 'Email/phone যাচাই, ঝুঁকি অনুযায়ী পরিচয় প্রমাণ'],
  ['Password দেওয়া', 'Stuffing, spraying, phishing', 'ফাঁস হওয়া password-এর তালিকায় মেলানো, rate limit, passkey'],
  ['MFA', 'Push bombing, AiTM proxy, SIM swap', 'Number matching, FIDO2'],
  ['Session', 'Cookie চুরি', 'HttpOnly, ছোট মেয়াদ, device-এর সাথে বাঁধা token'],
  ['<b>Recovery</b>', '“Password ভুলে গেছি,” helpdesk-কে phone', 'যাচাই login-এর সমান শক্ত'],
  ['Offboarding', 'চাকরি গেছে, account আছে', 'HR থেকে automatic, একই দিনে']
])}
<p>সবচেয়ে দুর্বল ধাপ প্রায়ই <b>recovery</b>। সামনের দরজায় FIDO2, কিন্তু পেছনে “আপনার প্রথম স্কুলের নাম?” ২০২৩-এ কয়েকটা বড় casino-তে attacker ঢুকেছিল helpdesk-কে phone করে MFA reset করিয়ে। তাই helpdesk-এর জন্য নিয়ম: চেনা নম্বরে <b>উল্টো call</b>, manager-এর অনুমোদন, admin account-এ সামনাসামনি বা video যাচাই, আর reset-এর পরে ২৪ ঘণ্টা বাড়তি নজর।</p>
<h2>AiTM: MFA থাকতেও কীভাবে ঢোকে</h2>
${seq(['User', 'নকল site (proxy)', 'আসল site'], [
  [0, 1, 'Password'], [1, 2, 'একই password'], [2, 1, 'MFA দিন'], [1, 0, 'MFA দিন'], [0, 1, '৬ অঙ্কের code', 'bad'], [1, 2, 'একই code'], [2, 1, 'Session cookie', 'bad'], [1, 1, 'Cookie রেখে দিল', 'bad']
], 'Attacker password বা code নয়, শেষ ফলটা চুরি করে: login হওয়া session')}
<p>SMS, TOTP, push, সবগুলোই এতে ভাঙে, কারণ মানুষটা <b>কোন site-এ</b> code দিচ্ছে তা code জানে না।</p>
<h2>Passkey কেন ভাঙে না: ভেতরের কথা</h2>
<p>Passkey (FIDO2/WebAuthn)-এ browser নিজে site-এর নাম সইয়ের ভেতরে ঢুকিয়ে দেয়। মানুষ ঠকলেও browser ঠকে না।</p>
${code('json: browser যা সই করতে দেয় (clientDataJSON)', R`
{ "type": "webauthn.get",
  "challenge": "q83vEjRWeJCrze8...",          // server-এর দেওয়া, একবারের
  "origin": "https://login.rnicrosoft.example" } // browser লিখেছে, page বদলাতে পারে না`)}
<ol><li>Register করার সময় device প্রতিটা site-এর জন্য <b>আলাদা</b> key-জোড়া বানায়। Server পায় শুধু public key। Server hack হলেও চুরির মতো কিছু নেই।</li><li>Login-এ key শুধু সেই domain-এর জন্য খোলে (RP ID)। নকল domain-এ browser key-ই খুঁজে পায় না।</li><li>তবু সই হলে server <code>origin</code>, <code>challenge</code> আর সই তিনটাই মেলায়।</li></ol>
${tip('Passkey-রও একটা পেছনের দরজা', 'FIDO2 চালু করলেন, কিন্তু পাশে “অন্য উপায়ে login: SMS” রেখে দিলেন। Attacker-এর proxy সেটাই দেখাবে (downgrade)। Admin-দের জন্য দুর্বল উপায়গুলো <b>বন্ধ</b> করুন, আর দুটো key দিন, যাতে একটা হারালেও পথ থাকে।')}
<h2>OAuth device code phishing: password ছাড়াই দখল</h2>
<p>TV-তে login করার সময় দেখেন “microsoft.com/devicelogin-এ গিয়ে এই code দিন।” Attacker নিজে এই code তৈরি করে আপনাকে পাঠায়: “Meeting-এ যোগ দিতে code-টা দিন।” Site আসল, MFA আসল, আপনি নিজেই অনুমতি দিলেন, token গেল attacker-এর কাছে। প্রতিকার: দরকার না থাকলে Conditional Access-এ <b>device code flow বন্ধ</b>।</p>
<h2>Conditional Access: প্রসঙ্গ দেখে সিদ্ধান্ত</h2>
${flow([['সংকেত', 'কে, কোন app, কোন device, কোথা থেকে, ঝুঁকির নম্বর'], ['নীতি', 'শর্ত মিললে...', 'warn'], ['ফল', 'ঢুকুন / MFA / শুধু পড়া / বন্ধ', 'good'], ['চলতে চলতে', 'অবস্থা বদলালে session কাটে', 'info']])}
${tbl(['নীতি', 'কেন'], [
  ['সব user, সব app: MFA', 'ভিত্তি'],
  ['Admin role: phishing-resistant MFA + নিয়ন্ত্রিত device', 'সবচেয়ে দামি চাবি'],
  ['Legacy authentication বন্ধ', 'IMAP, POP-এর মতো পুরনো পথ MFA জানে না'],
  ['Device code flow বন্ধ', 'ওপরের কারণ'],
  ['MFA <b>register</b> করতে চেনা network বা device', 'নইলে চুরি করা password দিয়ে attacker নিজের phone-ই MFA বানায়'],
  ['Break-glass account ২টা, নীতির বাইরে, কড়া alert', 'নীতির ভুলে সবাই আটকে গেলে']
])}
<p>নতুন নীতি আগে <b>report-only</b>-তে চালান। একটা ভুল শর্ত পুরো কোম্পানিকে সকাল ৯টায় বাইরে রাখতে পারে।</p>
<h2>অনুমতি গুছিয়ে দেখা: access review</h2>
<p>মানুষ পদ বদলায়, পুরনো অনুমতি থেকে যায়। পাঁচ বছর পরে একজনের কাছে তিন বিভাগের চাবি। একে বলে <b>privilege creep</b>। আর কিছু জোড়া একসাথে থাকাই বিপদ (<b>toxic combination</b>):</p>
${code('sql: query.py-র মতো যেকোনো database-এ', R`
-- একই মানুষ vendor বানাতে পারে আবার payment অনুমোদনও করতে পারে?
SELECT user FROM user_roles WHERE role IN ('vendor_create', 'payment_approve')
GROUP BY user HAVING COUNT(DISTINCT role) = 2;

-- ৯০ দিন ব্যবহার হয়নি এমন admin অধিকার
SELECT r.user, r.role FROM user_roles r
LEFT JOIN role_usage u ON u.user = r.user AND u.role = r.role AND u.last_used > DATE('now', '-90 days')
WHERE r.is_admin = 1 AND u.user IS NULL;`)}
<p>Access review সফল হয় যখন manager-কে ২০০ লাইনের তালিকা না দিয়ে শুধু <b>অস্বাভাবিক ১০টা</b> দেখানো হয়, আর উত্তর না দিলে অনুমতি <b>চলে যায়</b>।</p>
<h2>Authorization-এর চার মডেল, একই প্রশ্নে</h2>
<p>প্রশ্ন: “রিনা কি এই রোগীর report দেখতে পারে?”</p>
${tbl(['মডেল', 'কীভাবে ভাবে', 'উত্তর', 'সীমা'], [
  ['ACL', 'File-এর গায়ে নামের তালিকা', 'রিনার নাম আছে?', 'হাজার file-এ সামলানো যায় না'],
  ['RBAC', 'পদ', 'রিনা “ডাক্তার,” ডাক্তার দেখতে পারে', '<b>সব</b> রোগীর? এখানেই ফাঁস'],
  ['ABAC', 'গুণ ও প্রসঙ্গ', 'ডাক্তার + একই ওয়ার্ড + ডিউটির সময়', 'নীতি জটিল, test কঠিন'],
  ['ReBAC', 'সম্পর্ক', 'রিনা এই রোগীর চিকিৎসা দলে আছে', 'সম্পর্কের data সঠিক রাখতে হয়']
])}
<p>বাস্তবে মিশিয়ে: RBAC মোটা দরজা, তার ভেতরে সম্পর্ক বা মালিকানা। আর জরুরি অবস্থায় “break-the-glass”: ঢুকতে দাও, কিন্তু কারণ লেখাও আর সাথে সাথে জানাও।</p>
${lab('নিজের identity-র ছিদ্র খোঁজা', `<ol><li>নিজের প্রধান email account-এ recovery-র সব পথ লিখুন। সবচেয়ে দুর্বলটা কোনটা? SIM চুরি হলে কী কী যায়?</li><li>একটা passkey যোগ করুন। তারপর <code>webauthn.io</code>-তে register করে দেখুন browser কী কী পাঠায়।</li><li>একটা অফিসের জন্য ৬টা Conditional Access নীতি লিখুন: কে, কী শর্ত, কী ফল, আর <b>কাকে ভুল করে আটকাতে পারে</b>।</li><li>Helpdesk-এর MFA reset-এর এক পাতার নিয়ম লিখুন, তারপর নিজে attacker হয়ে সেটা ভাঙার ৩টা চেষ্টা লিখুন।</li></ol>`)}`,
iv: [
  ['MFA থাকতেও account দখল হলো। কীভাবে সম্ভব?', 'AiTM proxy-তে session cookie চুরি, push bombing, SIM swap, helpdesk দিয়ে reset, device code phishing, infostealer, বা legacy protocol। কোনটা সেটা sign-in log-এর পদ্ধতি, IP ও token-এর ধরন দেখে।'],
  ['FIDO2 phishing কীভাবে ঠেকায়?', 'Key domain-এ বাঁধা, আর browser-এর লেখা origin সইয়ের অংশ। নকল domain-এ key মেলে না, proxy করা সইও server বাতিল করে।'],
  ['RBAC-এর সীমা কী, কখন ABAC বা ReBAC?', 'Role বলে কী কাজ, কোন <b>বস্তুর</b> ওপর তা নয়; role-এর বিস্ফোরণও হয়। মালিকানা বা সম্পর্ক লাগলে ReBAC, সময়-স্থান-device লাগলে ABAC।']
]});
})();
