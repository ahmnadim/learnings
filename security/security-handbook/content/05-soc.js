HB.ch({ id: 'siem-xdr', part: 5, title: 'Log থেকে XDR', en: 'Logs, SIEM, SOAR, XDR, correlation', min: 14,
goals: ['Event, alert আর incident আলাদা করতে', 'SIEM, SOAR, EDR আর XDR-এর পার্থক্য বলতে', 'Correlation কেন শক্তিশালী তা বোঝাতে'],
body: `
<p>CCTV আছে, alarm আছে, দারোয়ানের খাতা আছে। কিন্তু তিনটা তিন ঘরে থাকলে কেউ পুরো গল্পটা দেখে না। এই অধ্যায় সব এক টেবিলে আনার কথা।</p>
<h2>Event → Alert → Incident</h2>
${flow([['Event', 'যা-ই ঘটে। দিনে কোটি কোটি। “রিনা login করল”', 'neu'], ['Alert', 'যেটা সন্দেহজনক নিয়মে মিলল। দিনে শত শত', 'warn'], ['Incident', 'মানুষ নিশ্চিত করল: সত্যিকারের সমস্যা', 'bad']])}
${ex('', 'দরজা খোলার শব্দ = event। রাত ৩টায় দরজা খোলার শব্দ = alert। গিয়ে দেখলেন ভেতরে অচেনা লোক = incident।')}
<h2>Log: সব কিছুর ডায়েরি</h2>
<p>ভালো log-এ পাঁচটা W থাকে: <b>who, what, when, where</b>, আর ফল কী হলো (<b>outcome</b>)।</p>
<pre><code>2026-05-03T02:14:09Z host=DB01 user=svc_backup src=10.0.9.44 action=login result=success</code></pre>
<p>সব log-এর চেহারা আলাদা। এক জায়গায় লেখা <code>src_ip</code>, আরেক জায়গায় <code>SourceAddress</code>। সব এক রকম করাকে বলে <b>normalization</b>। এটা ছাড়া মেলানো যায় না।</p>
<h2>SIEM, SOAR, EDR, NDR, XDR</h2>
${tbl(['নাম', 'এক লাইনে', 'তুলনা'], [
  ['<b>SIEM</b>', 'সব জায়গার log জমা করে, খোঁজে, নিয়ম মেলায়', 'বিশাল লাইব্রেরি আর লাইব্রেরিয়ান'],
  ['<b>SOAR</b>', 'চেনা কাজ নিজে নিজে করে', 'Robot সহকারী'],
  ['<b>EDR</b>', 'শুধু যন্ত্র দেখে', 'ঘরের camera'],
  ['<b>NDR</b>', 'শুধু network দেখে', 'রাস্তার camera'],
  ['<b>XDR</b>', 'সব মিলিয়ে দেখে আর ব্যবস্থাও নেয়', 'Control room, যেখানে সব পর্দা একসাথে'],
  ['<b>SOC</b>', 'এসব চালানো <b>মানুষের দল</b>', 'Control room-এর লোকজন']])}
${graph({ h: 300, nodes: {
  e: [95, 35, 'Endpoint (EDR)', 'info'], n: [95, 90, 'Network (IDS)', 'info'], f: [95, 145, 'Firewall, WAF', 'info'], i: [95, 200, 'Identity (AD)', 'info'], c: [95, 255, 'Cloud, vuln scan', 'info'],
  x: [360, 145, 'XDR\nnormalize + correlate', 'vio'], a: [610, 60, 'কয়েকটা জরুরি alert', 'warn'], h: [610, 145, 'Threat hunting', 'info'], r: [610, 230, 'Response: isolate, block', 'good'] },
  edges: [['e', 'x'], ['n', 'x'], ['f', 'x'], ['i', 'x'], ['c', 'x'], ['x', 'a'], ['x', 'h'], ['x', 'r']], cap: 'X = Extended: অনেক উৎস মিলিয়ে একটা ছবি' })}
<h2>Correlation: বিন্দু জোড়া দেওয়া</h2>
<p>একা একা তিনটা তুচ্ছ ঘটনা:</p>
<ul><li>🟡 Firewall: বাইরের IP থেকে WEB01-এ কিছু traffic।</li><li>🟡 Vulnerability scan: WEB01-এ একটা CVE আছে।</li><li>🟡 IDS: ওই IP থেকে exploit-এর মতো একটা request।</li></ul>
<p>জোড়া দিলে: 🔴 <b>“দুর্বল server-এ ঠিক সেই দুর্বলতার জন্যই আক্রমণ চলছে।”</b> এই এক লাইনটাই correlation-এর জাদু।</p>
${tbl(['Correlation rule-এর ধরন', 'কোন কোন উৎস মেলায়', 'কী বলে'], [
  ['<b>Exploit on vulnerable host</b>', 'IDS + vuln scan', 'আক্রমণ এমন জায়গায় যেটা সত্যিই দুর্বল'],
  ['<b>Cross-source brute force</b>', 'Login log + firewall', 'ভুল টাইপ নয়, বাইরে থেকে আসা চেষ্টা'],
  ['<b>Lateral movement</b>', 'Network + অনেক host', 'এক যন্ত্র অল্প সময়ে অনেকের কাছে যাচ্ছে'],
  ['<b>Vulnerability + exposure</b>', 'Vuln scan + traffic', 'দুর্বল আর নাগালের মধ্যে। এখনো আক্রমণ নয়, কিন্তু ঝুঁকি']])}
${warn('শেষেরটা খেয়াল করুন', '“Vulnerability with network exposure” মানে আক্রমণ <b>হয়েছে</b> তা নয়, <b>হতে পারে</b>। এটা patch দলের কাজ, রাত ৩টায় কাউকে জাগানোর নয়। Alert-এর নাম পড়ে বুঝুন এটা ঘটনা নাকি অবস্থা।')}
<h2>কোন log আগে আনবেন?</h2>
<p>সব একসাথে নয়, খরচ আর শব্দ দুটোই বাড়ে। ক্রম: <b>(১)</b> পরিচয় (AD, SSO) → <b>(২)</b> EDR → <b>(৩)</b> firewall ও DNS → <b>(৪)</b> cloud audit log → <b>(৫)</b> গুরুত্বপূর্ণ application।</p>
${pro('', 'Log কত দিন রাখবেন? অনেক আক্রমণ ধরা পড়ে সপ্তাহ বা মাস পরে। ৩০ দিন রাখলে শুরুটা আর খুঁজে পাবেন না। সাধারণ চর্চা: ৯০ দিন দ্রুত খোঁজার মতো জায়গায়, ১ বছর সস্তা storage-এ। আইন বা চুক্তিতে বেশি চাইলে সেটা মানুন।')}`,
sum: ['Event অনেক, alert কম, incident আরও কম', 'SIEM জমায়, SOAR কাজ করে, XDR মিলিয়ে দেখে ও ব্যবস্থা নেয়', 'Correlation তুচ্ছ ঘটনা জুড়ে বড় ছবি দেয়', 'আগে identity আর EDR-এর log আনুন'],
quiz: [
  { q: 'কোনটা incident?', o: ['কেউ login করল', 'একটা rule মিলল', 'মানুষ নিশ্চিত করল server-এ malware চলছে'], a: 2, why: 'যাচাই করা সত্যিকারের সমস্যাই incident।' },
  { q: 'XDR আর EDR-এর মূল পার্থক্য?', o: ['XDR শুধু laptop দেখে', 'XDR অনেক উৎস মিলিয়ে দেখে', 'EDR নতুন'], a: 1, why: 'Endpoint + network + identity + cloud একসাথে।' },
  { q: '“Vulnerability with Network Exposure” alert মানে?', o: ['নিশ্চিত hack হয়েছে', 'দুর্বল host নাগালের মধ্যে, ঠিক করা দরকার', 'Agent বন্ধ'], a: 1, why: 'এটা অবস্থা, ঘটনা নয়। অগ্রাধিকার দিয়ে patch করুন।' }] });

