(() => { const R = String.raw;

HB.more('siem-query', { body: `
<h2>Window function: প্রতিটা লাইন তার আগেরটাকে দেখে</h2>
<p><code>GROUP BY</code> সব লাইন গুলিয়ে একটা সংখ্যা বানায়। কিন্তু security-র অনেক প্রশ্ন ক্রম নিয়ে: “এর <b>আগে</b> কী হয়েছিল?” Window function লাইন রেখেই পাশের লাইনের সাথে তুলনা করে। সবগুলো উদাহরণ lab data-র ওপর সত্যি চালানো।</p>
<h3>১. Session বানানো: ১০ মিনিট চুপ মানে নতুন গল্প</h3>
${code('bash', R`python3 query.py "
WITH f AS (SELECT user, ip, time,
             strftime('%s', time) - LAG(strftime('%s', time)) OVER (PARTITION BY ip ORDER BY time) AS gap FROM auth),
     s AS (SELECT *, SUM(gap IS NULL OR gap > 600) OVER (PARTITION BY ip ORDER BY time) AS sid FROM f)
SELECT ip, sid, MIN(time) AS start, COUNT(*) AS n, COUNT(DISTINCT user) AS users
FROM s GROUP BY ip, sid HAVING n >= 10"`, R`
ip            sid  start                 n    users
------------  ---  --------------------  ---  -----
198.51.100.7  1    2026-05-04T03:00:40Z  30   30
203.0.113.50  1    2026-05-04T02:11:01Z  241  4`)}
<p>কৌশলটা মুখস্থ করার মতো: বড় ফাঁকে ১, নইলে ০, তারপর চলতি যোগফল। যোগফলটাই session নম্বর। SPL-এ <code>streamstats</code>, KQL-এ <code>row_window_session()</code> একই কাজ করে।</p>
<h3>২. নিজের অতীতের সাথে তুলনা</h3>
${code('bash', R`python3 query.py "
WITH h AS (SELECT src, substr(time, 12, 2) AS hr, SUM(bytes_out) AS b FROM flows GROUP BY src, hr),
     r AS (SELECT *, AVG(b) OVER (PARTITION BY src ORDER BY hr ROWS BETWEEN 6 PRECEDING AND 1 PRECEDING) AS before FROM h)
SELECT src, hr, b, CAST(before AS INT) AS avg6h, CAST(b/before AS INT) AS times
FROM r WHERE b > 20*before AND b > 100000000"`, R`
src         hr  b            avg6h    times
----------  --  -----------  -------  -----
10.20.0.12  21  21760200000  1066666  20400`)}
<p><code>1 PRECEDING</code>-এ থামা জরুরি। এই ঘণ্টাকে নিজের গড়ে ঢোকালে অস্বাভাবিক ঘণ্টাটাই গড় বাড়িয়ে নিজেকে লুকায়। আর দ্বিতীয় শর্ত (১০০ MB) ছাড়া “১ KB থেকে ৫০ KB” হলেও alert আসত।</p>
<h3>৩. ক্রম: এটার ১০ মিনিটের মধ্যে ওটা</h3>
${code('bash', R`python3 query.py "
SELECT a.time, a.user, a.host, b.event_id AS then_id, b.time AS then_time
FROM win a JOIN win b ON b.time > a.time AND strftime('%s', b.time) - strftime('%s', a.time) <= 600
                      AND b.event_id IN (4720, 4728)
WHERE a.event_id = 4624 AND a.user = 'svc_backup'"`, R`
time                  user        host  then_id  then_time
--------------------  ----------  ----  -------  --------------------
2026-05-04T20:40:00Z  svc_backup  FS01  4720     2026-05-04T20:44:00Z
2026-05-04T20:40:00Z  svc_backup  FS01  4728     2026-05-04T20:45:00Z`)}
<p>Service account login করার ৪ মিনিট পরে নতুন user, ৫ মিনিট পরে নতুন admin। আলাদা করে দেখলে তিনটা লাইন, জুড়লে একটা ঘটনা।</p>
<h2>চারটা নীরব ফাঁদ, প্রমাণসহ</h2>
<h3>ফাঁদ ১: NULL কারও সমান নয়, অসমানও নয়</h3>
${code('bash', R`python3 query.py "SELECT COUNT(*) AS total, SUM(ip <> '10.20.4.31') AS not_this_ip,
  SUM(ip IS NULL) AS no_ip, SUM(ip IS NOT '10.20.4.31') AS really_not FROM win"`, R`
total  not_this_ip  no_ip  really_not
-----  -----------  -----  ----------
35     3            31     34`)}
<p>“এই IP বাদে সব” চাইলেন, পেলেন ৩টা, যেখানে আসলে ৩৪টা। যে ৩১টায় IP-ই নেই, সেগুলো চুপচাপ হারাল। Exclusion লেখার সময় এটা detection অন্ধ করে দেয়। Splunk-এও একই ভাবনা: <code>field!=x</code> ঘরটা না থাকলে লাইন বাদ দেয়, <code>NOT field=x</code> রাখে।</p>
<h3>ফাঁদ ২: join data ফুলিয়ে দেয়</h3>
${code('bash', R`python3 query.py "SELECT (SELECT SUM(bytes_out) FROM flows WHERE src='10.20.0.12') AS real,
  SUM(f.bytes_out) AS after_join FROM flows f JOIN win w ON w.host='FS01' WHERE f.src='10.20.0.12'"`, R`
real         after_join
-----------  -----------
21781000000  65343000000`)}
<p>২১.৮ GB হয়ে গেল ৬৫.৩ GB, কারণ FS01-এর ৩টা event-এর প্রতিটার সাথে পুরো traffic জুড়েছে। ভুল সংখ্যা CEO-র report-এ গেলে বিশ্বাস শেষ। নিয়ম: <b>আগে গুনে ছোট করুন, পরে জুড়ুন।</b></p>
<h3>ফাঁদ ৩: নাম একই, অক্ষর আলাদা</h3>
<p>Inventory-র কোন কোন যন্ত্র থেকে Windows log আসে?</p>
${code('bash', R`
python3 query.py "SELECT DISTINCT a.host FROM assets a JOIN win w ON w.host = a.host"
python3 query.py "SELECT DISTINCT a.host FROM assets a JOIN win w ON upper(w.host) = upper(a.host)"`, R`
host
----
(0 rows)
host
--------
hr-pc-07
(1 rows)`)}
<p>Inventory-তে <code>hr-pc-07</code>, log-এ <code>HR-PC-07</code>। প্রথম query বলল “কোনোটা থেকেই আসে না,” আর কোনো error-ও দিল না। সমাধান প্রতিটা query-তে <code>upper()</code> নয়, বরং <b>log ঢোকার সময়ই</b> একবার ঠিক করা।</p>
<h3>ফাঁদ ৪: function দিলে index কাজে লাগে না</h3>
<p>১০ লাখ সারিতে মাপা, SQLite:</p>
${tbl(['শর্ত', 'সময়', 'কী করল'], [
  ["<code>host = 'h7'</code>, index নেই", '73 ms', 'সব সারি পড়ল'],
  ["<code>host = 'h7'</code>, index আছে", '<b>0.1 ms-এর কম</b>', 'সোজা জায়গায় গেল'],
  ["<code>lower(host) = 'h7'</code>", '280 ms', 'Index আছে, তবু সব পড়ল'],
  ["<code>host LIKE '%h7'</code>", '207 ms', 'সব পড়ল']
])}
<p>SIEM-এ একই কথা, শুধু নাম আলাদা। KQL-এ <code>has</code> আস্ত শব্দের index ব্যবহার করে, <code>contains</code> করে না। Splunk-এ শুরুতে <code>*</code> দিলে পুরো index পড়তে হয়।</p>
<h2>বড় SIEM ভেতরে কীভাবে চালায়</h2>
${graph({ h: 240, nodes: { q: [80, 120, 'আপনার\nquery', 'info', 'round'], h: [235, 120, 'প্রধান node', 'warn'], a: [430, 40, 'Node A: ছাঁকা,\nআংশিক গোনা', 'info'], b: [430, 120, 'Node B: ছাঁকা,\nআংশিক গোনা', 'info'], c: [430, 200, 'Node C: ছাঁকা,\nআংশিক গোনা', 'info'], r: [630, 120, 'শেষ যোগ,\nsort, join', 'good'] }, edges: [['q', 'h', ''], ['h', 'a', ''], ['h', 'b', ''], ['h', 'c', ''], ['a', 'r', ''], ['b', 'r', ''], ['c', 'r', '']], cap: 'বাঁ দিকের কাজ সবাই মিলে করে, ডান দিকেরটা একা একজন' })}
<p>তাই ক্রম জরুরি: সময় আর index দিয়ে ছাঁকা → দরকারি ঘর → <code>stats/summarize</code> → শেষে <code>sort</code>, <code>join</code>। <code>sort</code> আগে দিলে তিন node-এর কাজ এক node-এ গিয়ে জমে।</p>
<p>আর রোজকার বড় প্রশ্নের জন্য আগে থেকে গুনে রাখুন। ঘণ্টায় একবার “কোন user কোন দেশ থেকে” ছোট table-এ লিখুন, তারপর ৯০ দিনের প্রশ্নের উত্তর এক সেকেন্ডে। Splunk-এ data model acceleration, Sentinel-এ summary rule, Elastic/Wazuh-এ transform।</p>
${code('kql: session + baseline, এক সাথে', R`
let recent = 1h; let base = 14d;
SigninLogs
| where TimeGenerated > ago(base)
| summarize n = count(), apps = dcount(AppDisplayName) by UserPrincipalName, Hour = bin(TimeGenerated, 1h)
| summarize usual = percentile(iff(Hour < ago(recent), n, long(null)), 95), now = maxif(n, Hour >= ago(recent)) by UserPrincipalName
| where now > 5 * usual and now > 30`)}
${code('spl: একই session ভাবনা', R`
index=auth sourcetype=sshd
| sort 0 src_ip _time
| streamstats current=f last(_time) as prev by src_ip
| eval new=if(isnull(prev) OR _time-prev>600, 1, 0)
| streamstats sum(new) as sid by src_ip
| stats min(_time) as start count dc(user) as users by src_ip sid
| where count>=10`)}
${lab('উত্তর জানা প্রশ্ন', `<ol><li>Session query-তে ৬০০ বদলে ৫ করুন। কয়টা session হলো? ঠিক সীমা কীভাবে বাছবেন?</li><li><code>flows</code>-এ প্রতিটা <code>src</code>-এর জন্য “জীবনে প্রথমবার দেখা” গন্তব্য বের করুন, <code>ROW_NUMBER()</code> দিয়ে।</li><li>ফাঁদ ২-এর query ঠিক করুন, যাতে ২১.৮ GB-ই আসে অথচ FS01-এর event সংখ্যাও পাশে থাকে।</li><li>নিজের পুরনো একটা query-তে ইচ্ছে করে এমন data ঢোকান যার উত্তর আপনি জানেন। মিলল?</li></ol>`)}`,
iv: [
  ['Event-গুলো থেকে session কীভাবে বানাবেন?', 'LAG দিয়ে আগের event-এর সাথে ফাঁক, সীমা পেরোলে ১, চলতি যোগফলই session id। KQL-এ row_window_session, SPL-এ streamstats। তারপর session ধরে গোনা।'],
  ['field != value লিখে কী হারাতে পারেন?', 'ঘরটা NULL বা না থাকলে সেই লাইনও বাদ যায়। IS NULL আলাদা ধরা, IS DISTINCT FROM / NOT field=value, আর exclusion-এর আগে-পরে সংখ্যা মেলানো।'],
  ['Join-এর পরে সংখ্যা বেড়ে গেছে। কেন?', 'One-to-many fanout: ডান দিকে একাধিক মিল। আগে দুদিক aggregate করে key অনন্য করা, বা semi-join (EXISTS); join-এর আগে-পরে সারি গুনে দেখা।']
]});

HB.more('detection-engineering', { body: `
<h2>একই লক্ষ্য, চার সংস্করণ, নম্বরসহ</h2>
<p>“Rule-টা ভালো” কথাটার মানে নেই, সংখ্যা ছাড়া। <code>labs/rule_quality.py</code>-তে ৪,৪৬৪টা event আছে, যার ৪টা খারাপ। সেগুলোর ওপর চারটা সংস্করণ:</p>
${code('bash', 'python3 rule_quality.py', R`
সংস্করণ                            ধরেছে মিথ্যা বাদ  precision recall
v1: powershell মানেই alert             2    340   2        1%    50%
v2: encoded                            2     40   2        5%    50%
v3: encoded, agent বাদ                 2      0   2      100%    50%
v4: v3 বা Office থেকে shell            4      0   0      100%   100%`)}
<p>v3-তে বেশির ভাগ মানুষ থেমে যায়: মিথ্যা শূন্য, দারুণ! কিন্তু অর্ধেক আক্রমণ বাদ যাচ্ছে, আর <b>বাদ যাওয়াটা কোনো dashboard-এ দেখা যায় না।</b> v4-এ নতুন শর্ত নয়, নতুন <b>দৃষ্টিকোণ</b> এলো: command কেমন দেখতে তা নয়, কে কাকে চালু করল।</p>
<h3>“১০০%” কথাটা কতটা বিশ্বাস করবেন?</h3>
${code('python', R`
from math import sqrt
def low(ok, n, z=1.96):                                            # Wilson: ৯৫% নিশ্চয়তায় নিচের সীমা
    p = ok / n; return (p + z*z/(2*n) - z*sqrt(p*(1-p)/n + z*z/(4*n*n))) / (1 + z*z/n)
for ok, n in ((4, 4), (20, 20), (100, 100), (95, 100)): print(f"{ok}/{n}: দেখা গেছে {ok/n:.0%}, আসলে অন্তত {low(ok, n):.0%}")`, R`
4/4: দেখা গেছে 100%, আসলে অন্তত 51%
20/20: দেখা গেছে 100%, আসলে অন্তত 84%
100/100: দেখা গেছে 100%, আসলে অন্তত 96%
95/100: দেখা গেছে 95%, আসলে অন্তত 89%`)}
<p>৪টার ৪টা ধরা মানে “১০০%” নয়, মানে “অন্তত অর্ধেক।” Report-এ সবসময় সংখ্যাটাও লিখুন: 4/4।</p>
<h2>টেকসই rule: attacker-এর বদলাতে কত কষ্ট?</h2>
<p>একটা rule যা ধরে, সেটা বদলাতে attacker-এর ৫ সেকেন্ড লাগে, নাকি ৫ সপ্তাহ? MITRE-র <b>Summiting the Pyramid</b> এই ভাবনাকে নম্বর দেয়। সরল করে:</p>
${tbl(['স্তর', 'উদাহরণ', 'কতদিন টেকে'], [
  ['১. ক্ষণস্থায়ী', 'Hash, IP, file-এর নাম', 'ঘণ্টা থেকে দিন'],
  ['২. Tool-এর চিহ্ন', 'নির্দিষ্ট argument, User-Agent', 'সপ্তাহ'],
  ['৩. ব্যবহৃত হাতিয়ারের স্বভাব', 'File-এর ভেতরের আসল নাম (<code>OriginalFileName</code>), parent-child', 'মাস'],
  ['৪. কৌশলের অনিবার্য অংশ', 'নতুন service তৈরি হলে registry-তে লেখা হবেই', 'বছর']
])}
<p>সব rule ৪ নম্বরে হবে না, হওয়ার দরকারও নেই। কিন্তু Tier 0 রক্ষার rule যদি ১ নম্বরে থাকে, সেটা ঠিক করুন। পথটা সবসময় একই: জিজ্ঞেস করুন “এই কৌশলে <b>কী না করে উপায় নেই</b>?” আর সেই জিনিসের log খুঁজুন।</p>
<h2>লেখার আগে এক পাতা</h2>
${code('markdown: detection-এর নকশা (ADS ধরনের)', R`
# Domain Admins-এ নতুন সদস্য
লক্ষ্য        অনুমোদন ছাড়া Tier 0 group বদল ৫ মিনিটে জানা
ATT&CK      T1098.007
কীভাবে      DC Security 4728/4732/4756, group SID দিয়ে (নাম নয়: নাম বদলানো যায়)
অনিবার্য?     হ্যাঁ: group বদলালে DC event লেখে, যদি audit policy চালু থাকে
অন্ধ জায়গা    audit policy বন্ধ; একটা DC-র agent মরা; সরাসরি ACL বদলে ক্ষমতা নেওয়া (5136 দিয়ে আলাদা rule)
মিথ্যা alert   পরিকল্পিত বদল: change ticket-এর সাথে মেলানো, মাসে ~২টা
যাচাই        সপ্তাহে একবার নকল সদস্য যোগ ও বাদ, alert না এলে P1
সাড়া         ১. কে করেছে  ২. ticket?  ৩. না থাকলে সরাও, দুই account-ই disable, IR`)}
<p>“অন্ধ জায়গা” অংশটা সবচেয়ে সৎ আর সবচেয়ে কাজের। পরের rule-এর তালিকা ওখান থেকেই আসে।</p>
<h2>ATT&amp;CK-এর সবুজ ঘরের মিথ্যা</h2>
<p>একটা technique-এ একটা rule থাকলেই ঘর সবুজ করা হয়। অথচ T1059 (Command and Scripting)-এ হাজার রকম উপায়। ঘরে রং না দিয়ে চারটা প্রশ্নের উত্তর লিখুন:</p>
${flow([['Data আসে?', 'কত ভাগ যন্ত্র থেকে?', 'info'], ['Rule আছে?', 'কোন কোন রূপ ধরে?', 'info'], ['পরীক্ষা হয়েছে?', 'শেষ কবে, কীভাবে?', 'warn'], ['কেউ সাড়া দেয়?', 'Runbook ও মালিক', 'good']])}
<p>চারটার সবচেয়ে কমটাই আসল coverage। ১০০% rule কিন্তু ৪০% যন্ত্রে agent, মানে coverage ৪০%।</p>
<h2>Detection পচে যায়: রোজ পরীক্ষা করুন</h2>
<p>Agent update-এ ঘরের নাম বদলাল, rule আর কখনো চলল না, আর কেউ জানল না, কারণ <b>নীরব rule আর নিরাপদ network দেখতে একই রকম।</b> প্রতিকার তিনটা:</p>
<ol><li><b>Canary:</b> রোজ একটা নিরীহ, চিহ্নিত event, যেটা rule-কে জাগাবেই। না জাগলে page।</li><li><b>শেষ কবে?</b> যে rule ৯০ দিনে একবারও চলেনি, তার তালিকা প্রতি মাসে। ভাঙা, নাকি সত্যিই বিরল?</li><li><b>Schema test:</b> rule যে ঘরগুলো চায়, গত এক ঘণ্টার log-এ সেগুলো আছে তো?</li></ol>
${code('python: rule যে ঘর চায়, log-এ আছে?', R`
import json
from mini_sigma import load_rules, get
ev = [json.loads(l) for f in ("windows", "cloudtrail") for l in open(f"data/{f}.jsonl")]
for r in load_rules("rules"):
    for sel in (v for k, v in r["detection"].items() if k != "condition"):
        for key in (sel if isinstance(sel, dict) else {}):
            f = key.split("|")[0]; n = sum(get(e, f) is not None for e in ev)
            if n < 3: print(f"{r['title'][:38]:40} {f:28} মাত্র {n}টা event-এ")`, R`
AWS Console Login Without MFA            responseElements.ConsoleLogin মাত্র 2টা event-এ
Security Group Opened To The World       requestParameters.cidrIp     মাত্র 1টা event-এ
Security Group Opened To The World       requestParameters.fromPort   মাত্র 1টা event-এ`)}
<p>এখানে এগুলো সত্যিই বিরল, তাই ঠিক আছে। কিন্তু কাল কোনো ঘর হঠাৎ শূন্য হলে সেটাই ভাঙনের প্রথম চিহ্ন।</p>
<h2>Alert-এর বাজেট</h2>
<p>৩ জন analyst, দিনে ৬ ঘণ্টা করে triage, প্রতিটা alert গড়ে ১৫ মিনিট: সর্বোচ্চ <b>৭২টা</b>। এটাই বাজেট। নতুন rule দিনে ২০টা আনলে সেটা বাজেটের ২৮%। সেটা কি সত্যিই ততটা দামি? না হলে: সরু করুন, risk score-এ দিন, অথবা automation-এ। আর পুরনো rule <b>অবসর</b> দিতে ভয় পাবেন না, শুধু কারণ আর তারিখ Git-এ রাখুন।</p>
${lab('Rule-কে আদালতে তুলুন', `<ol><li><code>rule_quality.py</code>-তে নতুন খারাপ event যোগ করুন: Excel থেকে <code>mshta.exe</code>। v4 ধরে? তারপর Office থেকে <code>regsvr32.exe</code>। এবার?</li><li>v3-এর agent-এর ব্যতিক্রমটা দেখুন। কেউ নিজের program ওই folder-এ রাখতে পারলে কী হতো? ব্যতিক্রমটা আরও নিরাপদ কীভাবে লিখবেন? (signer, command-এর hash)</li><li>নিজের প্রিয় rule-এর জন্য এক পাতার নকশা লিখুন। “অন্ধ জায়গা” অন্তত তিনটা।</li><li>নিজের দলের alert বাজেট হিসাব করুন।</li></ol>`)}`,
iv: [
  ['একটা rule-এর false negative কীভাবে খুঁজবেন, যখন সেটা দেখাই যায় না?', 'চেনা আক্রমণের নিরাপদ অনুকরণ (Atomic Red Team) বিভিন্ন রূপে, পুরনো incident-এর log-এ চালানো, threat hunt, purple team, আর কাছাকাছি কিন্তু ঢিলা rule-এর সাথে তুলনা।'],
  ['Hash-ভিত্তিক rule আর আচরণভিত্তিক rule কখন কোনটা?', 'Hash: সস্তা, প্রায় শূন্য মিথ্যা, চলমান incident-এ দ্রুত ব্যাপ্তি মাপতে; ঘণ্টায় বাসি। আচরণ: টেকসই, বেশি tuning। মেয়াদসহ দুটোই, কিন্তু স্থায়ী coverage আচরণে।'],
  ['ATT&CK heatmap-এ ৮০% সবুজ। আপনি কি খুশি?', 'না, আগে জিজ্ঞেস করব: কত ভাগ যন্ত্র থেকে data, কোন রূপগুলো, শেষ কবে পরীক্ষা, কেউ সাড়া দেয় কি না। সবচেয়ে দুর্বল অংশটাই আসল coverage।']
]});

HB.more('forensics', { body: `
<h2>“Delete” করলে আসলে কী মোছে?</h2>
<p>বইয়ের সূচিপত্র থেকে একটা অধ্যায়ের নাম কেটে দিলে পাতাগুলো থেকেই যায়। Filesystem-ও তাই করে: নাম আর ঠিকানা মোছে, data নয়। <code>labs/carve.py</code> একটা ছোট নকল disk-এ দুটো ছবি লিখে মুছে দেয়, একটার ওপর অন্য data বসায়, তারপর তালিকা না দেখে শুধু byte থেকে খোঁজে:</p>
${code('bash', 'python3 carve.py', R`
তালিকায় আছে: ['notes.txt']
offset   1536  PNG    852 byte  পুরো, CRC মেলে  ->  a.png
offset   2560  PNG     33 byte  নষ্ট: মাঝে অন্য data  ->  hash মেলেনি
তদন্তের পরে disk বদলায়নি: True`)}
<p>প্রতিটা file-এর শুরুতে চেনা চিহ্ন থাকে (PNG: <code>89 50 4E 47</code>, ZIP/DOCX: <code>50 4B</code>, PDF: <code>25 50 44 46</code>)। একে বলে <b>carving</b>। ফেরে data, কিন্তু নাম, folder আর সময় ফেরে না, কারণ সেগুলো সূচিপত্রে ছিল।</p>
${tbl(['কখন ফেরে না', 'কারণ'], [
  ['SSD-তে TRIM চলেছে', 'Disk নিজেই block খালি করে দেয়, প্রায়ই মিনিটের মধ্যে'],
  ['File টুকরো টুকরো ছিল', 'পরপর byte পড়লে মাঝে অন্য file ঢুকে যায়'],
  ['Disk encrypted, key নেই', 'সব এলোমেলো। <b>চালু থাকা অবস্থায়</b> BitLocker/LUKS key নিন'],
  ['নতুন data বসে গেছে', 'তাই আক্রান্ত disk-এ কিছু লিখবেন না, tool-ও নয়']
])}
<h2>সময়ের চারটা ঘড়ি, আর কোনটা মিথ্যা বলে</h2>
${code('bash: Linux (ext4)', R`
touch -d '2026-05-01 10:00' a.txt
cp a.txt copy.txt; cp -p a.txt keep.txt; mv a.txt moved.txt
touch -d '2020-01-01' copy.txt                 # সময় পেছানো
stat -c '%n | modify %.16y | change %.16z | birth %.16w' moved.txt keep.txt copy.txt`, R`
moved.txt | modify 2026-05-01 10:00 | change 2027-01-01 22:49 | birth 2027-01-01 22:49
keep.txt | modify 2026-05-01 10:00 | change 2027-01-01 22:49 | birth 2027-01-01 22:49
copy.txt | modify 2020-01-01 00:00 | change 2027-01-01 22:49 | birth 2027-01-01 22:49`)}
<p>শেষ লাইনটা ধরা পড়া মিথ্যা: file বলছে ২০২০-এ লেখা, কিন্তু জন্ম ২০২৭-এ। <code>touch</code> দিয়ে <b>modify</b> বদলানো যায়, <b>change</b> (ctime) সাধারণভাবে নয়; kernel নিজে বসায়। তবু “modify জন্মের আগে” মানেই অপরাধ নয়: <code>cp -p</code>, unzip, package install-ও এটা করে। তাই প্রশ্ন: <b>ওই folder-এর বাকি file-গুলোও কি এমন?</b></p>
${tbl(['Windows NTFS', 'কোথায়', 'কে বদলায়'], [
  ['<code>$STANDARD_INFORMATION</code>', 'Explorer যা দেখায়', 'যেকোনো program সহজেই'],
  ['<code>$FILE_NAME</code>', 'MFT-তে, আলাদা', 'সাধারণত শুধু kernel'],
  ['<code>$UsnJrnl</code>', 'বদলের চলমান খাতা', 'File মুছলেও “মোছা হয়েছে” লেখা থাকে']
], 'প্রথমটা দ্বিতীয়টার আগের সময় দেখালে সন্দেহ, তারপর USN journal দিয়ে মেলান')}
<h2>একই মুহূর্ত, পাঁচ রকম সংখ্যা</h2>
<p>Timeline-এর সবচেয়ে বেশি ভুল হয় এখানে। Artifact-ভেদে সময় আলাদা শুরু থেকে, আলাদা এককে গোনা:</p>
${code('python', R`
from datetime import datetime, timedelta, timezone
E = lambda y: datetime(y, 1, 1, tzinfo=timezone.utc)
KINDS = {"Unix (Linux log)": (E(1970), 1), "Unix ms (Java, JS)": (E(1970), 1e-3), "Windows FILETIME": (E(1601), 1e-7),
         "Chrome history": (E(1601), 1e-6), "Apple (Mac, iPhone)": (E(2001), 1)}
t = datetime(2026, 5, 4, 21, 10, 11, tzinfo=timezone.utc)
for n, (epoch, unit) in KINDS.items():
    raw = round((t - epoch).total_seconds() / unit); back = epoch + timedelta(seconds=raw * unit)
    print(f"{n:22}{raw:>20}  {back:%Y-%m-%d %H:%M:%S}")`, R`
Unix (Linux log)                1777929011  2026-05-04 21:10:11
Unix ms (Java, JS)           1777929011000  2026-05-04 21:10:11
Windows FILETIME        134224026110000000  2026-05-04 21:10:11
Chrome history           13422402611000000  2026-05-04 21:10:11
Apple (Mac, iPhone)              799621811  2026-05-04 21:10:11`)}
<p>অচেনা একটা সংখ্যা পেলে অঙ্কের সংখ্যা গুনুন: ১০ অঙ্ক Unix, ১৩ অঙ্ক ms, ১৮ অঙ্ক FILETIME, ১৭ অঙ্ক Chrome। আর মনে রাখুন, FAT32/exFAT USB-তে সময় থাকে <b>স্থানীয়</b> ঘড়িতে, NTFS-এ UTC-তে। USB আর PC মেলাতে গিয়ে ৬ ঘণ্টার ভুল এভাবেই হয়।</p>
<h2>SQLite: যেখানে সবাই ইতিহাস রাখে</h2>
<p>Chrome, Firefox, WhatsApp, iPhone, বেশির ভাগ app SQLite ব্যবহার করে। মোছা সারিও অনেক সময় file-এর খালি পাতায় পড়ে থাকে:</p>
${code('python', R`
import os, sqlite3, tempfile
d = tempfile.mkdtemp(); f = os.path.join(d, "History")
db = sqlite3.connect(f); db.execute("PRAGMA secure_delete=OFF"); db.execute("CREATE TABLE urls(url TEXT, t INT)")
db.executemany("INSERT INTO urls VALUES(?, ?)", [("https://news.example/", 1), ("https://upload.example/secret-drop", 2)]); db.commit()
db.execute("DELETE FROM urls WHERE t=2"); db.commit()
print("query দেখে:", db.execute("SELECT url FROM urls").fetchall()); db.close()
print("byte-এ আছে:", b"upload.example/secret-drop" in open(f, "rb").read())`, R`
query দেখে: [('https://news.example/',)]
byte-এ আছে: True`)}
<p>তিনটা নিয়ম: মূল file-এর সাথে <code>-wal</code> আর <code>-journal</code> file-ও নিন (সবচেয়ে নতুন তথ্য সেখানেই)। আসলটা কখনো খুলবেন না, কপি খুলুন; খুললেই SQLite WAL মিশিয়ে ফেলতে পারে। আর <code>VACUUM</code> চললে মোছা সারি সাধারণত শেষ।</p>
<h2>Cloud আর SaaS: disk নেই, তখন?</h2>
${tbl(['পরিবেশ', 'প্রমাণ', 'সময়সীমা / ফাঁদ'], [
  ['EC2 / VM', 'Snapshot, memory, flow log', 'Auto Scaling যন্ত্রটা মুছে ফেলতে পারে: আগে group থেকে সরান'],
  ['Container', 'Pod-এর log, image digest, node-এর runtime log', 'Pod মরলে ভেতরের সব শেষ'],
  ['Lambda', 'শুধু log আর code version', 'Disk বলে কিছু নেই'],
  ['Microsoft 365', 'Unified Audit Log', 'Licence অনুযায়ী ১৮০ দিন বা তার বেশি'],
  ['SaaS', 'Audit log, যদি থাকে', 'অনেক সময় শুধু দামি plan-এ. <b>কেনার আগে</b> দেখুন']
])}
<h2>প্রমাণের শিকল, গণিত দিয়ে</h2>
<p>কাগজের সই ছাড়াও প্রতিটা ধাপের hash আগেরটার সাথে জুড়ুন। মাঝের একটা লাইন কেউ পরে বদলালে তার পরের সব hash ভেঙে যায়:</p>
${code('python', R`
import hashlib, json
def link(prev, **entry): return hashlib.sha256((prev + json.dumps(entry, sort_keys=True, ensure_ascii=False)).encode()).hexdigest()
log = [dict(t="22:45", who="রাফি", what="FS01 snapshot", sha="9c1e…"), dict(t="23:10", who="নীলা", what="কপি নিলেন"), dict(t="23:40", who="নীলা", what="বিশ্লেষণ শুরু")]
def chain(log):
    h = ""
    for e in log: h = link(h, **e)
    return h[:16]
seal = chain(log); print("সিল:", seal)
log[0]["t"] = "21:45"; print("একটা সময় বদলানোর পরে:", chain(log), "মেলে?", chain(log) == seal)`, R`
সিল: fe3b074d24e96c42
একটা সময় বদলানোর পরে: c42f3a99f9947501 মেলে? False`)}
<p>সিলটা অন্য কোথাও লিখে রাখুন (ticket, email, trusted timestamp)। শিকল একা প্রমাণ করে না কে বদলেছে, কিন্তু <b>বদলেছে</b> সেটা লুকানো যায় না।</p>
${lab('মোছা জিনিস খুঁজুন', `<ol><li><code>carve.py</code>-এ PDF-এর জন্য carver যোগ করুন (<code>%PDF</code> থেকে <code>%%EOF</code>)। PNG-র মতো CRC নেই; তাহলে “পুরো” কীভাবে বলবেন?</li><li>ওপরের SQLite-এর code-এ <code>VACUUM</code> যোগ করুন। এখনো পাওয়া যায়?</li><li>নিজের browser-এর History file-এর <b>কপি</b> নিয়ে ৫টা সারির সময় ঠিক করে পড়ুন।</li><li>নিজের VM-এর সব file-এর <code>birth</code> আর <code>modify</code> তুলনা করুন। কত ভাগে modify আগে? এটা কী শেখায়?</li></ol>`)}`,
iv: [
  ['মোছা file কীভাবে উদ্ধার হয়, কখন হয় না?', 'Metadata থাকলে MFT/inode থেকে, নইলে signature দিয়ে carving। হয় না: TRIM, overwrite, encryption-এর key নেই, বেশি fragment। তাই দ্রুত, write-block করা image।'],
  ['Timestomping কীভাবে ধরবেন?', '$SI আর $FN-এর অমিল, শূন্য ভগ্নাংশ সেকেন্ড, USN journal ও $LogFile, Linux-এ ctime/birth, আর log-এর সাথে মেলানো। একা একটা অমিল নিরীহও হতে পারে (copy, unzip)।'],
  ['একটা container আক্রান্ত, pod ইতিমধ্যে মুছে গেছে। কী করবেন?', 'কেন্দ্রীয় log, K8s audit log, runtime sensor, image digest থেকে একই image, node-এর disk, flow/DNS log। শিক্ষা: আক্রান্ত pod আলাদা করে রাখার (label বদলে) ব্যবস্থা আগে বানানো।']
]});

HB.more('web-identity', { body: `
<h2>পুরো flow, ২০০ লাইনের কমে, চালিয়ে দেখা</h2>
<p>OAuth পড়ে মনে হয় বুঝেছি; বোঝা যায় আক্রমণ ঠেকাতে গেলে। <code>labs/oauth_flow.py</code>-তে IdP আর app দুটোই আছে, network ছাড়া। আটটা পরিস্থিতি:</p>
${code('bash', 'python3 oauth_flow.py', R`
স্বাভাবিক login                চলল: rina
অচেনা redirect_uri             আটকাল: redirect_uri হুবহু মেলে না
state ছাড়া callback           আটকাল: state মেলে না: এই login আমি শুরু করিনি
চুরি করা code, verifier নেই    আটকাল: PKCE মেলে না
একই code দুবার                 আটকাল: code নেই, পুরনো বা আগে ব্যবহার হয়েছে
অন্য app-এর token              আটকাল: aud অন্য app-এর
পুরনো refresh token আবার       আটকাল: পুনর্ব্যবহার! পুরো পরিবার বাতিল
তারপর নতুনটাও                  আটকাল: refresh token বাতিল`)}
${tbl(['পাহারা', 'ঠিক কোন বিপদ', 'না থাকলে'], [
  ['হুবহু redirect_uri', 'Code অন্য ঠিকানায় যাওয়া', '<code>startsWith("https://shop.example")</code> মেনে নেয় <code>https://shop.example.evil.example</code>'],
  ['<code>state</code>', 'অন্যের login আপনার browser-এ বসানো', 'আপনি না জেনে attacker-এর account-এ card জমা দেন'],
  ['PKCE', 'পথে code চুরি', 'চোর নিজেই token নেয়'],
  ['<code>nonce</code>', 'পুরনো ID token আবার ব্যবহার', 'Replay'],
  ['<code>aud</code>', 'অন্য app-এর token', 'একটা খেলার site-এর token দিয়ে আপনার দোকানে ঢোকা'],
  ['Refresh rotation', 'চুরি করা refresh token', 'চোর মাসের পর মাস ভেতরে']
])}
<h3>কেন পুরো পরিবার বাতিল?</h3>
${seq(['User-এর app', 'IdP', 'চোর'], [[0, 1, 'refresh #1 → নতুন #2'], [2, 1, 'চুরি করা #1', 'bad'], [1, 2, 'না! আর #2-ও বাতিল', 'good'], [0, 1, '#2', 'dash'], [1, 0, 'আবার login করুন', 'warn']], 'কে আসল, IdP জানে না। তাই দুজনকেই বের করে; আসল মানুষ আবার MFA দিয়ে ঢোকে, চোর পারে না')}
<h3>Lab বানাতে গিয়ে পাওয়া আসল একটা bug</h3>
<p>প্রথম সংস্করণে <code>state</code>-এ বাংলা লেখা দিতেই program ভেঙে পড়ল: Python-এর <code>hmac.compare_digest</code> ASCII-র বাইরের <code>str</code> পেলে <code>TypeError</code> দেয়। এখানে ফল শুধু একটা 500 error, কেউ ঢুকে যায়নি। কিন্তু কোথাও যদি লেখা থাকে <code>except Exception: pass</code>, তাহলে? <b>নিরাপত্তার code-এ সবসময় অদ্ভুত input দিয়ে test করুন</b>, আর তুলনার আগে <code>.encode()</code>।</p>
<h2>Token কোথায় রাখবেন</h2>
${tbl(['জায়গা', 'XSS হলে', 'CSRF', 'রায়'], [
  ['<code>localStorage</code>', 'সরাসরি চুরি, দূর থেকে ব্যবহার', 'নেই', '❌ refresh token কখনো না'],
  ['JavaScript memory', 'চুরি কঠিন, তবে সম্ভব', 'নেই', 'শুধু ছোট মেয়াদের access token'],
  ['HttpOnly cookie', 'পড়া যায় না, কিন্তু browser থেকে ব্যবহার করা যায়', 'SameSite + token লাগে', '✅'],
  ['<b>BFF</b>: token শুধু server-এ', 'Browser-এ token-ই নেই', 'SameSite + token লাগে', '✅✅ browser app-এর জন্য সুপারিশ']
])}
${graph({ h: 190, nodes: { b: [95, 95, 'Browser\n(শুধু cookie)', 'info'], s: [320, 95, 'BFF: নিজের\nছোট backend', 'good'], a: [560, 45, 'API', 'info'], i: [560, 150, 'IdP', 'vio'] }, edges: [['b', 's', 'cookie'], ['s', 'a', 'access token'], ['s', 'i', 'refresh token']], cap: 'Backend for Frontend: token কখনো browser-এ নামে না' })}
<h2>Bearer token: যার হাতে, তার</h2>
<p>সাধারণ token নগদ টাকার মতো; যে পেল, সে-ই খরচ করতে পারে। আজকের অনেক আক্রমণ MFA ভাঙে না, MFA-র <b>পরের</b> token চুরি করে। তিনটা উত্তর:</p>
<ol><li><b>Sender-constrained token:</b> token একটা private key-র সাথে বাঁধা। প্রতিটা request-এ সেই key দিয়ে সই (DPoP, RFC 9449) বা client certificate (mTLS, RFC 8705)। শুধু token চুরি করলে কাজ হয় না।</li><li><b>ছোট মেয়াদ + দ্রুত বাতিল:</b> Microsoft-এর Continuous Access Evaluation account বন্ধ হলে প্রায় সাথে সাথে token অচল করে।</li><li><b>যন্ত্রের শর্ত:</b> Conditional Access-এ “শুধু পরিচালিত যন্ত্র।”</li></ol>
<h2>Passkey কেন phishing-এ হারে না</h2>
<p>নকল site-এ মানুষ ঠকে, কারণ মানুষ URL ভালো করে দেখে না। Passkey-তে দেখে <b>browser</b>। সই করার জিনিসটার ভেতরেই থাকে site-এর নাম:</p>
${code('python: মূল ভাবনা', R`
import hashlib, json
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric import ed25519

device = ed25519.Ed25519PrivateKey.generate(); server_knows = device.public_key()       # private key যন্ত্র থেকে বেরোয় না
def browser_signs(challenge, real_origin):                                             # origin বসায় browser, page নয়
    data = json.dumps({"type": "webauthn.get", "challenge": challenge, "origin": real_origin}).encode()
    return data, device.sign(hashlib.sha256(data).digest())
def server(challenge, data, sig):
    try: server_knows.verify(sig, hashlib.sha256(data).digest())
    except InvalidSignature: return "সই ভুল"
    c = json.loads(data)
    return "ঢুকল" if c["challenge"] == challenge and c["origin"] == "https://bank.example" else f"না: origin {c['origin']}"

print(server("r4nd", *browser_signs("r4nd", "https://bank.example")))
print(server("r4nd", *browser_signs("r4nd", "https://bank-login.example")))             # মাঝখানের নকল site
d, s = browser_signs("r4nd", "https://bank-login.example"); print(server("r4nd", d.replace(b"bank-login", b"bank"), s))`, R`
ঢুকল
না: origin https://bank-login.example
সই ভুল`)}
<p>(সরল রূপ। আসলে যন্ত্র ভুল domain-এর জন্য চাবিই খুঁজে পায় না, সই পর্যন্ত যায়ই না।) দুর্বলতা তখন সরে যায় অন্য জায়গায়: <b>recovery</b>। “ফোন হারিয়েছি” বললে help desk যদি শুধু জন্মতারিখ জিজ্ঞেস করে, attacker সেই দরজা দিয়ে আসবে।</p>
<h2>Device code: সুবিধা, যেটা phishing-এ ব্যবহার হয়</h2>
<p>TV-তে login করতে “এই code-টা ফোনে লিখুন” দেখেছেন? এটা device code flow। সমস্যা: attacker নিজে code বানিয়ে আপনাকে পাঠাতে পারে, আর আপনি <b>আসল</b> Microsoft পাতায় সেটা লিখে তাকে ঢুকিয়ে দেন। URL ঠিক, certificate ঠিক। রক্ষা: Conditional Access দিয়ে এই flow বন্ধ করুন, যাদের লাগে শুধু তাদের খুলুন, আর sign-in log-এ <code>AuthenticationProtocol == "deviceCode"</code> নজরে রাখুন।</p>
<h2>চাকরি ছাড়ার দিন</h2>
<p>SSO থেকে account বন্ধ করলেই কি সব বন্ধ? যাচাইয়ের তালিকা: চলমান session, refresh token, API key, personal access token, SSH key, OAuth app-এর সম্মতি, shared password, আর যেসব SaaS-এ SSO ছাড়াও password দিয়ে ঢোকা যায়। SCIM প্রথমটা সামলায়, বাকিগুলো প্রায়ই মানুষ ভোলে।</p>
${lab('পাহারা খুলে দেখুন', `<ol><li><code>oauth_flow.py</code> থেকে একটা একটা করে <code>need(…)</code> মুছুন। আটটা পরিস্থিতির কোনটা “চলল” হয়ে যায়? একটা table বানান: পাহারা → যা ভাঙে।</li><li>Code-এর মেয়াদ ৬০ সেকেন্ড। মেয়াদ পেরোনো code-এর জন্য test লিখুন (<code>time.time</code> বদলে)।</li><li>নিজের Google/Microsoft account-এ কোন কোন app-এর সম্মতি আছে? কোন scope? অচেনাগুলো সরান।</li><li>একটা offboarding checklist লিখুন: ১০টা জায়গা, প্রতিটার মালিক আর যাচাই।</li></ol>`)}`,
iv: [
  ['PKCE থাকলে state কি আর লাগে?', 'PKCE code চুরি ঠেকায়, আর ঠিকমতো session-এ বাঁধা থাকলে অনেক CSRF-ও; OAuth BCP (RFC 9700) সেটা মানে, যদি server-এর PKCE support নিশ্চিত জানা থাকে। বাস্তবে state (ও OIDC nonce) রাখা সস্তা, বাড়তি নিরাপত্তা।'],
  ['Token বা session চুরি হলে MFA কেন বাঁচায় না?', 'MFA-র পরের session/token চুরি (AiTM proxy, infostealer), device code phishing, OAuth consent, push fatigue, help desk recovery। Phishing-resistant MFA, device শর্ত, token binding, session বাতিল।'],
  ['Browser app-এ token কোথায় রাখবেন?', 'সেরা: BFF, token server-এ, browser-এ HttpOnly Secure SameSite cookie। না পারলে access token memory-তে ছোট মেয়াদে, refresh rotation-সহ; localStorage-এ নয়। XSS ঠেকানো তবু মূল কাজ।']
]});
})();
