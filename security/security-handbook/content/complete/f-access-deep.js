(() => { const R = String.raw;

HB.more('privileged-access', { body: `
<h2>কাগজে একজন admin, আসলে চারজন</h2>
<p>Domain Admins দলের তালিকা খুলে একজন দেখলেন। নিশ্চিন্ত? <code>labs/effective_access.py</code> শুধু সদস্যপদ নয়, <b>বদলানোর ক্ষমতা</b> ধরেও হাঁটে: কে কার password reset করতে পারে, কে কোন server-এ code চালাতে পারে।</p>
${code('bash', 'python3 effective_access.py', R`
তালিকায় admin: ['tuhin'] | আসলে পৌঁছাতে পারে: ['karim', 'nila', 'svc-deploy', 'tuhin']
   karim --সদস্য--> helpdesk --password reset--> svc-backup --backup থেকে পড়া--> dc01 --সব--> domain-admins
   nila --সদস্য--> helpdesk --password reset--> svc-backup --backup থেকে পড়া--> dc01 --সব--> domain-admins
   svc-deploy --সদস্য--> ci --code চালানো--> deploy01 --দলে যোগ--> domain-admins
   tuhin --সদস্য--> domain-admins
একটা কাটলে সবচেয়ে বেশি পথ বন্ধ:
   2 জন: svc-backup --backup থেকে পড়া--> dc01
   2 জন: helpdesk --password reset--> svc-backup
   2 জন: dc01 --সব--> domain-admins`)}
<p>শেষ তিনটার মধ্যে কোনটা কাটবেন? <code>dc01 → domain-admins</code> কাটা যায় না, DC-র কাজই সেটা। Backup তো নিতেই হবে। তাহলে মাঝেরটা: <b>helpdesk কেন service account-এর password reset করতে পারে?</b> সম্ভবত কেউ জানতই না। Helpdesk-এর অনুমতি “সব user” থেকে “সাধারণ কর্মীদের OU” করলেই দুটো পথ শেষ, কারো কাজ না আটকে। এটাই choke point খোঁজা।</p>
<h2>ক্ষমতা ফেরত নিলেন। কখন সত্যি গেল?</h2>
<p>সবচেয়ে কম জানা ফাঁক: আগে দেওয়া ticket আর token নিজের মেয়াদ পর্যন্ত চলে।</p>
${tbl(['কোথায়', 'বাতিলের পরেও চলে', 'সাথে সাথে কাটতে'], [['Windows/Kerberos দলের সদস্যপদ', 'পুরনো ticket-এর মেয়াদ, সাধারণত ১০ ঘণ্টা পর্যন্ত', 'Logoff + ticket মোছা; সময়-বাঁধা সদস্যপদ ticket-এর মেয়াদও ছোট করে'], ['OAuth access token', 'সাধারণত ৫-৬০ মিনিট, কোথাও বেশি', 'ছোট মেয়াদ, introspection, বা CAE'], ['Refresh token, browser session', 'দিন থেকে মাস', 'আলাদা করে revoke'], ['AWS role session', 'Session-এর মেয়াদ, ১২ ঘণ্টা পর্যন্ত', 'Role-এ সময় ধরে deny policy'], ['SSH key', 'চিরকাল', 'সব server থেকে মোছা, বা ছোট মেয়াদের certificate'], ['খোলা SSH/RDP session', 'যতক্ষণ খোলা', 'Session কাটা']])}
<p>তাই leaver playbook-এ “account disable” প্রথম লাইন, শেষ লাইন নয়। আর JIT মাপার সময় “৬০ মিনিটের অনুমতি” আর “৬০ মিনিটের <b>প্রভাব</b>” আলাদা করে লিখুন।</p>
<h2>Role কোথা থেকে আসবে? Data থেকে খসড়া</h2>
<p>৫০০ জনের জন্য role বানাতে কমিটি বসালে ছয় মাস যায়। উল্টো দিক থেকে শুরু করুন: একই দলের মানুষদের মধ্যে কোন access সবার আছে?</p>
${code('python', R`
from collections import Counter
team = {"rina": {"mail", "erp", "erp-approve"}, "jui": {"mail", "erp", "erp-approve"}, "babu": {"mail", "erp"}, "omar": {"mail", "erp", "vpn", "db-prod", "erp-approve"}}
c = Counter(a for s in team.values() for a in s); n = len(team)
role = {a for a, k in c.items() if k == n}; ask = {a for a, k in c.items() if n / 2 <= k < n}
print("Role-এ যাবে:", sorted(role)); print("মালিককে জিজ্ঞেস:", sorted(ask))
for who, s in team.items():
    if odd := s - role - ask: print(f"ব্যতিক্রম, কারণ চাই: {who} -> {sorted(odd)}")`, R`
Role-এ যাবে: ['erp', 'mail']
মালিককে জিজ্ঞেস: ['erp-approve']
ব্যতিক্রম, কারণ চাই: omar -> ['db-prod', 'vpn']`)}
<p>সাবধান: data দেখায় যা <b>আছে</b>, যা থাকা <b>উচিত</b> তা নয়। সবার কাছে বাড়তি access থাকলে এই পদ্ধতি সেটাকেই নিয়ম বানিয়ে দেবে। তাই মাঝের সারিটা মানুষ দেখে, আর <code>erp</code> তৈরি ও <code>erp-approve</code> একসাথে দেওয়া যায় কি না (separation of duties) আলাদা যাচাই।</p>
<h2>PAM-এর ভেতরের চার অংশ</h2>
${graph({ h: 240, nodes: { u: [80, 120, 'Admin\nনিজের পরিচয়', 'info'], b: [270, 120, 'Broker\nকে, কেন, কতক্ষণ', 'warn'], v: [460, 45, 'Vault\npassword বদলায়', 'vio'], p: [460, 190, 'Proxy\nsession লেখে', 'good'], t: [640, 120, 'Server', 'bad'] }, edges: [['u', 'b', 'MFA'], ['b', 'v', ''], ['b', 'p', ''], ['v', 't', ''], ['p', 't', 'SSH/RDP']], cap: 'Admin কখনো আসল password দেখে না; ব্যবহারের পরে সেটা বদলে যায়' })}
<ul><li><b>Proxy পাশ কাটানো যায়?</b> Server যদি যেকোনো জায়গা থেকে SSH নেয়, তাহলে PAM শুধু সাজ। Firewall-এ শুধু proxy থেকে খোলা রাখুন।</li><li><b>Session record</b> কেউ দেখে না, তাই command ধরে খোঁজা যায় এমন লেখা রাখুন, আর ১%-কে এলোমেলো দেখুন।</li><li><b>Vault-ই এখন সবচেয়ে বড় লক্ষ্য।</b> আলাদা admin, আলাদা network, offline backup, আর unseal-এর চাবি কয়েকজনের মধ্যে ভাগ।</li><li><b>Vault মরলে?</b> Break-glass password sealed খামে, ব্যবহারের পর বদল। বছরে দুবার Vault বন্ধ ধরে মহড়া।</li></ul>
<h2>Service account-এর password বদল, না ভেঙে</h2>
${seq(['Vault', 'Database', 'App'], [[0, 1, 'user B-র নতুন password (A এখনো চলে)'], [0, 2, 'এখন থেকে B ব্যবহার করো', 'good'], [2, 1, 'B দিয়ে login, ঠিক আছে', 'good'], [0, 1, 'A-র কোনো সংযোগ নেই? A-র password বদলাও', 'warn']], 'দুই user পালা করে: কোনো মুহূর্তে app ভুল password হাতে থাকে না')}
<p>এক user হলে “password বদলাল, app এখনো পুরনোটা জানে” মুহূর্তটা এড়ানো যায় না। আরও ভালো: database-এ প্রতিটা app-instance-এর জন্য ১ ঘণ্টার <b>সাময়িক user</b>। তখন log-এও দেখা যায় ঠিক কোন instance কী করেছে।</p>
<h2>মাপুন: পাঁচটা সংখ্যা</h2>
<ol><li>স্থায়ী Tier 0 admin কতজন (লক্ষ্য: break-glass ছাড়া ০)।</li><li>Tier 0-তে পৌঁছানোর মোট <b>পথ</b> (ওপরের script-এর মতো), মাসে মাসে।</li><li>Leaver: সব session শেষ হতে মধ্যম আর সবচেয়ে খারাপ সময়।</li><li>মালিকহীন machine identity।</li><li>JIT অনুরোধের কত শতাংশ ২ মিনিটের মধ্যে “approve” হয়েছে। খুব বেশি হলে কেউ আসলে পড়ছে না।</li></ol>
${lab('পথ কাটা', `<ol><li><code>effective_access.py</code>-তে <code>helpdesk → svc-backup</code> সরান। এখন কে কে পৌঁছায়? <code>svc-deploy</code>-এর পথ কোথায় কাটবেন, deploy না ভেঙে?</li><li>একটা নতুন সম্পর্ক ভাবুন যা আপনার কল্পনায় আগে আসেনি (যেমন MDM admin → DC-র laptop)। যোগ করে চালান।</li><li>Role খসড়ার কোডে separation of duties যোগ করুন: নিষিদ্ধ জোড়া role-এ ঢুকলে থামবে।</li><li>নিজের GitHub-এ সব active session আর token দেখুন। সবচেয়ে পুরনোটা কত দিনের?</li></ol>`)}`,
iv: [
  ['Domain Admins দলে ৩ জন। Domain-এর আসল admin কতজন?', 'নেস্ট করা দল, password reset ও ACL-এর অধিকার, DC-তে login বা backup, hypervisor, MDM, GPO বদলানো, AD CS, sync server ধরে graph বানিয়ে গুনতে হয়। সাধারণত অনেক বেশি; choke point কাটি।'],
  ['JIT-এ ১ ঘণ্টার admin দিলেন। ১ ঘণ্টা পরে সত্যি শেষ?', 'সবসময় নয়: Kerberos ticket, token, খোলা session, আর ওই সময়ে বানানো নতুন account বা key থেকে যেতে পারে। তাই ticket-এর মেয়াদ, session কাটা, আর ওই এক ঘণ্টার বদলগুলোর audit।'],
  ['PAM-কে পাশ কাটানো ঠেকাবেন কীভাবে?', 'Server-এ admin port শুধু proxy থেকে, local account LAPS-এ, সরাসরি login-এ alert, password প্রতি ব্যবহারে বদল, আর break-glass ছাড়া বিকল্প নেই। মাসে একবার proxy-র বাইরের admin login খোঁজা।']
]});

HB.more('api-security', { body: `
<h2>একই অনুরোধ, দুই রকম পড়া</h2>
<p>Gateway যাচাই করল, app কাজ করল। কিন্তু দুজন কি <b>একই জিনিস</b> পড়েছে? JSON-এ একই ঘর দুবার লিখলে কোনটা চলবে, মান সেটা বেঁধে দেয়নি।</p>
${code('python', R`
import json
body = '{"order": 1, "amount": 10, "amount": 9000}'
first = lambda pairs: {k: v for k, v in reversed(pairs)}              # কিছু parser প্রথমটা নেয়
print("যাচাইকারী দেখল:", json.loads(body, object_pairs_hook=first)["amount"], "| app দেখল:", json.loads(body)["amount"])
def strict(pairs):
    if len({k for k, _ in pairs}) < len(pairs): raise ValueError("একই ঘর দুবার")
    return dict(pairs)
try: json.loads(body, object_pairs_hook=strict)
except ValueError as e: print("কড়া parser:", e)
print(json.loads("NaN"), json.loads("1e999"), 9007199254740993 == int(float(9007199254740993)))`, R`
যাচাইকারী দেখল: 10 | app দেখল: 9000
কড়া parser: একই ঘর দুবার
nan inf False`)}
<p>শেষ লাইনটাও দেখুন: <code>NaN</code>-এর সাথে যেকোনো তুলনা মিথ্যা, তাই <code>if amount &gt; limit</code> যাচাই পার হয়ে যায়। আর ২<sup>৫৩</sup>-এর বড় পূর্ণসংখ্যা JavaScript-এ চুপচাপ বদলে যায়, তাই বড় id সবসময় <b>লেখা (string)</b> হিসেবে। নিয়ম: প্রবেশপথে একবার কড়া schema দিয়ে পড়ুন, তারপর ভেতরে কাঁচা body নয়, <b>সেই পড়া বস্তুটাই</b> পাঠান।</p>
<h2>যে API-র কথা কেউ লেখেনি</h2>
${code('bash', 'python3 api_inventory.py', R`
লেখা নেই, অথচ চলে: GET  /v1/orders/{id}          7 বার  old-app 1.2
লেখা নেই, অথচ চলে: GET  /v2/users/{id}           5 বার  web
লেখা নেই, অথচ চলে: GET  /v2/internal/export      2 বার  curl/8
লেখা আছে, কেউ ডাকে না: DELETE /v2/sessions/{id}`)}
<p>চার লাইন, চার আলাদা কাজ। প্রথমটা: পুরনো app থেকে ৭টা অনুরোধ; কারা চালায় খুঁজে update করিয়ে v1 বন্ধ। দ্বিতীয়টা: developer ভুলে spec-এ লেখেনি, যোগ করে authz test-এ আনুন। <b>তৃতীয়টা আজই</b>: মাত্র ২ বার, <code>curl</code> দিয়ে, নাম <code>export</code>। কে? চতুর্থটা চুপচাপ জরুরি: কেউ কি কখনো logout করে না, নাকি logout আসলে session মোছে না?</p>
<h2>Tenant-এর দেয়াল database-এও</h2>
<p>১৪০টা query-র মধ্যে একটায় <code>WHERE tenant_id = …</code> ভুলে গেলেই এক গ্রাহক আরেকজনের data দেখে। Code review-এ সব ধরা পড়ে না। তাই ভুলটাই অসম্ভব করুন: PostgreSQL-এর <b>row-level security</b>।</p>
${code('sql: PostgreSQL', R`
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders FORCE  ROW LEVEL SECURITY;             -- table-এর মালিকও ছাড় পাবে না
CREATE POLICY tenant_only ON orders
  USING      (tenant_id = current_setting('app.tenant')::uuid)
  WITH CHECK (tenant_id = current_setting('app.tenant')::uuid);

-- প্রতিটা অনুরোধে, transaction-এর ভেতরে:
BEGIN; SET LOCAL app.tenant = '…'; SELECT * FROM orders; COMMIT;`)}
<p>তিনটা ফাঁদ: <code>FORCE</code> না দিলে মালিক user সব দেখে; superuser সবসময় দেখে, তাই app কখনো superuser নয়; আর connection pool-এ <code>SET</code> (LOCAL ছাড়া) দিলে আগের গ্রাহকের tenant পরের অনুরোধে থেকে যায়। PostgreSQL 17-এ চালিয়ে দেখা: অন্য tenant-এর সারি দেখা বা ঢোকানো, কোনোটাই হয়নি। আর tenant বসাতে ভুলে গেলে query সব সারি না দিয়ে <b>error</b> দেয়, অর্থাৎ ঠিক দিকে ভাঙে।</p>
<h2>SSRF: ঠিকানা যাচাই করা যত সহজ মনে হয়, তত নয়</h2>
<p>“আপনার ছবির URL দিন, আমরা নামিয়ে নেব।” User দিল ভেতরের ঠিকানা। লেখা মিলিয়ে আটকানো যায় না, কারণ এক ঠিকানা বহুভাবে লেখা যায়। তাই <b>নাম থেকে IP বের করে IP-টা</b> যাচাই করুন:</p>
${code('python', R`
from ipaddress import ip_address
def ok(ip):
    a = ip_address(ip); a = getattr(a, "ipv4_mapped", None) or a       # ::ffff:10.0.0.1 আসলে 10.0.0.1
    return a.is_global and not a.is_multicast
for ip in ("8.8.8.8", "127.0.0.1", "10.20.0.5", "169.254.169.254", "::1", "::ffff:10.0.0.1", "100.64.0.1", "0.0.0.0"): print(f"{ip:18}", "যাবে" if ok(ip) else "না")`, R`
8.8.8.8            যাবে
127.0.0.1          না
10.20.0.5          না
169.254.169.254    না
::1                না
::ffff:10.0.0.1    না
100.64.0.1         না
0.0.0.0            না`)}
<p>তবু তিনটা ফাঁক থাকে: (১) যাচাইয়ের পরে DNS উত্তর বদলে যাওয়া, তাই <b>যে IP যাচাই করলেন ঠিক সেটাতেই</b> সংযোগ করুন; (২) redirect, তাই প্রতিটা ধাপে আবার যাচাই বা redirect বন্ধ; (৩) নতুন ধরনের ঠিকানা। সবচেয়ে শক্ত সমাধান network-এ: ছবি আনার কাজটা আলাদা এক service-এ, যার <b>ভেতরের network-এ যাওয়ার রাস্তাই নেই</b>।</p>
<h2>GraphQL-এ এক প্রশ্নের দাম</h2>
${code('python', R`
def cost(q, mult=1):                                      # {ঘর: (কয়টা, ভেতরে)}
    return sum(mult * n + cost(sub, mult * n) for n, sub in q.values())
normal = {"me": (1, {"orders": (20, {"items": (5, {})})})}
deep = {"users": (100, {"friends": (100, {"friends": (100, {"orders": (100, {})})})})}
for n, q in (("স্বাভাবিক", normal), ("গভীর", deep)): print(f"{n:10} {cost(q):>12,} বস্তু", "চলবে" if cost(q) <= 5000 else "চালানোর আগেই না")`, R`
স্বাভাবিক           121 বস্তু চলবে
গভীর        101,010,100 বস্তু চালানোর আগেই না`)}
<p>চার লাইনের প্রশ্ন, দশ কোটি বস্তু। Request গুনে rate limit এখানে অন্ধ; <b>চালানোর আগে দাম হিসাব</b> করতে হয়। আর GraphQL-এর batch: এক HTTP request-এ ১০০০টা login mutation পাঠানো যায়, তাই login-এর গোনা <b>operation</b> ধরে।</p>
<h2>Pagination আর id-তেও তথ্য ফাঁস</h2>
<ul><li>ক্রমিক id (<code>/orders/48213</code>) থেকে প্রতিদ্বন্দ্বী আপনার দৈনিক বিক্রি গুনতে পারে। দুই দিনে দুটো order দিলেই হলো।</li><li><code>total: 18,422</code> ফেরত দিলে অনুমতি নেই এমন জিনিসের সংখ্যাও ফাঁস হতে পারে।</li><li>Cursor-এর ভেতরে filter বা tenant রাখলে সেটা <b>সই</b> করুন, নইলে user বদলে দেবে।</li><li>“Email আগে থেকেই আছে” উত্তরটা বলে দেয় কে গ্রাহক। সব ক্ষেত্রে এক উত্তর: “ঠিকানাটা ঠিক হলে mail যাবে”। সময়ও এক রকম রাখুন।</li></ul>
<h2>API নকশার এক পাতার checklist</h2>
<ol><li>প্রতিটা route default-এ নিষেধ; অনুমতি না লিখলে build ফেল।</li><li>Input আর output, দুটোরই আলাদা schema; অচেনা ঘর ফেরত।</li><li>সব তালিকায় সর্বোচ্চ সীমা; সব কাজে timeout।</li><li>টাকা বা বার্তা পাঠায় এমন কাজে idempotency key।</li><li>পুরনো version-এর <code>Sunset</code> তারিখ আর কে এখনো ডাকছে তার log।</li><li>Error-এ user-এর জন্য request id, ভেতরের জন্য আসল কারণ।</li></ol>
${lab('দুই পাঠক, এক সত্য', `<ol><li><code>vuln_shop.py</code> বা নিজের API-তে একই ঘর দুবার, <code>NaN</code>, ঋণাত্মক পরিমাণ আর <code>"1"</code> (লেখা) পাঠান। কোনটা পার হয়?</li><li><code>api_inventory.py</code>-র <code>template()</code>-এ তারিখ (<code>/2026-05-04</code>) আর email চেনা যোগ করুন, test-সহ।</li><li>SQLite-এ RLS নেই। তাহলে কীভাবে “tenant ভুলে যাওয়া” অসম্ভব করবেন? একটা wrapper লিখুন যেটা শর্ত ছাড়া query নেয় না।</li><li>GraphQL দামের সীমা ৫০০০ কীভাবে ঠিক করবেন? গত মাসের log থাকলে কোন সংখ্যাটা দেখতেন?</li></ol>`)}`,
iv: [
  ['Parser differential কী, কোথায় ক্ষতি করে?', 'দুই component একই input আলাদা পড়ে: duplicate JSON key, HTTP-র দুই রকম দৈর্ঘ্য, URL। যাচাই একটায়, কাজ আরেকটায়। সমাধান: কড়া parse একবার, পড়া বস্তু ভেতরে পাঠানো, অস্পষ্ট হলে ফেরত।'],
  ['Row-level security থাকলে app-এ tenant যাচাই লাগবে?', 'দুটোই। RLS শেষ জাল: ভুলে যাওয়া WHERE ধরে। কিন্তু tenant কোনটা, সেটা app token থেকে দেয়; আর superuser, FORCE ও connection pool-এর ফাঁদ আছে। Cross-tenant test দুই স্তরেই।'],
  ['SSRF ঠেকাতে URL regex কেন ব্যর্থ?', 'এক IP বহুভাবে লেখা যায়, নাম যেকোনো IP-তে যেতে পারে, উত্তর পরে বদলায়, redirect আছে। তাই resolve করে IP যাচাই, সেই IP-তেই সংযোগ, redirect নিয়ন্ত্রণ, আর network-এ egress বন্ধ।']
]});

HB.more('azure-entra', { body: `
<h2>Token-এর ভেতরে: কে, কার জন্য, কী পারে</h2>
${tbl(['Claim', 'মানে', 'যাচাইয়ে ভুল হলে'], [['<code>aud</code>', 'কোন API-র জন্য', 'অন্য app-এর token দিয়ে আপনার API-তে ঢোকা'], ['<code>iss</code>, <code>tid</code>', 'কোন tenant দিয়েছে', 'Multi-tenant app-এ যেকোনো অচেনা প্রতিষ্ঠান ঢোকে'], ['<code>oid</code>', 'User-এর স্থায়ী id', 'Email ধরে চিনলে: email বদলানো ও নকল করা যায়'], ['<code>scp</code>', 'User-এর হয়ে কী পারে (delegated)', 'শুধু <code>scp</code> দেখে <code>roles</code> ভুলে যাওয়া, বা উল্টো'], ['<code>roles</code>', 'App নিজে কী পারে (application)', 'Tenant জুড়ে ক্ষমতা'], ['<code>amr</code>', 'কীভাবে login হয়েছে', 'MFA হয়েছে ভেবে নেওয়া']])}
<p>দ্বিতীয় সারিটা আসল ঘটনা ঘটিয়েছে: developer “যেকোনো tenant” বেছে নিয়ে ভেবেছেন শুধু নিজের অফিস ঢুকবে। Login <b>সফল</b> মানে শুধু “এটা একজন Microsoft user”; আপনার কেউ কি না, সেটা <code>tid</code> দেখে <b>আপনাকেই</b> যাচাই করতে হবে।</p>
<h2>Sign-in log-এ চুরি করা session চেনা</h2>
<p>MFA ভাঙা লাগে না। নকল login পাতা মাঝখানে বসে আসল MFA-সহ session cookie নিয়ে নেয় (<b>adversary-in-the-middle</b>)। তখন log-এ কী দেখা যায়? <code>labs/signin_hunt.py</code>-এর তিনজন:</p>
${code('bash', 'python3 signin_hunt.py', R`
110 rina   13,092 km/ঘণ্টা; একই session, অন্য যন্ত্র; নতুন MFA phone; inbox rule: invoice -> Archive
 30 salma  22,912 km/ঘণ্টা
  0 karim  স্বাভাবিক`)}
<p>সালমার গতি রিনার চেয়েও বেশি, তবু নম্বর কম। কেন? তার <b>session আর যন্ত্র একই</b>: সম্ভবত VPN চালু করেছে। “অসম্ভব যাত্রা” একা তাই দুর্বল সংকেত, রোজ শত মিথ্যা alert দেয়। শক্ত সংকেত হলো <b>একই session, অন্য যন্ত্র</b>, তারপর এক ঘণ্টার মধ্যে স্থায়ী হওয়ার চেষ্টা। আর করিম নতুন phone যোগ করেছে, কিন্তু আগে কোনো অদ্ভুত login নেই: নতুন phone কিনেছে।</p>
<h3>ঠেকানোর ক্রম, সবচেয়ে শক্ত আগে</h3>
<ol><li><b>Passkey / FIDO2:</b> সই domain-এর সাথে বাঁধা; নকল পাতায় কাজই করে না।</li><li><b>চেনা যন্ত্র লাগবে:</b> চুরি করা cookie attacker-এর যন্ত্রে শর্ত পূরণ করে না, যদি নিয়মটা ওই app-এ সত্যি খাটে।</li><li><b>Token protection:</b> token যন্ত্রের key-র সাথে বাঁধা; সব app-এ এখনো নেই।</li><li><b>Continuous Access Evaluation:</b> account বন্ধ বা password বদলালে সমর্থিত app কয়েক মিনিটে token মানা বন্ধ করে, এক ঘণ্টা অপেক্ষা নয়।</li><li>Number matching push: push bombing থামায়, কিন্তু AiTM থামায় না।</li></ol>
<h2>RBAC-এর সবচেয়ে চেনা ভুল: NotActions মানে deny নয়</h2>
${code('python: Azure RBAC-এর হিসাব, সরল করে', R`
from fnmatch import fnmatch
ROLE = {"Contributor": (["*"], ["Microsoft.Authorization/*/write", "Microsoft.Authorization/*/delete"]), "User Access Administrator": (["*/read", "Microsoft.Authorization/*"], []), "Reader": (["*/read"], [])}
def can(assign, action, scope, deny=()):
    if any(fnmatch(action, d) for d in deny): return False                       # deny assignment সবার ওপরে
    return any(scope.startswith(s) and any(fnmatch(action, a) for a in ROLE[r][0]) and not any(fnmatch(action, n) for n in ROLE[r][1]) for r, s in assign)
give, vm = "Microsoft.Authorization/roleAssignments/write", "/sub1/rg-web/vm1"
print("Contributor একা:", can([("Contributor", "/sub1")], give, vm))
print("+ User Access Administrator:", can([("Contributor", "/sub1"), ("User Access Administrator", "/sub1/rg-web")], give, vm))
print("ওপরে Reader, নিচে Contributor, VM মোছা:", can([("Reader", "/sub1"), ("Contributor", "/sub1/rg-web")], "Microsoft.Compute/virtualMachines/delete", vm))`, R`
Contributor একা: False
+ User Access Administrator: True
ওপরে Reader, নিচে Contributor, VM মোছা: True`)}
<p><code>NotActions</code> শুধু ওই role থেকে বাদ দেয়; আরেকটা role সেটা দিলে চলে। Role-গুলো <b>যোগ</b> হয়, আর scope ওপর থেকে নিচে নামে। তাই “ওপরে Reader দিয়েছি, নিচে তো কিছু পারবে না” ভুল। সত্যি নিষেধ করতে লাগে Azure Policy বা deny assignment (যেমন deployment stack থেকে)।</p>
<p>আর <b>control plane ও data plane</b> আলাদা: <code>Owner</code> storage account মুছতে পারে, কিন্তু Entra দিয়ে blob পড়তে তার <code>Storage Blob Data Reader</code> লাগে (<code>dataActions</code>)। তবে Owner account key পড়তে পারে, আর key দিয়ে সব পড়া যায়। তাই <b>shared key বন্ধ</b> না করলে এই ভাগটা কাগজে।</p>
<h2>Service principal: যাকে কেউ দেখে না</h2>
<p>তিনটা প্রশ্ন মাসে একবার:</p>
<ul><li>কোন app-এর <b>application permission</b>-এ <code>RoleManagement.ReadWrite.Directory</code>, <code>AppRoleAssignment.ReadWrite.All</code> বা <code>Mail.ReadWrite</code> আছে? প্রথম দুটো দিয়ে সে নিজেকে Global Admin-এর সমান বানাতে পারে।</li><li>সেই app-এর <b>মালিক</b> কে? মালিক নতুন secret যোগ করতে পারে, মানে app-এর ক্ষমতা মালিকেরও। মালিক যদি সাধারণ account হয়, সেটাই Tier 0-র পেছনের দরজা।</li><li>৯০ দিনে কোন app একবারও login করেনি?</li></ul>
${code('KQL: মালিকের হাতে নতুন credential, তারপর অচেনা জায়গা থেকে ব্যবহার', R`
// App registration-এ যোগ হওয়া secret-এর id আলাদা (application object); সেটা appId দিয়ে আলাদা করে মেলান
let added = AuditLogs
| where TimeGenerated > ago(7d) and OperationName has "credentials" and Result == "success"
| mv-expand TargetResources
| project appId0 = tostring(TargetResources.id), tAdd = TimeGenerated, by = tostring(InitiatedBy.user.userPrincipalName);
let usual = AADServicePrincipalSignInLogs
| where TimeGenerated between (ago(30d) .. ago(7d)) | distinct ServicePrincipalId, IPAddress;
AADServicePrincipalSignInLogs
| where TimeGenerated > ago(7d)
| join kind=inner added on $left.ServicePrincipalId == $right.appId0
| where TimeGenerated > tAdd
| join kind=leftanti usual on ServicePrincipalId, IPAddress
| project TimeGenerated, ServicePrincipalName, IPAddress, by, tAdd`)}
<h2>Tenant-এর ৩০ মিনিটের স্বাস্থ্য পরীক্ষা</h2>
${tbl(['দেখুন', 'ভালো', 'লাল'], [['Global Admin', '২-৪, cloud-only', 'On-prem থেকে sync করা একজনও'], ['CA নিয়মের বাদ', 'শুধু break-glass', 'নাম-না-জানা দল, ৪০ জন'], ['User app বানাতে পারে', 'না', 'হ্যাঁ (পুরনো default)'], ['Guest', 'মেয়াদ ও access review', '৩ বছর আগের ঠিকাদার'], ['Security Defaults / CA', 'একটা চালু', 'দুটোই বন্ধ'], ['Log', 'SIEM-এ, service principal sign-in-সহ', 'শুধু portal-এ ৩০ দিন']])}
${lab('নম্বর বদলে দেখা', `<ol><li><code>signin_hunt.py</code>-তে এমন একজন যোগ করুন যে সত্যি বিমানে ঢাকা থেকে Amsterdam গেছে (১১ ঘণ্টা পরে login)। নম্বর কত হওয়া উচিত?</li><li>“সবার জন্য এক সীমা” বনাম “মানুষটার আগের অভ্যাস”: সালমা রোজ VPN চালালে কী বদলাবেন, রিনাকে না হারিয়ে?</li><li>RBAC কোডে একটা custom role লিখুন: VM restart পারে, মোছা বা নতুন বানানো পারে না।</li><li>নিজের test tenant থাকলে Entra admin center-এ “What If” দিয়ে guest-এর অবস্থাটা চালান।</li></ol>`)}`,
iv: [
  ['AiTM phishing MFA পার হয় কীভাবে, আর কী থামায়?', 'Proxy আসল login পাতা মাঝখানে দেখায়, user নিজেই MFA দেয়, proxy session token রাখে। থামায় origin-বাঁধা passkey, চেনা যন্ত্রের শর্ত, token protection। ধরা যায় একই session অন্য যন্ত্রে, তারপর নতুন MFA method বা inbox rule।'],
  ['NotActions আর deny-র পার্থক্য?', 'NotActions ওই role-এর অনুমতি থেকে বাদ দেয়, অন্য role দিলে চলে। Deny assignment সব allow-এর ওপরে। Azure RBAC যোগফল, scope ধরে উত্তরাধিকার; guardrail লাগলে Azure Policy।'],
  ['একটা app registration-এর ঝুঁকি কীভাবে মাপবেন?', 'Application permission (tenant জুড়ে?), মালিক কারা, credential-এর ধরন ও মেয়াদ, শেষ ব্যবহার, কোন IP থেকে, publisher যাচাই, কেউ consent দিয়েছে কি। Role বা app permission বদলাতে পারে এমন app Tier 0।']
]});

HB.more('purple-deception', { body: `
<h2>২০ বার পরীক্ষায় ২০ বার ধরেছে। কতটা নিশ্চিত?</h2>
<p>“১০০% detection” লোভনীয়, কিন্তু ২০টা পরীক্ষা খুব কম। একটা সহজ নিয়ম, <b>rule of three</b>: n বার পরীক্ষায় একবারও না ফসকালে, আসল ফসকানোর হার ৯৫% নিশ্চয়তায় ৩/n-এর নিচে।</p>
${code('python', R`
def upper(n): return 1 - .05 ** (1 / n)                     # ঠিক হিসাব; ৩/n তার সহজ রূপ
for n in (5, 20, 100, 300): print(f"{n:>3} বার, ০ ফসকানো -> আসলে ফসকাতে পারে সর্বোচ্চ {upper(n):.0%} (৩/n = {min(1, 3/n):.0%})")`, R`
  5 বার, ০ ফসকানো -> আসলে ফসকাতে পারে সর্বোচ্চ 45% (৩/n = 60%)
 20 বার, ০ ফসকানো -> আসলে ফসকাতে পারে সর্বোচ্চ 14% (৩/n = 15%)
100 বার, ০ ফসকানো -> আসলে ফসকাতে পারে সর্বোচ্চ 3% (৩/n = 3%)
300 বার, ০ ফসকানো -> আসলে ফসকাতে পারে সর্বোচ্চ 1% (৩/n = 1%)`)}
<p>আর এই হিসাবও ধরে নেয় পরীক্ষাগুলো আলাদা আলাদা। একই command ২০ বার চালালে সেটা আসলে <b>একটা</b> পরীক্ষা। তাই সংখ্যা নয়, <b>ভিন্নতা</b> বাড়ান।</p>
<h2>এক technique, পাঁচ মুখ</h2>
<p>“Scheduled task দিয়ে টিকে থাকা” (T1053.005) ধরার rule যদি শুধু <code>schtasks.exe</code> খোঁজে:</p>
${tbl(['একই কাজ যেভাবে হতে পারে', '<code>schtasks.exe</code> process দেখা যায়?', 'Event 4698 / TaskScheduler log?'], [['Command line', 'হ্যাঁ', 'হ্যাঁ'], ['PowerShell-এর cmdlet', 'না', 'হ্যাঁ'], ['COM/API সরাসরি', 'না', 'হ্যাঁ'], ['দূর থেকে RPC-তে', 'এই host-এ না', 'হ্যাঁ'], ['Group Policy দিয়ে', 'না', 'হ্যাঁ, অনেক host-এ একসাথে']])}
<p>প্রথম কলাম tool ধরে, দ্বিতীয়টা <b>ফল</b> ধরে। Purple চক্রে একটা পদ্ধতি ধরা পড়লে থামবেন না; জিজ্ঞেস করুন “একই ফল আর কোন পথে আসে, আর <b>সব পথ কোথায় মেলে?</b>” সেই মেলার জায়গায় rule বসান। (4698 পেতে “Other Object Access Events” auditing চালু থাকতে হবে। এটাই প্রায়ই প্রথম আবিষ্কার।) Technique-এর নম্বরও বদলায়: log মোছা আগে ছিল T1070.001, এপ্রিল ২০২৬ থেকে T1685.005। Rule আর heatmap-এ নম্বরের সাথে ATT&amp;CK-এর version লিখুন।</p>
<h2>সময়টা কোথায় যায়</h2>
${bars([['কাজ → log তৈরি', 1], ['Log → SIEM', 6, 'forwarder ৫ মিনিট পরপর পাঠায়'], ['SIEM → alert', 15, 'rule ১৫ মিনিটে একবার চলে'], ['Alert → মানুষ দেখল', 48, 'queue-তে ৬০টা আগে'], ['দেখা → থামানো', 22]], { unit: ' মিনিট', cap: 'নমুনা। মোট ৯২ মিনিট; দামি নতুন tool কোন দণ্ডটা ছোট করবে?' })}
<p>বেশির ভাগ দল দ্বিতীয়-তৃতীয় দণ্ডে টাকা ঢালে, অথচ ক্ষতি চতুর্থটায়। Purple মহড়ায় প্রতিটা ধাপের ঘড়ি আলাদা লিখুন।</p>
<h2>কয়টা ফাঁদ লাগবে?</h2>
${code('python', R`
def caught(decoys, real, touched):                         # attacker এলোমেলো touched-টা account ছুঁলে অন্তত একটা ফাঁদ
    miss = 1.0
    for i in range(touched): miss *= (real - i) / (real + decoys - i)
    return 1 - miss
for d in (1, 5, 20): print(f"{d:>2}টা ফাঁদ, ৫০০ আসল account:", *(f"{t} ছুঁলে {caught(d, 500, t):.0%}" for t in (10, 50, 200)), sep="  ")`, R`
 1টা ফাঁদ, ৫০০ আসল account:  10 ছুঁলে 2%  50 ছুঁলে 10%  200 ছুঁলে 40%
 5টা ফাঁদ, ৫০০ আসল account:  10 ছুঁলে 10%  50 ছুঁলে 41%  200 ছুঁলে 92%
20টা ফাঁদ, ৫০০ আসল account:  10 ছুঁলে 33%  50 ছুঁলে 87%  200 ছুঁলে 100%`)}
<p>এটা এলোমেলো ছোঁয়ার হিসাব। কিন্তু attacker এলোমেলো নয়, সে <b>লোভনীয়টা</b> বাছে। তাই ২০টা সাধারণ নামের চেয়ে ৩টা ঠিক জায়গায় রাখা ফাঁদ ভালো: পুরনো দেখতে service account, যার বর্ণনায় “legacy backup” আর password বহু বছর বদলায়নি।</p>
<h3>বিশ্বাসযোগ্য ফাঁদের চারটা লক্ষণ</h3>
<ul><li><b>বয়স:</b> আজ বানানো account সন্দেহজনক। পুরনো অব্যবহৃত একটাকে ফাঁদ বানান: ক্ষমতা কেড়ে, password নতুন লম্বা random।</li><li><b>জীবন:</b> কখনো login নেই দেখলে বোঝা যায়। মাঝে মাঝে নিজেরা নির্দিষ্ট host থেকে login করান, আর সেই host বাদে alert।</li><li><b>নামের ধারা:</b> আপনাদের আসল নামের নিয়মেই।</li><li><b>লোভ, কিন্তু নিরীহ:</b> ছোঁয়ার কারণ আছে, ছুঁয়ে লাভ নেই।</li></ul>
<h3>AD-তে সবচেয়ে সস্তা শক্ত ফাঁদ</h3>
<p>একটা নকল service account-এ SPN বসান, password ৬০+ অক্ষরের random। Domain-এর কেউ তার জন্য Kerberos service ticket চাইলে DC-তে <b>event 4769</b> হয়, <code>ServiceName</code>-এ ওই account। ওই service নেই, তাই চাওয়ার কোনো সৎ কারণ নেই। একটা event, একটা সত্যি alert।</p>
${code('yaml: Sigma', R`
title: Service ticket requested for a decoy account
status: test
logsource: { product: windows, service: security }
detection:
  decoy: { EventID: 4769, ServiceName: svc-oldbackup }
  condition: decoy
level: critical
falsepositives: [Inventory tools that request a ticket for every SPN]`)}
<h2>পরীক্ষা নিজে নিজে চলুক</h2>
${flow([['রাত ৩টা', 'Lab host-এ ৫টা নিরীহ test', 'info'], ['১৫ মিনিট পরে', 'SIEM-এ alert আছে?', 'info'], ['নেই', 'Ticket: rule X আজ অন্ধ', 'bad'], ['আছে', 'তারিখ হালনাগাদ', 'good'], ['সকালে', 'Dashboard: শেষ প্রমাণ কবে', 'good']])}
<p>Rule মরে যায় চুপচাপ: agent update, log-এর ঘরের নাম বদল, কেউ বানান ঠিক করল। Detection-এরও <b>heartbeat</b> লাগে। ছোট শুরু: দিনে একবার lab host-এ <code>whoami /all</code> ধরনের নিরীহ command, যার নিজের নাম-চিহ্ন আছে, আর সেই alert না এলে ফোন।</p>
<h2>মানুষের জন্য purple, শুধু tool-এর নয়</h2>
<p>মাসে একবার analyst-কে না বলে (কিন্তু তার manager-কে জানিয়ে) একটা পরিষ্কার test alert দিন। মাপুন playbook মানা হলো কি না, নোট পড়ে অন্য কেউ বুঝল কি না। ফল দিয়ে মানুষকে নয়, <b>playbook-কে</b> নম্বর দিন। নইলে পরের বার সবাই test খুঁজবে, attacker নয়।</p>
${lab('সৎ coverage', `<ol><li>নিজের একটা rule নিন। একই ফল তিন ভিন্ন পথে ঘটান (lab-এ)। কয়টা ধরল? <code>upper(n)</code>-এ বসান।</li><li>সময়ের দণ্ডগুলো নিজের SOC lab-এ মাপুন। সবচেয়ে লম্বাটা অর্ধেক করার উপায় কী?</li><li><code>canary.py</code>-তে “ফাঁদের heartbeat” যোগ করুন: নির্দিষ্ট host থেকে সপ্তাহে একবার ছোঁয়া, সেটা না এলে সতর্কতা।</li><li><code>caught()</code>-এ attacker লোভনীয় account ৫ গুণ বেশি বাছে ধরে নিলে কী বদলায়? Simulation লিখুন।</li></ol>`)}`,
iv: [
  ['আপনার detection ২০টা test-এ ২০টাই ধরেছে। বোর্ডকে কী বলবেন?', '“১০০%” নয়। যা পরীক্ষা করেছি তাতে ফসকায়নি; সংখ্যাতত্ত্বে আসল হার ১৫% পর্যন্ত হতে পারে, আর ভিন্ন পদ্ধতি পরীক্ষা হয়নি এই এই। সাথে তারিখ ও পরের পরিকল্পনা।'],
  ['Tool-ভিত্তিক rule থেকে আচরণ-ভিত্তিক rule-এ কীভাবে যাবেন?', 'একই ফলের সব পথ লিখে কোথায় মেলে খুঁজি: event, registry, network, kernel। সেখানে rule, tool ধরে rule থাকে বাড়তি context হিসেবে। তারপর প্রতিটা পথ দিয়ে test।'],
  ['ভালো honeytoken কীভাবে বানাবেন?', 'বিশ্বাসযোগ্য বয়স ও নাম, জায়গা ধরে আলাদা, ক্ষমতাহীন, ছুঁলে নিশ্চিত log, আগে ভালো program-এর ছোঁয়া মাপা, critical alert ও লেখা playbook, আর ফাঁদটা বেঁচে আছে কি না তার heartbeat।']
]});
})();