HB.ch({ id: 'alert-triage', part: 5, title: 'Alert Triage', en: 'Triage: severity, confidence, verdict', min: 15,
goals: ['একটা alert-এর প্রতিটা ঘর পড়তে', 'False positive আর true positive আলাদা করার ধাপ মানতে', 'ভালো তদন্ত-নোট লিখতে'],
body: `
<p>হাসপাতালের জরুরি বিভাগে সবাইকে একসাথে দেখা যায় না। Nurse প্রথমে দেখেন কে বেশি খারাপ। এই বাছাইয়ের নাম <b>triage</b>। SOC Analyst-এর দিনের বেশির ভাগটা এটাই।</p>
<h2>একটা alert-এর শরীর</h2>
<pre><code>[High] [New]   Confidence 80%   Score 2.1
Rule:       Lateral Movement  (T1021)
What:       10.20.0.73 অল্প সময়ে ৬টা internal host-এ গেছে
Source:     10.20.0.73      Destination: 10.20.0.10 … .15
Hosts:      web01, dc01     Assignee: Unassigned
First seen: 01:10           Last seen: 01:14
Threat intel: Not checked</code></pre>
${tbl(['ঘর', 'কী বলে', 'ভুল ধারণা'], [
  ['<b>Severity</b>', '<i>সত্যি হলে</i> কত খারাপ', 'High মানেই সত্যি নয়'],
  ['<b>Confidence</b>', 'Rule কতটা নিশ্চিত', '৮০% মানে ৫টার মধ্যে প্রায় ১টা ভুল হতে পারে'],
  ['<b>Score</b>', 'সব মিলিয়ে ঝুঁকি, সাজানোর জন্য', 'Tool ভেদে মাপ আলাদা, CVSS নয়'],
  ['<b>Entity</b>', 'জড়িত IP, host, user', ''],
  ['<b>Evidence</b>', 'মূল ঘটনাগুলো', 'শুধু সারাংশ পড়ে সিদ্ধান্ত নেবেন না'],
  ['<b>Verdict</b>', 'তদন্তের সিদ্ধান্ত', ''],
  ['<b>Status</b>', 'New → Acknowledged → Resolved', 'Acknowledge মানে “আমি দেখছি”, শেষ নয়']])}
${warn('“Not checked” আর “No match” এক নয়', '<b>Not checked</b> মানে threat intel-এ খোঁজাই হয়নি, এটা তথ্যের ফাঁক। <b>No match</b> মানে খুঁজে কিছু মেলেনি, তাতেও নিরাপদ প্রমাণ হয় না, হয়তো IP টা নতুন।')}
<h2>চার রকম ফল</h2>
${tbl(['', 'সত্যিই আক্রমণ', 'আক্রমণ নয়'], [['<b>Alert এসেছে</b>', '✅ True Positive', '😮‍💨 False Positive'], ['<b>Alert আসেনি</b>', '💀 False Negative: সবচেয়ে ভয়ংকর', '✅ True Negative']])}
<p>আরেকটা দরকারি নাম: <b>Benign True Positive</b>। Rule ঠিকই ধরেছে, কিন্তু কাজটা অনুমোদিত, যেমন অফিসের নিজের scanner।</p>
<h2>৬ ধাপের triage</h2>
${flow([['পড়ুন', 'নিজের ভাষায় এক লাইনে বলুন কী ঘটেছে', 'info'], ['প্রসঙ্গ', 'Host টা কী? User কে? কত দামি?', 'info'], ['যাচাই', 'মূল log দেখুন', 'info'], ['আগে-পরে', '± ১ ঘণ্টায় আর কী ঘটেছে?', 'warn'], ['সিদ্ধান্ত', 'True / False / জানি না', 'warn'], ['কাজ', 'বন্ধ, উপরে পাঠানো, বা ব্যবস্থা', 'good']])}
${graph({ h: 400, nodes: {
  a: [360, 30, 'Alert', 'info', 'round'], b: [360, 115, 'কাজটা কি অনুমোদিত?', 'warn', 'diamond'], c: [110, 200, 'Ticket/মালিকের\nপ্রমাণসহ বন্ধ', 'good'], d: [490, 205, 'ক্ষতির প্রমাণ আছে?', 'warn', 'diamond'],
  e: [250, 300, 'হ্যাঁ: Incident খুলুন\nসাথে সাথে isolate', 'bad'], f: [610, 300, 'না বা জানি না', 'neu'], g: [480, 375, 'আরও তথ্য খুঁজুন', 'info'], h: [650, 375, 'L2-কে দিন', 'info'] },
  edges: [['a', 'b'], ['b', 'c', 'হ্যাঁ', 'good'], ['b', 'd', 'না'], ['d', 'e', '', 'bad'], ['d', 'f'], ['f', 'g'], ['f', 'h']], cap: '“জানি না” একটা সৎ উত্তর। আটকে গেলে ১৫-২০ মিনিটের বেশি একা বসে থাকবেন না।' })}
<h2>ভালো নোট বনাম খারাপ নোট</h2>
<pre><code>❌ "Checked. False positive. Closed."

✅ "10.20.0.73 হলো অনুমোদিত vulnerability scanner (asset list, মালিক: IT Ops)।
   প্রতি সোমবার ৩:০০-এ চলে, গত ৪ সপ্তাহে একই ছাঁচ। dc01-এ কোনো সফল login নেই (4624 দেখা হয়েছে)।
   Verdict: Benign true positive। প্রস্তাব: scanner IP-কে এই rule থেকে বাদ দেওয়া।"</code></pre>
<p>ছয় মাস পর অন্য কেউ আপনার নোট পড়ে যেন বুঝতে পারে <b>কী দেখেছেন</b> আর <b>কেন এই সিদ্ধান্ত</b>।</p>
<h2>SOC-এর স্তর ও মাপকাঠি</h2>
<ul><li><b>L1:</b> প্রথম দেখা, বাছাই। <b>L2:</b> গভীর তদন্ত। <b>L3:</b> hunting, নতুন rule বানানো।</li><li><b>MTTD</b> (Mean Time to Detect): ঘটার কতক্ষণ পর টের পেলাম।</li><li><b>MTTR</b> (Mean Time to Respond/Resolve): টের পাওয়ার কতক্ষণ পর সামলালাম।</li></ul>
<h2>Alert fatigue</h2>
<p>দিনে ১০০০ alert এলে মানুষ চোখ বুজে বন্ধ করতে থাকে, আর আসলটাও হারায়। রাখাল আর বাঘের গল্প। তাই একই false positive তিনবার দেখলে <b>rule-টা ঠিক (tune) করুন</b>।</p>
${warn('Tuning-এর ফাঁদ', '“এই IP-র সব alert বন্ধ” খুব বেশি চওড়া। Scanner নিজেই hack হলে আর জানবেন না। বাদ দিন <b>নির্দিষ্ট IP + নির্দিষ্ট rule + নির্দিষ্ট সময়</b>।')}
${pro('', 'প্রতিটা তদন্তে নিজের প্রথম ধারণাকে ভুল প্রমাণ করার চেষ্টা করুন। মানুষ যা বিশ্বাস করে, তারই প্রমাণ খোঁজে (<b>confirmation bias</b>)। প্রশ্ন করুন: “এটা আক্রমণ <i>হলে</i> আর কী দেখতাম? সেটা কি দেখছি?”')}`,
sum: ['Severity = কত খারাপ, confidence = কত নিশ্চিত', 'False negative সবচেয়ে ভয়ংকর', 'মূল log আর আগে-পরের ঘটনা না দেখে বন্ধ নয়', 'নোটে লিখুন কী দেখেছেন আর কেন'],
quiz: [
  { q: 'Threat intel: “Not checked”। মানে?', o: ['IP নিরাপদ', 'খোঁজা হয়নি, তথ্যের ফাঁক', 'IP খারাপ'], a: 1, why: 'নিজে খুঁজে দেখতে হবে।' },
  { q: 'অফিসের scanner-এর জন্য lateral movement alert এল, rule ঠিকই ধরেছে। এটা?', o: ['False negative', 'Benign true positive', 'Incident'], a: 1, why: 'আচরণটা সত্যি, কিন্তু অনুমোদিত।' },
  { q: 'Severity High, confidence 40%। কী করবেন?', o: ['না দেখে বন্ধ', 'যাচাই করবেন, সত্যি হলে ক্ষতি বড়', 'সাথে সাথে সব server বন্ধ'], a: 1, why: 'কম নিশ্চিত হলেও সম্ভাব্য ক্ষতি বড়, তাই দ্রুত যাচাই।' }] });

