HB.ch({ id: 'defense-in-depth', part: 3, title: 'স্তরে স্তরে রক্ষা ও Zero Trust', en: 'Defense in depth, segmentation, Zero Trust', min: 12,
goals: ['Defense in depth-এর যুক্তি বোঝাতে', 'Network segmentation আঁকতে', 'Zero Trust-এর তিনটা নীতি বলতে'],
body: `
<p>পুরনো দুর্গের কথা ভাবুন: পরিখা, উঁচু দেয়াল, পাহারাদার, ভেতরে তালা দেওয়া কোষাগার। একটা ভাঙলেও পরেরটা আছে। এটাই <b>defense in depth</b>: <b>কোনো একটা দেয়ালের ওপর সব ভরসা নয়।</b></p>
${flow([['মানুষ', 'প্রশিক্ষণ, নীতি', 'info'], ['সীমানা', 'Firewall, WAF, email filter', 'info'], ['Network', 'Segmentation, IDS', 'info'], ['যন্ত্র', 'EDR, patch, hardening', 'info'], ['Application', 'নিরাপদ code, MFA', 'info'], ['Data', 'Encryption, backup', 'good']], { cap: 'বাইরে থেকে ভেতরে ছয় স্তর। কেন্দ্রে আছে data।' })}
<h2>তিন রকম নিয়ন্ত্রণ (control)</h2>
${tbl(['ধরন', 'কাজ', 'বাসার উদাহরণ', 'IT উদাহরণ'], [
  ['<b>Preventive</b>', 'ঠেকায়', 'তালা', 'Firewall, MFA'],
  ['<b>Detective</b>', 'ধরে', 'CCTV', 'IDS, SIEM, EDR'],
  ['<b>Corrective</b>', 'সারায়', 'Insurance, মিস্ত্রি', 'Backup restore, patch']])}
${tip('', 'শুধু ঠেকানোতে সব টাকা খরচ করবেন না। ধরে নিন একদিন কেউ ঢুকবেই (<b>assume breach</b>)। তখন প্রশ্ন হবে: কত দ্রুত টের পাবেন?')}
<h2>Segmentation: জাহাজের কামরা</h2>
<p>জাহাজের নিচটা আলাদা আলাদা কামরায় ভাগ করা থাকে। একটায় পানি ঢুকলে দরজা বন্ধ, জাহাজ ডোবে না। Network-ও এভাবে ভাগ করতে হয়।</p>
${graph({ h: 330, zones: [[10, 15, 130, 300, 'Internet', 'bad'], [175, 15, 155, 300, 'DMZ', ''], [365, 15, 165, 140, 'Application', 'good'], [365, 175, 165, 140, 'Office PC', ''], [565, 15, 145, 300, 'Data', 'good']], nodes: {
  i: [75, 165, 'User', 'neu', 'round'], w: [252, 100, 'WAF +\nweb server', 'info'], a: [447, 95, 'App server', 'info'], o: [447, 255, 'কর্মীর PC', 'neu'], d: [637, 95, 'Database', 'good'], b: [637, 255, 'Backup', 'good'] },
  edges: [['i', 'w', '443'], ['w', 'a', '', 'good'], ['a', 'd', '', 'good'], ['o', 'b', '✗ বন্ধ', 'bad']], cap: 'প্রতিটা সীমানায় firewall। যেটুকু দরকার শুধু সেটুকু খোলা। DMZ হলো বাইরের মানুষের বৈঠকখানা।' })}
<h2>Zero Trust: “ভেতরের লোক” বলে ছাড় নেই</h2>
<p>পুরনো ভাবনা: অফিসের network-এ ঢুকলেই বিশ্বাসী। সমস্যা হলো attacker একবার ঢুকলে সে-ও “বিশ্বাসী” হয়ে যায়। <b>Zero Trust</b> বলে: <b>কখনো এমনি বিশ্বাস নয়, সবসময় যাচাই।</b></p>
<ul><li><b>Verify explicitly:</b> প্রতিবার দেখুন কে, কোন যন্ত্র থেকে, কোথা থেকে।</li><li><b>Least privilege:</b> যতটুকু দরকার, যতক্ষণ দরকার।</li><li><b>Assume breach:</b> ধরে নিন কেউ ভেতরে আছে, তাই ক্ষতির সীমা ছোট রাখুন।</li></ul>
${graph({ h: 230, nodes: {
  u: [85, 60, 'User', 'neu', 'round'], dv: [85, 165, 'যন্ত্র', 'neu', 'round'], p: [330, 112, 'যাচাই: MFA? যন্ত্র সুস্থ?\nজায়গা স্বাভাবিক?', 'warn'], a: [610, 45, 'শুধু এই app', 'good'], x: [610, 112, 'আরও প্রমাণ চাই', 'info'], n: [610, 180, 'না', 'bad'] },
  edges: [['u', 'p'], ['dv', 'p'], ['p', 'a', 'সব ঠিক', 'good'], ['p', 'x', 'সন্দেহ'], ['p', 'n', 'ঝুঁকি', 'bad']], cap: 'প্রতিটা অনুরোধে সিদ্ধান্ত, একবার নয়' })}
<p><b>VPN বনাম ZTNA:</b> VPN আপনাকে পুরো network-এ ঢুকিয়ে দেয় (বাড়ির চাবি)। ZTNA শুধু একটা নির্দিষ্ট app-এ ঢোকায় (একটা ঘরের চাবি)।</p>
${pro('', 'Zero Trust কোনো product নয় যা কেনা যায়, এটা একটা নকশার ধরন। শুরু করুন পরিচয় দিয়ে: সবার MFA, তারপর admin account, তারপর সবচেয়ে দামি app-টা। একসাথে সব করতে গেলে কিছুই হয় না।')}`,
sum: ['একটা দেয়াল ভাঙবেই, তাই অনেক স্তর', 'Prevent, detect, correct: তিনটাই লাগে', 'Segmentation ক্ষতিকে এক কামরায় আটকে রাখে', 'Zero Trust = কখনো এমনি বিশ্বাস নয়, সবসময় যাচাই'],
quiz: [
  { q: 'CCTV কোন ধরনের control?', o: ['Preventive', 'Detective', 'Corrective'], a: 1, why: 'মূল কাজ ধরা বা দেখা। চোর ভয় পেলে সেটা বাড়তি লাভ।' },
  { q: 'Database কোন zone-এ থাকা উচিত?', o: ['DMZ', 'সবচেয়ে ভেতরে, শুধু app server থেকে পৌঁছানো যায়', 'Internet-এ সরাসরি'], a: 1, why: 'দামি জিনিস সবচেয়ে ভেতরে।' },
  { q: 'Zero Trust অনুযায়ী অফিসের ভেতরের user?', o: ['এমনিতেই বিশ্বাসী', 'তাকেও প্রতিবার যাচাই', 'তাকে block'], a: 1, why: 'অবস্থান বিশ্বাসের প্রমাণ নয়।' }] });

