(() => { const R = String.raw;

HB.more('defense-in-depth', { body: `
<h2>স্তর গোনা নয়, স্তর স্বাধীন কি না দেখা</h2>
<p>“আমাদের ৭টা স্তর আছে” কথাটা শুনতে ভালো। কিন্তু সাতটাই যদি একই Active Directory account দিয়ে চলে, তাহলে স্তর আসলে একটা। গণিতটা দেখুন: তিনটা স্বাধীন স্তরের প্রতিটা ৮০% আটকালে পার হওয়ার সম্ভাবনা ০.২ × ০.২ × ০.২ = ০.৮%। কিন্তু তিনটারই চাবি এক হলে, চাবি হারালে সম্ভাবনা ১০০%।</p>
${tbl(['লুকানো মিল (common mode)', 'উদাহরণ', 'আলাদা করার উপায়'], [
  ['একই পরিচয়', 'Backup, EDR আর firewall, সবার admin একই domain-এ', 'Backup ও security tool-এর আলাদা পরিচয় আর MFA'],
  ['একই management', 'এক console থেকে সব agent বন্ধ করা যায়', 'বড় বদলে দুজনের অনুমোদন'],
  ['একই network', 'Log server-ও server-দের সাথে এক VLAN-এ', 'আলাদা management network, এক দিকে লেখা'],
  ['একই ভুল ধারণা', 'সবাই ধরে নিয়েছে ভেতরের traffic ভালো', 'প্রতিটা স্তরের জন্য আলাদা প্রশ্ন']
])}
${pro('একটা কঠিন প্রশ্ন', 'প্রতিটা স্তরের পাশে লিখুন: “এটা চুপচাপ বন্ধ হয়ে গেলে কে, কত মিনিটে জানবে?” উত্তর না থাকলে ওই স্তরটা কাগজে আছে, বাস্তবে নেই।')}
<h2>Control matrix: ফাঁক চোখে দেখা</h2>
<p>NIST CSF-এর কাজগুলো এক দিকে, কী রক্ষা করছেন আরেক দিকে। এই ছককে <b>Cyber Defense Matrix</b> বলে। খালি ঘরই আপনার কাজের তালিকা।</p>
${tbl(['', 'চেনা (Identify)', 'ঠেকানো (Protect)', 'ধরা (Detect)', 'সামলানো (Respond)', 'ফেরা (Recover)'], [
  ['<b>যন্ত্র</b>', 'Inventory', 'Hardening, patch', 'EDR', 'Isolate', 'Re-image'],
  ['<b>App</b>', 'SBOM', 'WAF, code review', 'App log', '🔴 খালি', 'Rollback'],
  ['<b>Network</b>', 'Map', 'Segmentation', 'NDR', 'Block', 'Config backup'],
  ['<b>Data</b>', '🔴 খালি', 'Encryption', 'DLP', '🔴 খালি', 'Backup'],
  ['<b>মানুষ</b>', 'HR তালিকা', 'MFA, training', 'UEBA', 'Session বাতিল', 'Helpdesk']
], 'উদাহরণ। বেশির ভাগ প্রতিষ্ঠানের বাঁ দিকের তিনটা কলাম ভরা, ডান দিকের দুটো ফাঁকা')}
<p>প্যাটার্নটা প্রায় সবার এক: টাকা যায় “ঠেকানো”-তে, কিন্তু ঘটনার দিন লাগে “সামলানো” আর “ফেরা”।</p>
<h2>Zero Trust বাস্তবে: PEP, PDP আর সংকেত</h2>
<p>NIST SP 800-207 Zero Trust-কে তিন টুকরোয় ভাঙে। নামগুলো interview-এ আসে:</p>
${graph({ h: 250, nodes: { u: [90, 170, 'User +\ndevice', 'neu', 'round'], pep: [310, 170, 'PEP\nদরজার পাহারাদার', 'warn'], app: [600, 170, 'App', 'info'], pdp: [310, 55, 'PDP\nসিদ্ধান্ত নেয়', 'good'], sig: [600, 55, 'সংকেত: EDR,\nIdP, patch, SIEM', 'vio'] }, edges: [['u', 'pep', 'request'], ['pep', 'pdp', 'ঢুকতে দেব?'], ['sig', 'pdp', 'অবস্থা'], ['pep', 'app', 'হ্যাঁ হলে', 'good']], cap: 'App কখনো সরাসরি খোলা থাকে না; PEP-ই একমাত্র দরজা' })}
${code('yaml: একটা নীতির চেহারা (ধারণা বোঝাতে)', R`
policy: finance-app
allow_when:
  user.group: finance
  auth.method: [fido2]              # TOTP যথেষ্ট নয়
  device.managed: true
  device.edr_healthy: true          # EDR-এর সংকেত
  device.os_patch_age_days: "<= 14"
  risk.user: [none, low]
session:
  max_hours: 8
  recheck_on: [device_unhealthy, password_changed, user_disabled]
otherwise: deny_and_log`)}
<p>সবচেয়ে মূল্যবান লাইন <code>recheck_on</code>। সকাল ৯টায় ভালো থাকা device দুপুর ২টায় আক্রান্ত হতে পারে। একবার যাচাই করে ৮ ঘণ্টা বিশ্বাস করলে সেটা VPN-ই, নাম শুধু Zero Trust।</p>
<h2>Zero Trust-এ যাওয়ার বাস্তব ক্রম</h2>
${flow([['১. পরিচয়', 'SSO, MFA, পুরনো protocol বন্ধ', 'good'], ['২. Device', 'কোনটা আমাদের? স্বাস্থ্য জানা', 'good'], ['৩. একটা app', 'VPN থেকে সরিয়ে proxy-র পেছনে', 'info'], ['৪. মাপুন', 'কে আটকাল, কেন?', 'warn'], ['৫. বাকি app', 'গুরুত্ব অনুযায়ী', 'info'], ['৬. Server-থেকে-server', 'mTLS, microsegmentation', 'vio']])}
<p>৬ দিয়ে শুরু করা সবচেয়ে সাধারণ ভুল। পরিচয় ঠিক না করে microsegmentation করলে মাসের পর মাস rule লিখবেন, আর চুরি করা account তবু ঢুকবে।</p>
<h2>স্তর আসলে কাজ করে কি না: নিয়ন্ত্রণ পরীক্ষা</h2>
${tbl(['স্তর', 'নিরাপদ পরীক্ষা', 'কত ঘন ঘন'], [
  ['Email gateway', 'নিজের mailbox-এ EICAR attachment', 'সপ্তাহে, automatic'],
  ['EDR', 'EICAR file, Atomic Red Team-এর একটা নিরীহ test', 'মাসে'],
  ['Segmentation', 'PC VLAN থেকে DB-র port-এ সংযোগের চেষ্টা; ব্যর্থ হওয়াই সফলতা', 'প্রতি বদলের পরে'],
  ['Backup', 'এলোমেলো একটা server পুরো restore, ঘড়ি ধরে', 'ত্রৈমাসিক'],
  ['Alert পথ', 'নকল critical alert: on-call মানুষ জেগেছে?', 'মাসে'],
  ['Offboarding', 'গত মাসে যাওয়া ৫ জনের account এখনো খোলা?', 'মাসে']
])}
${code('bash: segmentation test, CI-তে চলার মতো', R`
#!/usr/bin/env bash
# PC VLAN-এর একটা যন্ত্র থেকে। যা বন্ধ থাকার কথা তা খোলা পেলে ব্যর্থ।
set -u; bad=0
for t in db01:5432 backup01:445 dc01:3389; do
  if timeout 3 bash -c "</dev/tcp/\${t%:*}/\${t#*:}" 2>/dev/null; then echo "FAIL খোলা: $t"; bad=1; else echo "ok বন্ধ: $t"; fi
done
exit $bad`.replaceAll('\\$', '$'))}
${lab('নিজের matrix', `<ol><li>একটা ছোট প্রতিষ্ঠানের (বা নিজের বাসার) জন্য ওপরের ৫×৫ ছক ভরুন। খালি ঘর কয়টা?</li><li>প্রতিটা ভরা ঘরের পাশে লিখুন: কোন account দিয়ে চলে? একই account কয়বার এলো?</li><li><code>labs/firewall_lab.sh</code> চালিয়ে দেখুন কীভাবে “যা বন্ধ থাকার কথা” নিজে নিজে যাচাই করা যায়।</li><li>৩টা সবচেয়ে সস্তা উন্নতি বেছে ক্রম দিন, কারণসহ।</li></ol>`)}`,
iv: [
  ['আপনার কাছে ১০টা security tool আছে, তবু ransomware হলো। কেন হতে পারে?', 'স্তরগুলো স্বাধীন ছিল না (একই admin), coverage-এ ফাঁক, alert কেউ দেখেনি, বা tool চুপচাপ বন্ধ ছিল। তাই স্বাধীনতা, coverage মাপা ও নিয়মিত পরীক্ষা।'],
  ['PEP আর PDP কী?', 'Policy Decision Point সিদ্ধান্ত নেয় (পরিচয়, device, ঝুঁকি দেখে); Policy Enforcement Point দরজায় দাঁড়িয়ে সেটা কার্যকর করে। NIST SP 800-207-এর ভাষা।'],
  ['Zero Trust কোথা থেকে শুরু করবেন?', 'পরিচয় (SSO, phishing-resistant MFA, legacy বন্ধ), তারপর device-এর স্বাস্থ্য, তারপর একটা গুরুত্বপূর্ণ app proxy-র পেছনে; মেপে বাড়ানো।']
]});

HB.more('firewall', { body: `
<h2>Stateful firewall-এর স্মৃতি: conntrack</h2>
<p>Firewall কীভাবে জানে একটা packet “উত্তর,” নাকি নতুন আক্রমণ? সে একটা খাতা রাখে। Linux-এ নাম <b>conntrack</b>। প্রতিটা connection-এর পাঁচটা জিনিস লেখা থাকে: source IP, source port, destination IP, destination port, protocol। একে বলে <b>5-tuple</b>।</p>
${code('bash', 'sudo conntrack -L | head -2', R`
tcp 6 431999 ESTABLISHED src=10.20.4.31 dst=192.0.2.80 sport=49812 dport=443 src=192.0.2.80 dst=203.0.113.5 sport=443 dport=49812 [ASSURED]
udp 17 28 src=10.20.4.31 dst=10.20.0.53 sport=53124 dport=53 src=10.20.0.53 dst=10.20.4.31 sport=53 dport=53124`)}
<p>প্রথম লাইনের দুটো জোড়া দেখুন। প্রথমটা যাওয়ার পথ, দ্বিতীয়টা ফেরার। ফেরার destination <code>203.0.113.5</code>, কারণ NAT ঠিকানা বদলে দিয়েছে। <b>এই খাতাই NAT-ও চালায়।</b></p>
${flow([['NEW', 'প্রথম packet: rule দেখো', 'warn'], ['ESTABLISHED', 'খাতায় আছে: সোজা যাও', 'good'], ['RELATED', 'আগেরটার সাথে সম্পর্কিত (যেমন ICMP error)', 'good'], ['INVALID', 'কোনো কিছুর সাথে মেলে না: ফেলো', 'bad']])}
<p>এই খাতা ভরে যেতে পারে। তখন নতুন সবাই আটকে যায়, আর log-এ আসে <code>nf_conntrack: table full, dropping packet</code>। তাই <code>nf_conntrack_count</code> আর <code>nf_conntrack_max</code>-এর অনুপাত monitoring-এ রাখুন; ৮০%-এ alert।</p>
<h2>চোখে দেখা: drop আর reject-এর পার্থক্য</h2>
<p><code>labs/firewall_lab.sh</code> আপনার যন্ত্রের ভেতরেই দুটো নকল computer আর একটা <b>আসল</b> nftables firewall বানায়। Root লাগে না, আপনার network ছোঁয় না।</p>
${code('bash', 'bash firewall_lab.sh', R`
১. Firewall নেই
  client -> 22: খোলা
  client -> 443: খোলা
  client -> 5432: খোলা
  client -> 8080: বন্ধ (RST এলো)
২. Default-deny, শুধু 443 খোলা, 22-এ reject
  client -> 22: বন্ধ (RST এলো)
  client -> 443: খোলা
  client -> 5432: চুপ (drop)
  client -> 8080: চুপ (drop)
৩. Counter কী বলে
  tcp dport 22 counter packets 1 bytes 60 reject with tcp reset
  counter packets 2 bytes 120`)}
${tbl(['', 'Drop (চুপ)', 'Reject (না বলে দেওয়া)'], [
  ['অন্য দিকে যা দেখা যায়', 'Timeout, কয়েক সেকেন্ড ঝুলে থাকে', 'সাথে সাথে “refused”'],
  ['ভালো কোথায়', 'Internet-এর দিকে', 'ভেতরের network-এ: app দ্রুত বোঝে, সমস্যা খোঁজা সহজ'],
  ['অসুবিধা', 'ভুল config ধরতে সময় লাগে', 'বাইরের লোককে জানায় যে কেউ আছে']
])}
<h2>Packet-এর পথ: কোন hook-এ কী</h2>
${flow([['prerouting', 'DNAT এখানে: 443 → ভেতরের server'], ['Route ঠিক হয়', 'আমার জন্য, না অন্যের?', 'warn'], ['input', 'এই যন্ত্রের জন্য', 'info'], ['forward', 'এর ভেতর দিয়ে অন্য কোথাও', 'info'], ['output', 'এই যন্ত্র পাঠাচ্ছে', 'info'], ['postrouting', 'SNAT/masquerade এখানে']])}
<p>খুব সাধারণ বিভ্রান্তি: <code>input</code>-এ সব বন্ধ, তবু Docker container-এর port বাইরে থেকে খোলা! কারণ container-এর traffic <b>forward</b> দিয়ে যায়, input দিয়ে নয়। Docker নিজের rule <code>DOCKER-USER</code> chain-এর পরে বসায়; আপনার block ওই chain-এ দিন, অথবা port <code>127.0.0.1:</code>-এ বাঁধুন।</p>
<h2>Gateway firewall: পুরো একটা নকশা</h2>
${code('nftables: তিন zone', R`
table inet gw {
  set admins   { type ipv4_addr; elements = { 10.20.9.10, 10.20.9.11 } }
  set blocked  { type ipv4_addr; flags interval, timeout; }

  chain forward {
    type filter hook forward priority 0; policy drop;
    ct state vmap { established : accept, related : accept, invalid : drop }
    ip saddr @blocked counter drop
    iifname "wan" oifname "dmz" ip daddr 10.30.0.10 tcp dport 443 ct state new accept   # শুধু web
    iifname "dmz" oifname "lan" ip saddr 10.30.0.10 ip daddr 10.20.0.20 tcp dport 5432 accept
    iifname "lan" oifname "wan" tcp dport { 80, 443 } accept
    iifname "lan" oifname "dmz" ip saddr @admins tcp dport 22 accept
    limit rate 10/second log prefix "gw-drop: "                                          # log বন্যা ঠেকাতে সীমা
    counter
  }
  chain post { type nat hook postrouting priority 100; oifname "wan" masquerade; }
}`)}
<p>খুঁটিয়ে দেখুন কী <b>নেই</b>: DMZ থেকে internet-এ যাওয়ার কোনো rule নেই। Web server আক্রান্ত হলে সেটা বাইরে ফোন করতে পারবে না। এই একটা না-থাকা rule অনেক বড় ঘটনাকে ছোট করে দেয়। Update লাগলে একটা নির্দিষ্ট proxy বা mirror দিন।</p>
<h2>Rule-এর ভুল খোঁজা: ছায়া আর অতিরিক্ত</h2>
${code('python: shadowed rule ধরা', R`
import ipaddress as ip
rules = [("allow", "10.20.0.0/16", "10.30.0.0/24", range(0, 65536)),
         ("deny",  "10.20.4.0/24", "10.30.0.10/32", range(22, 23)),     # কোনোদিন চলবে না
         ("allow", "10.20.9.10/32", "10.20.0.20/32", range(5432, 5433))]
net = ip.ip_network
for j, (aj, sj, dj, pj) in enumerate(rules):
    for i, (ai, si, di, pi) in enumerate(rules[:j]):
        if net(sj).subnet_of(net(si)) and net(dj).subnet_of(net(di)) and pj[0] >= pi[0] and pj[-1] <= pi[-1]:
            print(f"rule {j+1} ({aj}) ঢাকা পড়েছে rule {i+1} ({ai})-এ" + ("  <- বিপরীত কাজ!" if ai != aj else "")); break`, `rule 2 (deny) ঢাকা পড়েছে rule 1 (allow)-এ  <- বিপরীত কাজ!`)}
<p>হাজার rule-এর firewall-এ চোখে এটা ধরা অসম্ভব। আরও দুটো পরীক্ষা যোগ করুন: ৯০ দিনে counter শূন্য এমন rule, আর যেখানে source, destination, service, তিনটার দুটোই <code>any</code>।</p>
<h2>High availability, আর যে প্রশ্নটা কেউ করে না</h2>
<p>দুটো firewall, একটা মরলে অন্যটা ধরে। কিন্তু খাতাটাও (conntrack) মেলানো না থাকলে বদলের মুহূর্তে সব connection ছিঁড়ে যায়। আর দুটোই মরলে? দুটো পথ: <b>fail-open</b> (যেতে দাও) বা <b>fail-closed</b> (আটকাও)। হাসপাতালের যন্ত্রের network-এ উত্তর এক, bank-এর database-এর সামনে আরেক। আগে ঠিক করে লিখে রাখুন, ঘটনার রাতে নয়।</p>
${lab('Firewall ভাঙুন ও সারান', `<ol><li><code>firewall_lab.sh</code> চালান, তারপর <code>ct state established,related accept</code> লাইনটা মুছে আবার চালান। 443-এর কী হলো, আর কেন?</li><li>Rule যোগ করুন: 5432 শুধু 10.9.0.2 থেকে খোলা। Script-এর শেষে সেটা যাচাই করান।</li><li>ওপরের Python-এ নিজের ৫টা rule বসিয়ে ছায়া খুঁজুন।</li><li>তিন zone-এর নকশাটা কাগজে এঁকে প্রতিটা তীরের পাশে লিখুন: কেন দরকার, কে চেয়েছে, কবে আবার দেখব।</li></ol>`)}`,
iv: [
  ['Connection tracking table ভরে গেলে কী হয়?', 'নতুন connection drop হয়, পুরনোগুলো চলে। কারণ বেশি traffic, SYN flood বা লম্বা timeout। মাপা, সীমা ও timeout ঠিক করা, SYN cookie, আর উৎস খোঁজা।'],
  ['Docker চলে এমন server-এ ufw-তে সব বন্ধ, তবু port খোলা। কেন?', 'Published port DNAT হয়ে forward chain দিয়ে যায়, ufw-র input rule সেটা দেখে না। DOCKER-USER chain, বা 127.0.0.1-এ bind, বা আলাদা firewall।'],
  ['DMZ-র web server-এর জন্য কোন outbound rule দেবেন?', 'Default-এ কিছুই না। দরকারি নির্দিষ্ট গন্তব্য (DB, update proxy, log) আলাদা করে। এতে আক্রান্ত হলেও বাইরে যোগাযোগ কঠিন হয়, আর block-এর log নিজেই সংকেত।']
]});

HB.more('ids-ips', { body: `
<h2>IDS-এর ভেতরের কারখানা</h2>
${flow([['Capture', 'AF_PACKET, packet ring'], ['Decode', 'Ethernet, IP, TCP খোলা'], ['Stream', 'টুকরো জোড়া লাগানো', 'warn'], ['App layer', 'HTTP, TLS, DNS বোঝা', 'warn'], ['Detect', 'Rule মেলানো', 'info'], ['Output', '<code>eve.json</code>', 'good']])}
<p>মাঝের দুটো ধাপ সবচেয়ে জরুরি। TCP একটা বার্তাকে যেকোনো জায়গায় কেটে পাঠাতে পারে, এটা স্বাভাবিক। IDS যদি প্রতিটা packet আলাদা দেখে, তাহলে কাটা শব্দ চিনবে না। <code>labs/mini_ids.py</code> সেটা দেখায়:</p>
${code('bash', 'python3 mini_ids.py', R`
ঘটনা                 packet ধরে   stream (প্রথমটা নেয়)   stream (শেষেরটা নেয়)
এক packet-এ          True         True                   True
টুকরো করে            False        True                   True
উল্টো ক্রমে          False        True                   True
একই জায়গায় দুবার   False        False                  True`)}
<p>শেষ লাইনটা শেখায়: একই জায়গার দুটো data এলে কোন operating system কোনটা রাখে, তা আলাদা। Sensor আর server ভিন্নভাবে ভাবলে sensor ভুল ছবি দেখে। তাই Suricata-তে <code>host-os-policy</code> দিয়ে বলে দিতে হয় কোন network-এ কোন OS।</p>
<h2>Rule কীভাবে এত দ্রুত মেলে</h2>
<p>৪০,০০০ rule, সেকেন্ডে ১০ লাখ packet। প্রতিটার সাথে প্রতিটা মেলানো অসম্ভব। Suricata প্রতিটা rule থেকে সবচেয়ে <b>বিরল</b> লেখাটা বেছে নেয় (<b>fast pattern</b>), সবগুলো একসাথে একবারে খোঁজে, আর যেটা মেলে শুধু তার বাকি শর্ত যাচাই করে। তাই আপনার rule-এর গতি নির্ভর করে লেখাটা কত বিরল তার ওপর:</p>
${code('suricata', R`
# ধীর: "GET" প্রতিটা request-এ আছে, তাই প্রতিবার পুরো rule যাচাই হবে
alert http any any -> $HOME_NET any (msg:"LAB slow"; http.method; content:"GET"; pcre:"/evil\d+/U"; sid:1000101; rev:1;)

# দ্রুত: বিরল লেখা আগে, ঠিক buffer-এ, pcre শেষে
alert http $EXTERNAL_NET any -> $HOME_NET any (
  msg:"LAB admin export endpoint reached from internet";
  flow:established,to_server;
  http.uri; content:"/internal/export"; fast_pattern; startswith;
  threshold:type limit, track by_src, count 1, seconds 300;
  classtype:policy-violation; sid:1000102; rev:1;
  metadata:owner soc, ticket LAB-12;)`)}
<p>এই দ্বিতীয় rule-টা কোনো malware খোঁজে না। এটা বলে “এই পাতা internet থেকে খোলার কথা নয়।” নিজের প্রতিষ্ঠানের নিয়ম থেকে লেখা এমন rule-এ false positive প্রায় শূন্য, আর কোনো vendor এটা আপনাকে দিতে পারবে না।</p>
<h2>Sensor কি সত্যিই সব দেখছে?</h2>
${code('bash', R`
# drop-এর হার: ১%-এর বেশি হলে কাজ আছে
jq -r 'select(.event_type=="stats") | [.stats.capture.kernel_packets, .stats.capture.kernel_drops, .stats.tcp.reassembly_gap] | @tsv' eve.json | tail -1 |
  awk '{printf "packets=%d drops=%.2f%% gaps=%d\n", $1, 100*$2/($1+1), $3}'`)}
${tbl(['লক্ষণ', 'সম্ভাব্য কারণ', 'সমাধান'], [
  ['Drop বেশি', 'CPU বা ring ছোট', 'Worker বাড়ানো, বড় নিরীহ flow (backup, video) bypass'],
  ['Gap বেশি, drop কম', 'SPAN port নিজেই packet ফেলছে', 'TAP ব্যবহার'],
  ['শুধু এক দিকের traffic', 'Mirror ভুল, asymmetric routing', 'দুই দিক mirror'],
  ['Checksum ভুল বলে alert নেই', 'NIC offload', 'Sensor-এর NIC-এ GRO/LRO বন্ধ'],
  ['VLAN-এর কিছু নেই', 'Mirror-এ সব VLAN নেই', 'প্রতি VLAN-এ একটা test packet']
])}
<p>সবচেয়ে সহজ যাচাই: সপ্তাহে একবার প্রতিটা network থেকে একটা <b>নির্দিষ্ট নিরীহ test request</b> পাঠান, যার জন্য rule লেখা আছে। Alert এলো না? Sensor অন্ধ।</p>
<h2>Encrypted traffic থেকেও যা জানা যায়</h2>
${tbl(['তথ্য', 'কোথা থেকে', 'কী কাজে'], [
  ['SNI', 'ClientHello', 'কোন নামে গেছে; নতুন বা বিরল নাম'],
  ['JA4', 'ClientHello-র গঠন', 'Browser, নাকি অচেনা program? User-Agent-এর সাথে মেলে?'],
  ['Certificate', 'TLS 1.2-তে খোলা', 'Self-signed, গতকাল বানানো, অদ্ভুত নাম'],
  ['আকার ও ছন্দ', 'Flow', 'সমান ব্যবধান, একই আকার'],
  ['DNS', 'তার আগের প্রশ্ন', 'DNS ছাড়াই সরাসরি IP-তে? সন্দেহ']
])}
<h2>দুটো জিনিস জুড়লে তবেই ছবি: community_id</h2>
<p>Suricata, Zeek আর অনেক EDR একই connection-এর জন্য একই <code>community_id</code> লেখে (5-tuple থেকে বানানো hash)। ফলে একটা IDS alert থেকে এক query-তে Zeek-এর পুরো connection, file hash, আর endpoint-এর process-এ চলে যাওয়া যায়।</p>
${code('bash', R`
ID=$(jq -r 'select(.alert.signature_id==1000102) | .community_id' eve.json | head -1)
jq -c --arg id "$ID" 'select(.community_id==$id) | {ts, "id.orig_h", "id.resp_h", service, orig_bytes, resp_bytes}' conn.log
jq -c --arg id "$ID" 'select(.community_id==$id) | {method, host, uri, status_code}' http.log`)}
${lab('IDS-এর চোখ পরীক্ষা', `<ol><li><code>mini_ids.py</code>-তে <code>reassemble</code> থেকে <code>sorted</code> সরিয়ে চালান। কোন ঘটনাটা হারাল?</li><li>Ubuntu VM-এ Suricata বসান, <code>suricata -T -c /etc/suricata/suricata.yaml</code> দিয়ে config যাচাই করুন।</li><li>নিজের একটা <b>নীতি</b> rule লিখুন (যেমন “test server থেকে port 25-এ কেউ যাবে না”), <code>suricata -r capture.pcap -S local.rules -l out/</code> দিয়ে pcap-এ চালান।</li><li><code>eve.json</code> থেকে সবচেয়ে বেশি কথা বলা ৫টা জোড়া বের করুন।</li></ol>`)}`,
iv: [
  ['IDS-এ stream reassembly কেন লাগে?', 'TCP data ইচ্ছামতো ভাগ হয়ে, উল্টো ক্রমে বা দুবার আসতে পারে। জোড়া না লাগালে signature ভেঙে যায়, আর app-layer (HTTP/TLS) বোঝাই যায় না।'],
  ['Suricata rule-এর performance কীভাবে ভালো করবেন?', 'বিরল ও লম্বা content-কে fast_pattern, ঠিক sticky buffer, flow ও port দিয়ে সীমা, pcre সবার শেষে; তারপর rule profiling।'],
  ['Sensor packet হারাচ্ছে কীভাবে জানবেন?', 'kernel_drops, reassembly gap, এক দিকের flow, আর নিয়মিত canary test। কারণ আলাদা: sensor-এর CPU, না SPAN।']
]});

HB.more('waf', { body: `
<h2>একটা WAF নিজে বানাই</h2>
<p>ভেতরটা বোঝার সেরা উপায় ছোট করে বানানো। OWASP Core Rule Set-এর মতো WAF দুটো কাজ করে: <b>(১) normalize</b>: নানা সাজের একই লেখাকে এক চেহারায় আনে। <b>(২) anomaly score</b>: প্রতিটা সন্দেহে নম্বর যোগ করে, সীমা পেরোলে block।</p>
${code('python: labs/mini_waf.py-এর মূল অংশ', R`
def normalize(s, rounds=3):
    for _ in range(rounds):                     # একাধিকবার encode করা হতে পারে
        t = html.unescape(unquote_plus(s))
        if t == s: break
        s = t
    return re.sub(r"\s+", " ", re.sub(r"/\*.*?\*/", " ", s)).lower()

def score(s):
    s = normalize(s)
    hits = [(name, pts) for name, pts, rx in RULES if re.search(rx, s)]
    return sum(p for _, p in hits), [n for n, _ in hits]      # ৫ বা বেশি হলে block`)}
<p>কেন নম্বর, সরাসরি block নয়? <code>O'Brien</code> নামে একটা উদ্ধৃতি চিহ্ন আছে। সেটা একা ১ নম্বর, কিছু হয় না। কিন্তু উদ্ধৃতি চিহ্ন <b>আর</b> SQL-এর শব্দ <b>আর</b> comment একসাথে হলে ৮। দুর্বল সংকেতগুলো জুড়ে শক্ত সিদ্ধান্ত: এটা alert triage, fraud, spam, সবখানে একই ভাবনা।</p>
<p>Normalize না করলে encode করা লেখা কাঁচা অবস্থায় ০ নম্বর পায়, খোলার পরে ৫-৬। আর একটা উল্টো শিক্ষা: <b>WAF আর app যেন একইভাবে পড়ে।</b> WAF দুবার decode করে, app একবার, এমন অমিলই বেশির ভাগ ফাঁকের মূল।</p>
<h2>Paranoia level আর সীমা: দুটো আলাদা knob</h2>
${tbl(['Knob', 'কী করে', 'শুরুতে'], [
  ['Paranoia level (PL 1-4)', 'কতগুলো rule চালু। PL বাড়লে বেশি ধরে, বেশি ভুলও করে', 'PL 1; login ও payment-এ PL 2'],
  ['Anomaly threshold', 'কত নম্বরে block', 'চালুর আগে খুব উঁচু (শুধু দেখা), ধাপে ধাপে ৫-এ'],
  ['Detection PL', 'PL 2-র rule <b>log</b> করে কিন্তু নম্বর দেয় না', 'পরের ধাপে গেলে কী ভাঙবে তা আগেই দেখা']
])}
${code('seclang: CRS 4 setup (অংশ)', R`
SecAction "id:900000,phase:1,pass,nolog,setvar:tx.blocking_paranoia_level=1"
SecAction "id:900001,phase:1,pass,nolog,setvar:tx.detection_paranoia_level=2"
SecAction "id:900110,phase:1,pass,nolog,\
  setvar:tx.inbound_anomaly_score_threshold=5,setvar:tx.outbound_anomaly_score_threshold=4"`)}
<h2>Positive security: ভালোটা চেনানো</h2>
<p>খারাপের তালিকা কখনো শেষ হয় না। API-র ক্ষেত্রে উল্টোটা সহজ: <b>ঠিক কী আসার কথা</b> সেটাই লিখুন, বাকি সব বাদ। OpenAPI file থাকলে সেটাই নীতি।</p>
${code('yaml: OpenAPI থেকে নীতি', R`
/api/orders:
  post:
    requestBody:
      content:
        application/json:
          schema:
            type: object
            additionalProperties: false        # অচেনা ঘর এলে বাদ (mass assignment ঠেকায়)
            required: [product_id, qty]
            properties:
              product_id: { type: integer, minimum: 1 }
              qty:        { type: integer, minimum: 1, maximum: 50 }
              note:       { type: string, maxLength: 200 }`)}
<p><code>additionalProperties: false</code> থাকায় কেউ <code>"is_paid": true</code> ঢুকিয়ে দিলে request-ই ঢোকে না। কোনো signature লাগল না।</p>
<h2>WAF-এর পেছন দরজা: origin</h2>
<p>Cloud WAF বা CDN-এর সামনে রেখে সবচেয়ে বড় ভুল: আসল server-এর IP-ও internet-এ খোলা। তাহলে WAF পাশ কাটিয়ে সরাসরি যাওয়া যায়। তিন স্তরে বন্ধ করুন:</p>
<ol><li>Origin-এর firewall-এ শুধু CDN-এর IP range।</li><li>CDN আর origin-এর মাঝে <b>mTLS</b> (authenticated origin pull), কারণ একই CDN অন্য গ্রাহকও ব্যবহার করে।</li><li>অথবা সবচেয়ে ভালো: origin-এ কোনো inbound port-ই নয়, tunnel দিয়ে বেরিয়ে সংযোগ।</li></ol>
<p>আর <code>X-Forwarded-For</code> header বিশ্বাস করবেন শুধু নিজের proxy থেকে এলে। নইলে যে কেউ নিজের IP মিথ্যা লিখে rate limit পেরোবে।</p>
<h2>Bot আর login: rate limit-এর নকশা</h2>
${tbl(['কী দিয়ে গুনবেন', 'ধরে', 'পাশ কাটে'], [
  ['IP', 'সাধারণ bot', 'হাজার IP; আর একটা অফিস NAT-এর পেছনে ৫০০ মানুষ আটকে যায়'],
  ['Account', 'এক account-এ হাজার চেষ্টা', 'হাজার account-এ একটা করে'],
  ['IP + account', 'সঠিকতা ভালো', 'দুটোই ছড়ানো হলে'],
  ['Device fingerprint, JA4', 'একই tool, আলাদা IP', 'আসল browser automate করলে'],
  ['<b>পুরো site-এর ব্যর্থতার হার</b>', 'ছড়ানো আক্রমণ', 'কাকে আটকাব তা বলে না, কিন্তু alert দেয়']
])}
<p>একটা মাপ নয়, কয়েকটা একসাথে। আর সীমা পেরোলে সরাসরি block-এর বদলে আগে <b>ঘর্ষণ</b>: CAPTCHA, দেরি, বা বাড়তি MFA। ভুল হলেও আসল গ্রাহক হারাবেন না।</p>
${lab('WAF tune করুন', `<ol><li><code>mini_waf.py</code> চালান। ৪ নম্বর পাওয়া একটা লাইন pass হয়ে যাচ্ছে। সীমা ৪ করলে কোন ভালো input ভাঙে? না ভাঙলে আরও ১০টা আসল-জীবনের ভালো input যোগ করে দেখুন।</li><li>২০টা নাম, ঠিকানা, খোঁজার শব্দ দিয়ে <code>test_labs.py</code>-তে “ভালোটা ছাড়ে” test বানান।</li><li><code>vuln_shop.py --safe</code>-এর code পড়ুন। কোন কোন দুর্বলতা code-এ এমনভাবে সারানো যে WAF না থাকলেও চলে?</li><li>একটা API-র জন্য ওপরের মতো schema লিখুন, আর <code>jsonschema</code> দিয়ে ৩টা খারাপ request বাতিল করান।</li></ol>`)}`,
iv: [
  ['CRS-এর anomaly scoring কেন, সরাসরি block নয় কেন?', 'একেকটা দুর্বল সংকেতে ভুল বেশি। নম্বর জমালে একসাথে কয়েকটা থাকলে তবেই block, আর এক জায়গায় সীমা বদলানো যায়, কেন block হলো তার পুরো তালিকাও থাকে।'],
  ['Cloud WAF আছে, তবু আক্রমণ server-এ পৌঁছাচ্ছে WAF-এর log ছাড়াই। কেন?', 'Origin সরাসরি খোলা। CDN IP allow-list, mTLS, বা tunnel; পুরনো DNS record ও certificate log-এ origin IP ফাঁস কি না দেখা।'],
  ['Positive আর negative security model?', 'Negative: চেনা খারাপ আটকানো, দ্রুত শুরু, নতুনটা বাদ যায়। Positive: অনুমোদিত আকার ছাড়া সব বাদ, API-তে শক্তিশালী, কিন্তু app বদলালে নীতিও বদলাতে হয়।']
]});

HB.more('edr', { body: `
<h2>Agent আসলে কোথা থেকে দেখে</h2>
<p>Windows-এ EDR কোনো জাদু নয়। সে Microsoft-এর দেওয়া কয়েকটা জানালায় দাঁড়িয়ে থাকে:</p>
${graph({ h: 290, zones: [[15, 15, 690, 115, 'User mode', 'info'], [15, 150, 690, 125, 'Kernel mode', 'warn']], nodes: { app: [110, 80, 'যেকোনো\nprogram', 'neu'], amsi: [320, 80, 'AMSI\nscript-এর লেখা', 'good'], ag: [580, 80, 'EDR service', 'good'], cb: [150, 215, 'Process, thread,\nimage callback', 'good'], mf: [355, 215, 'Minifilter\nfile পড়া-লেখা', 'good'], etw: [570, 215, 'ETW Threat-Intel,\nWFP network', 'good'] }, edges: [['app', 'amsi', ''], ['amsi', 'ag', ''], ['app', 'cb', ''], ['etw', 'ag', '']], cap: 'Kernel-এর জানালাগুলো program-এর পক্ষে এড়ানো কঠিন, তাই বেশি ভরসাযোগ্য' })}
${tbl(['জানালা', 'কী দেখে', 'কেন দামি'], [
  ['Kernel callback', 'নতুন process, thread, DLL, registry', 'ঘটার মুহূর্তেই, এবং আটকানোও যায়'],
  ['Minifilter', 'File-এর সব কাজ', 'হাজার file দ্রুত বদলালে ransomware-এর সন্দেহ'],
  ['AMSI', 'চালানোর ঠিক আগের script', 'Encode খুলে যাওয়ার পরের লেখা'],
  ['ETW-TI', 'অন্য process-এর memory-তে হাত', 'Injection-এর সংকেত'],
  ['WFP', 'কোন process কোন IP-তে', 'Network-এর সাথে process জোড়া']
])}
<p>Linux-এ একই কাজ করে <b>eBPF</b>: kernel-এর ভেতরে ছোট, যাচাই করা program, kernel না ভেঙে ঘটনা দেখে।</p>
${warn('Kernel-এ থাকার দাম', '২০২৪ সালের ১৯ জুলাই CrowdStrike-এর একটা ভুল content update প্রায় ৮৫ লাখ Windows যন্ত্র একসাথে নীল পর্দায় ফেলে। আক্রমণ নয়, update। শিক্ষা: security tool-এরও <b>ধাপে ধাপে update</b> (canary দল আগে), আর kernel-এ ভাঙলে যন্ত্র ফেরানোর লিখিত উপায় (BitLocker key সহ) আগে থেকে।')}
<h2>একটা detection চার স্তরে লেখা যায়</h2>
<p>একই খারাপ কাজ ধরার চারটা উপায়। নিচে নামলে টেকসই বাড়ে:</p>
${tbl(['স্তর', 'উদাহরণ', 'কতদিন টেকে'], [
  ['File-এর hash', 'এই SHA-256', 'মিনিট: এক byte বদলালেই শেষ'],
  ['নাম বা লেখা', 'Command line-এ নির্দিষ্ট শব্দ', 'দিন'],
  ['আচরণ', 'Office program shell চালাল', 'মাস-বছর'],
  ['ফলাফল', 'অচেনা process LSASS-এর memory পড়ল', 'বছর: যে tool-ই হোক, কাজটা একই']
])}
<p>তাই নতুন rule লেখার আগে জিজ্ঞেস করুন: “attacker tool বদলালেও কি এটা বাজবে?”</p>
<h2>Sysmon config: কম, কিন্তু ঠিক</h2>
${code('xml: অংশ', R`
<Sysmon schemaversion="4.90">
  <HashAlgorithms>sha256</HashAlgorithms>
  <EventFiltering>
    <ProcessCreate onmatch="exclude">                          <!-- সব রাখো, চেনা শব্দ বাদে -->
      <ParentImage condition="is">C:\Program Files\BackupCo\agent.exe</ParentImage>
    </ProcessCreate>
    <NetworkConnect onmatch="include">                         <!-- শুধু এদের network দেখো -->
      <Image condition="image">powershell.exe</Image>
      <Image condition="image">rundll32.exe</Image>
      <Image condition="begin with">C:\Users\</Image>
    </NetworkConnect>
    <ProcessAccess onmatch="include">
      <TargetImage condition="image">lsass.exe</TargetImage>   <!-- Event 10 -->
    </ProcessAccess>
  </EventFiltering>
</Sysmon>`)}
<p>ভাবনাটা লক্ষ করুন: process creation-এ <b>exclude</b> (সব রেখে শব্দ বাদ), network-এ <b>include</b> (শুধু সন্দেহজনক উৎস)। উল্টো করলে হয় data ডুবিয়ে দেবে, নয় দরকারি জিনিস হারাবে। শুরু করুন SwiftOnSecurity বা Olaf Hartong-এর sysmon-modular দিয়ে, তারপর নিজেরটা কাটুন।</p>
<h2>File হাতে পেলে: না চালিয়ে ৫ মিনিট</h2>
${code('bash', 'python3 file_triage.py packed.bin update.ps1', R`
packed.bin
  sha256  739261d2ab1edeaa73d432cca5617650bc270212676cb6d2af01b2a99ae6d4a7
  ধরন     Windows program
  entropy 7.95 / 8   <- packed বা encrypted হতে পারে
update.ps1
  sha256  9bd96648956a820c7f9d28758746861a14f9c486ab1445fcf10a5c7972bc7c43
  ধরন     অজানা / text
  entropy 3.64 / 8
  network: http://203.0.113.77/a
  চালানো: powershell
  থেকে যাওয়া: CurrentVersion\Run`)}
<p><b>Entropy</b> মাপে data কতটা এলোমেলো, ০ থেকে ৮। সাধারণ লেখা ৩-৫, সাধারণ program ৬-এর কাছে, encrypted বা চাপা data ৭.৯। ৭.৯ মানেই malware নয় (ZIP, JPEG-ও তাই), কিন্তু একটা “invoice” program-এর জন্য এটা প্রশ্ন তোলে।</p>
<h2>EDR যা দেখে না</h2>
${tbl(['অন্ধ জায়গা', 'বদলে কী'], [
  ['Agent নেই এমন যন্ত্র: printer, NAS, router, পুরনো server', 'Network detection, আলাদা VLAN'],
  ['Cloud-এর management API', 'CloudTrail বা Entra log'],
  ['SaaS: mail rule, share link', 'SaaS audit log'],
  ['Hypervisor', 'ESXi-র log, management network আলাদা; এখানে EDR বসে না, আর ransomware এখন এটাকেই লক্ষ্য করে'],
  ['চুরি করা বৈধ login', 'Identity detection: EDR-এর চোখে সব স্বাভাবিক']
])}
<h2>Agent-এর স্বাস্থ্য নিজেই একটা detection</h2>
${code('kql: চুপ হয়ে যাওয়া বা বন্ধ করা agent', R`
DeviceInfo
| summarize arg_max(Timestamp, SensorHealthState, OnboardingStatus, IsExcluded) by DeviceName
| where OnboardingStatus == "Onboarded" and Timestamp < ago(24h)
| join kind=leftouter (
    DeviceLogonEvents | where Timestamp > ago(24h) | summarize lastLogon = max(Timestamp) by DeviceName
  ) on DeviceName
| project DeviceName, lastSeen = Timestamp, SensorHealthState, lastLogon`)}
<p>সাথে জুড়ুন AD, DHCP বা VPN-এর তালিকা: যে যন্ত্র network-এ আছে কিন্তু EDR-এ নেই, সেটাই অগ্রাধিকার। আর <b>tamper protection</b> চালু রাখুন, যাতে local admin-ও agent বন্ধ করতে না পারে।</p>
${lab('Agent-এর চোখে দেখা', `<ol><li><code>file_triage.py</code> দিয়ে নিজের যন্ত্রের ৫টা আলাদা ধরনের file দেখুন: text, PNG, ZIP, PDF, <code>/bin/ls</code>। Entropy-র table বানান। কোনগুলো “সন্দেহজনক” দেখাচ্ছে অথচ নিরীহ?</li><li>Linux VM-এ <code>sudo bpftrace -e 'tracepoint:syscalls:sys_enter_execve { printf("%s -> %s\\n", comm, str(args->filename)); }'</code> চালিয়ে অন্য terminal-এ কাজ করুন। এটাই ছোট EDR।</li><li>Windows VM-এ Sysmon ওপরের config-এ চালিয়ে দেখুন কোন event কয়টা। সবচেয়ে বেশি শব্দ করা parent-টা কি বাদ দেওয়া নিরাপদ? কারণ লিখুন।</li></ol>`)}`,
iv: [
  ['EDR antivirus থেকে কীভাবে আলাদা, ভেতর থেকে বলুন।', 'AV মূলত file scan। EDR kernel callback, minifilter, AMSI, ETW/eBPF থেকে ধারাবাহিক আচরণ জমায়, process-এর সম্পর্ক জোড়ে, পেছনে ফিরে খোঁজা আর দূর থেকে ব্যবস্থা নেওয়া যায়।'],
  ['EDR update-এ হাজার যন্ত্র ভেঙে গেলে কী করবেন?', 'Update থামানো, প্রভাব গোনা, critical system আগে, পরীক্ষিত recovery (safe mode, BitLocker key), যোগাযোগ; পরে canary ring ও fallback পরিকল্পনা। এই সময় attacker-এর নকল “fix” নিয়েও সতর্কতা।'],
  ['EDR-এ কিছু নেই, তবু data চুরি হয়েছে। কোথায় দেখবেন?', 'Agent ছাড়া যন্ত্র, hypervisor, cloud API, SaaS, চুরি করা session, VPN/edge device। Identity, cloud ও network log মিলিয়ে।']
]});
})();