HB.ch({ id: 'threat-intel', part: 5, title: 'Threat Intelligence ও IOC', en: 'Threat intelligence, IOC, IOA', min: 10,
goals: ['IOC আর IOA আলাদা করতে', 'একটা IP বা hash-এর সুনাম যাচাই করতে', 'Intel-এর সীমা বুঝতে'],
body: `
<p>পাশের পাড়ায় চুরি হলো। সেখানকার লোক জানাল: “লাল motorcycle, দুইজন, রাত ২টায় আসে।” এখন আপনি আগেই সতর্ক। এটাই <b>threat intelligence</b>: অন্যের অভিজ্ঞতা থেকে নিজের সুরক্ষা।</p>
<h2>IOC: চিহ্ন</h2>
<p><b>IOC</b> (Indicator of Compromise) মানে আক্রমণের ফেলে যাওয়া ছাপ।</p>
${tbl(['ধরন', 'উদাহরণ', 'কতদিন কাজে লাগে'], [['IP address', '<code>203.0.113.50</code>', 'কয়েক দিন। IP হাতবদল হয়'], ['Domain', '<code>login-verify.example</code>', 'সপ্তাহ'], ['File hash', 'SHA-256', 'সেই file-এর জন্য চিরকাল, কিন্তু এক bit বদলালেই বেকার'], ['URL', '<code>/wp-content/x.php</code>', 'দিন'], ['Email', 'পাঠানোর ঠিকানা', 'সপ্তাহ']])}
<p><b>IOA</b> (Indicator of Attack) হলো আচরণ: “Word থেকে PowerShell, তারপর বাইরে যোগাযোগ।” IOC বলে <b>কী ঘটে গেছে</b>, IOA বলে <b>কী ঘটছে</b>।</p>
<h2>Intel-এর স্তর</h2>
${tbl(['স্তর', 'কার জন্য', 'উদাহরণ'], [['<b>Strategic</b>', 'Management', '“আমাদের খাতে ransomware বাড়ছে”'], ['<b>Operational</b>', 'Security lead', '“এই দল এখন VPN-এর দুর্বলতা খুঁজছে”'], ['<b>Tactical</b>', 'Detection engineer', 'TTP, ATT&amp;CK technique'], ['<b>Technical</b>', 'যন্ত্র', 'IP, hash-এর তালিকা (feed)']])}
<h2>একটা IP যাচাই করি</h2>
${flow([['কার?', 'WHOIS: cloud কোম্পানি, ISP না VPN?', 'info'], ['সুনাম', 'AbuseIPDB, VirusTotal', 'info'], ['বয়স', 'Domain হলে কবে তৈরি? ২ দিন আগে = সন্দেহ', 'warn'], ['আমাদের সাথে', 'আর কোন যন্ত্র এখানে গেছে?', 'warn'], ['সিদ্ধান্ত', 'প্রসঙ্গ মিলিয়ে', 'good']])}
${warn('গোপন file upload করবেন না', 'VirusTotal-এর মতো site-এ file দিলে অন্যরাও সেটা নামাতে পারে। গ্রাহকের চুক্তি upload করলে সেটা আপনার হাতেই ফাঁস হলো। File নয়, আগে শুধু <b>hash</b> দিয়ে খুঁজুন।')}
<h2>Defang: নিরাপদে লেখা</h2>
<p>খারাপ link রিপোর্টে লেখার সময় কেউ যেন ভুলে click না করে, তাই ভেঙে লেখা হয়: <code>hxxps://evil[.]example</code>, <code>203[.]0[.]113[.]50</code>।</p>
<h2>সীমাবদ্ধতা</h2>
<ul><li>একটা cloud IP-র পেছনে হাজারো site থাকে। একজন খারাপ হলে সবাই খারাপ নয়।</li><li>তালিকায় নেই মানে নিরাপদ, তা নয়।</li><li>পুরনো feed থেকে শুধু false positive আসে। মেয়াদ দিন।</li></ul>
<p><b>STIX</b> হলো intel লেখার সাধারণ ভাষা, <b>TAXII</b> সেটা পাঠানোর পথ। <b>TLP</b> বলে কার সাথে ভাগ করা যাবে: RED (শুধু আপনি), AMBER (সংস্থার ভেতরে, দরকার হলে গ্রাহক), GREEN (community), CLEAR (সবাই)।</p>
${pro('', 'সবচেয়ে ভালো intel আসে <b>আপনার নিজের incident</b> থেকে। প্রতিটা ঘটনার পর জিজ্ঞেস করুন: “এই আচরণ আবার হলে ধরা পড়বে তো?” না হলে আজই একটা rule লিখুন।')}`,
sum: ['IOC = ফেলে যাওয়া ছাপ, IOA = চলমান আচরণ', 'IP-র মেয়াদ কম, আচরণের মেয়াদ বেশি', 'File নয়, hash দিয়ে খুঁজুন', 'তালিকায় না থাকা নিরাপত্তার প্রমাণ নয়'],
quiz: [
  { q: 'কোনটা IOA?', o: ['একটা খারাপ IP', 'Office program থেকে script চালু হয়ে বাইরে যোগাযোগ', 'File hash'], a: 1, why: 'এটা আচরণ, শুধু চিহ্ন নয়।' },
  { q: 'সন্দেহজনক file-এ গ্রাহকের তথ্য থাকতে পারে। কী করবেন?', o: ['VirusTotal-এ upload', 'Hash দিয়ে খোঁজা', 'বন্ধুকে পাঠানো'], a: 1, why: 'Upload করলে অন্যরাও file দেখতে পেতে পারে।' },
  { q: '<code>hxxp://bad[.]example</code> এভাবে লেখা কেন?', o: ['টাইপের ভুল', 'কেউ যেন ভুলে click না করে', 'নতুন protocol'], a: 1, why: 'একে defang বলে।' }] });

