(() => { const R = String.raw;

HB.deep('defense-in-depth', { body: `
<h2>একটা আক্রমণকে স্তরে স্তরে আটকানো</h2>
<p>কাগজে “আমাদের অনেক tool আছে” বলা সহজ। আসল পরীক্ষা: একটা নির্দিষ্ট আক্রমণ ধরে প্রতিটা ধাপে লিখুন কে ঠেকায়, কে ধরে, আর সেটা ব্যর্থ হলে পরেরটা কে।</p>
${tbl(['Ransomware-এর ধাপ', 'ঠেকায়', 'ধরে', 'দুটোই ব্যর্থ হলে'], [
  ['Phishing email', 'Mail gateway, DMARC', 'User report', 'Attachment খোলা হলো'],
  ['Macro / script চলা', 'Macro বন্ধ, application control', 'EDR: Office → shell', 'Malware চলছে'],
  ['C2', 'Egress deny, DNS filter', 'Beacon detection', 'নির্দেশ পাচ্ছে'],
  ['চাবি চুরি', 'Credential Guard, LAPS', 'LSASS access alert', 'Admin হলো'],
  ['পাশের ঘরে যাওয়া', 'Segmentation, host firewall', 'নতুন host-এ login', 'File server-এ'],
  ['Encrypt', '(আর ঠেকানোর কিছু নেই)', 'গণহারে file বদল', '<b>Immutable backup থেকে ফেরা</b>']
], 'ফাঁকা ঘরগুলোই আপনার পরের project')}
${pro('স্তরগুলো আলাদা হতে হবে', '<p>তিনটা স্তর যদি একই admin password-এ চলে, আসলে স্তর একটাই। একই ভাবে firewall, EDR আর backup একই AD-তে বাঁধা থাকলে AD পড়লে সব পড়ে। প্রতিটা স্তরকে জিজ্ঞেস করুন: <b>আগেরটা কীভাবে ভাঙলে এটাও ভাঙে?</b></p>')}
<h2>Segmentation নকশা করা</h2>
${graph({ h: 330, nodes: { net: [90, 60, 'Internet', 'neu', 'round'], waf: [270, 60, 'WAF +\nLoad balancer', 'good'], web: [470, 60, 'Web zone\n10.20.1.0/24', 'info'], app: [630, 165, 'App zone\n10.20.2.0/24', 'info'], db: [470, 275, 'Data zone\n10.20.3.0/24', 'warn'], usr: [90, 275, 'কর্মীদের PC\n10.20.4.0/24', 'neu'], adm: [270, 190, 'Admin zone\n10.20.9.0/24', 'vio'] }, edges: [['net', 'waf', '443'], ['waf', 'web', '443'], ['web', 'app', '8443'], ['app', 'db', '5432'], ['usr', 'waf', '443'], ['adm', 'web', '22', 'dash'], ['adm', 'db', '22', 'dash']], cap: 'তীর নেই মানে পথ নেই: কর্মীর PC থেকে database-এ সরাসরি যাওয়া যায় না' })}
${tbl(['কোথা থেকে', 'কোথায়', 'Port', 'কেন'], [
  ['Internet', 'WAF', '443', 'গ্রাহক'],
  ['Web', 'App', '8443', 'API'],
  ['App', 'Data', '5432', 'PostgreSQL'],
  ['Admin', 'সব server', '22', 'রক্ষণাবেক্ষণ, MFA-সহ'],
  ['<b>বাকি সব</b>', '<b>সব</b>', '<b>সব</b>', '<b>Deny + log</b>']
], 'এই table-টাই পরে firewall rule হয়')}
<h2>Segmentation চালু করা, কিছু না ভেঙে</h2>
${flow([['মাপুন', '৩০ দিনের flow log: কে কার সাথে কথা বলে'], ['ভাগ করুন', 'কাজ আর গুরুত্ব অনুযায়ী zone'], ['Log-only', 'Rule বসান, কিন্তু block না করে শুধু log', 'warn'], ['পড়ুন', 'কী কী আটকাত? মাসশেষের batch job ভুলবেন না', 'warn'], ['চালু', 'একটা একটা zone, ফেরার উপায়সহ', 'good']])}
<h2>Zero Trust-এ একটা request-এর জীবন</h2>
<p>NIST SP 800-207-এ সিদ্ধান্ত নেয় <b>Policy Decision Point</b>, আর সেটা কার্যকর করে <b>Policy Enforcement Point</b>। প্রতিটা request-এ চারটা প্রশ্ন:</p>
${tbl(['প্রশ্ন', 'তথ্য কোথা থেকে', 'উত্তর খারাপ হলে'], [
  ['কে?', 'Identity provider, MFA-র ধরন', 'আবার login'],
  ['কোন যন্ত্র?', 'MDM: encrypted? patched? EDR চলছে?', 'শুধু পড়ার সুযোগ, বা বন্ধ'],
  ['কী চাইছে?', 'Data-র শ্রেণি', 'বাড়তি অনুমোদন'],
  ['পরিস্থিতি?', 'দেশ, সময়, ঝুঁকির নম্বর', 'MFA আবার, বা বন্ধ']
])}
<p>Zero Trust কিনে আনার জিনিস নয়, যাত্রা। বাস্তব ক্রম: সবার MFA → device তালিকা → app-এর সামনে identity-aware proxy → VPN-এর নাগাল কমানো → network ভাগ।</p>
${lab('নিজের বাসার segmentation', '<ol><li>Router-এর admin পাতায় যান। কয়টা যন্ত্র যুক্ত? নাম লিখুন।</li><li>Guest Wi-Fi চালু করুন; TV, camera, bulb সব সেখানে নিন।</li><li>Guest থেকে laptop-এর IP-তে <code>ping</code> করুন। না গেলে ভাগ হয়েছে।</li><li>Router-এর admin password বদলান, UPnP আর WPS বন্ধ করুন।</li><li>ওপরের মতো একটা “কোথা থেকে, কোথায়, কেন” table বানান। এটাই আপনার প্রথম network security design।</li></ol>')}
${oops([
  ['VLAN করেছি, তাই segmentation হয়েছে', 'Router দুই VLAN-এর মধ্যে সব যেতে দেয়', 'VLAN-এর মাঝে firewall rule'],
  ['একটা “any-any” rule সাময়িকভাবে', 'তিন বছর পরেও আছে', 'প্রতিটা ব্যতিক্রমে মেয়াদ'],
  ['একই কাজের ৫টা tool', 'খরচ, শব্দ, কেউ দেখে না', 'ফাঁক ভরতে কিনুন, পুনরাবৃত্তি করতে নয়']
])}`, iv: [
  ['Defense in depth একটা উদাহরণ দিয়ে বোঝান।', 'Ransomware ধরে বলুন: email filter, macro বন্ধ, EDR, segmentation, immutable backup। জোর দিন যে স্তরগুলো একে অন্যের ওপর নির্ভরশীল হলে সেটা আর স্তর থাকে না।'],
  ['Zero Trust কী? একটা product?', 'না, নীতি: network-এর অবস্থান দেখে বিশ্বাস নয়; প্রতিটা request-এ পরিচয়, device আর পরিস্থিতি যাচাই, least privilege, আর ধরে নেওয়া যে breach হয়েছে।'],
  ['চলমান একটা flat network কীভাবে ভাগ করবেন?', 'Flow মাপা, critical asset আলাদা করা, log-only rule, মাসিক কাজ সহ যাচাই, তারপর ধাপে ধাপে চালু ও rollback plan। প্রথমে backup আর DC।'],
  ['DMZ কী?', 'Internet থেকে নাগাল পাওয়া server-গুলোর আলাদা zone। সেটা দখল হলেও ভেতরের network-এ সরাসরি যাওয়া যায় না।'],
  ['East-west আর north-south traffic?', 'North-south ভেতর-বাহির; east-west ভেতরের যন্ত্রগুলোর মধ্যে। Lateral movement হয় east-west-এ, যেটা অনেকে দেখেই না।']
]});

HB.deep('firewall', { body: `
<h2>একটা সত্যিকারের ruleset</h2>
<p>নিচেরটা একটা web server-এর Linux firewall (nftables)। লাইন ধরে পড়ুন:</p>
${code('labs/configs/nftables.conf', R`
table inet filter {
  set admin_net {
    type ipv4_addr
    flags interval
    elements = { 10.20.9.0/24 }
  }

  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    ct state invalid drop
    iif "lo" accept
    ip protocol icmp icmp type echo-request limit rate 5/second accept
    meta l4proto ipv6-icmp accept
    tcp dport { 80, 443 } accept
    ip saddr @admin_net tcp dport 22 ct state new limit rate 10/minute accept
    limit rate 5/minute log prefix "nft-drop: "
  }
}`)}
<ul><li><code>policy drop</code>: কোনো rule না মিললে ফেলে দাও। এটাই <b>default deny</b>।</li><li><code>ct state established,related</code>: যে কথা আগে থেকে চলছে তার উত্তর আসতে দাও। এটাই <b>stateful</b> firewall-এর জাদু।</li><li><code>table inet</code>: IPv4 আর IPv6 দুটোই। আলাদা করে IPv6 ভুলে যাওয়ার সুযোগ নেই।</li><li><code>@admin_net</code>: SSH শুধু admin zone থেকে।</li><li>শেষ লাইনে log, কিন্তু মিনিটে ৫টার বেশি নয়। নইলে scan এলে disk ভরে যায়।</li></ul>
${code('bash: চালু করার আগে যাচাই', R`
sudo nft -c -f nftables.conf          # শুধু পরীক্ষা, কিছু বদলায় না
(echo "flush ruleset"; sudo nft list ruleset) > backup.nft   # এখনকারটা রেখে দিন
echo "nft -f $PWD/backup.nft" | sudo at now + 5 minutes   # ভুল হলে ৫ মিনিটে নিজে ফিরবে
sudo nft -f nftables.conf             # এবার চালু; সব ঠিক থাকলে at job বাতিল করুন`)}
${warn('নিজেকে বাইরে আটকে ফেলা', 'দূরের server-এ firewall বদলানোর সময় সবাই জীবনে একবার নিজের SSH কেটে ফেলে। ওপরের “৫ মিনিটে ফেরত” কৌশলটা অভ্যাস করুন।')}
<h2>Rule-এর ক্রম আর ছায়া</h2>
<p>বেশির ভাগ firewall ওপর থেকে নিচে পড়ে, <b>প্রথম যেটা মেলে সেটাই শেষ কথা</b>।</p>
${tbl(['#', 'Source', 'Dest', 'Port', 'Action', 'Hit (৯০ দিন)'], [
  ['1', '10.20.4.0/24', 'any', 'any', '✅ Allow', '8,214,553'],
  ['2', '10.20.4.0/24', '10.20.3.0/24', '5432', '❌ Deny', '<b>0</b>'],
  ['3', '192.0.2.44', '10.20.1.5', '22', '✅ Allow', '<b>0</b>'],
  ['4', 'any', 'any', 'any', '❌ Deny', '1,902,118']
])}
<p>২ নম্বর rule কোনোদিন কাজ করবে না, কারণ ১ নম্বর আগেই সব ছেড়ে দেয়। একে বলে <b>shadowed rule</b>। নিরাপদ মনে হয়, আসলে নয়। ৩ নম্বরটা সম্ভবত কোনো পুরনো vendor-এর; ৯০ দিনে কেউ ব্যবহার করেনি।</p>
<h2>Rule review: বছরে দুবার</h2>
<ol><li>Hit count শূন্য? আগে disable, ৩০ দিন পরে delete।</li><li><code>any</code> আছে? কেন, লিখুন বা ছোট করুন।</li><li>মালিক আর ticket নম্বর আছে?</li><li>মেয়াদ পেরিয়েছে?</li><li>Internet থেকে 22, 3389, 445, 1433, 3306, 5432 খোলা? আজই বন্ধ।</li><li>Shadowed বা একই rule দুবার?</li></ol>
<h2>Firewall log পড়া</h2>
${code('firewall log (সরল করা)', R`
10:14:02 DENY  tcp 10.20.4.31:51022 -> 203.0.113.77:4444  rule=outbound-default
10:14:32 DENY  tcp 10.20.4.31:51029 -> 203.0.113.77:4444  rule=outbound-default
10:15:02 DENY  tcp 10.20.4.31:51040 -> 203.0.113.77:4444  rule=outbound-default
10:15:33 ALLOW tcp 10.20.4.31:51055 -> 203.0.113.77:443   rule=web-out`)}
<p>প্রথম তিনটা আটকেছে বলে নিশ্চিন্ত হবেন না। ৩০ সেকেন্ড পরপর চেষ্টা মানে ভেতরে কিছু একটা চলছে। আর চতুর্থ লাইনে সে <b>443 দিয়ে পেরিয়ে গেছে</b>। ভেতর থেকে বারবার আটকানো outbound চেষ্টা বাইরের হাজার scan-এর চেয়ে দামি সংকেত।</p>
${lab('Rule লিখুন ও পরীক্ষা করুন', `<p>Linux VM লাগবে (VirtualBox-এ Ubuntu)।</p><ol><li><code>nftables.conf</code> কপি করে <code>admin_net</code>-এ নিজের VM network বসান।</li><li><code>sudo nft -c -f</code> দিয়ে যাচাই, তারপর চালু।</li><li>Host থেকে <code>nc -zv VM_IP 22 80 443 3306</code>। কোনটা খোলা, কোনটা চুপ?</li><li><code>sudo journalctl -k | grep nft-drop</code> দিয়ে নিজের আটকানো চেষ্টা খুঁজুন।</li><li>VM-এ একটা নতুন rule: শুধু আপনার host থেকে port 8080। লিখুন, পরীক্ষা করুন, ছবি রাখুন।</li></ol>`)}
${oops([
  ['<code>0.0.0.0/0</code> থেকে SSH/RDP', 'মিনিটের মধ্যে bot হাজির', 'VPN, bastion বা নির্দিষ্ট IP'],
  ['Outbound-এ সব খোলা', 'C2 আর চুরি দুটোই সহজ', 'Server-এ default deny outbound'],
  ['সরাসরি production-এ বদল', 'ব্যবসা বন্ধ', 'Change ticket, peer review, rollback'],
  ['Firewall-এর admin পাতা internet-এ', 'Edge device-এর CVE এখন সবচেয়ে বেশি ব্যবহৃত পথগুলোর একটা', 'শুধু management network থেকে, দ্রুত patch']
])}`, iv: [
  ['Stateful আর stateless firewall-এর পার্থক্য?', 'Stateful চলমান connection মনে রাখে, তাই উত্তরের জন্য আলাদা rule লাগে না। Stateless প্রতিটা packet আলাদা দেখে (যেমন AWS NACL); দুই দিকেই rule লাগে।'],
  ['নতুন server-এর জন্য firewall rule কীভাবে ঠিক করবেন?', 'কে, কোথায়, কোন port-এ, কেন: এই প্রশ্নগুলোর উত্তর। Default deny, সবচেয়ে ছোট source, outbound-ও সীমিত, log, মালিক ও মেয়াদ।'],
  ['Shadowed rule কী?', 'ওপরের বড় rule আগেই মিলে যাওয়ায় নিচেরটা কখনো কাজ করে না। Hit count শূন্য দেখে ধরা যায়।'],
  ['Deny আর drop-এর পার্থক্য?', 'Reject/deny উত্তর পাঠায় (RST/ICMP), তাই বৈধ user দ্রুত error পায়। Drop চুপ থাকে, scan ধীর হয়। ভেতরে reject, বাইরে drop সাধারণ রীতি।'],
  ['NGFW সাধারণ firewall-এর চেয়ে কী বেশি করে?', 'Application চেনে (port নয়), user চেনে, IPS, URL filter, TLS inspection। তবে TLS inspection ছাড়া অনেকটাই অন্ধ, আর তাতে গোপনীয়তা ও performance-এর খরচ আছে।']
]});

HB.deep('ids-ips', { body: `
<h2>Suricata rule-এর ব্যাকরণ</h2>
${code('suricata', R`
alert dns $HOME_NET any -> any any (
    msg:"LAB DNS query to known tunnel domain";
    dns.query; content:".evil-tunnel.example"; endswith; nocase;
    threshold: type limit, track by_src, count 1, seconds 3600;
    classtype:trojan-activity; sid:1000001; rev:1;)`)}
${tbl(['অংশ', 'মানে'], [
  ['<code>alert</code>', 'কী করবে: alert, drop (IPS হলে), pass'],
  ['<code>dns $HOME_NET any -> any any</code>', 'Protocol, কোথা থেকে, কোথায়'],
  ['<code>dns.query; content:…; endswith</code>', 'শুধু DNS নামের ঘরে খোঁজো, শেষে মিলতে হবে'],
  ['<code>threshold</code>', 'এক host থেকে ঘণ্টায় একটাই alert'],
  ['<code>sid</code>, <code>rev</code>', 'নিজের rule-এর নম্বর ১০ লাখ থেকে শুরু; বদলালে rev বাড়ান']
])}
<p><code>dns.query</code>-এর মতো buffer ব্যবহার না করে পুরো packet-এ খুঁজলে দুটো সমস্যা: ধীর, আর ভুল জায়গায় মিলে যায়।</p>
<h2>Sensor কোথায় বসাবেন</h2>
${graph({ h: 260, nodes: { i: [80, 70, 'Internet', 'neu', 'round'], f: [250, 70, 'Firewall', 'good'], c: [440, 70, 'Core switch', 'info'], s: [630, 70, 'Server', 'info'], u: [440, 205, 'PC-গুলো', 'neu'], a: [250, 205, 'NDR sensor', 'vio'] }, edges: [['i', 'f', ''], ['f', 'c', ''], ['c', 's', 'east-west'], ['c', 'u', ''], ['c', 'a', 'SPAN', 'dash']], cap: 'Firewall-এর ভেতরে বসালে শব্দ কম আর আসল ভেতরের IP দেখা যায়' })}
${tbl(['জায়গা', 'সুবিধা', 'অসুবিধা'], [
  ['Firewall-এর বাইরে', 'সব চেষ্টা দেখা যায়', 'সারাদিন scan-এর শব্দ'],
  ['Firewall-এর ঠিক ভেতরে', 'যা পেরিয়েছে শুধু তা', 'ভেতরে-ভেতরে চলাচল দেখে না'],
  ['Core switch-এর SPAN', 'East-west দেখা যায়', 'ব্যস্ত সময়ে packet হারায়'],
  ['TAP', 'কোনো packet হারায় না', 'আলাদা hardware, দাম'],
  ['Inline (IPS)', 'আটকাতে পারে', 'নষ্ট হলে network বন্ধ, false positive মানে ব্যবসা বন্ধ']
])}
<h2>IDS থেকে IPS: সাবধানে</h2>
${flow([['Alert mode', '২-৪ সপ্তাহ শুধু দেখুন'], ['Tune', 'সবচেয়ে বেশি শব্দের ১০টা rule ঠিক করুন', 'warn'], ['বাছুন', 'শুধু নিশ্চিত, গুরুতর rule block-এ', 'good'], ['Fail-open ঠিক করুন', 'Sensor মরলে traffic চলবে, না থামবে?', 'warn'], ['নজর', 'প্রতি সপ্তাহে কী কী block হলো দেখুন']])}
<h2>False positive কমানো: suppress নয়, আগে বুঝুন</h2>
${code('bash: কোন rule সবচেয়ে বেশি শব্দ করছে', R`
jq -r 'select(.event_type=="alert") | [.alert.signature_id, .alert.signature] | @tsv' eve.json \
  | sort | uniq -c | sort -rn | head`)}
<ol><li>আমাদের environment-এ এটা প্রাসঙ্গিক? IIS-এর rule, অথচ IIS নেই → বন্ধ।</li><li>একটা চেনা যন্ত্র থেকে? → শুধু সেই source-এর জন্য suppress।</li><li>একই ঘটনা হাজারবার? → threshold।</li><li>Rule-টাই ঢিলা? → শর্ত শক্ত করুন।</li></ol>
<h2>Zeek: alert নয়, ডায়েরি</h2>
<p>Suricata বলে “এটা খারাপ।” Zeek বলে “এই হলো যা যা ঘটেছে”: <code>conn.log</code>, <code>dns.log</code>, <code>http.log</code>, <code>ssl.log</code>। তদন্ত আর hunting-এ দ্বিতীয়টা বেশি কাজে লাগে, কারণ ঘটনার দিন কোনো rule ছিল না। দুটো একই traffic থেকে <code>community_id</code> নামের একই নম্বর বানায়, তাই এক tool-এর alert থেকে অন্যটার log-এ এক লাফে যাওয়া যায়।</p>
${lab('Suricata দিয়ে নিজের pcap পরীক্ষা', `${code('bash: Ubuntu VM', R`
sudo apt install suricata jq
cat > my.rules <<'RULE'
alert http any any -> any any (msg:"LAB password sent over plain HTTP"; flow:established,to_server; http.request_body; content:"password="; nocase; sid:1000002; rev:1;)
RULE
mkdir -p out
suricata -r data/capture.pcap -S my.rules -l out -k none
jq -r 'select(.event_type=="alert") | .alert.signature' out/eve.json`)}<ol><li><code>data/capture.pcap</code> বানায় <code>labs/make_pcap.py</code>।</li><li>Alert উঠলে <code>eve.json</code>-এর পুরো event-টা পড়ুন: source, dest, HTTP অংশ।</li><li>এবার port scan ধরার একটা rule লিখুন: SYN flag, এক source থেকে ১০ সেকেন্ডে ৮টা (<code>flags:S; threshold: type threshold, track by_src, count 8, seconds 10;</code>)।</li></ol>`)}
${oops([
  ['৩০ হাজার rule-এর সব চালু', 'দিনে লাখ alert', 'নিজের environment-এর বিভাগগুলোই শুধু'],
  ['TLS-এর কথা না ভাবা', '৯০%-এর বেশি web traffic দেখা যায় না', 'Metadata (SNI, JA4) + EDR'],
  ['Packet drop না মাপা', 'চুপচাপ অন্ধ', '<code>stats.log</code>-এর <code>capture.kernel_drops</code>-এ নজর']
])}`, iv: [
  ['IDS আর IPS-এর পার্থক্য, কোনটা কোথায়?', 'IDS কপি দেখে জানায়, IPS পথের মাঝে বসে আটকায়। নতুন rule আগে IDS mode-এ। IPS-এ false positive মানে ব্যবসা থামা, তাই শুধু নিশ্চিত rule।'],
  ['Signature আর anomaly detection?', 'Signature চেনা আক্রমণ নিখুঁতভাবে ধরে, নতুনটা নয়। Anomaly নতুন ধরতে পারে, কিন্তু false positive বেশি আর baseline লাগে। দুটো একসাথে।'],
  ['একটা IDS rule দিনে ৫০০০ alert দিচ্ছে। কী করবেন?', 'নমুনা দেখে কারণ বোঝা: অপ্রাসঙ্গিক হলে বন্ধ, চেনা source হলে নির্দিষ্ট suppress, পুনরাবৃত্তি হলে threshold, ঢিলা হলে শর্ত শক্ত। সব কিছু কারণসহ লিখে রাখা।'],
  ['Encrypted traffic-এ NDR-এর লাভ কী?', 'Metadata: SNI, certificate, JA4, আকার, ছন্দ, নতুন গন্তব্য। সাথে east-west চলাচল, যেখানে EDR নেই এমন যন্ত্রও দেখা যায়।'],
  ['SPAN আর TAP-এর পার্থক্য?', 'SPAN switch-এর কপি, সস্তা কিন্তু চাপের সময় packet হারাতে পারে। TAP আলাদা hardware, পুরো কপি দেয়।']
]});

HB.deep('waf', { body: `
<h2>একটা request WAF-এর চোখে</h2>
${code('http', R`
GET /product?id=1%27%20UNION%20SELECT%20email,password_hash%20FROM%20users-- HTTP/1.1
Host: shop.example
User-Agent: sqlmap/1.8`)}
${flow([['Decode', '<code>%27</code> → <code>\'</code>, ছোট-বড় হাতের এক করা'], ['Rule মেলানো', 'SQL-এর চিহ্ন, scanner-এর নাম'], ['নম্বর যোগ', 'প্রতিটা মিলে নম্বর জমে', 'warn'], ['সীমা পেরোলে block', 'সাধারণত ৫', 'bad']], { cap: 'OWASP Core Rule Set (CRS)-এর anomaly scoring' })}
<p>একটা সন্দেহজনক চিহ্নে block না করে নম্বর জমানো হয় বলে false positive কমে। CRS-এ <b>paranoia level</b> ১ থেকে ৪: যত ওপরে, তত বেশি ধরে, তত বেশি ভুলও করে। ১ দিয়ে শুরু করুন।</p>
<h2>False positive ঠিক করা, ছিদ্র না বানিয়ে</h2>
<p>একটা blog-এর comment-এ কেউ লিখল “SELECT the best option from the list”। WAF আটকে দিল। এখন?</p>
${tbl(['সমাধান', 'মান', 'কেন'], [
  ['পুরো WAF বন্ধ', '🔴', 'সব আক্রমণ ঢুকবে'],
  ['SQLi-র সব rule বন্ধ', '🔴', 'পুরো site অরক্ষিত'],
  ['ওই URL-এ ওই rule বন্ধ', '🟡', 'ওই পাতার অন্য ঘরও অরক্ষিত'],
  ['<b>ওই URL-এর ওই একটা ঘরে ওই rule বন্ধ</b>', '🟢', 'সবচেয়ে ছোট ছাড়']
])}
${code('ModSecurity / Coraza', R`
# ঢিলা (করবেন না):
# SecRuleRemoveById 942100

# ঠিক: শুধু /comment পাতার "body" ঘরে
SecRule REQUEST_URI "@beginsWith /comment" \
    "id:10001,phase:1,pass,nolog,ctl:ruleRemoveTargetById=942100;ARGS:body"`)}
<p>আর অবশ্যই নিশ্চিত হোন ওই ঘরটা code-এ parameterized query দিয়ে যাচ্ছে।</p>
<h2>চালু করার পরিকল্পনা</h2>
<ol><li><b>Detect mode</b>-এ ২-৪ সপ্তাহ। মাসশেষের কাজও যেন পড়ে।</li><li>সবচেয়ে বেশি বাজা ১০টা rule + URL দেখে ছাড় দিন।</li><li>কম গুরুত্বের একটা app-এ block চালু।</li><li>বাকিগুলো এক এক করে; প্রতিবার developer-কে জানিয়ে।</li><li><b>Origin লুকান:</b> server-এর firewall শুধু WAF-এর IP নেবে। নইলে attacker সরাসরি server-এ গিয়ে WAF পুরো এড়িয়ে যাবে।</li></ol>
<h2>Rule-এর বাইরে WAF-এর আরও কাজ</h2>
${tbl(['কাজ', 'উদাহরণ', 'খেয়াল'], [
  ['Rate limit', '<code>/login</code>-এ IP-প্রতি মিনিটে ১০', 'NAT-এর পেছনে অনেক মানুষ থাকতে পারে'],
  ['Bot ব্যবস্থাপনা', 'Scraper, credential stuffing', 'Search engine আটকাবেন না'],
  ['<b>Virtual patch</b>', 'Library-তে CVE, patch আসতে ৫ দিন; ততদিন ওই pattern block', 'সাময়িক; ticket খোলা রাখুন'],
  ['API সুরক্ষা', 'OpenAPI schema-র বাইরে কিছু এলে block', 'Schema হালনাগাদ রাখা চাই']
])}
<h2>যা WAF ধরতে পারে না</h2>
<p>অন্যের invoice দেখা (IDOR), coupon বারবার ব্যবহার, দাম <code>-১</code> করে দেওয়া। এগুলোর request দেখতে একদম স্বাভাবিক; ভুলটা ব্যবসার যুক্তিতে। এগুলো ধরতে হয় code review আর test দিয়ে।</p>
${lab('WAF-এর চোখ দিয়ে log দেখা', `<ol><li><code>python3 web_log.py data/access.log</code> চালান।</li><li><code>SIGNS</code>-এ একটা নতুন চিহ্ন যোগ করুন: <code>sqlmap|gobuster|nikto</code> user-agent। (ইঙ্গিত: <code>LINE</code> regex-এ user-agent ধরতে হবে।)</li><li>একটা বৈধ request বানান যেটা আপনার SQLi regex ভুল করে ধরে। এবার regex ঠিক করুন।</li><li>বুঝলেন কেন “শুধু regex” দিয়ে SQLi ঠেকানো যায় না?</li></ol>`)}
${oops([
  ['Origin server-এর IP খোলা', 'WAF এড়িয়ে সরাসরি আক্রমণ', 'Firewall: শুধু WAF-এর IP, বা mTLS'],
  ['চিরকাল detect mode', 'Alert আসে, কিছু আটকায় না', 'তারিখ ঠিক করে block-এ যান'],
  ['Body-র আকারের সীমা না জানা', 'বড় request-এর শেষের অংশ পরীক্ষা হয় না', 'সীমার বেশি হলে block বা আলাদা নিয়ম']
])}`, iv: [
  ['WAF আর network firewall-এর পার্থক্য?', 'Network firewall IP/port দেখে (স্তর ৩-৪); WAF HTTP-র ভেতর দেখে (স্তর ৭): URL, header, body।'],
  ['নতুন WAF কীভাবে চালু করবেন?', 'Detect mode, tune, কম ঝুঁকির app দিয়ে block, ধাপে ধাপে বাকি, origin লুকানো, আর নিয়মিত review। Developer-দের শুরু থেকেই রাখা।'],
  ['WAF একটা বৈধ request আটকাচ্ছে। কী করবেন?', 'কোন rule, কোন ঘর খুঁজে সবচেয়ে ছোট ছাড়: নির্দিষ্ট URL + parameter + rule ID। কারণ লিখে রাখা, আর code-এ ঘরটা নিরাপদ কি না যাচাই।'],
  ['Virtual patching কী?', 'Code ঠিক হওয়ার আগে WAF rule দিয়ে নির্দিষ্ট exploit আটকানো। সময় কেনে, আসল patch-এর বিকল্প নয়।'],
  ['WAF কোন আক্রমণ ধরতে পারে না?', 'Business logic, IDOR, চুরি করা বৈধ session, আর এমন encoding যেটা app বোঝে কিন্তু WAF বোঝে না।']
]});

HB.deep('edr', { body: `
<h2>গুরুত্বপূর্ণ Event ID: মুখস্থ নয়, চেনা</h2>
${tbl(['Sysmon ID', 'কী', 'কী ধরতে লাগে'], [
  ['1', 'Process চালু (command line, parent, hash)', 'প্রায় সব কিছু'],
  ['3', 'Network connection', 'অচেনা process internet-এ'],
  ['7', 'DLL load', 'DLL sideloading'],
  ['8 / 10', 'অন্য process-এ thread / অন্য process-এ হাত', 'Injection; LSASS থেকে চাবি চুরি'],
  ['11', 'File তৈরি', 'Startup folder, webshell'],
  ['13', 'Registry বদল', 'Run key persistence'],
  ['22', 'DNS query (কোন process করল)', 'C2 domain']
])}
<h2>Process tree: ভালো আর খারাপ পাশাপাশি</h2>
${code('স্বাভাবিক', R`
services.exe
└─ svchost.exe -k netsvcs
   └─ powershell.exe -File C:\IT\inventory.ps1          (SYSTEM, রোজ সকাল ৯টা)`)}
${code('সন্দেহজনক', R`
explorer.exe
└─ OUTLOOK.EXE
   └─ WINWORD.EXE invoice.docm
      └─ powershell.exe -nop -w hidden -enc UABSAEEA...   (salma)
         └─ schtasks.exe /create /sc minute /mo 30 /tn Updater /tr C:\Users\Public\u.exe`)}
<p>দুটোতেই PowerShell আছে। তফাত তিন জায়গায়: <b>কে চালাল (parent), কী দিয়ে (argument), আর কোথা থেকে (path)</b>। তাই “PowerShell চলেছে” কোনো ভালো rule নয়।</p>
${tbl(['জোড়া', 'কেন অস্বাভাবিক'], [
  ['Office → powershell, cmd, mshta, wscript', 'হিসাবের file-এর shell লাগে না'],
  ['w3wp.exe, nginx, php-fpm → cmd, sh', 'Web server থেকে shell মানে সম্ভবত webshell'],
  ['<code>svchost.exe</code>, যার parent <code>services.exe</code> নয়', 'নাম নকল'],
  ['<code>lsass.exe</code>-এর কোনো child', 'প্রায় কখনো হয় না'],
  ['যেকোনো কিছু <code>C:\\Users\\Public</code> থেকে', 'সবাই লিখতে পারে এমন জায়গা']
])}
<h2>LOLBin: ঘরের জিনিস দিয়ে চুরি</h2>
<p>Attacker নিজের tool না এনে Windows-এর নিজের program ব্যবহার করে: <code>certutil</code> দিয়ে download, <code>rundll32</code> দিয়ে চালানো, <code>bitsadmin</code> দিয়ে আনা। File-গুলো Microsoft-এর সই করা, তাই antivirus চুপ। ধরা যায় শুধু <b>অস্বাভাবিক ব্যবহার</b> দেখে। পুরো তালিকা আছে <code>lolbas-project.github.io</code>-তে; Linux-এর জন্য <code>gtfobins.github.io</code>।</p>
<h2>EDR বসানো: ৯৫% থেকে ১০০%-এর যুদ্ধ</h2>
<p>৫০০ যন্ত্রের ৪৭৫টায় agent আছে মানে attacker-এর জন্য ২৫টা নিরাপদ ঘর। প্রতি সপ্তাহে তিনটা তালিকা মেলান: AD-র computer, DHCP/NAC-এ দেখা যন্ত্র, আর EDR console।</p>
${code('bash: কোন যন্ত্রে agent নেই', R`
sort -u ad_hosts.txt  > a
sort -u edr_hosts.txt > b
comm -23 a b            # AD-তে আছে, EDR-এ নেই
comm -13 a b            # EDR-এ আছে, AD-তে নেই: এগুলো কার?`)}
<h2>Isolate করার আগে ৪ প্রশ্ন</h2>
<ol><li>যন্ত্রটা কী? হাসপাতালের monitor বা একমাত্র payment server হলে আগে ব্যবসার মালিক।</li><li>প্রমাণ নেওয়া হয়েছে? (Isolation-এ সাধারণত EDR-এর নিজের সংযোগ থাকে, তাই পরেও নেওয়া যায়।)</li><li>একই জিনিস আর কোথায় চলছে? একটা কাটলে বাকিরা টের পাবে।</li><li>কে ফেরত আনবে, কখন, কী শর্তে?</li></ol>
${lab('Sysmon বসিয়ে নিজের কাজ দেখুন', `<p>Windows VM-এ (Microsoft-এর বিনামূল্যের evaluation image), admin PowerShell:</p>${code('powershell', R`
# Sysinternals-এর official পাতা থেকে Sysmon নামিয়ে, community config দিয়ে
.\Sysmon64.exe -accepteula -i sysmonconfig.xml

# শেষ ২০টা process, parent-সহ
Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Sysmon/Operational'; Id=1} -MaxEvents 20 |
  ForEach-Object {
    $d = @{}; ([xml]$_.ToXml()).Event.EventData.Data | ForEach-Object { $d[$_.Name] = $_.'#text' }
    [pscustomobject]@{ Time = $_.TimeCreated; Parent = $d.ParentImage; Image = $d.Image; Cmd = $d.CommandLine }
  } | Format-Table -Wrap`)}<ol><li>Notepad খুলুন। Parent কে?</li><li><code>cmd</code> থেকে <code>powershell</code>, সেখান থেকে <code>whoami</code> চালান। তিন স্তরের tree আঁকুন।</li><li>VM না থাকলে <code>labs/data/windows.jsonl</code> পড়ে একই tree বানান।</li></ol>`)}
${oops([
  ['Alert শুধু “detected”, block নয়', 'Malware চলতে থাকে', 'Policy-তে prevention mode যাচাই'],
  ['<code>C:\\Temp\\*</code> পুরো folder exclusion', 'Attacker সেখানেই রাখে', 'Hash বা সই দিয়ে ছোট ছাড়'],
  ['Agent offline alert নেই', 'Attacker আগে EDR মারে', '২৪ ঘণ্টা চুপ থাকলে ticket']
])}`, iv: [
  ['Antivirus আর EDR-এর পার্থক্য?', 'AV মূলত file চেনে ও আটকায়। EDR আচরণ লিখে রাখে, process tree দেখায়, পেছনে গিয়ে খোঁজা যায়, আর দূর থেকে isolate/kill করা যায়।'],
  ['<code>winword.exe</code> → <code>powershell.exe -enc</code> দেখলেন। কী করবেন?', 'Base64 decode (UTF-16LE), file-টা কোথা থেকে এলো, পরের child process, network ও persistence দেখা, host isolate, একই email/hash আর কোথায় খোঁজা, user-এর credential সামলানো।'],
  ['LOLBin কী, কীভাবে ধরবেন?', 'OS-এর নিজের বৈধ program-এর অপব্যবহার। File দেখে নয়, parent, argument আর network আচরণ দেখে।'],
  ['EDR coverage কীভাবে নিশ্চিত করবেন?', 'একাধিক উৎসের (AD, NAC, cloud API) তালিকার সাথে মেলানো, চুপ থাকা agent-এ alert, নতুন image-এ আগে থেকেই বসানো, আর যেখানে বসে না সেখানে network control।'],
  ['LSASS-এ কোনো process হাত দিলে কেন চিন্তার?', 'সেখানে login করা user-দের credential থাকে। Sysmon 10-এ অচেনা process মানে credential dumping-এর সন্দেহ। কিছু security tool-ও করে, তাই সই আর path দেখুন।']
]});
})();