HB.ch({ id: 'firewall', part: 3, title: 'Firewall', en: 'Firewall rules & events', min: 12,
goals: ['Firewall rule পড়তে আর ভুল ধরতে', 'Allow, deny আর drop-এর পার্থক্য বলতে', 'Firewall dashboard থেকে দরকারি জিনিস বের করতে'],
body: `
<p><b>Firewall</b> হলো গেটের দারোয়ান। তার হাতে একটা তালিকা: কে ঢুকতে পারবে, কে পারবে না। সে প্রতিটা packet দেখে তালিকার সাথে মেলায়।</p>
<h2>Rule পড়া</h2>
${tbl(['#', 'Source', 'Destination', 'Port', 'Action', 'মানে'], [
  ['১', 'Any', 'Web server', '443', '✅ Allow', 'সবাই website দেখতে পারবে'],
  ['২', 'IT subnet', 'সব server', '22', '✅ Allow', 'শুধু IT SSH করতে পারবে'],
  ['৩', 'App server', 'Database', '3306', '✅ Allow', 'শুধু app database-এ যাবে'],
  ['৪', 'Any', 'Any', 'Any', '⛔ Deny', 'বাকি সব বন্ধ']], 'উপর থেকে নিচে পড়া হয়। যেটা প্রথম মেলে, সেটাই চলে। শেষ লাইনের নাম default deny।')}
${warn('ক্রম ভুল হলে সব শেষ', '৪ নম্বর rule-টা সবার উপরে থাকলে website-ও বন্ধ। আর উপরে <code>Any → Any Allow</code> থাকলে নিচের কোনো rule-এর আর দাম নেই। অধিকাংশ firewall দুর্ঘটনা hacking নয়, ভুল rule।')}
<h2>সিদ্ধান্তের ধরন</h2>
<ul><li><b>Allow / Accept:</b> ঢুকতে দাও।</li><li><b>Deny / Reject:</b> না করো, আর জানিয়ে দাও।</li><li><b>Drop:</b> চুপচাপ ফেলে দাও। ওপাশের লোক বুঝতেই পারে না কেউ আছে কি না, তাই scanner-এর সময় নষ্ট হয়।</li></ul>
<h2>Firewall-এর প্রজন্ম</h2>
${tbl(['ধরন', 'কী দেখে', 'তুলনা'], [
  ['<b>Packet filter</b>', 'IP আর port', 'খামের ঠিকানা দেখে'],
  ['<b>Stateful</b>', 'কথোপকথনটা কে শুরু করেছে, তাও মনে রাখে', '“আপনি ভেতর থেকে ডেকেছিলেন? তাহলে আসুন”'],
  ['<b>NGFW</b> (Next-Generation)', 'কোন app, কোন user, ভেতরে কী আছে; IPS-ও থাকে', 'খাম খুলে চিঠি পড়ে']])}
<h2>Dashboard-এ কী দেখবেন</h2>
${xdr('Firewall পাতা', '<ul><li><b>Total / Blocked events:</b> Blocked বেশি মানেই বিপদ নয়, দারোয়ান কাজ করছে। হঠাৎ <i>বদল</i> হলে দেখুন।</li><li><b>Blocked unique sources:</b> এক IP বারবার (একজন জেদি) নাকি হাজার IP একবার করে (botnet)?</li><li><b>Top destination IP:</b> আপনার কোন server সবচেয়ে বেশি নিশানায়?</li><li><b>Allowed + High severity:</b> সবচেয়ে জরুরি! সন্দেহজনক জিনিস কিন্তু <b>ঢুকতে দেওয়া হয়েছে</b>।</li></ul>')}
<p>একটা কাজের কৌশল: blocked তালিকার উপরের IP নিয়ে <b>allowed</b> তালিকায় খুঁজুন। যে ৫০০ বার আটকেছে, সে কি কখনো অন্য port-এ ঢুকেও গেছে?</p>
<h2>সাধারণ ভুল</h2>
<ul><li>“সাময়িক” <code>Any-Any</code> rule যা তিন বছর ধরে আছে।</li><li>RDP বা database সরাসরি internet-এ।</li><li>বাইরে যাওয়ার (outbound) কোনো নিয়ম নেই।</li><li>কেন rule-টা আছে কেউ জানে না, কারণ লেখা নেই।</li></ul>
${pro('', 'প্রতিটা rule-এ চারটা জিনিস লিখুন: মালিক, কারণ, ticket নম্বর, মেয়াদ। প্রতি তিন-ছয় মাসে দেখুন কোন rule-এর hit count শূন্য, সেগুলো সরান। Firewall-এর firmware-ও patch করতে ভুলবেন না, সীমানার যন্ত্র নিজেই এখন attacker-এর প্রিয় লক্ষ্য।')}`,
sum: ['Rule উপর থেকে নিচে, প্রথম মিলটাই চলে', 'শেষে সবসময় default deny', 'Blocked ভালো খবর, “allowed + high” খারাপ খবর', 'Outbound-ও নিয়ন্ত্রণ করুন'],
quiz: [
  { q: 'Rule ১: Any→Any Allow। Rule ২: অচেনা IP→Server Deny। অচেনা IP এলে?', o: ['আটকাবে', 'ঢুকে যাবে', 'Error দেখাবে'], a: 1, why: 'প্রথম মিলটাই চলে, আর rule ১ সবার সাথে মেলে।' },
  { q: 'কোনটা আগে দেখবেন?', o: ['১০,০০০ blocked scan', '৩টা allowed কিন্তু critical threat', '৫০টা blocked ping'], a: 1, why: 'Allowed মানে জিনিসটা ভেতরে ঢুকেছে।' },
  { q: 'Stateful firewall বাড়তি কী করে?', o: ['কথোপকথন কে শুরু করেছে মনে রাখে', 'Password বদলায়', 'Backup নেয়'], a: 0, why: 'তাই ভেতর থেকে শুরু করা যোগাযোগের উত্তর আলাদা rule ছাড়াই আসতে পারে।' }] });