HB.ch({ id: 'threat-hunting', part: 5, title: 'Threat Hunting', en: 'Hypothesis-driven hunting', min: 11,
goals: ['Hunting আর alert দেখার পার্থক্য বলতে', 'একটা hypothesis লিখতে', 'Pivot করে তদন্ত এগোতে'],
body: `
<p>Alert-এর জন্য বসে থাকা মানে alarm বাজার অপেক্ষা। <b>Threat hunting</b> মানে torch হাতে নিজে ঘুরে দেখা: <b>“ধরে নিই কেউ ভেতরে আছে আর alarm বাজেনি। তাহলে কোথায় তার ছাপ পাব?”</b></p>
${tbl(['', 'Alert triage', 'Threat hunting'], [['শুরু', 'যন্ত্র ডাকে', 'মানুষ প্রশ্ন করে'], ['ধরে নেয়', 'Rule সব ধরবে', 'Rule কিছু মিস করেছে'], ['ফল', 'Alert বন্ধ', 'নতুন rule, নতুন জ্ঞান']])}
<h2>Hypothesis দিয়ে শুরু</h2>
<p>“খারাপ কিছু খুঁজি” দিয়ে শুরু করলে হারিয়ে যাবেন। পরীক্ষা করা যায় এমন একটা বাক্য লিখুন:</p>
<pre><code>যদি  [কোনো আক্রমণ ঘটে থাকে]
তবে  [এই data-য়]
দেখব [এই চিহ্ন]</code></pre>
${ex('', '<b>যদি</b> কেউ চুরি করা password দিয়ে ঢুকে থাকে, <b>তবে</b> login log-এ <b>দেখব</b> একই user অল্প সময়ে দুই দূরের দেশ থেকে (impossible travel: ১০টায় ঢাকা, ১০:৩০-এ ইউরোপ)।')}
<h2>চক্রটা</h2>
${flow([['Hypothesis', 'প্রশ্ন', 'info'], ['Data', 'কোন উৎস, কত দিনের', 'info'], ['খোঁজা', 'Filter, গোনা, সাজানো', 'warn'], ['Pivot', 'একটা সূত্র থেকে পরেরটা', 'warn'], ['ফল', 'পেলে incident, না পেলেও নোট', 'good'], ['Rule', 'পরেরবার যন্ত্রই ধরবে', 'good']])}
<h2>Pivot: সুতো টেনে টেনে</h2>
${graph({ h: 230, nodes: {
  a: [95, 50, 'সন্দেহজনক\nDomain', 'bad'], b: [285, 50, 'কোন host\nগেছে? PC-12', 'warn'], c: [480, 50, 'কোন process?\nupdate.exe', 'warn'], d: [640, 120, 'Hash কী?', 'info'], e: [480, 185, 'আর কোন host-এ\nএই hash?', 'info'], f: [200, 185, 'PC-12, PC-31, SRV-04\nআক্রান্ত!', 'bad'] },
  edges: [['a', 'b'], ['b', 'c'], ['c', 'd'], ['d', 'e'], ['e', 'f']], cap: 'একটা domain থেকে তিনটা আক্রান্ত যন্ত্র। প্রতিটা উত্তর পরের প্রশ্ন।' })}
${xdr('Threat Hunting পাতা', '<ol><li><b>Time window</b> ছোট দিয়ে শুরু (২৪ ঘণ্টা), দরকারে বাড়ান।</li><li><b>Data source</b> বাছুন: Network, Endpoint, Firewall, EDR, WAF, Vulns।</li><li>একটা জিনিস দিন: IP, hostname, user, domain, process বা MITRE technique।</li><li><b>Correlation</b> চালু থাকলে একই entity নিয়ে সব উৎসের ঘটনা একসাথে আসে।</li></ol><p>সময় সাধারণত <b>UTC</b>-তে থাকে। ঢাকার সময় = UTC + ৬ ঘণ্টা, মালয়েশিয়ার সময় = UTC + ৮ ঘণ্টা।</p>')}
<h2>বিরলকে খোঁজা (stacking)</h2>
<p>হাজার যন্ত্রে একই জিনিস থাকলে সেটা সম্ভবত স্বাভাবিক। যেটা <b>মাত্র একটা বা দুইটায়</b> আছে, সেটা দেখুন।</p>
${bars([['chrome.exe', 480], ['teams.exe', 455], ['outlook.exe', 430], ['svch0st.exe', 1, 'একটাই যন্ত্রে, আর নামে “o”-র জায়গায় শূন্য!']], { unit: ' যন্ত্র', cap: 'বানানো উদাহরণ: গুনে সাজালেই অদ্ভুতটা নিচে একা বসে থাকে' })}
<h2>শুরু করার মতো ৬টা hunt</h2>
<ol><li>Office program থেকে চালু হওয়া PowerShell বা cmd।</li><li>রাত ১২টা থেকে ৫টায় admin login।</li><li>গত ৭ দিনে তৈরি নতুন admin account।</li><li>এক যন্ত্র থেকে ১০টার বেশি যন্ত্রে port 445 বা 3389।</li><li>৩০ দিনের কম বয়সী domain-এ নিয়মিত যোগাযোগ।</li><li>Temp বা Downloads folder থেকে চলা program।</li></ol>
${pro('', 'কিছু না পাওয়াও ফল। তাতে জানলেন: সেই data আছে, খোঁজা যায়, আর সেই সময় পর্যন্ত চিহ্ন পাওয়া যায়নি। আর যদি দেখেন <b>দরকারি log-ই নেই</b>, সেটাই এই hunt-এর সবচেয়ে বড় আবিষ্কার।')}`,
sum: ['Hunting শুরু হয় প্রশ্ন দিয়ে, alarm দিয়ে নয়', 'যদি-তবে-দেখব আকারে hypothesis', 'একটা সূত্র থেকে পরেরটায় pivot', 'প্রতিটা hunt থেকে একটা rule বা একটা ফাঁকের খবর বেরোবে'],
quiz: [
  { q: 'ভালো hypothesis কোনটা?', o: ['“Hacker খুঁজি”', '“Service account দিয়ে কেউ ঢুকলে, interactive login দেখব”', '“সব log পড়ি”'], a: 1, why: 'নির্দিষ্ট আর পরীক্ষা করা যায়।' },
  { q: '৫০০ যন্ত্রের মধ্যে মাত্র ১টায় একটা অচেনা process। কেন দেখবেন?', o: ['বিরল জিনিস প্রায়ই সূত্র', 'বিরল মানে নিরাপদ', 'দেখার দরকার নেই'], a: 0, why: 'এটাই stacking-এর ভাবনা।' },
  { q: 'Log-এ 20:00 UTC। ঢাকায় তখন?', o: ['রাত ৮টা', 'রাত ২টা (পরের দিন)', 'দুপুর ২টা'], a: 1, why: '২০:০০ + ৬ ঘণ্টা = রাত ২টা। সময় গুলিয়ে ফেলা তদন্তের খুব সাধারণ ভুল।' }] });

