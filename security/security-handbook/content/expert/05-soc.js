(() => { const R = String.raw;

HB.more('siem-xdr', { body: `
<h2>১০টা alert থেকে ৩টা গল্প</h2>
<p>XDR-এর আসল মূল্য একটা কাজে: <b>জোড়া দেওয়া</b>। আমাদের lab-এর ১০টা Sigma alert আলাদা আলাদা দেখলে ১০টা ticket। <code>labs/correlate.py</code> একই মানুষের কাছাকাছি সময়ের alert জোড়ে, আর ঝুঁকির নম্বর যোগ করে:</p>
${code('bash', 'python3 correlate.py', R`
10 alert -> 3 incident

risk 180  svc_backup      20:44-22:05  persistence > collection > defense-impairment
          20:44  New Local or Domain User Created
          20:45  Member Added To Domain Admins
          21:10  Archive Created With Password
          22:05  Security Event Log Cleared
risk 155  old-contractor  23:02-23:09  initial-access > defense-impairment
          23:02  AWS Console Login Without MFA
          23:07  CloudTrail Logging Stopped
          23:09  Security Group Opened To The World
risk 125  salma           10:07-10:08  execution > stealth > persistence
          10:07  Office Application Spawns Shell
          10:07  PowerShell Encoded Command
          10:08  Scheduled Task Runs From User-Writable Path`)}
<p>“Archive Created With Password” একা medium, হয়তো কাল দেখা হতো। কিন্তু নতুন admin তৈরি আর log মোছার মাঝখানে সেটা চুরির প্রস্তুতি। <b>প্রসঙ্গই severity।</b></p>
${code('python: মূল ভাবনা', R`
for a in sorted(alerts, key=lambda a: a["t"]):
    i = next((i for i in incidents if i["user"] == a["user"] and a["t"] - i["last"] <= gap), None)
    if not i: i = new_incident(a)
    if a["title"] not in i["seen"]:                 # একই alert ১০০ বার এলেও নম্বর একবারই
        i["seen"].add(a["title"]); i["risk"] += POINTS[a["level"]]`)}
<h2>Risk-based alerting: দুর্বল সংকেতেরও দাম</h2>
<p>“PowerShell encoded” দিনে ২০০ বার হয়। Alert দিলে কেউ দেখবে না, না দিলে হারাবেন। তৃতীয় পথ: alert নয়, <b>entity-র খাতায় নম্বর</b>। মানুষ ডাকা হবে শুধু মোট নম্বর সীমা পেরোলে, <b>অথবা</b> কয়েকটা আলাদা tactic জুড়লে।</p>
${tbl(['নিয়ম', 'কেন'], [
  ['ঝুঁকি = alert-এর নম্বর × asset-এর গুরুত্ব', 'DC-তে medium, test PC-তে high-এর চেয়ে জরুরি'],
  ['একই rule বারবার হলে একবারই গোনা', 'একটা noisy rule যেন সীমা না পেরোয়'],
  ['নম্বর সময়ের সাথে কমে', 'গত মাসের ঘটনা আজকের সিদ্ধান্তে কম'],
  ['আলাদা tactic-এর সংখ্যা আলাদা সীমা', '৩টা tactic মানে গল্প এগোচ্ছে'],
  ['সীমা প্রতি মাসে মিলিয়ে দেখা', 'দিনে দল যতটা সামলাতে পারে']
])}
<h2>Entity মেলানো: সবচেয়ে বিরক্তিকর, সবচেয়ে জরুরি</h2>
<p>একই মানুষ চার log-এ চার নামে: <code>DEMOCORP\\salma</code>, <code>salma@demo.example</code>, <code>S-1-5-21-…-1104</code>, আর firewall-এ শুধু <code>10.20.4.55</code>। এগুলো এক না করলে correlation অসম্ভব।</p>
${code('python', R`
import re
SID = {"S-1-5-21-1-2-3-1104": "salma"}                               # AD থেকে, রোজ হালনাগাদ
LEASES = [("10.20.4.55", "09:00", "17:30", "HR-PC-01"), ("10.20.4.55", "17:45", "23:59", "HR-PC-02")]   # DHCP

def user(raw):
    raw = SID.get(raw, raw).strip().lower()
    return re.sub(r"^[^\\]+\\|@.*$", "", raw)

def host(ip, hhmm):                                                  # IP সময়ের সাথে বদলায়!
    return next((h for i, a, b, h in LEASES if i == ip and a <= hhmm <= b), "অজানা")

print({user(x) for x in [r"DEMOCORP\salma", "Salma@demo.example", "S-1-5-21-1-2-3-1104"]})
print(host("10.20.4.55", "10:07"), host("10.20.4.55", "21:00"))`, R`
{'salma'}
HR-PC-01 HR-PC-02`)}
<p>শেষ লাইনটা মনে রাখুন। <b>একই IP, দুই সময়ে দুই মানুষের যন্ত্র।</b> DHCP log ছাড়া রাত ৯টার ঘটনার দায় ভুল মানুষের ঘাড়ে পড়ত। তাই DHCP আর VPN-এর log সবসময় SIEM-এ।</p>
<h2>Log-এর তিন সময়</h2>
${tbl(['সময়', 'মানে', 'ভুল হলে'], [
  ['Event time', 'যন্ত্রে ঘটার সময়', 'যন্ত্রের ঘড়ি ভুল হলে timeline উল্টে যায়'],
  ['Ingest time', 'SIEM-এ পৌঁছানোর সময়', 'Laptop offline থাকলে ৬ ঘণ্টা পরে আসে'],
  ['Detection time', 'Rule চলার সময়', 'Rule শেষ ৫ মিনিট দেখে; দেরিতে আসা event কখনো দেখে না']
])}
<p>সমাধান: rule-এর জানালা চলার ব্যবধানের চেয়ে বড় রাখুন (৫ মিনিট পরপর চলে, ১৫ মিনিট দেখে, একই alert বাদ দেয়), অথবা <b>ingest time</b> ধরে চালান আর event time দেখান। আর সব যন্ত্রে NTP, সব log UTC-তে।</p>
<h2>Log pipeline নিজেও একটা production system</h2>
${flow([['উৎস', 'Agent, syslog, API'], ['Buffer', 'Kafka বা disk queue: SIEM বন্ধ থাকলেও হারায় না', 'good'], ['Parse ও ছাঁকা', 'Vector, Logstash, Cribl', 'warn'], ['গরম store', '৩০-৯০ দিন, দ্রুত', 'info'], ['ঠান্ডা store', '১ বছর+, object storage, lock-সহ', 'info']])}
${code('yaml: Vector: দুই পথে পাঠানো', R`
sources:
  fw: { type: syslog, address: "0.0.0.0:5514", mode: tcp }
transforms:
  parsed:
    type: remap
    inputs: [fw]
    source: |
      . |= parse_key_value!(.message)
      .ingest_time = now()
  useful:                                   # দামি SIEM-এ শুধু কাজের অংশ
    type: filter
    inputs: [parsed]
    condition: '.action == "deny" || to_int(.bytes_out) ?? 0 > 100000000'
sinks:
  archive: { type: aws_s3, inputs: [parsed], bucket: "logs-archive", compression: zstd, encoding: { codec: json } }
  siem:    { type: elasticsearch, inputs: [useful], endpoints: ["https://siem.example:9200"] }`)}
<p>সবকিছু সস্তা archive-এ, শুধু কাজেরটা SIEM-এ। তদন্তের দিন archive থেকে ফেরত আনা যায়। এটাই বেশির ভাগ দলের খরচ অর্ধেক করে।</p>
${lab('Correlation বদলে দেখুন', `<ol><li><code>correlate.py</code>-তে <code>gap</code> ১০ মিনিট করুন। কয়টা incident হলো? কোনটা ভেঙে গেল? কোন সীমাটা আপনি বাছতেন, কেন?</li><li>Asset-এর গুরুত্ব যোগ করুন: <code>DC01</code> ও <code>FS01</code> × ১.৫। ক্রম বদলাল?</li><li>svc_backup আর salma কি একই আক্রমণের অংশ? শুধু user দিয়ে জুড়লে সেটা ধরা যায় না। আর কোন entity দিয়ে জুড়তেন? (ইঙ্গিত: host, IP।)</li><li>Ingest দেরি নিয়ে একটা test লিখুন: একটা alert ৬ ঘণ্টা পরে এলে incident-এ ঢোকে?</li></ol>`)}`,
iv: [
  ['Risk-based alerting কী সমস্যা মেটায়?', 'দুর্বল কিন্তু দরকারি সংকেতকে সরাসরি alert না বানিয়ে entity-তে নম্বর হিসেবে জমায়; সীমা বা একাধিক tactic পেরোলে একটা সমৃদ্ধ alert। সংখ্যা কমে, প্রসঙ্গ বাড়ে।'],
  ['Event time আর ingest time আলাদা হলে detection-এ কী হয়?', 'শুধু শেষ কয়েক মিনিটের event time দেখা rule দেরিতে আসা log মিস করে। বড় lookback + dedup, বা ingest time দিয়ে চালানো, আর দেরির monitoring।'],
  ['SIEM-এর খরচ অর্ধেক করতে বললে কী করবেন?', 'কোন log কোন detection বা আইনের জন্য লাগে মাপা; ছাঁকা, অদরকারি ঘর বাদ, tiered storage; সব কাঁচা কপি সস্তা archive-এ; কিছু বাদ দিলে কোন detection অন্ধ হবে সেটা লিখে অনুমোদন।']
]});

HB.more('alert-triage', { body: `
<h2>Base rate: কেন “৯৯% সঠিক” alert-ও বেশির ভাগ মিথ্যা</h2>
<p>একটা detection আক্রমণের ৯৯% ধরে, আর ভালো event-এর মাত্র ১%-এ ভুল করে। দারুণ, তাই না? দিনে ১,০০,০০০ event, তার ১০টা সত্যিই খারাপ:</p>
${code('python', R`
events, bad, tpr, fpr = 100_000, 10, .99, .01
tp, fp = bad * tpr, (events - bad) * fpr
print(f"সত্যি {tp:.0f}, মিথ্যা {fp:.0f}, alert সত্যি হওয়ার সম্ভাবনা {tp/(tp+fp):.1%}")
for f in (.001, .0001): print(f"ভুলের হার {f:.2%} হলে: {tp/(tp+(events-bad)*f):.0%}")`, R`
সত্যি 10, মিথ্যা 1000, alert সত্যি হওয়ার সম্ভাবনা 1.0%
ভুলের হার 0.10% হলে: 9%
ভুলের হার 0.01% হলে: 50%`)}
<p>খারাপ ঘটনা এত বিরল যে সামান্য ভুলের হারও সব ডুবিয়ে দেয়। দুটো শিক্ষা: <b>(১)</b> ভুলের হার কমানো, ধরার হার বাড়ানোর চেয়ে বেশি লাভ। <b>(২)</b> আরেকটা <b>স্বাধীন</b> প্রমাণ জুড়লে সম্ভাবনা লাফিয়ে বাড়ে। ১% + আরেকটা স্বাধীন ৯৯/১ সংকেত = প্রায় ৫০%। তাই triage মানে দ্বিতীয় প্রমাণ খোঁজা।</p>
<h2>মাথার ফাঁদ</h2>
${tbl(['ফাঁদ', 'কেমন দেখায়', 'প্রতিষেধক'], [
  ['Confirmation bias', '“Backup-ই হবে,” তারপর শুধু সেটার প্রমাণ খোঁজা', 'জিজ্ঞেস করুন: কী দেখলে আমি <b>ভুল</b> প্রমাণিত হব?'],
  ['Anchoring', 'প্রথম severity-ই মাথায় বসে যায়', 'Alert-এর label ঢেকে নিজে নম্বর দিন'],
  ['Normalization', '“এটা তো রোজ আসে”', '“রোজ আসে” প্রমাণ নয়; মূল কারণ একবার শেষ পর্যন্ত খুঁজুন'],
  ['Availability', 'গত সপ্তাহের ঘটনার মতো সবকিছু', 'অন্তত দুটো বিকল্প ব্যাখ্যা লিখুন']
])}
<h3>বিকল্প ব্যাখ্যার ছক (ACH)</h3>
<p>ঘটনা: FS01 থেকে রাতে ২১.৮ GB বাইরে। প্রতিটা প্রমাণ কোন ব্যাখ্যার <b>বিরুদ্ধে</b> যায়, সেটা দেখুন:</p>
${tbl(['প্রমাণ', 'Cloud backup', 'Admin-এর কাজ', 'Data চুরি'], [
  ['রাত ৯টা', '✅', '➖', '✅'],
  ['গন্তব্য আগে কখনো দেখা যায়নি', '❌', '➖', '✅'],
  ['Password-সহ archive <code>Public</code> folder-এ', '❌', '❌', '✅'],
  ['এরপর log মোছা', '❌', '❌', '✅'],
  ['Change ticket নেই', '❌', '❌', '✅']
], 'যে ব্যাখ্যার বিরুদ্ধে সবচেয়ে কম প্রমাণ, সেটাই এগিয়ে। পক্ষের প্রমাণ গোনা নয়')}
<h2>ধরন ধরে triage: দ্রুত গাইড</h2>
${tbl(['Alert', 'প্রথম ৩ প্রশ্ন', 'Benign যেমন হয়', 'সাথে সাথে escalate'], [
  ['Impossible travel', 'VPN? একই device? MFA কীভাবে পেরোল?', 'Mobile data আর অফিস Wi-Fi', 'নতুন device + নতুন mail rule'],
  ['Encoded PowerShell', 'Parent কে? decode করলে কী? কোন user?', 'SCCM, Intune', 'Parent Office/browser, ভেতরে download'],
  ['বড় upload', 'গন্তব্য চেনা? আগে কখনো? কোন process?', 'OneDrive, backup', 'বিরল IP, archive, রাত'],
  ['নতুন admin', 'Ticket? কে করল? সেই account-এর login কোথা থেকে?', 'IT-র কাজ', 'Ticket নেই, বা service account করেছে'],
  ['Malware quarantined', 'চলেছিল, না শুধু নেমেছিল? কোথা থেকে এলো?', 'Download-এই ধরা', 'চলার <b>পরে</b> ধরা: আগের কাজগুলো দেখুন'],
  ['DNS, চেনা খারাপ domain', 'উত্তর পেয়েছে? এরপর সংযোগ? কোন process?', 'Email scanner, sandbox', 'সংযোগ হয়েছে + বারবার']
])}
${warn('“Blocked” আর “Quarantined” শেষ নয়, শুরু', 'একটা ধরা পড়েছে মানে কেউ চেষ্টা করছে। সে আর কী চেষ্টা করেছে যেটা ধরা পড়েনি? একই উৎস, একই সময়, অন্য যন্ত্র: সবসময় ২ মিনিটের একটা খোঁজ।')}
<h2>Triage query: এক কপি, সব alert-এ</h2>
<p>প্রতিবার নতুন করে query না লিখে একটা “সব দেখাও” query বানিয়ে রাখুন। Lab-এর SQL দিয়ে:</p>
${code('bash: একজন user-এর পুরো দিন', R`python3 query.py "
SELECT time, host, event_id, COALESCE(image, cmd, '') AS what FROM win
WHERE lower(user) LIKE '%svc_backup' ORDER BY time"`)}
${code('kql: entity-র চারপাশে ±১ ঘণ্টা', R`
let who = "svc_backup"; let t0 = datetime(2026-05-04T21:10:00Z); let w = 1h;
union withsource=Tbl SecurityEvent, SigninLogs, DeviceProcessEvents, DeviceNetworkEvents, OfficeActivity
| where TimeGenerated between (t0 - w .. t0 + w)
| where * has who
| project TimeGenerated, Tbl, Computer = coalesce(column_ifexists("Computer", ""), column_ifexists("DeviceName", "")), pack_all()
| order by TimeGenerated asc`)}
<h2>Shift handover: যেখানে ঘটনা হারায়</h2>
${code('handover নোট', R`
খোলা     INC-204  FS01 বড় upload. Isolate করা হয়েছে ২২:৪০. বাকি: archive উদ্ধার. মালিক: রাফি. পরের দেখা ০১:০০
নজরে     hr-pc-07  অদ্ভুত DNS, এখনো benign মনে হচ্ছে. আবার হলে: INC খুলুন, process দেখুন
বদলেছে   Rule "Encoded PowerShell" SCCM-এর জন্য tune, CHG-88. ৭ দিন নজর
ভাঙা     Firewall-2-এর log ২১:১০ থেকে আসছে না. Network দল জানে, INC-205
শান্ত    VPN, mail: অস্বাভাবিক কিছু নেই`)}
<p>“ভাঙা” লাইনটা অবশ্যই। যে log আসছে না, পরের shift সেটার নীরবতাকে শান্তি ভেবে নেবে।</p>
<h2>নিজেকে ভালো করা: পরিমাপ আর QA</h2>
<ul><li>প্রতি সপ্তাহে বন্ধ করা ১০টা alert এলোমেলো বেছে আরেকজন আবার দেখবে। একমত না হলে শাস্তি নয়, playbook ঠিক।</li><li>False positive বন্ধ করার সময় কারণের <b>code</b> দিন (চেনা tool, ভুল config, rule বেশি ঢিলা, data ভুল)। মাস শেষে এটাই tuning-এর তালিকা।</li><li>যে alert-এ সবসময় একই তিনটা কাজ করেন, সেটা automate করুন। মানুষ লাগবে বিচারে, কপি-paste-এ নয়।</li></ul>
${lab('নিজের বিচার পরীক্ষা', `<ol><li>Base rate-এর code-এ <code>bad</code> ১ করুন। এখন সম্ভাবনা কত? দলকে কীভাবে বোঝাবেন কেন “ভালো” rule-ও tune করতে হয়?</li><li><code>correlate.py</code>-এর ৩টা incident-এর জন্য ACH ছক বানান, প্রতিটায় অন্তত তিনটা ব্যাখ্যা।</li><li>ওপরের query দিয়ে <code>old-contractor</code> বা <code>salma</code>-র পুরো timeline বের করুন। কোথায় আর data নেই, লিখুন।</li><li>আজকের “shift”-এর জন্য handover নোট লিখুন, ৫ লাইনে।</li></ol>`)}`,
iv: [
  ['৯৯% সঠিক detection-এ বেশির ভাগ alert মিথ্যা কেন?', 'Base rate: খারাপ ঘটনা খুব বিরল, তাই ১% ভুলও হাজারটা মিথ্যা বানায়। ভুলের হার কমানো, ভালো ছাঁকনি আর স্বাধীন দ্বিতীয় প্রমাণ লাগে।'],
  ['আপনার প্রথম অনুমান ভুল হতে পারে, কীভাবে সামলান?', 'একাধিক ব্যাখ্যা লেখা, প্রতিটাকে মিথ্যা প্রমাণ করতে পারে এমন তথ্য খোঁজা, নোটে নিশ্চয়তার মাত্রা, আর নতুন প্রমাণে মত বদলানো।'],
  ['EDR malware quarantine করেছে। Alert বন্ধ করবেন?', 'আগে দেখব চলেছিল কি না, কীভাবে এলো, parent/child, তার আগে-পরে কী, আর কোন যন্ত্রে একই file বা উৎস। পরিষ্কার হলে কারণসহ বন্ধ।']
]});

HB.more('threat-intel', { body: `
<h2>Intel-এর নিশ্চয়তা মাপা: দুটো আলাদা প্রশ্ন</h2>
<p>“একজন বলেছে” আর “তথ্যটা সত্যি” এক কথা নয়। গোয়েন্দারা তাই দুটো আলাদা নম্বর দেন (<b>Admiralty code</b>):</p>
${tbl(['উৎস কতটা ভরসার', 'তথ্য কতটা নিশ্চিত'], [
  ['A: সবসময় নির্ভরযোগ্য', '1: অন্য উৎসেও নিশ্চিত'],
  ['B: সাধারণত নির্ভরযোগ্য', '2: সম্ভবত সত্যি'],
  ['C: মোটামুটি', '3: হতে পারে'],
  ['D: সাধারণত নয়', '4: সন্দেহজনক'],
  ['E: অনির্ভরযোগ্য, F: জানা নেই', '5: অসম্ভব মনে হয়, 6: বলা যায় না']
])}
<p>“B2” মানে ভালো উৎস, সম্ভবত সত্যি। আর নিজের লেখায় ব্যবহার করুন নির্দিষ্ট শব্দ: “প্রায় নিশ্চিত (৯৫%+),” “সম্ভবত (৫৫-৮০%),” “সম্ভব কিন্তু প্রমাণ নেই।” “হতে পারে” একা কথাটা একেকজন একেকভাবে বোঝে।</p>
<h2>Diamond Model: চার কোণ ধরে এগোনো</h2>
${graph({ h: 290, nodes: { a: [360, 40, 'Adversary\nকে?', 'bad'], i: [130, 145, 'Infrastructure\nIP, domain', 'warn'], c: [590, 145, 'Capability\nmalware, কৌশল', 'warn'], v: [360, 245, 'Victim\nকাকে, কেন?', 'info'] }, edges: [['a', 'i', ''], ['a', 'c', ''], ['i', 'v', ''], ['c', 'v', ''], ['i', 'c', '']], cap: 'এক কোণ জানলে দাগ ধরে পাশের কোণে যান: একে বলে pivot' })}
<p>উদাহরণ: আপনার কাছে একটা domain আছে (infrastructure)। → একই IP-তে আর কোন domain? একই certificate কোথায়? (আরও infrastructure) → কোন file ওখানে যোগাযোগ করে? (capability) → সেই file আর কোন দেশে, কোন খাতে দেখা গেছে? (victim) → আমরা কি সেই খাতে?</p>
<h2>IOC-র আয়ু: বাসি intel নিজেই বিপদ</h2>
${code('python: সময়ের সাথে নম্বর কমা', R`
HALF_LIFE = {"ip": 7, "domain": 30, "url": 14, "sha256": 365}         # দিন, নিজের data দিয়ে ঠিক করুন

def score(kind, confidence, age_days, seen_by=1):
    s = confidence * .5 ** (age_days / HALF_LIFE[kind])
    return min(100, s * (1 + .15 * (seen_by - 1)))                    # একাধিক স্বাধীন উৎস হলে একটু বাড়ে

for x in [("ip", 80, 1, 1), ("ip", 80, 30, 1), ("domain", 80, 30, 3), ("sha256", 90, 200, 1)]:
    s = score(*x); print(f"{x[0]:7} বয়স {x[2]:3} দিন  {s:5.1f}  {'block' if s >= 70 else 'alert' if s >= 40 else 'শুধু প্রসঙ্গ' if s >= 10 else 'বাদ'}")`, R`
ip      বয়স   1 দিন   72.5  block
ip      বয়স  30 দিন    4.1  বাদ
domain  বয়স  30 দিন   52.0  alert
sha256  বয়স 200 দিন   61.6  alert`)}
<p>কেন IP এত দ্রুত মরে? আজ যে cloud IP থেকে আক্রমণ, পরের সপ্তাহে সেটা হয়তো একটা নিরীহ দোকানের। এক বছরের পুরনো IP তালিকা block করা মানে নিজের গ্রাহক আটকানো। আর কখনো feed থেকে সরাসরি block নয়, আগে <b>নিজের allow-list</b>-এর সাথে মেলান: কোনো feed-এ <code>8.8.8.8</code> বা নিজের CDN ঢুকে পড়া বিরল নয়।</p>
<h2>STIX আর TAXII: যন্ত্রে যন্ত্রে কথা</h2>
${code('json: STIX 2.1', R`
{ "type": "indicator", "spec_version": "2.1",
  "id": "indicator--0b4f7e1a-5c0d-4d0e-9a53-2f6f0c1f9e11",
  "created": "2026-05-04T22:00:00.000Z", "modified": "2026-05-04T22:00:00.000Z",
  "name": "Beacon destination, INC-204",
  "pattern": "[ipv4-addr:value = '203.0.113.77']", "pattern_type": "stix",
  "valid_from": "2026-05-04T10:10:00Z", "valid_until": "2026-06-03T10:10:00Z",
  "confidence": 85, "indicator_types": ["malicious-activity"] }`)}
<p>STIX হলো চিঠির ভাষা, TAXII হলো ডাকঘর। <code>valid_until</code> ঘরটা দিতে কখনো ভুলবেন না। বিনামূল্যে শুরু করতে <b>MISP</b> বা <b>OpenCTI</b>।</p>
<h2>প্রশ্ন থেকে শুরু: Intelligence requirement</h2>
${tbl(['কার প্রশ্ন', 'প্রশ্ন', 'উত্তর যে সিদ্ধান্ত বদলায়'], [
  ['CISO', 'আমাদের খাতে এ বছর ransomware কীভাবে ঢুকছে?', 'পরের বছরের বাজেট'],
  ['Detection', 'সেই দলগুলো ঢোকার পরে কী করে?', 'কোন ৫টা rule আগে'],
  ['Vulnerability', 'কোন CVE এ সপ্তাহে ব্যবহার হচ্ছে?', 'আজ রাতে কী patch'],
  ['Fraud', 'আমাদের নামে নকল site আছে?', 'Takedown']
])}
<p>যে intel কোনো সিদ্ধান্ত বদলায় না, সেটা খবর, intelligence নয়।</p>
<h2>নিজের ঘটনাই সেরা intel</h2>
<p>হাজার টাকার feed-এর চেয়ে আপনার নিজের শেষ ১০টা incident বেশি কাজের: কোথা দিয়ে ঢুকেছে, কোন কৌশল, কতক্ষণে ধরা পড়েছে। একটা table বানান আর ATT&CK-এ বসান। প্যাটার্ন বেরোলে (ধরুন ১০টার ৬টাই চুরি করা session) পরের তিন মাসের কাজ ঠিক হয়ে গেল।</p>
<h2>Report পড়ে detection: লেগে থাকা কৌশল</h2>
<p>একটা ২০ পাতার vendor report-এ তিন রঙের কলম চালান:</p>
<ol><li><b>লাল: আচরণ।</b> “Office থেকে rundll32 চালিয়ে…” → Sigma rule।</li><li><b>হলুদ: IOC।</b> → মেয়াদসহ তালিকা, আর <b>পেছনের ৯০ দিনে</b> খোঁজা (retro-hunt)।</li><li><b>নীল: কী থাকলে ঠেকত।</b> → hardening ticket।</li></ol>
<p>লাল অংশই সবচেয়ে দামি, আর সবচেয়ে বেশি মানুষ হলুদ নিয়েই থেমে যায়।</p>
${lab('Report থেকে কাজে', `<ol><li>CISA-র একটা “#StopRansomware” advisory নিন। তিন রঙে ভাগ করুন।</li><li>লাল থেকে একটা Sigma rule লিখে <code>mini_sigma.py</code>-তে চালান।</li><li>ওপরের <code>score()</code>-এ <code>HALF_LIFE</code> বদলে দেখুন কোন সিদ্ধান্তগুলো সবচেয়ে স্পর্শকাতর।</li><li>INC-204-এর ৩টা IOC থেকে STIX বানান, আর একটা প্রশ্ন লিখুন যার উত্তর পেলে আপনার অফিসের কোনো সিদ্ধান্ত বদলাবে।</li></ol>`)}`,
iv: [
  ['Diamond Model কীভাবে কাজে লাগান?', 'Adversary, infrastructure, capability, victim: এক কোণের তথ্য থেকে সম্পর্ক ধরে অন্যগুলোয় pivot, ফাঁক দেখা, আর আলাদা ঘটনা একই অভিযানের কি না বিচার।'],
  ['IOC কতদিন রাখবেন?', 'ধরন অনুযায়ী: IP দিন-সপ্তাহ, domain সপ্তাহ-মাস, hash অনেক দিন। Confidence সময়ের সাথে কমে, মেয়াদ শেষে block থেকে নামে, কিন্তু পুরনো log খোঁজার জন্য ইতিহাস থাকে।'],
  ['Attribution নিয়ে management জানতে চায় “কোন দেশ?” কী বলবেন?', 'প্রতিরক্ষার সিদ্ধান্তে সাধারণত দেশের নাম লাগে না; কৌশল লাগে। জানা ও অনুমান আলাদা করে, নিশ্চয়তার মাত্রাসহ বলব, নকল চিহ্নের (false flag) কথা মনে রেখে।']
]});

HB.more('threat-hunting', { body: `
<h2>পুরো একটা hunt, প্রশ্ন থেকে শেষ পর্যন্ত</h2>
<p><b>প্রসঙ্গ:</b> CISA জানাল আমাদের খাতে attacker-রা বৈধ remote access tool (AnyDesk, ScreenConnect) ব্যবহার করে থেকে যাচ্ছে। EDR এগুলোকে malware বলে না, কারণ এগুলো malware নয়।</p>
${code('hunt plan: H-017', R`
Hypothesis  কোনো workstation-এ IT-র অনুমোদন ছাড়া remote access tool চলছে
ATT&CK      T1219 Remote Access Tools
লাগবে       Process creation (৩০ দিন), DNS, software inventory
অনুমোদিত    শুধু ScreenConnect, শুধু IT-র OU, instance id abc123
সফল হলে     অচেনা tool বা অচেনা instance পাওয়া
ব্যর্থ হলে     ডেটার coverage ৯৫%+ থাকলে “পাওয়া যায়নি” লেখা যাবে
সময়         ৪ ঘণ্টা`)}
${code('kql: চারভাবে একই জিনিস খোঁজা', R`
let tools = dynamic(["anydesk", "screenconnect", "teamviewer", "rustdesk", "atera", "splashtop", "netsupport"]);
// ১. নাম দিয়ে (সবচেয়ে সহজ, সবচেয়ে সহজে ফাঁকি)
DeviceProcessEvents | where FileName has_any (tools) or ProcessVersionInfoProductName has_any (tools)
| summarize hosts = dcount(DeviceName), first = min(Timestamp), users = make_set(AccountName, 5) by ProcessVersionInfoProductName, FolderPath;
// ২. নাম বদলালেও: file-এর ভেতরের আসল নাম
DeviceProcessEvents | where isnotempty(ProcessVersionInfoOriginalFileName) and tolower(FileName) != tolower(ProcessVersionInfoOriginalFileName)
| where ProcessVersionInfoOriginalFileName has_any (tools);
// ৩. Network দিয়ে
DeviceNetworkEvents | where RemoteUrl has_any ("anydesk.com", "screenconnect.com", "teamviewer.com", "rustdesk.com")
| summarize count(), processes = make_set(InitiatingProcessFileName, 5) by DeviceName, RemoteUrl;
// ৪. অচেনা folder থেকে
DeviceProcessEvents | where FolderPath has_any (@"\Users\Public\", @"\Downloads\", @"\Temp\") and FileName has_any (tools)`)}
<p>চারটা একসাথে কেন? একটা উপায় ফাঁকি দেওয়া সহজ, চারটা একসাথে কঠিন। এবার ফল সাজান: ৪১২টা যন্ত্রে একই অনুমোদিত instance (বাদ), ৩টায় AnyDesk (একজন vendor, দুজন অচেনা), ১টায় নাম বদলানো। <b>৪১২ থেকে ৩টা প্রশ্ন।</b></p>
<h2>পরিসংখ্যানের ছোট বাক্স</h2>
${tbl(['কৌশল', 'প্রশ্ন', 'কখন ভালো'], [
  ['Stacking / frequency', 'সবচেয়ে বিরল কী?', 'অনেক একই রকম যন্ত্র'],
  ['First seen', 'গত ৩০ দিনে প্রথমবার কী এলো?', 'Domain, ASN, admin login'],
  ['Z-score, নিজের সাথে তুলনা', 'আজ কি নিজের স্বাভাবিকের বাইরে?', 'Byte, login সংখ্যা'],
  ['Clustering', 'কোন যন্ত্রটা দলের মতো আচরণ করে না?', 'Server-এর ভূমিকা'],
  ['Graph', 'কে হঠাৎ নতুন কারও সাথে কথা বলছে?', 'Internal movement'],
  ['Long tail', 'যেগুলো একবারই ঘটেছে', 'Service, scheduled task']
])}
${code('python: first-seen, lab data-তে', R`
import csv
from collections import defaultdict
first, by = {}, defaultdict(set)
for r in csv.DictReader(open("data/flows.csv")):
    first[r["dst"]] = min(first.get(r["dst"], r["time"]), r["time"]); by[r["dst"]].add(r["src"])
rare = sorted((d for d in by if len(by[d]) == 1 and not d.startswith("10.")), key=first.get)
print(len(by), "গন্তব্য,", len(rare), "টায় শুধু একজন গেছে:", *rare)`, '98 গন্তব্য, 2 টায় শুধু একজন গেছে: 203.0.113.77 203.0.113.99')}
<h3>গড় আর standard deviation-এর ফাঁদ</h3>
<p>Network-এর data প্রায় কখনো সুন্দর ঘণ্টার মতো নয়; কয়েকটা বিশাল মান গড়টাই টেনে নেয়। তাই গড়ের বদলে <b>median</b>, আর standard deviation-এর বদলে <b>MAD</b> ব্যবহার করুন:</p>
${code('python', R`
from statistics import mean, median, pstdev
days = [1.1, .9, 1.3, 1.0, 9.8, 1.2, .8]; today = 4.0                 # GB। একদিন মাসিক backup ছিল
mad = median(abs(x - median(days)) for x in days) * 1.4826
print(f"গড়-ভিত্তিক z = {(today-mean(days))/pstdev(days):.1f}   median-ভিত্তিক z = {(today-median(days))/mad:.1f}")`, 'গড়-ভিত্তিক z = 0.6   median-ভিত্তিক z = 9.8')}
<p>একদিনের backup গড়টাকে এমন নষ্ট করল যে ৪ GB স্বাভাবিক মনে হচ্ছে (০.৬)। Median ঠিকই চিৎকার করল (৯.৮)।</p>
<h2>না পাওয়াও একটা ফল, যদি দেখতে পেতেন</h2>
<p>“কিছু পাইনি” লেখার আগে তিনটা যাচাই:</p>
<ol><li><b>Coverage:</b> কত ভাগ যন্ত্রের data ছিল? ৭০% হলে উত্তর “৭০%-এ পাইনি।”</li><li><b>Visibility test:</b> নিজে নিরীহভাবে কাজটা করে দেখুন (নিজের lab যন্ত্রে AnyDesk চালিয়ে)। Query ধরল?</li><li><b>সময়:</b> ৩০ দিনের log, কিন্তু attacker ৬০ দিন আগে এসে থাকতে পারে।</li></ol>
<h2>Hunt থেকে স্থায়ী লাভ</h2>
${flow([['Hunt', '৪ ঘণ্টা'], ['Detection', 'H-017 → rule “অচেনা RMM”', 'good'], ['Hardening', 'App Control-এ অচেনা RMM বন্ধ', 'good'], ['Data', 'OriginalFileName আসছিল না, ঠিক করা', 'info'], ['জ্ঞান', 'অনুমোদিত tool-এর তালিকা', 'info']])}
<p>একই hunt দ্বিতীয়বার হাতে করতে হলে প্রথমবার কাজ শেষ হয়নি।</p>
<h2>UEBA আর ML: কী আশা করবেন</h2>
<p>ML “অস্বাভাবিক” খুঁজে দেয়, “খারাপ” নয়। বছর শেষে হিসাব বিভাগের সবাই অস্বাভাবিক। তাই ML-এর ফলকে সরাসরি alert না বানিয়ে hunting-এর শুরু বা risk score-এর একটা অংশ বানান। আর জিজ্ঞেস করুন: কেন এটা অস্বাভাবিক বলছে, বলতে পারে? না পারলে analyst-ও বিচার করতে পারবে না।</p>
${lab('H-018: নিজের hunt', `<ol><li>First-seen script-টা চালান। পাওয়া গন্তব্যগুলোর কোনটা beacon, কোনটা চুরি, আগের অধ্যায়ের সাথে মেলান।</li><li><code>dns.csv</code>-এ একই ভাবনা: কোন domain-এ শুধু একজন client যায়?</li><li>MAD দিয়ে <code>flows.csv</code>-এ প্রতিটা src-এর ঘণ্টাপ্রতি byte-এর অস্বাভাবিক ঘণ্টা বের করুন।</li><li>পুরো hunt report লিখুন: plan, query, ফল, coverage, আর অন্তত একটা স্থায়ী লাভ।</li></ol>`)}`,
iv: [
  ['Hunt-এ কিছু পেলেন না। কীভাবে report করবেন?', 'Hypothesis, data ও coverage, সময়সীমা, visibility test হয়েছে কি না, তারপর “এই সীমার মধ্যে পাওয়া যায়নি”। সাথে নতুন detection, পাওয়া data ফাঁক ও hardening সুপারিশ।'],
  ['বৈধ remote tool-এর অপব্যবহার কীভাবে ধরবেন?', 'অনুমোদিত tool/instance-এর তালিকা, তার বাইরের সব: নাম, OriginalFileName, signer, network, অস্বাভাবিক folder; তারপর App Control দিয়ে বন্ধ।'],
  ['গড়ের বদলে median কেন?', 'Security data-র লেজ লম্বা; কয়েকটা বড় মান গড় ও SD ফুলিয়ে আসল অস্বাভাবিকতা ঢেকে দেয়। Median/MAD তাতে নড়ে না।']
]});

HB.more('incident-response', { body: `
<h2>সিদ্ধান্তের গাছ: isolate করব কি না</h2>
<p>নতুনরা ভাবে সবসময় সাথে সাথে বিচ্ছিন্ন করা ভালো। অভিজ্ঞরা জানে, একটা যন্ত্র কেটে দিলে attacker বুঝে যায়, আর অন্য পাঁচটা যন্ত্র থেকে কাজ চালায়। তাহলে?</p>
${flow([['ক্ষতি এখন হচ্ছে?', 'Encrypt, মোছা, data যাচ্ছে', 'bad'], ['হ্যাঁ: এখনই কাটুন', 'সম্পূর্ণ না জানলেও', 'bad'], ['না: কতটা ছড়িয়েছে?', 'কয়েক ঘণ্টা চুপচাপ মাপুন', 'warn'], ['সব একসাথে', 'সব host, account, session, IP একই মিনিটে', 'good']])}
<p>“একসাথে কাটা”-র আগে একটা তালিকা লাগে। এটা না থাকলে কাটবেন না:</p>
${code('containment plan: INC-204', R`
সময়       ০২:০০ UTC, সবাই একই call-এ
Host       FS01, DC01 (নজরে, বন্ধ নয়), ACC-PC-09        -> EDR isolate      মালিক: রাফি
Account    svc_backup, helpdesk2, salma                  -> disable + session বাতিল + Kerberos ticket   মালিক: নীলা
Network    203.0.113.77, 203.0.113.99                    -> firewall + DNS    মালিক: তানভীর
থেকে যাওয়া  Scheduled task "Updater", নতুন admin            -> প্রমাণ রেখে সরানো  মালিক: রাফি
যাচাই      ৩০ মিনিট পর: একই ৪টা query আবার              -> কেউ ফিরেছে?
উল্টানো    svc_backup বন্ধে রাতের backup হবে না; হাতে চালাবে IT Ops`)}
<h2>Scoping: “আর কোথায়?” প্রশ্নের চক্র</h2>
${graph({ h: 290, nodes: { s: [90, 145, 'একটা সূত্র', 'info', 'round'], q: [290, 145, 'সব যন্ত্রে\nখোঁজো', 'warn'], n: [290, 45, 'নতুন যন্ত্র বা\naccount?', 'warn'], d: [290, 245, 'নতুন কিছু নেই\n= ব্যাপ্তি জানা', 'good'], t: [570, 45, 'সেটার\ntimeline', 'info'] }, edges: [['s', 'q', ''], ['q', 'n', ''], ['q', 'd', '', 'good'], ['n', 't', ''], ['t', 'q', 'নতুন সূত্র', 'dash']], cap: 'পরপর দুই পাক নতুন কিছু না এলে তবেই থামা' })}
<p>প্রতিটা পাকে চার রকম সূত্র খুঁজুন: file (hash, path), পরিচয় (account, session), network (IP, domain, JA4), আর <b>আচরণ</b> (একই command-এর ধরন)। শুধু hash দিয়ে খুঁজলে বাকি যন্ত্রগুলো বাদ যাবে, কারণ সেখানে file-টা হয়তো আলাদা।</p>
<h2>Linux host-এ কী সংগ্রহ করবেন, এক script-এ</h2>
${code('bash: collect.sh (শুধু পড়ে; ফল বাইরের disk-এ)', R`
#!/usr/bin/env bash
set -u; O="\${1:?গন্তব্য folder}/$(hostname)-$(date -u +%Y%m%dT%H%M%SZ)"; mkdir -p "$O"; exec 2>"$O/errors.txt"
run() { n=$1; shift; { echo "# $*  @ $(date -u +%FT%TZ)"; timeout 60 "$@"; } > "$O/$n.txt"; }
run 01-time      date -u
run 02-net       ss -tunap
run 03-proc      ps -eo pid,ppid,user,lstart,cmd --forest
run 04-deleted   bash -c 'ls -l /proc/[0-9]*/exe | grep deleted'
run 05-users     bash -c 'last -Faiw; echo; who -a; echo; cat /etc/passwd'
run 06-persist   bash -c 'ls -la /etc/cron* /var/spool/cron* /etc/systemd/system; systemctl list-timers --all'
run 07-keys      bash -c 'find /root /home -maxdepth 3 -name authorized_keys -exec ls -la {} + -exec cat {} +'
run 08-recent    find /etc /usr/local /opt /tmp /var/tmp /dev/shm -xdev -type f -mtime -7 -printf '%T+ %u %m %s %p\n'
run 09-log       journalctl --since "-7 days" -n 50000 -o short-iso-precise
( cd "$O" && sha256sum ./*.txt > SHA256SUMS ); echo "$O"`.replaceAll('\\$', '$'))}
<p>ক্রমটা ইচ্ছাকৃত: সবচেয়ে দ্রুত হারায় যা (সংযোগ, process), তা আগে। শেষে hash, যাতে পরে প্রমাণ করা যায় কিছু বদলায়নি। <code>timeout 60</code> আছে, যাতে একটা ধীর command পুরো সংগ্রহ আটকে না দেয়। Memory লাগলে এর <b>আগে</b>। বড় প্রতিষ্ঠানে একই কাজ হাজার যন্ত্রে একসাথে করে <b>Velociraptor</b>।</p>
<h2>চারটা playbook, এক পাতায়</h2>
${tbl(['ঘটনা', 'প্রথম ১৫ মিনিট', 'ভোলা যাবে না', '“শেষ” মানে'], [
  ['Account দখল (M365)', 'Session বাতিল, password, নতুন MFA device মোছা', '<b>Mail forwarding rule, OAuth app, delegate</b>', 'কোন mail পড়েছে জানা; গ্রাহককে নকল invoice গেছে কি না'],
  ['Ransomware', 'ছড়ানো বন্ধ, backup আলাদা করা', 'Encrypt না হওয়া যন্ত্রেও attacker থাকে', 'ঢোকার পথ বন্ধ, নতুন পরিচয়, পরিষ্কার জায়গায় restore'],
  ['Web server আক্রান্ত', 'Snapshot, internet থেকে সরানো', 'ওই server-এর সব secret বদল', 'মূল ছিদ্র সারানো; নতুন image'],
  ['Insider', 'HR ও আইন <b>আগে</b>, চুপচাপ', 'পরিচিত কাউকে বলা নয়', 'প্রমাণ আইনসম্মতভাবে রাখা']
])}
<h2>ফেরা: ক্রম ভুল হলে দ্বিতীয়বার</h2>
${flow([['পরিচয়', 'AD পরিষ্কার বা নতুন, krbtgt ×২', 'bad'], ['Security tool', 'EDR, log চালু', 'warn'], ['মূল সেবা', 'DNS, DHCP', 'info'], ['ব্যবসা', 'গুরুত্বের ক্রমে', 'info'], ['নজর', '৩০ দিন বাড়তি', 'good']])}
<p>Backup থেকে ফেরানোর আগে একটা প্রশ্ন: <b>attacker কবে ঢুকেছিল?</b> সে ৪০ দিন আগে ঢুকে থাকলে ৩০ দিনের backup-ও তার দরজাসহ ফিরবে। তাই data ফেরান backup থেকে, কিন্তু <b>system বানান নতুন করে</b>।</p>
<h2>কথা বলা: কাকে, কবে, কী</h2>
${code('প্রথম বার্তা (৩০ মিনিটের মধ্যে, management)', R`
কী জানি     ২১:৩০-২১:৫১ FS01 থেকে প্রায় ২২ GB বাইরে গেছে। যন্ত্রটা আলাদা করা হয়েছে ২২:৪০-এ।
কী জানি না   কোন file, আর কীভাবে ঢুকেছে।
প্রভাব       Shared drive বন্ধ। বিক্রি চলছে।
এখন করছি    ব্যাপ্তি মাপা, log উদ্ধার।
সিদ্ধান্ত চাই  আইনি পরামর্শক এখনই যোগ করব? (সুপারিশ: হ্যাঁ)
পরের খবর    ০১:০০`)}
<p>সময়সীমা আইন অনুযায়ী বদলায়: GDPR-এ জানার ৭২ ঘণ্টার মধ্যে কর্তৃপক্ষকে, EU-র NIS2-তে ২৪ ঘণ্টায় প্রাথমিক সতর্কতা, card-এর ক্ষেত্রে সাথে সাথে bank ও brand-কে। আপনার দেশ ও খাতের নিয়ম <b>আগে</b> আইনজীবীর সাথে মিলিয়ে runbook-এ লিখে রাখুন। আর ঘটনার সময় কথা বলুন <b>আলাদা পথে</b>: attacker হয়তো আপনার mail আর Teams পড়ছে।</p>
<h2>মূল কারণ: “কেউ click করেছে” শেষ উত্তর নয়</h2>
${tbl(['কেন?', 'উত্তর'], [
  ['Data গেল কেন?', 'svc_backup দিয়ে FS01-এ ঢুকেছে'],
  ['svc_backup পেল কেন?', 'তার password একটা PC-তে জমা ছিল'],
  ['একটা PC থেকে সব কেন?', 'svc_backup Domain Admin'],
  ['Domain Admin কেন?', '২০১৯-এ “আপাতত” দেওয়া, কেউ আর দেখেনি'],
  ['<b>কেউ দেখেনি কেন?</b>', '<b>Service account-এর কোনো মালিক বা review নেই</b>']
], 'শেষ উত্তরটা সারালে শুধু এই ঘটনা নয়, এই ধরনের সব ঘটনা কমে')}
${lab('Containment মহড়া', `<ol><li><code>correlate.py</code>-র svc_backup incident নিয়ে ওপরের ছাঁচে পুরো containment plan লিখুন।</li><li>নিজের VM-এ <code>collect.sh</code> চালান। Output পড়ে বলুন: যন্ত্রটা কবে শেষ চালু হয়েছে, কে login করেছে, কোন port খোলা।</li><li>“M365 account দখল” playbook-টা নিজের test account-এ হাতে করুন: forwarding rule, connected app, recovery তথ্য কোথায়?</li><li>৫ বার কেন জিজ্ঞেস করে case study-র মূল কারণ লিখুন। শেষ উত্তর কি কোনো মানুষের দোষ? তাহলে আরও একবার জিজ্ঞেস করুন।</li></ol>`)}`,
iv: [
  ['একটা যন্ত্র আক্রান্ত, data যাচ্ছে না। সাথে সাথে isolate করবেন?', 'নির্ভর করে। ক্ষতি না হলে দ্রুত ব্যাপ্তি মাপা, তারপর সব host/account/IP একসাথে কাটা, যাতে attacker সতর্ক হয়ে অন্য পথে না যায়। ক্ষতি শুরু হলে সাথে সাথে।'],
  ['M365 account দখলের পরে password reset যথেষ্ট?', 'না। Session ও refresh token বাতিল, নতুন যোগ হওয়া MFA, inbox/forwarding rule, OAuth consent, delegate; তারপর কী পড়া বা পাঠানো হয়েছে।'],
  ['Ransomware-এর পরে backup থেকে restore-এর আগে কী নিশ্চিত করবেন?', 'ঢোকার পথ বন্ধ, পরিচয় system পরিষ্কার, backup attacker ঢোকার আগের বা শুধু data, আলাদা পরিষ্কার network-এ scan, EDR চালু, আর ব্যবসার ক্রম।']
]});

HB.more('governance', { body: `
<h2>Risk register: যেটা মানুষ আসলে ব্যবহার করে</h2>
<p>বেশির ভাগ risk register-এ লেখা থাকে “Cyber attack, High।” এটা দিয়ে কেউ সিদ্ধান্ত নিতে পারে না। ভালো একটা ঝুঁকি এক বাক্যে তিনটা জিনিস বলে: <b>কারণ → ঘটনা → ফল।</b></p>
${code('R-014', R`
ঝুঁকি      Service account-এর পুরনো password আর Domain Admin অধিকার থাকায় (কারণ)
          একটা PC দখল হলে পুরো domain দখল হতে পারে (ঘটনা),
          ফলে ৫-১০ দিন ব্যবসা বন্ধ ও গ্রাহকের data ফাঁস (ফল)
এখন        সম্ভাবনা ৪/৫, প্রভাব ৫/৫        পরে (লক্ষ্য)  ২/৫, ৪/৫
মালিক      IT Operations প্রধান            <- security দল নয়!
সিদ্ধান্ত    কমানো: gMSA, tiering. ৩০ জুনের মধ্যে. খরচ ৪ লাখ
প্রমাণ      attack path-এর সংখ্যা: ৩৮ -> লক্ষ্য ০
দেখা       মাসিক`)}
<p>“মালিক” লাইনটা সবচেয়ে বেশি ভুল হয়। Security দল ঝুঁকি <b>দেখায়</b>, কিন্তু ঝুঁকির মালিক সেই মানুষ যে ব্যবসাটা চালায় আর ঠিক করার ক্ষমতা রাখে। মালিক “accept” বললে সেটা লিখিত, মেয়াদসহ।</p>
<h2>ISO 27001 আর SOC 2: ভেতরে আসলে কী হয়</h2>
${tbl(['', 'ISO/IEC 27001', 'SOC 2'], [
  ['কী', 'একটা management system-এর certificate', 'একজন auditor-এর মতামতসহ report'],
  ['কে চায়', 'ইউরোপ, এশিয়া, সরকার', 'আমেরিকার গ্রাহক, SaaS'],
  ['মূল কথা', 'ঝুঁকি মাপো, control বাছো, উন্নতি চালাও', '৫ Trust Services Criteria: security বাধ্যতামূলক, বাকি ঐচ্ছিক'],
  ['ধরন', 'Stage 1 কাগজ, Stage 2 বাস্তব; ৩ বছর, বছরে নজরদারি', 'Type I: এক দিনের ছবি; <b>Type II: ৩-১২ মাস ধরে কাজ করেছে</b>'],
  ['সবচেয়ে জরুরি কাগজ', 'Statement of Applicability', 'System description']
])}
<p>ISO 27001:2022-এর Annex A-তে ৯৩টা control, চার দলে: সংগঠন (৩৭), মানুষ (৮), শারীরিক (১৪), প্রযুক্তি (৩৪)। সবগুলো লাগবে না, কিন্তু যেটা বাদ দেবেন তার <b>কারণ</b> SoA-তে লিখতে হবে।</p>
<h2>Compliance as code: audit-এর আগের রাতের দৌড় শেষ</h2>
<p>Auditor জিজ্ঞেস করেন “সব admin-এর MFA আছে?” পুরনো পথ: screenshot জোগাড়। নতুন পথ: রোজ একটা script উত্তর দেয়, আর উত্তরটাই প্রমাণ।</p>
${code('python: রোজকার control test', R`
import datetime as dt, hashlib, json
users = [{"name": "rina", "admin": True, "mfa": "fido2", "last_login": "2026-05-03"},
         {"name": "karim", "admin": True, "mfa": "sms", "last_login": "2026-05-04"},
         {"name": "old-contractor", "admin": False, "mfa": None, "last_login": "2026-01-10"}]      # IdP API থেকে
today = dt.date(2026, 5, 5)

CONTROLS = {
  "AC-01 admin-এর phishing-resistant MFA": lambda u: not u["admin"] or u["mfa"] == "fido2",
  "AC-02 সবার MFA": lambda u: u["mfa"] is not None,
  "AC-03 ৯০ দিন অলস account নেই": lambda u: (today - dt.date.fromisoformat(u["last_login"])).days <= 90}

result = {n: [u["name"] for u in users if not ok(u)] for n, ok in CONTROLS.items()}
for n, fail in result.items(): print("PASS" if not fail else "FAIL", n, fail or "")
proof = json.dumps({"date": str(today), "population": len(users), "result": result}, ensure_ascii=False, sort_keys=True)
print("প্রমাণের hash:", hashlib.sha256(proof.encode()).hexdigest()[:16], " জনসংখ্যা:", len(users))`, R`
FAIL AC-01 admin-এর phishing-resistant MFA ['karim']
FAIL AC-02 সবার MFA ['old-contractor']
FAIL AC-03 ৯০ দিন অলস account নেই ['old-contractor']
প্রমাণের hash: 723b5acba32e33ef  জনসংখ্যা: 3`)}
<p><code>population</code> ঘরটা খেয়াল করুন। Auditor-এর প্রিয় প্রশ্ন: “এই তালিকাটা <b>পুরো</b> কীভাবে জানব?” IdP-তে ৩ জন কিন্তু HR-এ ৫ জন হলে control পাস নয়, তালিকাই ভুল।</p>
<h2>Security policy যেটা মানুষ মানে</h2>
${tbl(['মানা হয় না', 'মানা হয়'], [
  ['“শক্তিশালী password ব্যবহার করুন”', '“Password manager ব্যবহার করুন; কোম্পানি কিনে দিয়েছে; link এখানে”'],
  ['“গোপন তথ্য নিরাপদে রাখুন”', '“গ্রাহকের data শুধু এই ৩ জায়গায়। অন্য কোথাও লাগলে এই form, ১ দিনে উত্তর”'],
  ['৪০ পাতা, বছরে একবার সই', '২ পাতা, প্রতিটা নিয়মে কারণ আর ব্যতিক্রমের পথ']
])}
<p>প্রতিটা নিয়মের জন্য জিজ্ঞেস করুন: কীভাবে <b>যাচাই</b> করব? যাচাই করা না গেলে সেটা নিয়ম নয়, ইচ্ছা।</p>
<h2>Vendor: প্রশ্নপত্রের বাইরে</h2>
<p>৩০০ প্রশ্নের Excel পাঠালে সবাই “Yes” লেখে। ঝুঁকি অনুযায়ী ভাগ করুন:</p>
${tbl(['Tier', 'কারা', 'কী করবেন'], [
  ['১', 'গ্রাহকের data বা production access', 'SOC 2 Type II <b>পড়া</b> (বিশেষ করে exception আর “user entity controls”), pentest সারাংশ, চুক্তিতে ২৪-৭২ ঘণ্টায় জানানো, বছরে একবার'],
  ['২', 'ভেতরের সাধারণ data', 'Certificate + ছোট প্রশ্নপত্র'],
  ['৩', 'কোনো data নয়', 'শুধু SSO আর খরচের অনুমোদন']
])}
<p>আর সবচেয়ে কাজের প্রশ্নটা vendor-কে নয়, <b>নিজেকে</b>: কাল এরা hack হলে আমরা কী কী key বদলাব, আর কতক্ষণে? উত্তরটা আজই লিখে রাখুন।</p>
<h2>বাজেট চাওয়া: তিন পথের প্রস্তাব</h2>
${tbl(['', 'কিছু না করা', 'ভিত্তি', 'পুরো'], [
  ['খরচ', '০', '৮ লাখ/বছর', '২৫ লাখ/বছর'],
  ['কী পাব', '', 'সব admin-এ FIDO2, offline backup, restore পরীক্ষা', '+ ২৪/৭ MDR, segmentation'],
  ['৫০ লাখের বেশি ক্ষতির সম্ভাবনা', '১১%', '১%', '১%-এর নিচে (আন্দাজ)'],
  ['আমার সুপারিশ', '', '✅ এখন', 'পরের বছর, মেপে']
], 'প্রথম দুটো সংখ্যা <code>risk_sim.py</code> থেকে। “কিছু না করা”-ও একটা সিদ্ধান্ত, তাই সেটারও দাম লেখা')}
${lab('Auditor-এর চেয়ারে', `<ol><li>Control test-এর Python-এ HR-এর একটা আলাদা তালিকা যোগ করুন, আর দুটো না মিললে FAIL দেখান।</li><li>নিজের তিনটা ঝুঁকি “কারণ → ঘটনা → ফল” ধরনে লিখুন, মালিকসহ।</li><li>একটা পরিচিত SaaS-এর public trust page পড়ুন। Type I, না Type II? কোন সময়ের?</li><li>“AI tool ব্যবহার” নিয়ে এক পাতার policy লিখুন, প্রতিটা নিয়মে যাচাইয়ের উপায়সহ।</li></ol>`)}`,
iv: [
  ['SOC 2 Type I আর Type II?', 'Type I: এক নির্দিষ্ট দিনে control-এর নকশা। Type II: ৩-১২ মাস ধরে আসলে কাজ করেছে কি না, পরীক্ষার ফল ও ব্যতিক্রমসহ। গ্রাহকের কাছে Type II-র দাম বেশি।'],
  ['ঝুঁকির মালিক কে হওয়া উচিত?', 'যে ব্যবসার ফল ভোগ করে ও সিদ্ধান্ত নিতে পারে; security দল নয়। Security মাপে, পরামর্শ দেয়, অগ্রগতি দেখে। Accept হলে লিখিত ও মেয়াদি।'],
  ['Compliant মানেই কি secure?', 'না। Compliance ন্যূনতম, একটা সময়ের ছবি, নির্দিষ্ট scope-এ। ঝুঁকি থেকে control বাছলে compliance প্রায় আপনিই হয়; উল্টোটা হয় না।']
]});
})();