HB.ch({ id: 'ids-ips', part: 3, title: 'IDS, IPS ও Network Detection', en: 'IDS / IPS / NDR', min: 11,
goals: ['IDS আর IPS-এর পার্থক্য বলতে', 'Signature আর anomaly detection তুলনা করতে', 'একটা IDS rule-এর অংশ চিনতে'],
body: `
<p>Firewall দেখে <i>কে</i> আসছে। <b>IDS</b> দেখে তারা <i>কী করছে</i>।</p>
${tbl(['', 'IDS (Intrusion Detection)', 'IPS (Intrusion Prevention)'], [
  ['কাজ', 'দেখে আর জানায়', 'দেখে আর <b>আটকায়</b>'],
  ['তুলনা', 'CCTV + alarm', 'Bodyguard'],
  ['কোথায় বসে', 'Traffic-এর একটা copy দেখে', 'Traffic-এর পথের মাঝখানে'],
  ['ভুল করলে', 'একটা বাড়তি alert', 'ভালো মানুষের কাজ বন্ধ']])}
${graph({ h: 210, nodes: {
  i: [70, 65, 'Internet', 'bad', 'round'], f: [230, 65, 'Firewall', 'info'], p: [390, 65, 'IPS\n(পথের মাঝে)', 'warn'], s: [620, 65, 'Server', 'good'], d: [500, 165, 'IDS (copy দেখে)', 'info'], a: [230, 165, 'Alert → SOC', 'warn'] },
  edges: [['i', 'f'], ['f', 'p'], ['p', 's'], ['p', 'd', 'copy', 'dash'], ['d', 'a']], cap: 'IPS নষ্ট হলে traffic থামতে পারে, IDS নষ্ট হলে শুধু চোখ বন্ধ হয়' })}
<h2>ধরার দুই পদ্ধতি</h2>
<ul><li><b>Signature-based:</b> চেনা চোরের ছবি মিলিয়ে দেখা। নির্ভুল, কিন্তু নতুন চোর চেনে না।</li><li><b>Anomaly / behavior-based:</b> আগে “স্বাভাবিক” শেখে, তারপর অস্বাভাবিক হলে জানায়। নতুন আক্রমণ ধরে, কিন্তু ভুল alert বেশি।</li></ul>
<h2>একটা rule দেখি</h2>
<p>Suricata বা Snort নামের জনপ্রিয় IDS-এ rule দেখতে এরকম:</p>
<pre><code>alert tcp $EXTERNAL_NET any -> $HOME_NET 22 (
  msg:"বাইরে থেকে অনেক SSH চেষ্টা";
  flags:S; threshold: type both, track by_src, count 10, seconds 60;
  sid:1000001; rev:1;)</code></pre>
${tbl(['অংশ', 'মানে'], [
  ['<code>alert tcp</code>', 'TCP traffic-এ মিললে জানাও'],
  ['<code>$EXTERNAL_NET any → $HOME_NET 22</code>', 'বাইরে থেকে আমাদের port 22-তে'],
  ['<code>flags:S</code>', 'নতুন connection শুরুর SYN packet'],
  ['<code>count 10, seconds 60</code>', 'এক IP থেকে ৬০ সেকেন্ডে ১০ বার হলে'],
  ['<code>sid</code>', 'Rule-এর নিজস্ব নম্বর, এটা দিয়ে খুঁজে মানে বের করা যায়']])}
<h2>Encrypted traffic: অন্ধকার ঘর</h2>
<p>এখন প্রায় সব traffic encrypted, তাই ভেতরের লেখা দেখা যায় না। তবু অনেক কিছু বোঝা যায়: কোথায় যাচ্ছে, কত বড়, কত ঘন ঘন, certificate কেমন। খাম না খুলেও ডাকপিয়ন জানে কে কাকে কতগুলো চিঠি লেখে। এই তথ্যের নাম <b>metadata</b>।</p>
<p>এসব মিলিয়ে network দেখার আধুনিক ব্যবস্থাকে বলে <b>NDR</b> (Network Detection and Response)।</p>
${xdr('Network Detection', 'এখানে সাধারণত আলাদা পাতা থাকে: Remote Admin, Brute Force, Lateral Movement, Threat Intel, C&C, Data Exfiltration, OT/IoT। সবগুলোই মূলত <b>একই network traffic-কে আলাদা আলাদা চশমা দিয়ে দেখা</b>। প্রতিটার নিচে থাকে flow log: কে, কাকে, কখন, কোন protocol।')}
${warn('খালি পাতা মানেই নিরাপদ নয়', '“No data available” দেখলে দুটো সম্ভাবনা: সত্যিই কিছু হয়নি, অথবা <b>sensor-ই data পাঠাচ্ছে না</b>। আগে দ্বিতীয়টা যাচাই করুন। বন্ধ CCTV-তেও চোর দেখা যায় না।')}`,
sum: ['IDS জানায়, IPS আটকায়', 'Signature চেনা জিনিস ধরে, anomaly নতুন জিনিস ধরে', 'Encrypted হলেও metadata অনেক কিছু বলে', 'Data নেই ≠ আক্রমণ নেই'],
quiz: [
  { q: 'IPS-এর ভুল alert বেশি ক্ষতিকর কেন?', o: ['দাম বেশি', 'সে বৈধ traffic-ও আটকে দেয়', 'বেশি বিদ্যুৎ খায়'], a: 1, why: 'তাই নতুন rule আগে detect-only-তে চালিয়ে দেখা হয়।' },
  { q: 'একদম নতুন ধরনের আক্রমণ কে ধরতে পারে?', o: ['Signature-based', 'Anomaly-based', 'কোনোটাই কখনো না'], a: 1, why: 'স্বাভাবিকের বাইরে গেলেই জানায়, চেনা হতে হয় না।' },
  { q: 'Network dashboard একদম খালি। প্রথমে কী করবেন?', o: ['খুশি হবেন', 'Sensor data পাঠাচ্ছে কি না দেখবেন', 'Dashboard মুছবেন'], a: 1, why: 'Data-র অনুপস্থিতি নিজেই একটা সমস্যা হতে পারে।' }] });