HB.ch({ id: 'incident-response', part: 5, title: 'Incident Response', en: 'IR lifecycle, playbooks, classification', min: 15,
goals: ['IR-এর ধাপগুলো ক্রমে বলতে', 'Incident-কে শ্রেণি আর অগ্রাধিকার দিতে', 'একটা সহজ playbook লিখতে'],
body: `
<p>রান্নাঘরে আগুন লাগলে তখন extinguisher কিনতে যাওয়ার সময় নেই। <b>Incident Response (IR)</b> মানে আগে থেকে ঠিক করা: কে কী করবে, কোন ক্রমে।</p>
<h2>ধাপগুলো</h2>
${flow([['Preparation', 'পরিকল্পনা, tool, মহড়া', 'info'], ['Detection & Analysis', 'সত্যি কি? কত বড়?', 'warn'], ['Containment', 'ছড়ানো থামাও', 'bad'], ['Eradication', 'শিকড় তুলে ফেলো', 'bad'], ['Recovery', 'আবার চালু, নজর রেখে', 'good'], ['Lessons learned', 'কী শিখলাম', 'good']])}
<p>NIST-এর সর্বশেষ নির্দেশিকা (SP 800-61 Rev. 3, ২০২৫) এগুলোকে CSF 2.0-এর ছয় কাজের সাথে মিলিয়েছে: <b>Govern, Identify, Protect</b> হলো প্রস্তুতি, আর <b>Detect, Respond, Recover</b> হলো ঘটনার সময়ের কাজ। মূল কথা: IR আলাদা কোনো দলের কাজ নয়, পুরো প্রতিষ্ঠানের ঝুঁকি সামলানোর অংশ।</p>
<h2>আগুনের উদাহরণে</h2>
${tbl(['ধাপ', 'আগুন', 'Ransomware'], [['Containment', 'দরজা বন্ধ, gas বন্ধ', 'আক্রান্ত যন্ত্র isolate, account disable'], ['Eradication', 'পুরো নেভানো, অঙ্গারও', 'Malware, backdoor, নতুন account সরানো, ফাঁক patch'], ['Recovery', 'মেরামত করে ফেরা', 'পরিষ্কার backup থেকে restore'], ['Lessons', 'কেন লাগল?', 'কেন টের পেতে ৯ দিন লাগল?']])}
${warn('তিনটা সাধারণ ভুল', '<ul><li>যন্ত্র <b>বন্ধ করে দেওয়া:</b> memory-র প্রমাণ হারায়। বন্ধ নয়, isolate করুন। (File encrypt হওয়া চলতে থাকলে আর isolate করা না গেলে বন্ধ করাই ভালো।)</li><li>Attacker-কে <b>একটু একটু করে তাড়ানো:</b> সে টের পেয়ে অন্য পথে লুকায়। আগে পুরো ছবি, তারপর একসাথে সব বন্ধ।</li><li>আক্রান্ত email বা chat-এ <b>আলোচনা:</b> attacker পড়ছে। আলাদা পথ রাখুন।</li></ul>')}
<h2>শ্রেণি ও অগ্রাধিকার</h2>
<p><b>Classification</b> মানে ধরন ঠিক করা (phishing, malware, unauthorized access, data breach, DDoS, insider), যেন ঠিক playbook খোলা যায় আর পরে হিসাব রাখা যায়।</p>
${tbl(['Priority', 'উদাহরণ', 'সাড়া (উদাহরণ)'], [['<b>P1</b>', 'DC দখল, ransomware ছড়াচ্ছে', '১৫ মিনিট, দিনরাত, management-কে জানান'], ['<b>P2</b>', 'একটা server-এ malware', '১ ঘণ্টা'], ['<b>P3</b>', 'একজন phishing-এ click করেছে, password দেয়নি', 'একই দিন'], ['<b>P4</b>', 'নীতি ভাঙা, ক্ষতি নেই', 'সপ্তাহের মধ্যে']])}
<h2>Case-এর অবস্থা (states)</h2>
${graph({ h: 190, nodes: {
  n: [65, 60, 'New', 'info', 'round'], t: [200, 60, 'In progress', 'warn', 'round'], c: [355, 60, 'Contained', 'warn', 'round'], r: [505, 60, 'Resolved', 'good', 'round'], x: [645, 60, 'Closed', 'neu', 'round'], f: [200, 150, 'False positive', 'neu', 'round'] },
  edges: [['n', 't'], ['t', 'c'], ['c', 'r'], ['r', 'x'], ['t', 'f', '', 'dash']], cap: 'Resolved = সমস্যা মিটেছে। Closed = report আর শেখাও শেষ। নতুন চিহ্ন পেলে আবার In progress।' })}
<h2>একটা ছোট playbook: আক্রান্ত account</h2>
<ol><li>সব session বাতিল, password reset।</li><li>MFA device-এর তালিকা দেখুন, অচেনাটা সরান।</li><li>Mail-এ নতুন forwarding rule আছে?</li><li>গত ৩০ দিনের login: অচেনা দেশ, যন্ত্র?</li><li>ওই account দিয়ে কী খোলা বা নামানো হয়েছে?</li><li>একই IP থেকে আর কোন account-এ চেষ্টা হয়েছে?</li><li>মানুষটিকে জানান, দোষ না দিয়ে।</li><li>নোট লিখুন, IOC জমা দিন।</li></ol>
<p>বারবার একই ধাপ হলে <b>SOAR</b> দিয়ে নিজে নিজে করান। তবে ক্ষতি হতে পারে এমন কাজে (যেমন DC isolate) মানুষের অনুমোদন রাখুন।</p>
<h2>প্রমাণ রাখা</h2>
<p><b>Chain of custody:</b> কে, কখন, কোন প্রমাণ নিল আর কার হাতে দিল, তার লিখিত হিসাব। মামলা হলে এটা ছাড়া প্রমাণ টিকবে না। আর <b>order of volatility</b> মানুন: যা আগে মুছে যায় তা আগে নিন। Memory → চলমান সংযোগ → disk → backup।</p>
<h2>যোগাযোগ</h2>
<p>অনেক দেশে data ফাঁস হলে নির্দিষ্ট সময়ে জানাতে হয়। যেমন EU-র GDPR-এ সাধারণত জানার ৭২ ঘণ্টার মধ্যে কর্তৃপক্ষকে। আপনার দেশের নিয়ম আইনজীবীর কাছ থেকে আগেই জেনে নিন।</p>
${pro('Blameless review', 'শেষ মিটিংয়ে “কে ভুল করল” নয়, জিজ্ঞেস করুন “<b>system কেন এই ভুলটা করতে দিল?</b>” আর বছরে অন্তত দুইবার <b>tabletop exercise</b> করুন: টেবিলে বসে গল্পের মতো একটা আক্রমণ খেলা। প্রথমবারেই দেখবেন কারো কাছে সঠিক phone নম্বর নেই।')}`,
sum: ['প্রস্তুতি → ধরা → থামানো → শিকড় তোলা → ফেরা → শেখা', 'বন্ধ নয়, isolate', 'আগে পুরো ছবি, তারপর একসাথে তাড়ানো', 'দোষ নয়, শেখা'],
quiz: [
  { q: 'আক্রান্ত laptop পেলেন, file encrypt হচ্ছে না। প্রথম কাজ?', o: ['Format', 'Network থেকে isolate', 'উপেক্ষা'], a: 1, why: 'ছড়ানো থামে, প্রমাণও থাকে।' },
  { q: 'Malware মুছলেন কিন্তু ঢোকার ফাঁক patch করলেন না। কোন ধাপ অসম্পূর্ণ?', o: ['Preparation', 'Eradication', 'Detection'], a: 1, why: 'শিকড় রয়ে গেছে, আবার ঢুকবে।' },
  { q: 'কোন প্রমাণ সবার আগে নেবেন?', o: ['Backup tape', 'Memory (RAM)', 'ছাপানো কাগজ'], a: 1, why: 'Restart হলেই memory মুছে যায়।' }] });

