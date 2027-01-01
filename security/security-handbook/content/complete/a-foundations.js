(() => { const R = String.raw;

HB.ch({ id: 'computer-basics', after: 'what-is-security', part: 1, title: 'Computer ভেতর থেকে, আর নিজের lab', en: 'How Computers Work, and Your Lab',
goals: ['Program চালালে ভেতরে কী হয় বলতে', 'Bit, byte আর hex পড়তে', 'নিজের computer-এ নিরাপদ একটা lab বানাতে'],
body: `
<p>পরের প্রতিটা অধ্যায়ে process, memory, file, permission শব্দগুলো আসবে। IT-র লোক হলে এই অধ্যায় দ্রুত পড়ে যান। একদম নতুন হলে এটাই আপনার ভিত্তি।</p>
<h2>রান্নাঘর দিয়ে computer বোঝা</h2>
${tbl(['Computer-এর অংশ', 'রান্নাঘরে', 'Security-তে কেন লাগে'], [
  ['<b>CPU</b>', 'রাঁধুনি: একটা একটা করে নির্দেশ মানে', 'রাঁধুনি প্রশ্ন করে না নির্দেশটা কার লেখা'],
  ['<b>RAM (memory)</b>', 'কাজের টেবিল: দ্রুত, ছোট; বিদ্যুৎ গেলে ফাঁকা', 'Password, key চলার সময় এখানে খোলা থাকে'],
  ['<b>Disk</b>', 'আলমারি: ধীর, বড়, থেকে যায়', 'Laptop চুরি গেলে এটাই পড়া যায়, encrypt না থাকলে'],
  ['<b>Operating system</b>', 'Manager: কে কোন চুলা পাবে ঠিক করে', 'সব অনুমতি এখানে যাচাই হয়'],
  ['<b>Program</b>', 'রেসিপির বই', 'আলমারিতে পড়ে থাকলে ক্ষতি করে না'],
  ['<b>Process</b>', 'রেসিপি দেখে চলতে থাকা রান্না', 'একই program থেকে দশটা process হতে পারে']
])}
<h2>একটা icon-এ double-click করলে</h2>
${flow([['Click', 'Shell OS-কে বলে: এটা চালাও', 'info'], ['যাচাই', 'আপনার চালানোর অনুমতি আছে?', 'warn'], ['Process', 'নতুন নম্বর (PID), <b>আপনার</b> ক্ষমতা নিয়ে', 'info'], ['Load', 'Disk থেকে RAM-এ code', 'info'], ['চলে', 'File বা network লাগলে kernel-কে অনুরোধ', 'good']])}
<p>তৃতীয় ধাপটা মনে রাখুন। <b>Program আপনার ক্ষমতা নিয়ে চলে।</b> আপনি যা পড়তে পারেন, আপনার চালানো program-ও তা পারে। এ জন্যই রোজকার কাজ admin হয়ে করতে নেই।</p>
<h3>Kernel আর user: দুই তলা</h3>
<p>Kernel হলো OS-এর ভেতরের অংশ, যে সরাসরি যন্ত্র ছোঁয়। সাধারণ program ওপরের তলায় থাকে, আর প্রতিটা দরকারে kernel-কে অনুরোধ করে (<b>system call</b>)। EDR ঠিক এই অনুরোধগুলোই দেখে। আর ransomware যত চালাকই হোক, file বদলাতে তাকে kernel-এর কাছেই আসতে হয়।</p>
<h2>Bit, byte, hex: তিন মিনিটে</h2>
<p>Computer শুধু ০ আর ১ বোঝে। একটা ০ বা ১ হলো <b>bit</b>। ৮টা bit মিলে ১ <b>byte</b>, যা ০ থেকে ২৫৫ পর্যন্ত গুনতে পারে। লম্বা ০/১ পড়া কষ্ট, তাই মানুষ লেখে <b>hex</b>-এ: ১৬টা অঙ্ক, 0-9 আর a-f। দুটো hex অঙ্ক = ১ byte।</p>
${code('python', R`
print(bin(10), hex(10), hex(255))            # একই সংখ্যা, তিন পোশাক
print("A".encode().hex(), "ক".encode().hex())  # ইংরেজি অক্ষর 1 byte, বাংলা 3 byte
print(2**8, 2**32)                           # 1 byte-এ কয়টা মান; কয়টা IPv4 ঠিকানা`, R`
0b1010 0xa 0xff
41 e0a695
256 4294967296`)}
<p>কোথায় লাগবে? Hash (<code>9f86d081…</code>), MAC ঠিকানা (<code>00:1a:…</code>), IPv6, packet আর file-এর প্রথম কয়েকটা byte, সব hex-এ লেখা হয়।</p>
<h3>File-এর আসল পরিচয় নামের শেষে নয়</h3>
<p><code>chobi.jpg</code> নাম দিলেই ছবি হয় না। আসল পরিচয় ভেতরের প্রথম কয়েকটা byte-এ, যাকে <b>magic bytes</b> বলে:</p>
${tbl(['শুরুর byte (hex)', 'আসলে কী'], [['<code>ff d8 ff</code>', 'JPEG ছবি'], ['<code>25 50 44 46</code> (%PDF)', 'PDF'], ['<code>50 4b 03 04</code> (PK)', 'ZIP; docx, xlsx-ও আসলে ZIP'], ['<code>4d 5a</code> (MZ)', 'Windows program'], ['<code>7f 45 4c 46</code> (.ELF)', 'Linux program']])}
<p>“invoice.pdf” খুলে দেখা গেল শুরু <code>4d 5a</code>? ওটা PDF নয়, program।</p>
<h2>Encoding, encryption, hash: আলাদা তিন জিনিস</h2>
${tbl(['', 'কাজ', 'ফেরানো যায়?', 'Key লাগে?'], [['<b>Encoding</b> (base64, UTF-8)', 'রূপ বদলানো', 'যে কেউ পারে', 'না'], ['<b>Encryption</b> (AES)', 'গোপন করা', 'শুধু key থাকলে', 'হ্যাঁ'], ['<b>Hash</b> (SHA-256)', 'আঙুলের ছাপ', 'না', 'না']])}
${warn('সবচেয়ে চেনা ভুল', 'Base64 দেখতে গোপন লাগে, কিন্তু গোপন নয়। <code>cGFzc3dvcmQ=</code> যে কেউ এক সেকেন্ডে “password” বানাতে পারে।')}
<h2>Client, server, cloud</h2>
<p><b>Server</b> আলাদা জাতের যন্ত্র নয়; যে program অপেক্ষা করে আর অনুরোধের উত্তর দেয়, সে-ই server। আপনার laptop-ও server হতে পারে। <b>Virtual machine (VM)</b> হলো একটা computer-এর ভেতরে অভিনয় করা আরেকটা computer। <b>Cloud</b> মানে অন্যের data center-এ এমন হাজার হাজার VM, ভাড়ায়।</p>
<h2>নিজের lab: ভাঙার জন্য নিরাপদ জায়গা</h2>
${graph({ h: 230, nodes: { h: [110, 115, 'আপনার laptop\nVirtualBox', 'info'], u: [370, 55, 'Ubuntu VM\nশেখার যন্ত্র', 'good'], w: [370, 175, 'Target VM\nইচ্ছে করে দুর্বল', 'bad'], i: [610, 55, 'Internet', 'warn'] }, edges: [['h', 'u', ''], ['h', 'w', ''], ['u', 'w', 'host-only'], ['u', 'i', 'NAT, দরকারে']], cap: 'দুর্বল VM কখনো internet বা অফিসের network-এ নয়' })}
<ol><li><b>যন্ত্র:</b> ৮ GB RAM-এ একটা VM চলে, ১৬ GB-তে দুই-তিনটা। কম থাকলেও চিন্তা নেই: এই বইয়ের প্রায় সব Python lab VM ছাড়াই চলে।</li><li>VirtualBox বা আপনার পছন্দের hypervisor-এর <b>নিজের site</b> থেকে নামান, checksum মেলান।</li><li>Ubuntu LTS ISO দিয়ে VM: ২ CPU, ৪ GB RAM, ২৫ GB disk।</li><li>Update দিন, তারপর <b>snapshot</b>। ভেঙে ফেললে এক click-এ ফেরত।</li><li>Shared folder আর clipboard বন্ধ রাখুন। ওগুলো VM থেকে আসল যন্ত্রে যাওয়ার রাস্তা।</li><li>আসল password, email বা অফিসের file lab-এ কখনো নয়।</li></ol>
<h2>প্রথম ১০টা command</h2>
${tbl(['Command', 'কাজ', 'চেষ্টা করুন'], [
  ['<code>pwd</code>, <code>ls -la</code>', 'কোথায় আছি, কী আছে', 'নিজের home folder'], ['<code>cd</code>', 'যাওয়া', '<code>cd /var/log</code>'], ['<code>cat</code>, <code>less</code>', 'পড়া', '<code>less /etc/passwd</code> (বের হতে <code>q</code>)'],
  ['<code>grep</code>', 'লেখা খোঁজা', '<code>grep root /etc/passwd</code>'], ['<code>whoami</code>, <code>id</code>', 'আমি কে, কোন দলে', ''], ['<code>ps aux</code>', 'কী কী চলছে', 'নিজের browser খুঁজুন'], ['<code>ss -tlnp</code>', 'কোন দরজা খোলা', ''], ['<code>file</code>', 'আসল পরিচয়', '<code>file /bin/ls</code>'], ['<code>sha256sum</code>', 'আঙুলের ছাপ', ''], ['<code>man</code>', 'যেকোনো command-এর বই', '<code>man grep</code>']
])}
${lab('প্রথম lab: ভেতরে তাকানো', `<ol><li>VM-এ <code>ps aux | wc -l</code>। কয়টা process চলছে? আপনি নিজে কয়টা চালিয়েছেন?</li><li>একটা ছবির নাম বদলে <code>test.txt</code> করুন, তারপর <code>file test.txt</code>। কে ঠকল, আপনি না computer?</li><li><code>head -c 16 ছবি.jpg | xxd</code> দিয়ে magic bytes দেখুন।</li><li>Snapshot নিন, ইচ্ছে করে একটা system file মুছুন, VM ভাঙুন, তারপর ফেরান। ভয় কেটে যাবে।</li><li><code>labs/</code> folder-এ <code>python3 -m unittest test_labs</code> চালান। সবুজ হলে আপনার lab তৈরি।</li></ol>`)}
${oops([['সব কাজ admin/root হয়ে', 'একটা ভুল click = পুরো যন্ত্র', 'সাধারণ account, দরকারে sudo'], ['Base64-কে encryption ভাবা', 'Secret সবাই পড়ে', 'আসল encryption, আলাদা key'], ['Lab VM bridged network-এ', 'দুর্বল যন্ত্র বাসার network-এ', 'Host-only বা NAT'], ['Snapshot ছাড়া পরীক্ষা', 'আবার শুরু থেকে', 'আগে snapshot']])}`,
sum: ['Process চলে যে চালায় তার ক্ষমতা নিয়ে।', 'RAM দ্রুত ও অস্থায়ী, disk ধীর ও স্থায়ী।', 'Encoding গোপন করে না।', 'File-এর পরিচয় magic bytes-এ, নামে নয়।'],
quiz: [
  { q: 'আপনি সাধারণ user হয়ে একটা program চালালেন। সেটা কী কী file পড়তে পারে?', o: ['কিছুই না', 'আপনি যা পারেন, প্রায় সবই', 'সব user-এর সব file', 'শুধু নিজের folder'], a: 1, why: 'Process আপনার পরিচয় ও অনুমতি নিয়ে চলে। তাই কম ক্ষমতার account ক্ষতি কমায়।' },
  { q: '<code>c2VjcmV0</code> দেখে সহকর্মী বলল “এটা encrypted”। আপনি?', o: ['ঠিক', 'না, দেখতে base64; যে কেউ খুলতে পারে', 'এটা hash', 'এটা virus'], a: 1, why: 'Base64 শুধু রূপ বদলায়। এটা খুললে “secret”।' },
  { q: '“report.pdf”-এর প্রথম দুই byte <code>4d 5a</code>। মানে?', o: ['PDF ঠিক আছে', 'আসলে Windows program', 'File খালি', 'ছবি'], a: 1, why: 'MZ হলো Windows executable-এর শুরু। নামটা মিথ্যা।' }],
iv: [
  ['Process আর program-এর পার্থক্য?', 'Program disk-এ থাকা নির্দেশ; process তার চলন্ত রূপ, নিজের PID, memory, parent ও user-এর ক্ষমতা সহ। Security tool process-এর আচরণ ও parent দেখে।'],
  ['Encoding, encryption, hashing আলাদা করুন।', 'Encoding রূপ বদলায়, key ছাড়াই ফেরে। Encryption key দিয়ে গোপন করে ও ফেরে। Hash একমুখী, অখণ্ডতা মাপে। Password-এ ধীর, salted hash।'],
  ['User mode আর kernel mode কেন আলাদা?', 'একটা app ভাঙলে বা খারাপ হলে যেন সরাসরি যন্ত্র বা অন্য process না ছোঁয়। সব কিছু system call দিয়ে, যেখানে অনুমতি যাচাই হয়। Kernel driver-এর bug তাই বেশি বিপজ্জনক।'],
  ['RAM-এ কী পাওয়া যায় যা disk-এ নেই?', 'চলন্ত process, খোলা সংযোগ, decrypt করা data, session key, disk-এ না লেখা code। তাই incident-এ যন্ত্র বন্ধ করার আগে ভাবতে হয়।'],
  ['আপনার lab কীভাবে সাজানো?', 'Hypervisor, কোন VM কী কাজে, network আলাদা কীভাবে, snapshot, আর কী কী করেছেন। নিরাপত্তার সিদ্ধান্তগুলো বলুন: host-only, shared folder বন্ধ।']
]});

HB.ch({ id: 'secure-network', after: 'firewall', part: 3, title: 'VPN, Wi-Fi আর নিরাপদ network', en: 'VPN, Wireless and Network Access',
goals: ['VPN ঠিক কী লুকায় আর কী লুকায় না বলতে', 'অফিসের Wi-Fi নিরাপদভাবে সাজাতে', 'DDoS ও DNS-এর রক্ষা বুঝতে'],
body: `
<p>Firewall ঠিক করে কে যেতে পারবে। কিন্তু মানুষ এখন বাসা, café আর phone থেকে কাজ করে। তারা network-এ <b>ঢোকে কীভাবে</b>, এই অধ্যায় সেটা নিয়ে।</p>
<h2>VPN: রাস্তার ভেতরে নিজের সুড়ঙ্গ</h2>
<p>খোলা রাস্তায় চিঠি পাঠালে ডাকপিয়ন খাম দেখে। VPN হলো একটা তালা-দেওয়া বাক্সে খাম ভরে অফিসে পাঠানো; অফিস বাক্স খুলে চিঠিটা আসল ঠিকানায় দেয়।</p>
${graph({ h: 220, nodes: { l: [90, 110, 'Laptop\nবাসায়', 'info'], i: [290, 110, 'Internet\nশুধু বাক্স দেখে', 'warn'], g: [490, 110, 'VPN gateway', 'good'], a: [650, 50, 'App', 'good'], b: [650, 175, 'File server', 'good'] }, edges: [['l', 'i', 'encrypted'], ['i', 'g', 'encrypted'], ['g', 'a', ''], ['g', 'b', '']], cap: 'সুড়ঙ্গ gateway-তে শেষ; তার পরের অংশ আলাদাভাবে রক্ষা করতে হয়' })}
${tbl(['VPN কী করে', 'VPN কী করে না'], [['পথের মানুষকে data পড়তে দেয় না', 'আক্রান্ত laptop-কে ভালো করে না, বরং সুড়ঙ্গ দিয়ে ভেতরে আনে'], ['বাইরে থেকে ভেতরের ঠিকানা পৌঁছায়', 'ভেতরে কে কী পারবে, তা নিজে থেকে ঠিক করে না'], ['আপনার IP বদলে gateway-র IP দেখায়', '“বেনামি” করে না; VPN-এর মালিক সব দেখে']])}
${tbl(['ধরন', 'কোথায়', 'মনে রাখুন'], [['<b>IPsec</b> (IKEv2 + ESP)', 'অফিস থেকে অফিস, অনেক যন্ত্রে আগে থেকেই থাকে', 'IKE চাবি ঠিক করে, ESP data ঢাকে; পুরনো cipher বন্ধ করুন'], ['<b>WireGuard</b>', 'নতুন, ছোট, দ্রুত', 'Cipher বাছাইয়ের সুযোগ নেই, তাই ভুলও কম; user login নিজে দেয় না'], ['<b>TLS VPN</b>', 'Browser বা ছোট client দিয়ে', 'Gateway internet-এ খোলা; patch সবার আগে'], ['<b>ZTNA</b>', 'পুরো network নয়, একটা app', 'পরিচয় + যন্ত্র দেখে প্রতিবার সিদ্ধান্ত']])}
${warn('VPN gateway নিজেই লক্ষ্য', 'VPN যন্ত্র internet-এ খোলা থাকে আর ভেতরে যায়। তাই ransomware দলের প্রিয় দরজা এটাই: patch না করা gateway, বা MFA ছাড়া account। তিনটা নিয়ম: KEV-তে এলে দিনের মধ্যে patch, MFA ছাড়া কেউ নয়, management পাতা internet-এ নয়।')}
<h3>Split tunnel: সব যাবে, নাকি শুধু অফিসেরটা?</h3>
<p><b>Full tunnel:</b> সব traffic অফিস হয়ে যায়। নজর বেশি, কিন্তু ধীর আর খরচ বেশি। <b>Split tunnel:</b> শুধু অফিসের ঠিকানা সুড়ঙ্গে। দ্রুত, কিন্তু বাকি traffic দেখা যায় না, তাই EDR আর DNS filter যন্ত্রেই লাগবে।</p>
${code('wireguard: server, /etc/wireguard/wg0.conf', R`
[Interface]
Address = 10.90.0.1/24
ListenPort = 51820
PrivateKey = <server-এর গোপন key, কখনো repo-তে নয়>

[Peer]                       # রিনার laptop
PublicKey = <রিনার public key>
AllowedIPs = 10.90.0.11/32   # এই key শুধু এই এক ঠিকানা হয়ে আসতে পারবে`)}
<p><code>AllowedIPs</code> দুই কাজ করে: বাইরে যাওয়ার রাস্তা আর ভেতরে আসার ছাঁকনি। Server-এ এটা <code>0.0.0.0/0</code> লিখলে ওই একজন যেকোনো ঠিকানা সেজে আসতে পারে। আর “সুড়ঙ্গ হয়েছে” মানে সব খোলা নয়; <code>wg0</code> থেকে কোন server-এর কোন port, সেটা <a href="#/ch/firewall">firewall</a>-এ আলাদা লিখুন।</p>
<h3>দুই অফিস জোড়ার আগে: ঠিকানা মিলে গেছে?</h3>
${code('python', R`
from ipaddress import ip_network as n
sites = {"ঢাকা": "10.20.0.0/16", "খুলনা": "10.20.64.0/18", "বাসার router": "192.168.0.0/24", "AWS": "10.40.0.0/16"}
s = [(k, n(v)) for k, v in sites.items()]
for i, (a, x) in enumerate(s):
    for b, y in s[i+1:]:
        if x.overlaps(y): print(f"{a} {x} আর {b} {y}: মিলে গেছে, routing ভাঙবে")
print("১৫০০ byte-এর packet, WireGuard-এর ৮০ byte বাদে:", 1500 - 80)`, R`
ঢাকা 10.20.0.0/16 আর খুলনা 10.20.64.0/18: মিলে গেছে, routing ভাঙবে
১৫০০ byte-এর packet, WireGuard-এর ৮০ byte বাদে: 1420`)}
<p>শেষ সংখ্যাটা MTU। VPN-এ “ping চলে, কিন্তু বড় page খোলে না” হলে প্রথম সন্দেহ এখানেই।</p>
<h2>Wi-Fi: দেয়াল মানে না এমন তার</h2>
${tbl(['ধরন', 'কীভাবে ঢোকে', 'ঝুঁকি', 'কোথায় ঠিক'], [['Open', 'সবাই', 'পাশের লোক অনেক কিছু দেখে', 'কোথাও নয়; অন্তত OWE'], ['WPA2-Personal', 'সবার এক password', 'Handshake ধরে নিয়ে বাড়িতে বসে password আন্দাজ; একজন গেলে সবার বদল', 'ছোট জায়গা, লম্বা password'], ['WPA3-Personal (SAE)', 'এক password', 'বাড়িতে বসে আন্দাজ চলে না', 'বাসা, ছোট অফিস'], ['<b>WPA2/3-Enterprise (802.1X)</b>', 'প্রতিজনের নিজের পরিচয়', 'Server certificate যাচাই না করলে নকল AP', '<b>অফিস</b>']])}
<h3>802.1X: দরজায় পরিচয়পত্র</h3>
${seq(['Laptop', 'Access point', 'RADIUS server'], [[0, 1, 'ঢুকতে চাই'], [1, 0, 'আগে পরিচয় দাও'], [0, 2, 'EAP-TLS: আমার certificate (AP শুধু বয়ে নেয়)'], [2, 0, 'আমার certificate, তুমিও যাচাই করো', 'warn'], [2, 1, 'ঠিক আছে: VLAN 30, finance', 'good'], [1, 0, 'শুধু তোমার জন্য চাবি', 'good']], 'একই নিয়ম তারের port-এও চলে; একে NAC বলে')}
<p>চতুর্থ ধাপটা মানুষ বাদ দেয়। Laptop যদি server-কে যাচাই না করে, তাহলে “OfficeWiFi” নামের যেকোনো নকল AP (<b>evil twin</b>) login তথ্য পেতে পারে। সমাধান: MDM দিয়ে profile পাঠান, যেখানে CA আর server-এর নাম বাঁধা; সম্ভব হলে password নয়, certificate (EAP-TLS)।</p>
<ul><li><b>অতিথি Wi-Fi:</b> আলাদা VLAN, শুধু internet, একে অন্যকে দেখে না।</li><li><b>Printer, TV, camera:</b> আলাদা VLAN; অফিসের server-এ নিজে থেকে যেতে পারে না।</li><li><b>Management frame protection (802.11w)</b> চালু; WPS বন্ধ।</li><li><b>অচেনা AP:</b> কেউ নিজের router তারের port-এ লাগালে 802.1X সেটাকে আটকায়।</li><li><b>নাম লুকানো বা MAC ছাঁকনি</b> নিরাপত্তা নয়; দুটোই বাতাসে দেখা যায়।</li></ul>
<h2>DNS: ফোনবুকের পাহারা</h2>
${tbl(['নাম', 'কী দেয়', 'কী দেয় না'], [['<b>DNSSEC</b>', 'উত্তর আসল ও অবিকৃত, সই দিয়ে', 'গোপনীয়তা নয়'], ['<b>DoH / DoT</b>', 'পথের লোক প্রশ্ন দেখে না', 'উত্তর সৎ কি না তা নয়; resolver সব দেখে'], ['<b>Protective DNS</b>', 'খারাপ domain-এ যেতে দেয় না, log রাখে', 'সরাসরি IP-তে গেলে দেখে না']])}
<p>অফিসে নিয়ম: সব যন্ত্র শুধু আপনাদের resolver-এ যাবে, বাইরের port 53 আর চেনা DoH server বন্ধ। নইলে <a href="#/ch/c2">C2 ধরার</a> সবচেয়ে ভালো log-টাই হারাবেন।</p>
<h2>DDoS: দোকানের সামনে নকল ভিড়</h2>
${tbl(['ধরন', 'কী ভরে', 'কোথায় থামাবেন'], [['Volumetric (UDP amplification)', 'Internet-এর তার', 'নিজের firewall-এ নয়; provider বা CDN-এ, তার ভরার আগে'], ['Protocol (SYN flood)', 'Connection-এর তালিকা', 'SYN cookie, load balancer'], ['Application (ভারী search)', 'CPU, database', 'Rate limit, cache, WAF, login-এর পেছনে রাখা']])}
<p>প্রস্তুতি আগে: origin server-এর আসল IP গোপন ও শুধু CDN থেকে খোলা, provider-এর জরুরি নম্বর, আর “কোন feature আগে বন্ধ করব” তালিকা। মাঝে মাঝে DDoS হলো মনোযোগ সরানোর নাটক; তখন অন্য alert-গুলোও দেখুন।</p>
${pro('NAC, VPN, ZTNA: কোনটা?', 'তিনটার প্রশ্ন একই: <b>কে, কোন যন্ত্রে, কোন অবস্থায়, কী চায়?</b> NAC সেটা অফিসের তারে জিজ্ঞেস করে, VPN দরজায় একবার, ZTNA প্রতিটা app-এ বারবার। নতুন নকশায় app ধরে ZTNA, পুরনো protocol-এর জন্য ছোট একটা VPN, আর অফিসের network-কে café-র মতোই অবিশ্বাস।')}
${lab('নিজের network দেখা', `<ol><li>বাসার router: Wi-Fi কোন ধরনের? WPA3 বা WPA2-AES করুন, WPS বন্ধ, admin password বদলান, firmware দেখুন।</li><li>অতিথি network চালু করে TV আর camera সেখানে দিন।</li><li>দুটো Ubuntu VM-এ WireGuard বসান। <code>tcpdump -i any udp port 51820</code>-এ কী দেখা যায়? ভেতরের ping কি দেখা যায়?</li><li>Server-এর firewall-এ শুধু port 22 খোলা রাখুন <code>wg0</code> থেকে; অন্য port চেষ্টা করে দেখুন।</li><li><code>dig +dnssec isc.org</code>-এ <code>ad</code> flag আর <code>RRSIG</code> খুঁজুন।</li></ol>`)}
${oops([['VPN-এ ঢুকলেই সব খোলা', 'একটা laptop = পুরো অফিস', 'দল ধরে firewall rule, বা ZTNA'], ['VPN-এ MFA নেই', 'চুরি করা password-এ ঢোকা', 'Phishing-resistant MFA'], ['অফিসে এক Wi-Fi password', 'চাকরি ছাড়া লোকও ঢোকে', '802.1X, প্রতিজনের পরিচয়'], ['Origin IP প্রকাশ্য', 'CDN এড়িয়ে সরাসরি DDoS', 'শুধু CDN-এর IP থেকে খোলা']])}`,
sum: ['VPN পথ ঢাকে, laptop পরিষ্কার করে না।', 'VPN gateway-র patch আর MFA সবার আগে।', 'অফিসের Wi-Fi: 802.1X, server যাচাইসহ।', 'বড় DDoS নিজের firewall-এ থামে না।'],
quiz: [
  { q: 'Malware থাকা laptop VPN-এ যুক্ত হলো। কী হবে?', o: ['VPN malware আটকাবে', 'Malware-ও সুড়ঙ্গ দিয়ে ভেতরে পৌঁছাবে', 'কিছু না, encrypted বলে', 'Laptop ভালো হয়ে যাবে'], a: 1, why: 'Encryption শুধু পথ ঢাকে। তাই device যাচাই আর ভেতরের segmentation লাগে।' },
  { q: '802.1X Wi-Fi-তে laptop server-এর certificate যাচাই করে না। ঝুঁকি?', o: ['ধীর হবে', 'নকল access point login তথ্য পেতে পারে', 'কিছু না', 'Battery শেষ হবে'], a: 1, why: 'Evil twin একই নাম দেয়। CA ও server-এর নাম profile-এ বেঁধে দিতে হয়।' },
  { q: '১০০ Gbit/s-এর DDoS, আপনার সংযোগ ১ Gbit/s। কোথায় থামাবেন?', o: ['নিজের firewall-এ', 'Server-এ', 'Provider বা CDN-এ', 'Laptop-এ'], a: 2, why: 'আপনার firewall পর্যন্ত আসার আগেই তার ভরে যায়।' }],
iv: [
  ['IPsec আর WireGuard-এর পার্থক্য?', 'IPsec: অনেক বিকল্প, IKEv2 + ESP, প্রায় সব যন্ত্রে, ভুল সাজানোর সুযোগ বেশি। WireGuard: ছোট, এক সেট আধুনিক cipher, UDP, key = পরিচয়; user, MFA আর IP দেওয়ার ব্যবস্থা আলাদা লাগে।'],
  ['VPN থেকে ZTNA-তে যাওয়ার পক্ষে যুক্তি?', 'Network নয়, app-এ access; পরিচয় ও যন্ত্রের অবস্থা বারবার যাচাই; gateway internet-এ কম খোলা; lateral movement কম। কিন্তু পুরনো protocol, agent আর খরচ দেখে ধাপে ধাপে।'],
  ['অফিসের Wi-Fi-র নকশা করুন।', 'কর্মী: WPA3/WPA2-Enterprise, EAP-TLS, MDM profile; অতিথি: আলাদা, শুধু internet; IoT: আলাদা VLAN; role ধরে VLAN, RADIUS log SIEM-এ, rogue AP নজর, PMF চালু।'],
  ['Split tunnel অনুমতি দেবেন?', 'নির্ভর করে: EDR, DNS filter, disk encryption যন্ত্রে থাকলে সাধারণত হ্যাঁ, কারণ গতি ও খরচ। সংবেদনশীল admin কাজের জন্য full tunnel বা আলাদা workstation।'],
  ['DNSSEC আর DoH কি একই সমস্যা মেটায়?', 'না। DNSSEC উত্তরের সত্যতা সই দিয়ে দেখায়, গোপন করে না। DoH পথ গোপন করে, কিন্তু resolver মিথ্যা বললে ধরে না। দুটো একসাথে চলতে পারে।'],
  ['VPN login-এ কী কী detection লিখবেন?', 'অসম্ভব যাত্রা, নতুন যন্ত্র বা দেশ, অনেক ব্যর্থতার পরে সফল, একই user দুই জায়গায়, service account-এর VPN, অফিস সময়ের বাইরে admin, আর login-এর পরপরই internal scan।']
]});

HB.ch({ id: 'pki', after: 'secure-network', part: 3, title: 'PKI, certificate আর key সামলানো', en: 'PKI and Key Management',
goals: ['Certificate chain পড়ে ভুল ধরতে', 'মেয়াদ শেষ হয়ে site বন্ধ হওয়া ঠেকাতে', 'একটা key-র জন্ম থেকে মৃত্যু পর্যন্ত পরিকল্পনা করতে'],
body: `
<p><a href="#/ch/crypto">Crypto অধ্যায়ে</a> দেখেছেন তালা কীভাবে কাজ করে। এবার কঠিন প্রশ্ন: <b>চাবিটা যে আসল লোকের, কে বলল?</b> আর হাজারটা চাবি সামলাবেন কীভাবে?</p>
<h2>Passport অফিসের গল্প</h2>
<p>অচেনা লোক বলল “আমি রিনা”। আপনি বিশ্বাস করেন না, কিন্তু তার passport বিশ্বাস করেন, কারণ যে সরকার দিয়েছে তাকে বিশ্বাস করেন। <b>Certificate Authority (CA)</b> হলো সেই সরকার, আর certificate হলো passport: “এই public key-টা <code>shop.example</code>-এর, আমি যাচাই করেছি।”</p>
${graph({ h: 190, nodes: { r: [110, 95, 'Root CA\nOS-এ আগে থেকে', 'vio'], i: [350, 95, 'Intermediate CA\nরোজ সই করে', 'info'], l: [590, 95, 'shop.example\nserver', 'good'] }, edges: [['r', 'i', 'সই'], ['i', 'l', 'সই']], cap: 'Root-এর key অফলাইনে, সিন্দুকে। Intermediate চুরি গেলে শুধু সেটা বাতিল হয়' })}
<h2>Browser কী কী মেলায়</h2>
<ol><li>সইয়ের শিকল বিশ্বস্ত root পর্যন্ত পৌঁছায়?</li><li>নামটা কি <b>SAN</b> তালিকায় আছে? (পুরনো “CN” এখন দেখা হয় না)</li><li>আজকের তারিখ মেয়াদের ভেতরে?</li><li>যে সই করেছে, তার <b>CA হওয়ার অনুমতি</b> ছিল?</li><li>বাতিল হয়েছে? প্রকাশ্য CT log-এ আছে?</li></ol>
<p><code>labs/mini_ca.sh</code> আধা সেকেন্ডে আপনার নিজের root, intermediate আর server certificate বানিয়ে এই ভুলগুলো ঘটায়:</p>
${tbl(['পরিস্থিতি', '<code>openssl verify</code>-র আসল উত্তর', 'বাস্তবে কেমন দেখায়'], [
  ['সব ঠিক', '✅ <code>OK</code>', ''],
  ['Intermediate পাঠাতে ভুলেছে', '<code>error 20: unable to get local issuer certificate</code>', '“আমার Chrome-এ চলে, server-এর script-এ চলে না”'],
  ['অন্য নাম', '<code>error 62: hostname mismatch</code>', 'নতুন subdomain, পুরনো certificate'],
  ['৬০ দিন পরে', '<code>error 10: certificate has expired</code>', 'রবিবার সকালে site বন্ধ'],
  ['Server certificate দিয়ে আরেকটা সই', '<code>error 79: invalid CA certificate</code>', 'এই যাচাই না থাকলে যেকোনো site-এর মালিক যেকোনো site-এর passport বানাত']
])}
${code('bash: আসল site দেখা', R`
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null \
  | openssl x509 -noout -subject -issuer -enddate -ext subjectAltName`)}
<h2>মেয়াদ ছোট হচ্ছে, তাই হাতে করা শেষ</h2>
${tbl(['কবে থেকে', 'Public TLS certificate-এর সর্বোচ্চ মেয়াদ'], [['২০২৬-এর মার্চের আগে', '৩৯৮ দিন'], ['১৫ মার্চ ২০২৬', '২০০ দিন'], ['১৫ মার্চ ২০২৭', '১০০ দিন'], ['১৫ মার্চ ২০২৯', '৪৭ দিন']], 'CA/Browser Forum-এর সময়সূচি। ৫০০টা certificate, ৪৭ দিন মেয়াদ: বছরে প্রায় ৪,০০০ বার নবায়ন। হাতে অসম্ভব')}
<p><b>ACME</b> (Let's Encrypt-এর protocol) এটা নিজে নিজে করে: server প্রমাণ দেয় domain-টা তার, CA certificate দেয়, মেয়াদের দুই-তৃতীয়াংশ গেলে আবার। আপনার কাজ: কোথায় কোন certificate আছে তার তালিকা, নবায়ন <b>ব্যর্থ</b> হলে alert, আর ৩০/১৪/৭ দিনের সতর্কতা আলাদা পথে।</p>
<h2>Certificate Transparency: বিনামূল্যের পাহারাদার</h2>
<p>Public CA-রা প্রতিটা certificate প্রকাশ্য log-এ লেখে। তাই আপনার domain-এর নামে কেউ certificate নিলে আপনি জানতে পারেন। এই নজরদারি চালু করুন। উল্টো দিকও আছে: <code>secret-project.example</code> নামে certificate নিলে নামটা সবাই দেখবে। আর DNS-এ <b>CAA</b> record দিয়ে বলে দিন কোন CA আপনার জন্য দিতে পারে।</p>
<h2>বাতিল করা কেন কঠিন</h2>
<p><b>CRL</b> হলো বাতিলের তালিকা, <b>OCSP</b> হলো একটা একটা করে জিজ্ঞেস। দুটোতেই উত্তর না এলে অনেক client চুপচাপ এগিয়ে যায়। তাই শিল্পের উত্তর হয়েছে <b>ছোট মেয়াদ</b>: বাতিল কাজ না করলেও ক্ষতি কয়েক দিনেই শেষ।</p>
<h2>ভেতরের PKI: যন্ত্র যন্ত্রকে চেনে</h2>
<p>Service থেকে service-এ <b>mTLS</b>, Wi-Fi-তে EAP-TLS, code signing, smart card: এগুলো নিজের CA দিয়ে চলে। নিয়ম:</p>
<ul><li>Root অফলাইনে; রোজকার কাজে intermediate।</li><li>কাজ ধরে আলাদা CA: Wi-Fi-র certificate দিয়ে যেন code সই করা না যায়।</li><li>কে কোন নামে certificate চাইতে পারে, সেটা কড়া। Active Directory-র CA (AD CS)-তে ঢিলা template মানে সাধারণ user-ও admin নামে certificate চাইতে পারে; এটা domain দখলের চেনা পথ।</li><li>Service-এর certificate কয়েক ঘণ্টা বা দিনের, নিজে নিজে বদলায়।</li></ul>
<h2>Key-র জীবন</h2>
${flow([['জন্ম', 'ভালো random, HSM বা KMS-এ', 'info'], ['বিলি', 'চিঠিতে নয়, wrap করে', 'warn'], ['ব্যবহার', 'এক key, এক কাজ', 'info'], ['বদল', 'নতুন লেখে, পুরনো শুধু পড়ে', 'good'], ['বাতিল', 'ফাঁস হলে মহড়া করা পথে', 'bad'], ['মৃত্যু', 'Key মুছলে data-ও শেষ', 'warn']])}
<h3>Envelope encryption: সিন্দুকের ভেতরে চাবি</h3>
<p>১০ TB data সরাসরি KMS-এ পাঠানো যায় না। তাই প্রতিটা file-এর আলাদা <b>data key</b>; data key-গুলো আবার একটা <b>master key</b> দিয়ে ঢাকা, যেটা KMS-এর বাইরে আসে না।</p>
${code('python', R`
from cryptography.fernet import Fernet, MultiFernet
old, new = Fernet(Fernet.generate_key()), Fernet(Fernet.generate_key())      # master key (আসলে KMS-এ থাকে)
data_key = Fernet.generate_key()
box, wrapped = Fernet(data_key).encrypt(b"10 TB data"), old.encrypt(data_key)

wrapped = MultiFernet([new, old]).rotate(wrapped)                            # master বদল: শুধু ছোট্ট চাবিটা আবার ঢাকা
print(Fernet(new.decrypt(wrapped)).decrypt(box), "| data ছোঁয়া হয়নি")
try: old.decrypt(wrapped)
except Exception as e: print("পুরনো master দিয়ে:", type(e).__name__)`, R`
b'10 TB data' | data ছোঁয়া হয়নি
পুরনো master দিয়ে: InvalidToken`)}
<p>এতে master বদলাতে ১০ TB আবার encrypt করতে হয় না। কিন্তু সাবধান: master key <b>ফাঁস</b> হলে এটুকু যথেষ্ট নয়, কারণ চোর পুরনো wrapped key আগেই খুলে রাখতে পারে। তখন data key-ও বদলাতে হবে।</p>
<h2>Quantum-এর প্রস্তুতি: আজ কী করবেন</h2>
<p>বড় quantum computer এলে RSA আর ECC ভাঙবে। এখনো নেই, কিন্তু কেউ আজ encrypted traffic জমিয়ে পরে খুলতে পারে (<b>harvest now, decrypt later</b>)। NIST ২০২৪ সালে নতুন মান দিয়েছে: <b>ML-KEM</b> (চাবি বিনিময়), <b>ML-DSA</b> আর <b>SLH-DSA</b> (সই)। AES-256 আর SHA-256 নিয়ে তেমন ভয় নেই।</p>
<ol><li>তালিকা করুন: কোথায় কোন algorithm, কোন data ১০ বছর পরেও গোপন থাকা চাই।</li><li>TLS library হালনাগাদ রাখুন; hybrid key exchange (X25519 + ML-KEM) অনেক browser-এ এসে গেছে।</li><li>Algorithm যেন config-এ বদলানো যায়, code-এ গাঁথা না থাকে (<b>crypto agility</b>)।</li></ol>
${lab('নিজের CA চালান', `<ol><li><code>cd labs && ./mini_ca.sh</code>। তারপর script-এ <code>pathlen:0</code> সরিয়ে একটা নিচের CA বানান। কী বদলায়?</li><li>আপনার ৩টা চেনা site-এর মেয়াদ আর issuer দেখুন। কত দিনের certificate?</li><li>CT search site-এ নিজের বা কোনো পরিচিত open source project-এর domain দেখুন। কোন subdomain-গুলো প্রকাশ্য?</li><li>Python দিয়ে ১০টা domain-এর মেয়াদ দেখে ২১ দিনের কম হলে সতর্ক করে এমন script লিখুন, test-সহ। ভালো portfolio project।</li></ol>`)}
${oops([['<code>verify=False</code> লিখে error সরানো', 'মাঝপথে যে কেউ বসতে পারে', 'নিজের CA-টা trust store-এ দিন'], ['Root key server-এ', 'চুরি মানে সব শেষ', 'Root অফলাইনে'], ['Wildcard certificate ২০ server-এ', 'একটায় চুরি = ২০টা', 'আলাদা, ছোট মেয়াদ'], ['শুধু calendar-এ মেয়াদ', 'যে জানত সে ছুটিতে', 'ACME + আলাদা নজরদারি'], ['Key rotate-এর মহড়া নেই', 'ফাঁসের রাতে প্রথমবার', 'বছরে দুবার অনুশীলন']])}`,
sum: ['Certificate বলে key-টা কার; বিশ্বাস আসে শিকল থেকে।', 'মেয়াদ ছোট হচ্ছে: automate করুন, ব্যর্থতায় alert।', 'এক key এক কাজ, বদলের পথ আগে থেকে।', 'Crypto agility: algorithm বদলানো যেন সহজ হয়।'],
quiz: [
  { q: 'Browser-এ site খোলে, কিন্তু Linux script-এ “unable to get local issuer certificate”। প্রথম সন্দেহ?', o: ['Server intermediate পাঠাচ্ছে না', 'DNS ভুল', 'Password ভুল', 'Site hacked'], a: 0, why: 'অনেক browser হারানো intermediate নিজে জোগাড় করে; সাধারণ script করে না।' },
  { q: 'Envelope encryption-এ master key নিয়মমাফিক বদলালে কী আবার encrypt হয়?', o: ['সব data', 'শুধু data key-গুলো', 'কিছুই না', 'Certificate'], a: 1, why: 'তাই বড় data-তেও বদল সস্তা। তবে ফাঁস হলে data key-ও বদলাতে হবে।' },
  { q: 'CT log নজরদারি কী ধরে?', o: ['Server-এর malware', 'আপনার domain-এ অপ্রত্যাশিত certificate', 'ভুল password', 'DDoS'], a: 1, why: 'Public CA-র দেওয়া certificate প্রকাশ্য log-এ আসে।' }],
iv: [
  ['TLS certificate যাচাইয়ের ধাপগুলো?', 'শিকল থেকে trusted root, সই, মেয়াদ, SAN-এ নাম, CA অনুমতি (basicConstraints, keyUsage), বাতিল ও CT। সাথে server private key-র মালিক কি না handshake-এ প্রমাণ।'],
  ['Private key ফাঁস হয়েছে। কী করবেন?', 'নতুন key ও certificate বসানো, পুরনোটা revoke, কোথায় কোথায় ব্যবহার হতো তালিকা, log দেখা, কীভাবে বেরোল তা ঠিক করা। Forward secrecy থাকলে পুরনো traffic নিরাপদ।'],
  ['HSM, KMS আর secrets manager-এর পার্থক্য?', 'HSM: যন্ত্র, key বেরোয় না। KMS: key দিয়ে কাজ করার service, প্রায়ই পেছনে HSM। Secrets manager: password বা token জমা রাখে ও বদলায়, app সেটা পড়ে নেয়।'],
  ['১০০০টা certificate-এর মেয়াদ কীভাবে সামলাবেন?', 'আবিষ্কার (CT, network scan, cloud), মালিকসহ তালিকা, ACME বা cert-manager, ব্যর্থতায় alert, বাইরে থেকে মেয়াদ মাপা, আর জরুরি বদলের মহড়া।'],
  ['mTLS কখন নেবেন, কখন নয়?', 'Service-থেকে-service, যেখানে দুই দিক আপনার হাতে ও certificate নিজে নিজে বদলায়। Public browser user-এর জন্য ঝামেলা। আর mTLS পরিচয় দেয়, অনুমতি নয়; authorization আলাদা।'],
  ['Post-quantum নিয়ে management-কে কী বলবেন?', 'আজ আতঙ্ক নয়, কিন্তু দীর্ঘদিন গোপন রাখার data-র জন্য এখনই পরিকল্পনা: crypto inventory, vendor-কে প্রশ্ন, library হালনাগাদ, বদলানোর ক্ষমতা। সাধারণ হালনাগাদের সাথে মিলিয়ে করলে খরচ কম।']
]});

HB.ch({ id: 'endpoint-mobile', after: 'edr', part: 3, title: 'হাজারটা laptop আর phone সামলানো', en: 'Endpoint Management, macOS, Mobile',
goals: ['নতুন laptop থেকে ফেরত নেওয়া পর্যন্ত নিরাপদ পথ সাজাতে', 'MDM ও device compliance বুঝতে', 'Mobile app-এর চেনা দুর্বলতা ধরতে'],
body: `
<p>EDR দেখে যন্ত্রে খারাপ কিছু চলছে কি না। কিন্তু তার আগে প্রশ্ন: যন্ত্রটা কি patch করা, encrypt করা, আমাদের? ৫০০টা laptop হাতে দেখা যায় না। তাই লাগে <b>MDM</b> (Mobile Device Management): দূর থেকে নিয়ম পাঠানো আর অবস্থা জানা।</p>
<h2>একটা laptop-এর জীবন</h2>
${flow([['কেনা', 'Serial আগেই MDM-এ', 'info'], ['প্রথম চালু', 'Login, নিজে নিজে সাজে', 'good'], ['রোজ', 'Patch, encrypt, EDR', 'good'], ['হারাল', 'Lock, wipe, session বাতিল', 'bad'], ['ফেরত', 'মুছে নতুন করে', 'info']])}
<p>প্রথম দুই ধাপকে বলে <b>zero-touch</b> (Windows Autopilot, Apple Automated Device Enrollment, Android Zero-touch)। লাভ: IT-র হাতে সাজাতে হয় না, আর চোর reset দিলেও যন্ত্র আবার অফিসের MDM-এই ফেরে।</p>
<h2>সব যন্ত্রের ন্যূনতম দশটা</h2>
${tbl(['নিয়ম', 'কোন বিপদ কমায়', 'Windows', 'macOS'], [
  ['Disk encryption', 'চুরি', 'BitLocker + TPM', 'FileVault'], ['Recovery key জমা', 'নিজেই আটকে যাওয়া', 'Entra/AD', 'MDM escrow'], ['Secure Boot', 'OS-এর আগে malware', 'UEFI Secure Boot', 'Apple chip-এ আগে থেকে'], ['Patch, সর্বোচ্চ ১৪ দিন', 'চেনা exploit', 'Windows Update ring', 'MDM software update'], ['Local admin নেই', 'এক click-এ দখল', 'LAPS, দরকারে সাময়িক', 'Standard user'],
  ['EDR', 'চলতি আক্রমণ', 'Sensor', 'Sensor + system extension অনুমতি'], ['Firewall', 'ভেতরের ছড়ানো', 'Defender Firewall', 'Application firewall'], ['অচেনা app আটকানো', 'Trojan', 'App Control / AppLocker', 'Gatekeeper, notarization'], ['Screen lock', 'খোলা desk', '৫-১০ মিনিট', '৫-১০ মিনিট'], ['USB নিয়ম', 'Data ও malware', 'Device control', 'MDM restriction']])}
<h3>Patch ring: সবাইকে একসাথে নয়</h3>
${tbl(['Ring', 'কারা', 'কখন', 'থামবে যদি'], [['০', 'IT-র ১০টা যন্ত্র', 'প্রথম দিন', 'Boot বা login ভাঙে'], ['১', '৫%, প্রতিটা দল থেকে', '৩য় দিন', 'Helpdesk ticket দ্বিগুণ'], ['২', 'বাকি সবাই', '৭ম দিন', ''], ['জরুরি', 'সবাই, KEV-তে এলে', '২৪-৭২ ঘণ্টা', 'পরীক্ষা ছোট, কিন্তু বাদ নয়']])}
<p>২০২৪-এর জুলাইয়ে একটা security product-এর ভাঙা update একসাথে সবার কাছে গিয়ে লাখ লাখ Windows যন্ত্র অচল করেছিল। শিক্ষা: <b>security tool-ও ring মেনে যাবে</b>, আর boot না হওয়া যন্ত্র ফেরানোর পথ আগে থেকে জানা থাকবে।</p>
<h2>Compliance: “যন্ত্রটা কেমন আছে” দিয়ে দরজা</h2>
<p>MDM যন্ত্রের অবস্থা জানায় identity provider-কে। সে ঠিক করে কী খোলা যাবে। এটাই Zero Trust-এর “যন্ত্র” অংশ।</p>
${code('python', R`
RULE = {"encrypted": True, "edr": True, "patch_days": 14, "jailbroken": False}
def access(d):
    bad = [k for k, v in RULE.items() if (d[k] > v if k == "patch_days" else d[k] != v)]
    if "jailbroken" in bad or "edr" in bad: return "কিছুই নয়", bad
    return ("সব" if not bad else "শুধু webmail, download ছাড়া"), bad

fleet = {"rina-laptop": (True, True, 3, False), "karim-laptop": (True, True, 40, False), "old-phone": (True, True, 5, True), "byod-tablet": (False, False, 9, False)}
for n, v in fleet.items(): print(f"{n:13}", *access(dict(zip(RULE, v))))`, R`
rina-laptop   সব []
karim-laptop  শুধু webmail, download ছাড়া ['patch_days']
old-phone     কিছুই নয় ['jailbroken']
byod-tablet   কিছুই নয় ['encrypted', 'edr']`)}
<p>করিমের সারিটা দেখুন। পুরো বন্ধ করলে সে helpdesk-এ ফোন করবে, আর পরের বার নিয়মটাই উঠে যাবে। <b>ধাপে কমানো</b> আর “কীভাবে ঠিক করবেন” লেখা একটা বার্তা, নিয়মকে বাঁচিয়ে রাখে।</p>
${warn('MDM = সবার ওপরে remote control', 'MDM-এর admin এক click-এ সব যন্ত্র মুছতে বা যেকোনো program চালাতে পারে। তাই এটাকে domain controller-এর মতো পাহারা দিন: phishing-resistant MFA, দরকারে সময়-বাঁধা admin, অনেক যন্ত্রে wipe দিতে দুজনের অনুমোদন, আর সব script চালানোর log SIEM-এ।')}
<h2>macOS: “Mac-এ virus হয় না” কথাটা ভুল</h2>
${tbl(['স্তর', 'কাজ', 'সীমা'], [['<b>Gatekeeper + notarization</b>', 'অচেনা, সইহীন app আটকায়', 'User-কে বুঝিয়ে terminal-এ command চালালে এড়ানো যায়'], ['<b>XProtect</b>', 'চেনা malware', 'নতুনটা ধরে না'], ['<b>SIP</b>', 'System file root-ও বদলাতে পারে না', 'User-এর file এর বাইরে'], ['<b>TCC</b>', 'Camera, mic, folder-এ app-কে অনুমতি চাইতে হয়', 'User “Allow” চাপলে শেষ']])}
<p>Mac-এর সবচেয়ে চেনা বিপদ <b>infostealer</b>: নকল app বা “এই command টা paste করুন” পাতা, তারপর browser-এর password, cookie আর wallet চুরি। Persistence খুঁজুন <code>~/Library/LaunchAgents</code> আর <code>/Library/LaunchDaemons</code>-এ।</p>
<h2>Phone: অফিসের data, মানুষের যন্ত্র</h2>
${tbl(['মডেল', 'কার phone', 'অফিস কী দেখে', 'কখন'], [['<b>BYOD + app protection</b>', 'কর্মীর', 'শুধু অফিসের app-এর data', 'বেশির ভাগ কর্মী'], ['<b>Work profile</b>', 'কর্মীর', 'আলাদা একটা ঘর; ব্যক্তিগত ঘর দেখে না', 'বেশি access লাগে'], ['<b>Corporate-owned</b>', 'অফিসের', 'পুরো যন্ত্র', 'সংবেদনশীল পদ, kiosk']])}
<p>কর্মীকে <b>লিখে জানান</b> অফিস কী দেখতে পায় আর কী পায় না, আর চাকরি ছাড়লে শুধু অফিসের অংশ মুছবে। না জানালে মানুষ নিয়ম এড়াবে।</p>
<h2>Mobile app বানালে: যা বারবার ভুল হয়</h2>
${tbl(['ভুল', 'কেন ভাঙে', 'ঠিক'], [['App-এর ভেতরে API key', 'App সবার হাতে; খুলে পড়া যায়', 'গোপন জিনিস server-এ; app-এ user-এর token'], ['“App-এ button নেই, তাই পারবে না”', 'Attacker সরাসরি API-তে যায়', '<a href="#/ch/api-security">API-তে যাচাই</a>'], ['Token সাধারণ file বা SharedPreferences-এ', 'Backup বা root করা phone-এ পড়া যায়', 'Keychain / Keystore'], ['Cleartext বা যেকোনো certificate মানা', 'মাঝপথে পড়া', 'TLS, system-এর যাচাই বন্ধ না করা'], ['Deep link-এর data বিশ্বাস', 'অন্য app ভুয়া অনুরোধ পাঠায়', 'App Links / Universal Links, input যাচাই'], ['Log-এ token বা phone number', 'Crash report-এ ফাঁস', 'Release-এ log ছাঁটা']])}
<p>পূর্ণ তালিকা <b>OWASP MASVS</b>-এ। Root বা jailbreak ধরা ভালো বাড়তি স্তর, কিন্তু ভিত্তি নয়: যন্ত্রটা শেষ পর্যন্ত attacker-এর হাতে, তাই <b>আসল সিদ্ধান্ত server-এ</b>।</p>
${lab('নিজের যন্ত্রের audit', `<ol><li>নিজের laptop-এ ওপরের দশটা মিলিয়ে দেখুন। Windows: <code>manage-bde -status</code>, <code>Confirm-SecureBootUEFI</code>। Mac: <code>fdesetup status</code>, <code>csrutil status</code>, <code>spctl --status</code>। Linux: <code>lsblk -f</code>-এ <code>crypto_LUKS</code>।</li><li>Recovery key কোথায়? এখনই অন্য জায়গায় রাখুন।</li><li>Phone-এ কোন app-এর location, mic, contact অনুমতি আছে দেখুন; অদরকারিগুলো বন্ধ।</li><li>“Laptop হারিয়ে গেছে” এক পাতার playbook লিখুন: প্রথম ১৫ মিনিটে কে কী করে।</li><li>Code-এ নিয়ম যোগ করুন: <code>last_seen_days &gt; 30</code> হলে কী হবে?</li></ol>`)}
${oops([['সবার local admin', 'যা চালায় তা-ই দখল', 'LAPS, সাময়িক উন্নীতকরণ'], ['Recovery key জমা নেই', 'নিজের data নিজেরই বন্ধ', 'MDM-এ জমা, মাঝে মাঝে পরীক্ষা'], ['BYOD-তে পুরো phone মোছা', 'মানুষের ছবি শেষ, মামলা', 'শুধু অফিসের অংশ'], ['MDM admin সাধারণ account-এ', 'একটা phishing = সব যন্ত্র', 'আলাদা admin, শক্ত MFA, দুজনের অনুমোদন']])}`,
sum: ['Zero-touch + MDM: যন্ত্র নিজেই নিয়মে আসে।', 'Patch যায় ring ধরে, security tool-ও।', 'যন্ত্রের অবস্থা access ঠিক করে, ধাপে ধাপে।', 'Mobile app-এ গোপন কিছু রাখা যায় না; সিদ্ধান্ত server-এ।'],
quiz: [
  { q: 'কর্মীর নিজের phone-এ অফিসের email। চাকরি ছাড়লে?', o: ['পুরো phone wipe', 'শুধু অফিসের app-এর data মোছা', 'কিছু না', 'Phone রেখে দেওয়া'], a: 1, why: 'App protection বা work profile দিয়ে অফিসের অংশটুকু মোছা যায়।' },
  { q: 'Mobile app-এ payment-এর secret key রাখা হলো, code ঘোলাটে (obfuscated) করে। নিরাপদ?', o: ['হ্যাঁ', 'না, app খুলে বা চলার সময় বের করা যায়', 'শুধু iPhone-এ হ্যাঁ', 'Play Store থাকলে হ্যাঁ'], a: 1, why: 'যা user-এর যন্ত্রে যায়, তা গোপন নয়। Secret থাকবে server-এ।' },
  { q: 'EDR-এর নতুন version কীভাবে ছাড়বেন?', o: ['সবাইকে একসাথে, security তো জরুরি', 'Ring ধরে, থামানোর শর্তসহ', 'কখনো না', 'শুধু server-এ'], a: 1, why: 'Kernel-এ চলা tool ভাঙলে যন্ত্র boot-ই হয় না।' }],
iv: [
  ['একটা laptop চুরির খবর এলো। প্রথম ৩০ মিনিট?', 'Encrypt করা ছিল কি না ও শেষ দেখা কখন; lock/wipe; session, token ও certificate বাতিল; password বদল; কী data ছিল; EDR-এ সাম্প্রতিক কাজ; আইনি জানানোর দরকার আছে কি না।'],
  ['BYOD অনুমতি দেবেন?', 'হ্যাঁ, সীমাসহ: app protection, MFA, OS version, jailbreak যাচাই, কম data; সংবেদনশীল কাজে corporate device। গোপনীয়তার লিখিত নীতি। বিকল্প না দিলে shadow IT হয়।'],
  ['Mac আর Windows মিলিয়ে ৮০০ যন্ত্রের baseline কীভাবে?', 'CIS থেকে শুরু, দুই OS-এ একই লক্ষ্য ভিন্ন setting, pilot ring, ব্যতিক্রমের মেয়াদ ও মালিক, MDM report থেকে compliance মাপা, drift-এ alert।'],
  ['Certificate pinning দরকার কি?', 'উঁচু ঝুঁকির app-এ বাড়তি লাভ, কিন্তু certificate বদলালে app ভাঙে। নিলে backup pin ও দ্রুত update-এর পথ রাখুন। এটা server-এর authorization-এর বিকল্প নয়।'],
  ['Local admin তুলে নিলে developer-রা রেগে যায়। সমাধান?', 'কেন লাগে শুনি; অনুমোদিত app catalog, সাময়িক ও log-করা উন্নীতকরণ, container বা আলাদা dev VM, দ্রুত অনুমোদন। আগে একটা দলে pilot, ticket মেপে।']
]});
})();