HB.ch({ id: 'waf', part: 3, title: 'WAF: Website-এর দেহরক্ষী', en: 'Web Application Firewall', min: 10,
goals: ['WAF আর সাধারণ firewall আলাদা করতে', 'একটা WAF alert পড়তে', 'False positive সামলাতে'],
body: `
<p>সাধারণ firewall দেখে port 443 খোলা কি না। খোলা, তাই সবাই ঢোকে, attacker-ও। <b>WAF</b> (Web Application Firewall) ভেতরের লেখাটা পড়ে: “এই লোক search-এর ঘরে SQL লিখছে কেন?”</p>
${graph({ h: 200, nodes: {
  u: [90, 55, 'সাধারণ user', 'neu', 'round'], a: [90, 145, 'Attacker', 'bad', 'round'], w: [340, 100, 'WAF\nHTTP পড়ে', 'warn'], s: [610, 55, 'Website', 'good'], x: [610, 145, '403 Blocked', 'bad'] },
  edges: [['u', 'w', '?q=shoes', 'good'], ['a', 'w', "?q=' OR 1=1", 'bad'], ['w', 's', 'ঠিক আছে', 'good'], ['w', 'x', 'আটকাও', 'bad']] })}
${tbl(['', 'Network Firewall', 'WAF'], [['কী দেখে', 'IP, port', 'URL, form, header, cookie'], ['OSI স্তর', '৩-৪', '৭ (application)'], ['কী আটকায়', 'ভুল port-এ ঢোকা', 'SQLi, XSS, bot, path traversal'], ['কোথায়', 'Network-এর সীমানায়', 'Website-এর ঠিক সামনে']])}
<h2>HTTP-র প্রাথমিক পাঠ</h2>
<pre><code>POST /login HTTP/1.1            ← Method আর URI
Host: shop.example              ← কোন site
User-Agent: Mozilla/5.0 ...     ← কোন browser (মিথ্যাও হতে পারে)
Cookie: session=ab12...         ← login-এর চিহ্ন

username=rina&password=***      ← Body</code></pre>
${tbl(['Method', 'কাজ'], [['<b>GET</b>', 'পড়া বা দেখা'], ['<b>POST</b>', 'নতুন কিছু পাঠানো'], ['<b>PUT / PATCH</b>', 'বদলানো'], ['<b>DELETE</b>', 'মোছা']])}
${tbl(['Status', 'মানে', 'তদন্তে'], [['<b>200</b>', 'সফল', 'আক্রমণের পর ২০০ এলে চিন্তার'], ['<b>301/302</b>', 'অন্য জায়গায় যাও', 'Login সফল হলে প্রায়ই আসে'], ['<b>401/403</b>', 'পরিচয় দাও / অনুমতি নেই', 'আটকেছে'], ['<b>404</b>', 'নেই', 'একসাথে অনেক ৪০৪ = কেউ খুঁজে বেড়াচ্ছে'], ['<b>500</b>', 'Server-এ ভুল', 'আক্রমণে server হোঁচট খেয়ে থাকতে পারে']])}
<h2>Alert বিচার</h2>
<pre><code>Time: 14:03   Source: 198.51.100.24   Action: Blocked   Severity: High
Attack type: SQL Injection   Rule: 942100
Method: GET  URI: /search?q=1' UNION SELECT username,password FROM users--</code></pre>
<p>ধাপে ধাপে: <b>(১)</b> Action কী? Blocked, ভালো। <b>(২)</b> সত্যিই আক্রমণ? <code>UNION SELECT</code> থেকে বোঝা যায়, হ্যাঁ। <b>(৩)</b> একই IP আর কী করেছে? Allowed কিছু আছে? <b>(৪)</b> <code>/search</code> পাতায় আসলেই দুর্বলতা আছে? Developer-কে জানান, কারণ WAF একদিন ফসকাবে।</p>
<h2>False positive</h2>
<p>একজন শিক্ষক তাঁর blog-এ লিখলেন “SELECT query শিখুন”, আর WAF তাঁকে block করে দিল। এটা <b>false positive</b>। সমাধান পুরো WAF বন্ধ করা নয়, <b>ওই একটা rule ওই একটা পাতার জন্য</b> শিথিল করা।</p>
${flow([['Detect mode', 'প্রথমে শুধু দেখুন, আটকাবেন না', 'info'], ['Log পড়ুন', 'কোন বৈধ কাজ ধরা পড়ছে', 'warn'], ['Tune', 'ছোট ছোট ব্যতিক্রম দিন', 'info'], ['Block mode', 'এবার আটকান', 'good']])}
${pro('', 'WAF হলো ব্যান্ডেজ, চিকিৎসা নয়। নতুন দুর্বলতা বেরোলে patch আসার আগে WAF দিয়ে কয়েক দিন সামলানো যায়, একে বলে <b>virtual patching</b>। কিন্তু code ঠিক করার কাজটা বাদ দেবেন না। আর দেখুন কেউ WAF এড়িয়ে সরাসরি server-এর আসল IP-তে যেতে পারে কি না।')}`,
sum: ['WAF HTTP-র ভেতরের লেখা পড়ে', 'Status code দেখে আক্রমণ সফল কি না আন্দাজ করা যায়', 'আগে detect mode, তারপর block mode', 'WAF সময় কিনে দেয়, code ঠিক করার বিকল্প নয়'],
quiz: [
  { q: 'একটা IP থেকে এক মিনিটে ৮০০টা ৪০৪। কী হচ্ছে?', o: ['Website জনপ্রিয়', 'কেউ লুকানো পাতা খুঁজছে', 'User পথ হারিয়েছে'], a: 1, why: 'Scanner নাম ধরে ধরে পাতা খোঁজে, বেশির ভাগই নেই।' },
  { q: 'WAF বৈধ user-কে আটকাচ্ছে। কী করবেন?', o: ['WAF বন্ধ', 'নির্দিষ্ট rule-টা নির্দিষ্ট পাতার জন্য tune', 'User-কে দোষ দেওয়া'], a: 1, why: 'যত ছোট ব্যতিক্রম, তত কম ঝুঁকি।' },
  { q: 'WAF কোন স্তরে কাজ করে?', o: ['Layer 3', 'Layer 7', 'Layer 1'], a: 1, why: 'Application স্তর, অর্থাৎ HTTP-র বিষয়বস্তু।' }] });

HB.ch({ id: 'edr', part: 3, title: 'EDR, Agent ও Sysmon', en: 'Endpoint Detection and Response', min: 13,
goals: ['Antivirus আর EDR-এর পার্থক্য বলতে', 'Agent কী আর disconnected হলে কী করবেন, জানতে', 'একটা process tree পড়তে'],
body: `
<p><b>Endpoint</b> মানে শেষ মাথার যন্ত্র: laptop, server, phone। কাজ হয় এখানে, তাই আক্রমণও এখানেই শেষ হয়।</p>
${tbl(['', 'Antivirus (AV)', 'EDR'], [['তুলনা', 'গেটে চেনা চোরের ছবি', 'পুরো ঘরে CCTV + নিরাপত্তাকর্মী'], ['কী দেখে', 'File খারাপ কি না', 'কী কী <b>ঘটছে</b>: process, file, network, registry'], ['File ছাড়া আক্রমণ', 'প্রায়ই মিস করে', 'আচরণ দেখে ধরতে পারে'], ['পরে তদন্ত', 'তথ্য কম', 'পেছনে ফিরে দেখা যায়'], ['ব্যবস্থা', 'File quarantine', 'Process বন্ধ, যন্ত্র isolate, rollback']])}
<h2>Agent কী</h2>
<p><b>Agent</b> (বা sensor) হলো যন্ত্রে বসানো ছোট program, যে সব দেখে কেন্দ্রে খবর পাঠায়। আপনার পাঠানো সংবাদদাতা।</p>
${graph({ h: 200, nodes: {
  a: [95, 40, 'Laptop + agent', 'good'], b: [95, 100, 'Server + agent', 'good'], c: [95, 160, 'Server: agent নেই', 'bad'], m: [380, 100, 'কেন্দ্রীয় manager', 'info'], s: [620, 100, 'SOC dashboard', 'info'] },
  edges: [['a', 'm', 'telemetry', 'good'], ['b', 'm', '', 'good'], ['c', 'm', '✗ অন্ধ', 'bad'], ['m', 's']], cap: 'যেখানে agent নেই, সেখানে আপনি অন্ধ' })}
${xdr('Agents পাতা', '<ul><li><b>Active:</b> খবর আসছে।</li><li><b>Disconnected:</b> খবর নেই। যন্ত্র বন্ধ? Network সমস্যা? নাকি attacker agent থামিয়ে দিয়েছে? গুরুত্বপূর্ণ server হলে একই দিনে দেখুন।</li><li>প্রশ্ন করুন: মোট যন্ত্র কয়টা, agent কয়টায়? এই ফাঁকটাই <b>coverage gap</b>।</li></ul>')}
<h2>Sysmon ও Event ID</h2>
<p><b>Sysmon</b> Microsoft-এর বিনামূল্যের tool, যা Windows-এ কী ঘটছে তার বিস্তারিত log রাখে।</p>
${tbl(['Event ID', 'কী ঘটেছে', 'কেন দরকার'], [
  ['<b>1</b>', 'Process চালু হয়েছে', 'কে কাকে চালাল, কোন command-এ। সবচেয়ে কাজের'],
  ['<b>3</b>', 'Network connection', 'কোন program বাইরে গেল'],
  ['<b>11</b>', 'File তৈরি', 'নতুন .exe কোথায় এল'],
  ['<b>13</b>', 'Registry বদল', 'Persistence ধরা'],
  ['<b>22</b>', 'DNS query', 'কোন program কোন domain খুঁজল']])}
<p>“Sysmon - Event 1” alert মানে একটা process চালু হয়েছে যা কোনো rule-এর সাথে মিলেছে। নিজে এটা খারাপ নয়, <b>কোন</b> process সেটাই প্রশ্ন।</p>
<p>Windows-এর নিজের log-এও কয়েকটা নম্বর মনে রাখুন: <b>4624</b> = সফল login, <b>4625</b> = ব্যর্থ login, <b>4720</b> = নতুন user তৈরি, <b>1102</b> = audit log মুছে ফেলা (খুব সন্দেহজনক!)।</p>
<h2>Process tree পড়া</h2>
<pre><code>explorer.exe                     user-এর desktop
└─ OUTLOOK.EXE                   email খুলেছে
   └─ WINWORD.EXE  invoice.docm  attachment খুলেছে
      └─ powershell.exe -enc …   🔴 Word কেন PowerShell চালাবে?
         └─ rundll32.exe → 203.0.113.77:443   🔴 বাইরে যোগাযোগ</code></pre>
<p>গল্পটা নিজেই বলছে: email → Word → PowerShell → C2। মূল (root) থেকে পড়ুন, আর যেখানে সম্পর্কটা অস্বাভাবিক হয়, সেখানেই থামুন।</p>
<h2>ব্যবস্থা (response)</h2>
${flow([['Alert', 'সন্দেহজনক আচরণ', 'warn'], ['Kill', 'Process বন্ধ', 'bad'], ['Quarantine', 'File আলাদা বাক্সে', 'bad'], ['Isolate', 'Network থেকে বিচ্ছিন্ন, শুধু EDR-এর সাথে যুক্ত', 'info'], ['Remediate', 'পরিষ্কার, দরকারে নতুন OS', 'good']])}
<p>Dashboard-এ <b>Mitigated</b> মানে tool নিজে ব্যবস্থা নিয়েছে। <b>Unresolved</b> মানে কোনো মানুষ এখনো শেষ সিদ্ধান্ত দেয়নি। Mitigated হলেও জিজ্ঞেস করুন: এটা <b>এল কীভাবে?</b></p>
<p><b>MDR</b> মানে EDR-ই, কিন্তু ২৪ ঘণ্টা দেখার কাজটা বাইরের বিশেষজ্ঞ দল করে দেয়।</p>`,
sum: ['AV চেনা file খোঁজে, EDR আচরণ দেখে', 'Agent নেই মানে সেখানে আপনি অন্ধ', 'Process tree একটা গল্প, মূল থেকে পড়ুন', 'Mitigated হলেও কীভাবে এল তা খুঁজুন'],
quiz: [
  { q: 'গুরুত্বপূর্ণ server-এর agent হঠাৎ Disconnected। কী ভাববেন?', o: ['কিছু না', 'যন্ত্র বন্ধ, network সমস্যা বা কেউ থামিয়েছে, দেখতে হবে', 'Agent দরকার নেই'], a: 1, why: 'Attacker-রা প্রায়ই আগে পাহারাদারকে সরায় (Defense Impairment)।' },
  { q: 'আক্রান্ত laptop-এ isolation দিলে কী হয়?', o: ['Laptop format হয়', 'অন্য সব network বন্ধ, শুধু তদন্তের সংযোগ থাকে', 'User account মুছে যায়'], a: 1, why: 'ছড়ানো থামে, কিন্তু প্রমাণ থেকে যায়।' },
  { q: 'Windows Event 1102 কেন ভয়ের?', o: ['Login ব্যর্থ', 'Audit log মুছে ফেলা হয়েছে', 'Disk ভর্তি'], a: 1, why: 'কেউ নিজের পায়ের ছাপ মুছছে বলে সন্দেহ হয়।' }] });