HB.ch({ id: 'governance', part: 5, title: 'Platform চালানো: Tenant, Audit, Report', en: 'Multi-tenancy, audit logs, reporting, compliance', min: 11,
goals: ['Multi-tenancy আর RBAC-এর সম্পর্ক বলতে', 'Audit log কেন দরকার তা বোঝাতে', 'Management-এর জন্য ভালো report বানাতে'],
body: `
<p>পাহারাদারকে পাহারা দেবে কে? Security platform-এ সবার গোপন দুর্বলতা জমা থাকে। তাই সেটা চালানোর নিজস্ব নিয়ম লাগে।</p>
<h2>Tenant: এক building, অনেক ভাড়াটে</h2>
<p>একটা platform অনেক প্রতিষ্ঠান একসাথে ব্যবহার করলে তাকে বলে <b>multi-tenant</b>। প্রতিটা প্রতিষ্ঠান একটা <b>tenant</b>। একজনের data অন্যজন যেন কখনো না দেখে, এর নাম <b>tenant isolation</b>। এটা ভাঙা মানে সবচেয়ে লজ্জার দুর্ঘটনা।</p>
${graph({ h: 250, zones: [[20, 130, 200, 105, 'Tenant A', 'good'], [260, 130, 200, 105, 'Tenant B', 'good'], [500, 130, 200, 105, 'Tenant C', 'good']], nodes: {
  p: [360, 45, 'Security platform (MSSP)', 'vio'], a: [120, 190, 'A-র data', 'info'], b: [360, 190, 'B-র data', 'info'], c: [600, 190, 'C-র data', 'info'] },
  edges: [['p', 'a'], ['p', 'b'], ['p', 'c'], ['a', 'b', '✗', 'bad'], ['b', 'c', '✗', 'bad']], cap: 'MSSP = Managed Security Service Provider, যে অনেক গ্রাহকের নিরাপত্তা দেখে' })}
<p>Developer হলে মনে রাখুন: tenant ID কখনো শুধু browser থেকে আসা মানের ওপর ছাড়বেন না। Server-এ login session থেকে মিলিয়ে নিন, প্রতিটা query-তে।</p>
<h2>Role</h2>
${tbl(['Role', 'সাধারণত পারে', 'কয়জন'], [['<b>Super Admin</b>', 'সব tenant, সব setting', '২-৩, MFA বাধ্যতামূলক, রোজকার কাজে নয়'], ['<b>Tenant Admin</b>', 'নিজের tenant', 'কয়েকজন'], ['<b>SOC Analyst</b>', 'Alert দেখা, তদন্ত, নোট', 'দরকার মতো'], ['<b>User / Viewer</b>', 'শুধু দেখা', 'বাকিরা']])}
<h2>Audit log</h2>
<p>কে, কখন, কোন IP থেকে, কী করল: READ, CREATE, UPDATE, DELETE। এতে পাওয়া যায় <b>accountability</b> (দায়বদ্ধতা) আর <b>non-repudiation</b> (পরে “আমি করিনি” বলা যায় না)।</p>
<p>দেখুন: অচেনা IP থেকে admin কাজ, একসাথে অনেক export, কাজের সময়ের বাইরে user তৈরি, role বদল। আর log এমন জায়গায় রাখুন যেখানে admin-ও মুছতে না পারে।</p>
<h2>Report: সংখ্যা নয়, গল্প</h2>
<pre><code>❌ "এই মাসে ৪৮,২১১ event, ৩,১০২ alert, ৭,৫০০ CVE।"

✅ "ঝুঁকি গত মাসের চেয়ে কমেছে। Internet-এ খোলা ৩টা দুর্বল server-এর ২টা ঠিক হয়েছে।
   তৃতীয়টার (পুরনো payment app) জন্য ১৫ তারিখের মধ্যে ২ ঘণ্টা downtime-এর অনুমোদন চাই।"</code></pre>
<p>Management জানতে চায় তিনটা জিনিস: <b>আমরা কি আগের চেয়ে ভালো? সবচেয়ে বড় ঝুঁকি কী? আমার কাছে কী সিদ্ধান্ত চাও?</b></p>
<h2>Scheduled scan ও change window</h2>
<p>Scan সবসময় একই সময়ে চলুক (যেমন রবিবার রাত ৩টা), আর SOC-কে জানানো থাকুক। না হলে নিজের scan-এই নিজের SOC রাত জাগবে।</p>
<h2>Framework আর compliance</h2>
${tbl(['নাম', 'কী', 'কার জন্য'], [
  ['<b>NIST CSF 2.0</b>', '৬ কাজের কাঠামো: Govern, Identify, Protect, Detect, Respond, Recover', 'সবাই, শুরু করতে সেরা'],
  ['<b>CIS Controls</b>', 'অগ্রাধিকার দিয়ে সাজানো ১৮টা কাজ', 'ছোট-মাঝারি অফিস'],
  ['<b>ISO 27001</b>', 'আন্তর্জাতিক মান, সনদ পাওয়া যায়', 'বড় গ্রাহক চাইলে'],
  ['<b>PCI DSS</b>', 'Card-এর তথ্য রাখার নিয়ম', 'যারা card payment নেয়'],
  ['<b>SOC 2</b>', 'সেবাদাতার নিয়ন্ত্রণের audit report', 'SaaS কোম্পানি (এই SOC অন্য SOC!)'],
  ['<b>GDPR, PDPA ইত্যাদি</b>', 'ব্যক্তিগত তথ্যের আইন', 'দেশ অনুযায়ী']])}
${tip('Compliance ≠ security', 'Driving licence থাকা মানেই ভালো চালক নয়। সনদ সর্বনিম্ন মান, গন্তব্য নয়।')}
<h2>BCP ও DR</h2>
<p><b>RTO:</b> কত তাড়াতাড়ি আবার চালু হতে হবে? <b>RPO:</b> সর্বোচ্চ কতটুকু data হারানো মেনে নেওয়া যায়? RPO ১ ঘণ্টা হলে দিনে একবার backup যথেষ্ট নয়।</p>`,
sum: ['Tenant isolation ভাঙা সবচেয়ে বড় ভুলের একটা', 'Super Admin কম, MFA সহ', 'Report-এ সংখ্যা নয়, সিদ্ধান্ত', 'সনদ সর্বনিম্ন মান, শেষ লক্ষ্য নয়'],
quiz: [
  { q: 'Tenant A-র user URL বদলে Tenant B-র alert দেখল। এটা?', o: ['স্বাভাবিক', 'Tenant isolation ভাঙা, গুরুতর', 'False positive'], a: 1, why: 'Broken access control, আর গ্রাহকের তথ্য ফাঁস।' },
  { q: 'RPO ৪ ঘণ্টা। Backup কত ঘন ঘন?', o: ['সপ্তাহে একবার', 'অন্তত ৪ ঘণ্টা পরপর', 'বছরে একবার'], a: 1, why: 'না হলে ৪ ঘণ্টার বেশি data হারাবেন।' },
  { q: 'Management report-এ সবচেয়ে দরকারি?', o: ['মোট event সংখ্যা', 'বড় ঝুঁকি আর কী সিদ্ধান্ত চাই', 'সব CVE-র তালিকা'], a: 1, why: 'তারা সিদ্ধান্ত নেয়, log পড়ে না।' }] });