HB.ch({ id: 'active-directory', part: 3, title: 'Active Directory ও Identity নিরাপত্তা', en: 'AD, domain admins, inactive accounts', min: 14,
goals: ['Active Directory কী তা সহজে বোঝাতে', 'Domain Admin কেন কম থাকা উচিত, বলতে', 'Inactive আর “never expires” account-এর ঝুঁকি ধরতে'],
body: `
<p>৫০০ কর্মীর অফিসে কে কে আছে, কার password কী, কে কোন folder খুলতে পারে: এই সব এক খাতায় রাখে <b>Active Directory (AD)</b>। Microsoft-এর তৈরি, বেশির ভাগ বড় অফিসে আছে।</p>
<p>যে server-এ এই খাতা থাকে তার নাম <b>Domain Controller (DC)</b>। এই খাতা যার হাতে, পুরো অফিস তার হাতে।</p>
${graph({ h: 300, nodes: {
  f: [360, 35, 'Forest: পুরো কোম্পানি', 'neu'], d: [360, 105, 'Domain: corp.example', 'info'], o1: [150, 180, 'OU: HR', 'info'], o2: [360, 180, 'OU: IT', 'info'], o3: [570, 180, 'OU: Servers', 'info'],
  u1: [150, 255, 'রিনা', 'neu', 'round'], u2: [360, 255, 'করিম (Domain Admin)', 'bad', 'round'], u3: [570, 255, 'WEB01', 'neu', 'round'] },
  edges: [['f', 'd'], ['d', 'o1'], ['d', 'o2'], ['d', 'o3'], ['o1', 'u1'], ['o2', 'u2'], ['o3', 'u3']], cap: 'OU (Organizational Unit) হলো আলমারির তাক: মানুষ আর যন্ত্র গুছিয়ে রাখার জায়গা' })}
<h2>ঠিকানা পড়া: Distinguished Name</h2>
<pre><code>CN=Karim,OU=IT,DC=corp,DC=example</code></pre>
<p>ডান থেকে পড়ুন: <code>corp.example</code> domain → IT তাক → Karim। CN = Common Name, OU = তাক, DC এখানে Domain Component (Domain Controller নয়)।</p>
<h2>ক্ষমতার সিঁড়ি</h2>
${tbl(['Group', 'ক্ষমতা', 'কয়জন থাকা উচিত'], [
  ['<b>Enterprise Admins</b>', 'পুরো forest, সব domain', 'সাধারণত ০। দরকারের সময় যোগ, কাজ শেষে বাদ'],
  ['<b>Domain Admins</b>', 'একটা domain-এর সব যন্ত্র ও user', 'খুব কম, হাতে গোনা'],
  ['<b>Local admin</b>', 'শুধু একটা যন্ত্র', 'দরকার ছাড়া নয়'],
  ['<b>Domain Users</b>', 'সাধারণ কাজ', 'সবাই']])}
${ex('', 'Domain Admin হলো পুরো building-এর master key। ৫ জনের কাছে থাকলে ৫টা হারানোর সুযোগ, ৫০ জনের কাছে থাকলে ৫০টা। আর master key পকেটে নিয়ে কেউ বাজারে যায় না, মানে <b>admin account দিয়ে email পড়বেন না</b>।')}
<h2>Dashboard-এর পাঁচটা সংখ্যা</h2>
${xdr('Identities Access', 'এই পাতায় সাধারণত পাঁচটা সংখ্যা থাকে। সংখ্যাটা কত তার চেয়ে জরুরি প্রশ্ন: <b>গত সপ্তাহের চেয়ে বদলেছে কি?</b>')}
${tbl(['সংখ্যা', 'কেন ঝুঁকি', 'কী করবেন'], [
  ['<b>Domain Admins</b>', 'একটা হারালেই সব শেষ', 'প্রত্যেকের কারণ জিজ্ঞেস করুন। হঠাৎ বাড়লে সাথে সাথে দেখুন'],
  ['<b>Enterprise Admins</b>', 'আরও বেশি ক্ষমতা', 'শূন্যের কাছে রাখুন'],
  ['<b>Inactive accounts</b>', 'মালিক নেই, তাই চুরি হলে কেউ টের পায় না', 'Disable করুন, কিছুদিন পর মুছুন'],
  ['<b>Inactive 90+ days</b>', 'সম্ভবত চাকরি ছেড়েছে', 'HR-এর তালিকার সাথে মেলান'],
  ['<b>Password never expires</b>', 'একবার চুরি হলে বছরের পর বছর চলে', 'Service account হলে gMSA, মানুষ হলে এই setting তুলুন ও MFA দিন']])}
${warn('আগে disable, পরে delete', 'মুছে ফেললে ফেরানো কঠিন, আর হতে পারে কোনো পুরনো software সেই account দিয়ে চলছিল। আগে disable করে ৩০ দিন দেখুন কেউ চিৎকার করে কি না।')}
<h2>AD-র ওপর চেনা আক্রমণ</h2>
<p>নামগুলো alert-এ দেখবেন, তাই ধারণাটুকু রাখুন:</p>
${tbl(['নাম', 'সহজ ধারণা', 'প্রতিরোধ'], [
  ['<b>Pass-the-Hash</b>', 'আসল password না জেনেও তার hash দিয়ে login', 'আলাদা admin account, LAPS, Credential Guard'],
  ['<b>Kerberoasting</b>', 'Service account-এর ticket নিয়ে ঘরে বসে password ভাঙা', 'Service account-এ খুব লম্বা password বা gMSA'],
  ['<b>Golden Ticket</b>', 'মূল চাবির ছাঁচ চুরি করে নিজেই পরিচয়পত্র বানানো', 'DC রক্ষা, krbtgt password দুইবার বদল'],
  ['<b>DCSync</b>', 'DC সেজে সবার password hash চাওয়া', 'কার replication অনুমতি আছে দেখুন']])}
<p><b>Kerberos</b> হলো AD-র login পদ্ধতি। মেলায় ঢোকার মতো: গেটে একবার পরিচয় দিয়ে হাতে band নিলেন, তারপর প্রতিটা ride-এ band দেখিয়ে ticket নেন।</p>
${pro('Tiering', 'Admin-দের তিন স্তরে ভাগ করুন: <b>Tier 0</b> (DC, পরিচয় ব্যবস্থা), <b>Tier 1</b> (server), <b>Tier 2</b> (কর্মীদের PC)। উপরের স্তরের account দিয়ে কখনো নিচের স্তরের যন্ত্রে login নয়। এই এক নিয়মই বেশির ভাগ lateral movement-এর পথ কেটে দেয়।')}`,
sum: ['AD = অফিসের পরিচয়ের খাতা, DC = খাতার ঘর', 'Domain Admin হাতে গোনা কয়েকজন', 'Inactive account আগে disable, পরে delete', 'Admin account দিয়ে email বা browsing নয়'],
quiz: [
  { q: 'Domain Admins ৩ থেকে হঠাৎ ৪ হলো, কেউ কিছু জানে না। কী করবেন?', o: ['পরের মাসে দেখবেন', 'সাথে সাথে তদন্ত', 'ভালো, লোক বেড়েছে'], a: 1, why: 'Attacker নিজেকে Domain Admin বানিয়ে থাকতে পারে।' },
  { q: '৯০ দিনের বেশি ব্যবহার হয়নি এমন account পেলেন। প্রথম কাজ?', o: ['সাথে সাথে delete', 'যাচাই করে disable', 'Password মনে করিয়ে দেওয়া'], a: 1, why: 'Disable ফেরানো যায়, delete ফেরানো কঠিন।' },
  { q: 'Domain Admin account দিয়ে email পড়া খারাপ কেন?', o: ['Email ধীর হয়', 'একটা phishing-এই পুরো domain হারাতে পারে', 'Storage লাগে'], a: 1, why: 'সবচেয়ে ক্ষমতাবান চাবি সবচেয়ে ঝুঁকির কাজে ব্যবহার হচ্ছে।' }] });

HB.ch({ id: 'database-security', part: 3, title: 'Database নিরাপত্তা', en: 'Database security & monitoring', min: 9,
goals: ['Database-এর প্রধান ঝুঁকি বলতে', 'সন্দেহজনক query চিনতে', 'মূল রক্ষাকবচগুলো জানতে'],
body: `
<p>Attacker-এর শেষ গন্তব্য প্রায়ই <b>database</b>। এখানেই থাকে customer, টাকা, স্বাস্থ্যের তথ্য। Bank-এর ভল্ট।</p>
<h2>কী কী ভুল হয়</h2>
<ul><li>Database port (3306, 5432, 1433, 27017) internet-এ খোলা।</li><li>Application <code>root</code> বা <code>sa</code> দিয়ে connect করে, অথচ তার লাগে শুধু পড়া-লেখা।</li><li>আসল data copy করে test server-এ রাখা, যেখানে পাহারা নেই।</li><li>Backup file encrypt ছাড়া পড়ে আছে।</li></ul>
<h2>কে কী করল: DAM</h2>
<p><b>DAM</b> (Database Activity Monitoring) ভল্টের ভেতরের CCTV। দেখে কোন user কোন table-এ কী করল।</p>
${tbl(['Action', 'মানে', 'কখন সন্দেহ'], [
  ['<code>SELECT</code>', 'পড়া', 'সাধারণত ১০ row, আজ ১০ লাখ'],
  ['<code>INSERT / UPDATE</code>', 'যোগ / বদল', 'মাঝরাতে বেতনের table বদল'],
  ['<code>DELETE / DROP</code>', 'মোছা', 'প্রায় সবসময়ই দেখা দরকার'],
  ['<code>GRANT</code>', 'অনুমতি দেওয়া', 'কেউ নিজেকে ক্ষমতা দিচ্ছে?']])}
${bars([['সাধারণ দিন', 120], ['আজ রাত ২:১০', 9800, 'একই user, customers table, এক query-তে']], { unit: ' হাজার row', cap: 'বানানো উদাহরণ: প্রশ্নটা “পড়েছে কি না” নয়, “এত কেন?”' })}
<h2>রক্ষাকবচ</h2>
${flow([['লুকান', 'Private network, শুধু app server থেকে', 'info'], ['কমান', 'প্রতি app-এর আলাদা user, কম অনুমতি', 'info'], ['আড়াল করুন', 'Encryption, masking', 'info'], ['দেখুন', 'Audit log বাইরে পাঠান', 'warn'], ['ফেরান', 'Backup + restore পরীক্ষা', 'good']])}
<ul><li><b>Masking:</b> পর্দায় <code>**** **** **** 4821</code> দেখানো।</li><li><b>Tokenization:</b> আসল card নম্বরের বদলে অর্থহীন একটা token রাখা, আসলটা আলাদা ভল্টে।</li><li><b>TDE:</b> পুরো database file disk-এ encrypt করা। Disk চুরি গেলে বাঁচায়, কিন্তু SQL injection থেকে বাঁচায় না, কারণ চালু database নিজেই খুলে দেয়।</li></ul>
${pro('', 'Log database server-এই রেখে দিলে attacker সেটাও মুছবে। Audit log সাথে সাথে অন্য জায়গায় (SIEM) পাঠান। আর database admin নিজের কাজের log যেন নিজে মুছতে না পারে, একে বলে <b>separation of duties</b>।')}`,
sum: ['Database কখনো সরাসরি internet-এ নয়', 'প্রতি application-এর আলাদা, কম ক্ষমতার user', 'Query-র পরিমাণ আর সময় দেখে অস্বাভাবিক ধরুন', 'Audit log অন্য জায়গায় পাঠান'],
quiz: [
  { q: 'Website শুধু product দেখায়। তার database user-এর কী অনুমতি লাগবে?', o: ['root', 'শুধু products table-এ SELECT', 'সব table-এ DELETE'], a: 1, why: 'Least privilege: SQLi হলেও ক্ষতি সীমিত থাকে।' },
  { q: 'TDE কী থেকে বাঁচায়?', o: ['SQL injection', 'চুরি হওয়া disk বা file', 'Phishing'], a: 1, why: 'চালু database বৈধ connection-কে data খুলেই দেয়।' },
  { q: 'Production data test server-এ copy করা কেন খারাপ?', o: ['ধীর', 'সেখানে নিরাপত্তা কম, কিন্তু data আসল', 'Disk লাগে'], a: 1, why: 'Test-এর জন্য বানানো বা masked data ব্যবহার করুন।' }] });

HB.ch({ id: 'cloud-cspm', part: 3, title: 'Cloud নিরাপত্তা ও CSPM', en: 'Cloud security posture management', min: 12,
goals: ['Shared responsibility বোঝাতে', 'CSPM কী খোঁজে তা বলতে', 'Cloud-এর পাঁচটা সাধারণ ভুল চিনতে'],
body: `
<p><b>Cloud</b> মানে অন্যের computer ভাড়া নেওয়া (AWS, Azure, Google Cloud)। Flat ভাড়ার মতো: building-এর গেট মালিকের, কিন্তু <b>নিজের দরজায় তালা দেওয়া আপনার কাজ</b>।</p>
<h2>Shared Responsibility</h2>
${tbl(['', 'IaaS (যন্ত্র ভাড়া)', 'PaaS (মঞ্চ ভাড়া)', 'SaaS (তৈরি app)'], [
  ['উদাহরণ', 'Virtual machine', 'Managed database', 'Gmail, Microsoft 365'],
  ['Data আর user', '👤 আপনি', '👤 আপনি', '👤 আপনি'],
  ['Application', '👤 আপনি', '👤 আপনি', '☁️ Provider'],
  ['OS patch', '👤 আপনি', '☁️ Provider', '☁️ Provider'],
  ['Hardware, building', '☁️ Provider', '☁️ Provider', '☁️ Provider']], 'প্রথম সারিটা দেখুন: data আর user সবসময় আপনার দায়িত্ব')}
<h2>CSPM কী</h2>
<p><b>CSPM</b> (Cloud Security Posture Management) ২৪ ঘণ্টা আপনার cloud-এর setting পরীক্ষা করে আর ভুল হলে জানায়। সে আক্রমণ খোঁজে না, <b>খোলা জানালা</b> খোঁজে। Posture মানে ভঙ্গি: আপনি কতটা সতর্ক হয়ে দাঁড়িয়ে আছেন।</p>
${graph({ h: 190, nodes: {
  c: [90, 95, 'Cloud account', 'info'], s: [290, 95, 'CSPM\nAPI দিয়ে পড়ে', 'info'], r: [480, 95, 'নিয়মের সাথে\nমেলায়', 'warn', 'diamond'], p: [650, 40, 'Pass', 'good'], f: [650, 150, 'Fail → ঠিক করুন', 'bad'] },
  edges: [['c', 's'], ['s', 'r'], ['r', 'p', '', 'good'], ['r', 'f', '', 'bad']] })}
${xdr('CSPM পাতা', '<ul><li><b>Check / finding:</b> একটা নিয়ম আর তার ফল, যেমন “Storage bucket public নয়” → Fail।</li><li><b>Resource ID:</b> ঠিক কোন জিনিসটায় সমস্যা।</li><li><b>Service watchlist:</b> কোন service-এ ভুল বেশি।</li><li><b>Threat score:</b> সব মিলিয়ে অবস্থা।</li></ul>')}
<h2>পাঁচটা চেনা ভুল</h2>
<ol><li><b>Public storage:</b> Bucket সবার জন্য খোলা, ভেতরে customer-এর NID।</li><li><b>অতিরিক্ত অনুমতি:</b> IAM policy-তে <code>"Action": "*", "Resource": "*"</code>, মানে সব কিছু করার ক্ষমতা।</li><li><b>Access key ফাঁস:</b> Code-এ key লিখে GitHub-এ push। Bot মিনিটের মধ্যে খুঁজে পায়।</li><li><b>খোলা security group:</b> <code>0.0.0.0/0</code> থেকে port 22 বা 3389। এই ঠিকানা মানে “সারা পৃথিবী”।</li><li><b>Log বন্ধ:</b> ঘটনার পর কিছুই জানার উপায় নেই।</li></ol>
${story('Capital One, ২০১৯', 'ভুলভাবে সাজানো একটা WAF-এর ভেতর দিয়ে attacker SSRF করে cloud server-এর অস্থায়ী চাবি পায়। সেই চাবির অনুমতি দরকারের চেয়ে বেশি ছিল, তাই storage থেকে ১০ কোটির বেশি মানুষের তথ্য বেরিয়ে যায়। দুইটা মাঝারি ভুল মিলে একটা বিশাল ক্ষতি।')}
<h2>আরও কিছু সংক্ষিপ্ত নাম</h2>
<ul><li><b>CWPP:</b> চালু server আর container রক্ষা করে।</li><li><b>CIEM:</b> কার কত অনুমতি, সেটা দেখে।</li><li><b>CNAPP:</b> সবগুলো একসাথে।</li><li><b>Container:</b> app আর তার দরকারি সব কিছু ভরা হালকা বাক্স (Docker)। অনেক বাক্স চালায় Kubernetes।</li><li><b>IaC:</b> Infrastructure as Code। Code দিয়ে cloud বানানো, তাই বানানোর <i>আগেই</i> ভুল ধরা যায়।</li></ul>
${warn('Key push হয়ে গেলে', 'শুধু file মুছে আবার commit করলে হবে না, পুরনো history-তে থেকে যায়। সাথে সাথে key <b>বাতিল (revoke)</b> করুন, তারপর নতুন নিন।')}`,
sum: ['Data আর user সবসময় আপনার দায়িত্ব', 'CSPM ভুল setting খোঁজে, আক্রমণ নয়', '0.0.0.0/0 মানে সারা পৃথিবীর জন্য খোলা', 'Key ফাঁস হলে মোছা নয়, বাতিল'],
quiz: [
  { q: 'AWS-এ আপনার VM hack হলো, কারণ OS patch করেননি। দায় কার?', o: ['AWS', 'আপনার', 'কারো না'], a: 1, why: 'IaaS-এ OS আপনার দায়িত্ব।' },
  { q: 'Security group-এ <code>0.0.0.0/0 : 22</code> মানে?', o: ['SSH বন্ধ', 'সারা পৃথিবী SSH চেষ্টা করতে পারে', 'শুধু অফিস পারে'], a: 1, why: '0.0.0.0/0 = যেকোনো IPv4 ঠিকানা।' },
  { q: 'CSPM কোনটা ধরবে?', o: ['Public storage bucket', 'Phishing email', 'Laptop-এ virus'], a: 0, why: 'সে cloud-এর configuration দেখে।' }] });

HB.ch({ id: 'ot-iot', part: 3, title: 'OT ও IoT নিরাপত্তা', en: 'Operational Technology & IoT', min: 11,
goals: ['IT আর OT-র অগ্রাধিকার তুলনা করতে', 'OT protocol-গুলোর নাম চিনতে', 'IoT যন্ত্র নিরাপদ রাখার মূল ধাপ জানতে'],
body: `
<p>সব computer টেবিলে থাকে না। কেউ কারখানার যন্ত্র ঘোরায়, কেউ পানির পাম্প চালায়, কেউ আপনার ঘরের বাতি জ্বালায়।</p>
<ul><li><b>OT</b> (Operational Technology): যা <b>বাস্তব জগতের যন্ত্র</b> চালায়। বিদ্যুৎকেন্দ্র, কারখানা, pipeline।</li><li><b>IoT</b> (Internet of Things): Internet-এ যুক্ত ছোট যন্ত্র। CCTV, smart TV, printer, দরজার card reader।</li></ul>
<h2>অগ্রাধিকার উল্টো</h2>
${tbl(['', 'IT (অফিস)', 'OT (কারখানা)'], [['সবার আগে', 'Confidentiality', '<b>মানুষের নিরাপত্তা</b>, তারপর Availability'], ['Restart', 'রাতে দিলেই হয়', 'বছরে একবার, পরিকল্পনা করে'], ['আয়ু', '৩-৫ বছর', '১৫-৩০ বছর'], ['Patch', 'প্রতি মাসে', 'কঠিন, কখনো অসম্ভব'], ['আক্রমণের ফল', 'Data হারানো', 'বিস্ফোরণ, বিদ্যুৎ বন্ধ, মৃত্যু']])}
<h2>OT-র শব্দগুলো</h2>
${flow([['Sensor / actuator', 'তাপ মাপে, valve ঘোরায়', 'neu'], ['PLC', 'ছোট শক্ত computer, যন্ত্রকে নির্দেশ দেয়', 'info'], ['HMI', 'Operator-এর পর্দা ও বোতাম', 'info'], ['SCADA', 'দূরের অনেক জায়গা একসাথে দেখে', 'warn']], { cap: 'নিচ থেকে উপরে: যন্ত্র থেকে মানুষ পর্যন্ত। সব মিলিয়ে নাম ICS (Industrial Control System)।' })}
${tbl(['Protocol', 'Port', 'কোথায়'], [['<b>Modbus TCP</b>', '502', 'কারখানা, প্রায় সবখানে'], ['<b>DNP3</b>', '20000', 'বিদ্যুৎ ও পানি'], ['<b>S7comm</b>', '102', 'Siemens PLC'], ['<b>BACnet</b>', '47808 (UDP)', 'Building-এর AC, lift'], ['<b>MQTT</b>', '1883', 'IoT যন্ত্র']])}
<p>এদের অনেকগুলো তৈরি হয়েছিল যখন internet ছিল না। তাই Modbus-এ <b>কোনো password-ই নেই</b>। যে network-এ পৌঁছাতে পারে, সে নির্দেশও দিতে পারে।</p>
<h2>Purdue Model: মাঝে একটা বাফার</h2>
${graph({ h: 330, zones: [[40, 10, 640, 85, 'IT network', ''], [40, 115, 640, 85, 'Industrial DMZ', ''], [40, 220, 640, 100, 'OT network', 'good']], nodes: {
  e: [230, 58, 'Email, ERP', 'info'], n: [520, 58, 'কর্মীর PC', 'info'], j: [360, 160, 'Jump server, data copy', 'warn'], s: [200, 275, 'SCADA / HMI', 'good'], p: [380, 275, 'PLC', 'good'], m: [560, 275, 'যন্ত্র', 'neu'] },
  edges: [['e', 'j'], ['n', 'j'], ['j', 's'], ['s', 'p'], ['p', 'm']], cap: 'IT থেকে সরাসরি OT-তে যাওয়ার কোনো রাস্তা নেই' })}
${story('Stuxnet (২০১০) ও Mirai (২০১৬)', '<b>Stuxnet</b> USB দিয়ে ইরানের পরমাণু কেন্দ্রে ঢুকে centrifuge-এর গতি গোপনে বদলে নষ্ট করে দেয়, আর operator-এর পর্দায় দেখায় সব ঠিক আছে। <b>Mirai</b> লাখ লাখ CCTV আর router দখল করে শুধু <b>default password</b> (admin/admin ধরনের) চেষ্টা করে, তারপর সেগুলো দিয়ে internet-এর বড় অংশ অচল করে।')}
<h2>IoT নিরাপদ রাখার ৫ ধাপ</h2>
<ol><li>Default password প্রথম দিনেই বদলান।</li><li>আলাদা network বা guest Wi-Fi-তে রাখুন।</li><li>Internet থেকে সরাসরি পৌঁছানো বন্ধ করুন।</li><li>Firmware update দিন।</li><li>আর update না পাওয়া যন্ত্র (EOL) সরিয়ে ফেলুন।</li></ol>
${warn('OT-তে scan চালানোর আগে', 'সাধারণ vulnerability scan-ও পুরনো PLC-কে থামিয়ে দিতে পারে, আর তাতে কারখানা বন্ধ হতে পারে। OT-তে শুধু traffic দেখে বোঝা (<b>passive monitoring</b>) দিয়ে শুরু করুন, আর OT engineer-এর অনুমতি ছাড়া কিছু চালাবেন না।')}
<p>Dashboard-এ <b>suspicious OT client</b> মানে এমন যন্ত্র OT protocol-এ কথা বলছে যার বলার কথা নয়। যেমন HR-এর laptop থেকে port 502-এ যোগাযোগ।</p>`,
sum: ['OT-তে মানুষের নিরাপত্তা আর চালু থাকা সবার আগে', 'পুরনো OT protocol-এ password নেই', 'IT আর OT-র মাঝে DMZ', 'OT-তে active scan নয়, passive দিয়ে শুরু'],
quiz: [
  { q: 'কারখানার PLC-তে দুপুরে হঠাৎ patch দেওয়া কেন খারাপ?', o: ['Patch দামি', 'উৎপাদন বা নিরাপত্তা ব্যাহত হতে পারে', 'PLC-তে patch হয় না'], a: 1, why: 'OT-তে কাজ থামা মানে বাস্তব বিপদ। পরিকল্পিত সময়ে করতে হয়।' },
  { q: 'HR-এর laptop port 502-এ যোগাযোগ করছে। কেন অদ্ভুত?', o: ['502 email-এর port', '502 Modbus, কারখানার যন্ত্রের ভাষা', '502 error code'], a: 1, why: 'HR-এর PLC-র সাথে কথা বলার কারণ নেই।' },
  { q: 'Mirai কীভাবে এত যন্ত্র দখল করেছিল?', o: ['জটিল zero-day দিয়ে', 'Default password দিয়ে', 'Phishing দিয়ে'], a: 1, why: 'সবচেয়ে সহজ ভুলটাই সবচেয়ে বড় ক্ষতি করেছিল।' }] });
