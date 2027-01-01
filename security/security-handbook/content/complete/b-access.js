(() => { const R = String.raw;

HB.ch({ id: 'privileged-access', after: 'active-directory', part: 3, title: 'Admin ক্ষমতা আর access-এর জীবন', en: 'Privileged Access and Identity Lifecycle',
goals: ['যোগ দেওয়া থেকে চাকরি ছাড়া পর্যন্ত access সাজাতে', 'সবসময়ের admin বাদ দিয়ে দরকারে admin দিতে', 'Service account আর machine identity সামলাতে'],
body: `
<p>বেশির ভাগ বড় ঘটনায় একটা মুহূর্ত থাকে: attacker <b>admin</b> হয়ে গেল। তার আগে পর্যন্ত ঘটনা ছোট, তার পরে বড়। এই অধ্যায়ের লক্ষ্য সেই মুহূর্তটা কঠিন করা।</p>
<h2>তিনটা ঘটনা: এলো, বদলাল, গেল</h2>
${tbl(['ঘটনা', 'কী হওয়া উচিত', 'যা আসলে হয়'], [['<b>Joiner</b> (নতুন)', 'HR-এ নাম উঠলে দল অনুযায়ী access নিজে নিজে', '“ওর মতো দিয়ে দাও”, আর পুরনো লোকের সব access কপি'], ['<b>Mover</b> (দল বদল)', 'নতুন দলেরটা আসে, <b>পুরনোটা যায়</b>', 'শুধু যোগ হয়; পাঁচ বছরে একজন সব পারে'], ['<b>Leaver</b> (চলে গেল)', 'এক ঘণ্টার মধ্যে সব বন্ধ, token-সহ', 'Email বন্ধ, কিন্তু GitHub, VPN আর SaaS চালু']])}
<p>উপায়: <b>HR system-ই সত্যের উৎস</b>। সেখান থেকে identity provider, আর সেখান থেকে SCIM protocol দিয়ে বাকি app-এ account তৈরি ও মোছা। যে app SSO মানে না, তার তালিকা আলাদা রাখুন; leaver-রা সেখানেই থেকে যায়।</p>
<h3>Access review: বছরে একবার “সব ঠিক” নয়</h3>
<p>Manager-কে ৪০০ লাইনের তালিকা দিলে তিনি সব “approve” চাপবেন। বরং code আগে সন্দেহজনকগুলো বাছুক। <code>labs/access_review.py</code> HR তালিকার সাথে account মেলায়:</p>
${code('bash', 'python3 access_review.py', R`
জরুরি   karim       domain-admin, কিন্তু MFA নেই
জরুরি   tuhin       চাকরি ছেড়েছে 2026-04-01, account চালু, তার পরেও ব্যবহার 2026-04-20
উঁচু    rina        finance দলের হাতে db-admin
উঁচু    svc-report  কোনো মালিক নেই
মাঝারি  svc-report  245 দিন অব্যবহৃত
5টা account, 4টায় সমস্যা`)}
<p>দ্বিতীয় লাইনটা শুধু audit finding নয়, এটা একটা <b>incident</b>: চাকরি ছাড়ার ১৯ দিন পরে কে ঢুকল?</p>
<h2>সবসময়ের admin বনাম দরকারে admin</h2>
<p>Bank-এর ভল্টের চাবি manager পকেটে নিয়ে ঘোরেন না। দরকারে, নাম লিখে, দুজন মিলে খোলেন। এর নাম <b>just-in-time (JIT) access</b>, আর পুরো ব্যবস্থাটার নাম <b>PAM</b>।</p>
${flow([['চাই', 'কোন role, কেন, কত সময়', 'info'], ['যাচাই', 'Ticket, নিজেকে নিজে নয়', 'warn'], ['দেওয়া', '৬০ মিনিটের জন্য', 'good'], ['দেখা', 'Session log', 'info'], ['শেষ', 'নিজে নিজে ফেরত', 'good']])}
${code('bash', 'python3 jit_access.py', R`
   0 মি. rina   db-admin      CHG-101      হ্যাঁ, 60 মিনিট
   5 মি. tuhin  db-admin      -            না: ticket নেই
   6 মি. karim  db-admin      CHG-102      না: নিজেই নিজেকে অনুমোদন
   7 মি. tuhin  db-admin      CHG-103      না: সময় বেশি
 200 মি. rina   domain-admin  BREAK-GLASS  হ্যাঁ, সবাইকে alert
রিনা ৫৯ মিনিটে: True | ৬০ মিনিটে: False
১০ জন admin: সবসময় 1680 ঘণ্টা/সপ্তাহ, দরকারে 30 ঘণ্টা/সপ্তাহ (56 গুণ কম)`)}
<p>শেষ লাইনটা management-কে দেখান। ক্ষমতা একই, কিন্তু চুরি করার মতো সময় ৫৬ ভাগের এক ভাগ। (সংখ্যা ধরে নেওয়া: ১০ জন, সপ্তাহে ৩ বার, এক ঘণ্টা করে।)</p>
<h3>Break-glass: কাচ ভেঙে নেওয়ার চাবি</h3>
<p>MFA service বা PAM নিজেই বন্ধ হলে? দুটো জরুরি account রাখুন: নিয়ম থেকে বাদ, লম্বা password দুই ভাগে দুই সিন্দুকে বা আলাদা hardware key, <b>ব্যবহার হলেই সবাইকে alert</b>, আর প্রতি তিন মাসে সত্যি ঢুকে পরীক্ষা।</p>
<h2>Admin যেখান থেকে কাজ করে</h2>
${graph({ h: 250, nodes: { p: [110, 60, 'রোজকার laptop\nemail, web', 'warn'], w: [110, 190, 'Admin workstation\nশুধু admin কাজ', 'good'], t1: [370, 60, 'Tier 1\nserver', 'info'], t0: [370, 190, 'Tier 0\nDC, PKI, IdP, backup', 'bad'], u: [610, 60, 'Tier 2\nuser-এর যন্ত্র', 'info'] }, edges: [['w', 't0', 'হ্যাঁ', 'good'], ['w', 't1', ''], ['t1', 'u', ''], ['p', 't1', 'না', 'bad']], cap: 'ওপরের tier-এর password নিচের tier-এর যন্ত্রে কখনো লেখা হবে না' })}
<p>কারণ: admin যে যন্ত্রে login করে, তার পরিচয়ের চিহ্ন সেখানে থেকে যেতে পারে। Email পড়ার laptop আক্রান্ত হলে সেখানে domain admin login করা মানে চাবি তুলে দেওয়া। <b>Backup, hypervisor, MDM আর identity provider-ও Tier 0</b>; মানুষ এগুলো ভুলে যায়।</p>
<h2>মানুষ নয় এমন পরিচয়</h2>
<p>অনেক প্রতিষ্ঠানে মানুষের চেয়ে service account, API key আর token বেশি। এদের MFA নেই, চাকরি ছাড়ে না, কেউ মালিক নয়।</p>
${tbl(['এখনকার অভ্যাস', 'পরের ধাপ', 'সবচেয়ে ভালো'], [['Config file-এ password', 'Vault থেকে পড়ে', 'কোনো password-ই নেই: workload identity (IAM role, managed identity, OIDC)'], ['এক service account সব server-এ', 'প্রতি service-এ আলাদা', 'Windows-এ gMSA: password নিজে বদলায়'], ['মেয়াদহীন API key', '৯০ দিনের মেয়াদ', 'কয়েক মিনিটের token'], ['মালিক অজানা', 'তালিকা ও মালিক', 'মালিক ছাড়া তৈরিই হয় না']])}
<h3>পাসওয়ার্ড বদলাতে গেলে কেন সব ভাঙে</h3>
<p>কারণ কেউ জানে না কোথায় কোথায় ব্যবহার হয়। নিরাপদ ক্রম: (১) log থেকে ৩০ দিনে কোন host থেকে ব্যবহার, (২) <b>দ্বিতীয়</b> credential তৈরি, (৩) একে একে সরানো, (৪) পুরনোটার ব্যবহার শূন্য হলে <b>বন্ধ</b>, মোছা নয়, (৫) দুই সপ্তাহ পরে মোছা। বেশির ভাগ cloud key একসাথে দুটো রাখতে দেয় ঠিক এই জন্য।</p>
<h2>RBAC কখন ভেঙে পড়ে</h2>
${tbl(['মডেল', 'সিদ্ধান্ত কী দিয়ে', 'ভালো', 'সমস্যা'], [['<b>RBAC</b>', 'পদ: “accountant”', 'সহজ, audit করা যায়', 'ব্যতিক্রম জমে ৩০০ role (role explosion)'], ['<b>ABAC</b>', 'বৈশিষ্ট্য: দল, জায়গা, data-র শ্রেণি', 'সূক্ষ্ম', '“কেন পারল?” বোঝা কঠিন'], ['<b>ReBAC</b>', 'সম্পর্ক: “এই folder-এর editor”', 'Share-করা document', 'সম্পর্কের graph সামলাতে হয়']])}
<p>সাধারণত মিশ্রণ: মোটা দাগে role, তার ওপর দুই-তিনটা শর্ত (যন্ত্র, জায়গা, সময়)। আর কিছু জোড়া <b>একজনের হাতে নিষেধ</b> (separation of duties): যে vendor তৈরি করে, সে যেন payment অনুমোদন না করে।</p>
<h2>যা যা alert হবে</h2>
<ul><li>Admin দলে নতুন সদস্য, JIT ছাড়া।</li><li>Break-glass account-এর যেকোনো ব্যবহার।</li><li>Service account দিয়ে interactive login, বা নতুন host থেকে।</li><li>চাকরি ছাড়া মানুষের যেকোনো login।</li><li>MFA method বদল, তার পরপরই বড় access।</li></ul>
${lab('নিজের ছোট PAM', `<ol><li><code>access_review.py</code>-এ <code>SERVICE_OWNER</code>-এ <code>svc-report</code>-এর মালিক দিন। কোন লাইন গেল, কোনটা রইল? কেন?</li><li>একটা নিয়ম যোগ করুন: একই মানুষের হাতে <code>vendor-create</code> আর <code>payment-approve</code> থাকলে “জরুরি”।</li><li><code>jit_access.py</code>-এ break-glass সপ্তাহে দুবারের বেশি হলে সতর্কতা লিখুন, test-সহ।</li><li>নিজের Google বা GitHub account-এ “connected apps” আর token দেখুন। কয়টা চেনেন না? ওগুলো বাতিল করুন।</li></ol>`)}
${oops([['নতুনকে পুরনোর access কপি', 'ক্ষমতা জমতেই থাকে', 'Role থেকে দিন'], ['শুধু email বন্ধ', 'SaaS আর token চালু', 'SSO + SCIM + token বাতিল'], ['PAM কিনে সবার স্থায়ী admin রাখা', 'দামি password manager', 'JIT, স্থায়ী admin শূন্যের কাছে'], ['Break-glass পরীক্ষা হয়নি', 'সংকটে চাবি কাজ করে না', 'তিন মাসে একবার মহড়া']])}`,
sum: ['Mover-এর পুরনো access-ই সবচেয়ে বেশি জমে।', 'স্থায়ী admin নয়: দরকারে, সময় বেঁধে, অন্যের অনুমোদনে।', 'Backup, IdP, MDM-ও Tier 0।', 'Service account-এর মালিক আর মেয়াদ চাই।'],
quiz: [
  { q: 'রিনা sales থেকে finance-এ গেল। সবচেয়ে বেশি কোন ভুল হয়?', o: ['Finance-এর access পায় না', 'Sales-এর access থেকে যায়', 'Email বদলে যায়', 'Laptop হারায়'], a: 1, why: 'নতুন access না পেলে মানুষ অভিযোগ করে; পুরনোটা থেকে গেলে কেউ বলে না।' },
  { q: 'Break-glass account-এ কোনটা অবশ্যই চাই?', o: ['রোজ ব্যবহার', 'ব্যবহারে সাথে সাথে alert ও নিয়মিত পরীক্ষা', 'সবার জানা password', 'সাধারণ নাম দিয়ে লুকানো'], a: 1, why: 'এটা নিয়মের বাইরে, তাই নজর আর মহড়াই এর রক্ষা।' },
  { q: 'Domain admin নিজের email পড়ার laptop থেকে DC সামলায়। সমস্যা?', o: ['ধীর', 'Laptop আক্রান্ত হলে domain-ও যায়', 'কিছু না, MFA আছে', 'License'], a: 1, why: 'কম বিশ্বাসের যন্ত্রে উঁচু ক্ষমতার credential রাখা যায় না।' }],
iv: [
  ['PAM চালু করবেন কীভাবে?', 'আগে Tier 0 আর admin account গোনা; স্থায়ী admin কমানো; JIT + MFA + session log; তারপর server admin, service account; break-glass ও মহড়া। মাপ: স্থায়ী admin সংখ্যা, JIT শতাংশ।'],
  ['Joiner-mover-leaver process-এ কী মাপবেন?', 'Leaver বন্ধ হতে মধ্যম সময় ও সবচেয়ে খারাপটা, SSO-র বাইরের app সংখ্যা, মালিকহীন account, review-এ সত্যি সরানো access-এর শতাংশ।'],
  ['১০ বছরের পুরনো service account-এর password বদলাতে হবে। ঝুঁকি কমাবেন কীভাবে?', 'Log থেকে ব্যবহার খোঁজা, মালিক ও app তালিকা, নতুন account পাশাপাশি, একে একে সরানো, পুরনোটা disable করে অপেক্ষা, ফেরার পথ, তারপর মোছা; শেষে gMSA বা workload identity।'],
  ['RBAC না ABAC?', 'মোটা দাগে RBAC, সূক্ষ্ম শর্তে ABAC। Role explosion বা “কেন পারল” ব্যাখ্যা করা না গেলে নকশা বদলাই। নিয়ম code হিসেবে রাখা ও test করা জরুরি।'],
  ['Separation of duties-এর উদাহরণ দিন, ছোট দলে কী করবেন?', 'Vendor তৈরি বনাম payment; code লেখা বনাম production অনুমোদন। ছোট দলে আলাদা মানুষ না থাকলে বিকল্প নিয়ন্ত্রণ: অপরিবর্তনীয় log, পরে অন্যের review, সীমা পেরোলে দ্বিতীয় অনুমোদন।']
]});

HB.ch({ id: 'api-security', after: 'waf', part: 3, title: 'API নিরাপত্তা', en: 'API Security',
goals: ['OWASP API Top 10 উদাহরণ দিয়ে বোঝাতে', 'কে-কী-পারে table বানিয়ে test চালাতে', 'Rate limit, inventory আর webhook ঠিক করতে'],
body: `
<p>Mobile app, website, partner, AI agent: সবাই শেষে কথা বলে <b>API</b>-র সাথে। পর্দার button শুধু সাজ; আসল দরজা API। আর এখানে সবচেয়ে বড় ভুলগুলো WAF ধরে না, কারণ অনুরোধটা দেখতে একদম স্বাভাবিক।</p>
<h2>হোটেলের চাবির গল্প</h2>
<p>Reception আপনাকে ৩০৫-এর চাবি দিল। চাবিটা ৩০৬-ও খোলে, কিন্তু কেউ বলেনি। আপনি ভুলে ৩০৬ খুললেন, ভেতরে অন্যের জিনিস। API-তে এটাই <b>BOLA</b> (আগের নাম IDOR): login ঠিক আছে, কিন্তু “এই order-টা কি তোমার?” কেউ জিজ্ঞেস করেনি।</p>
<h2>OWASP API Security Top 10 (২০২৩)</h2>
${tbl(['#', 'নাম', 'সহজে', 'রক্ষা'], [
  ['১', '<b>Broken Object Level Authorization</b>', 'অন্যের order দেখা যায়', 'প্রতিটা object-এ মালিক যাচাই, query-র ভেতরেই'], ['২', 'Broken Authentication', 'Login, token বা reset দুর্বল', 'চেনা library, ছোট মেয়াদ, চেষ্টা সীমা'],
  ['৩', '<b>Broken Object Property Level Authorization</b>', 'বাড়তি ঘর ফেরত দেয়, বা <code>paid: true</code> লিখতে দেয়', 'কোন ঘর পড়া ও লেখা যাবে তার তালিকা'], ['৪', 'Unrestricted Resource Consumption', '<code>limit=1000000</code>, বা SMS পাঠিয়ে বিল', 'Page, আকার, সময় আর খরচের সীমা'],
  ['৫', 'Broken Function Level Authorization', 'সাধারণ user <code>/admin/refund</code> ডাকে', 'Default নিষেধ, role যাচাই এক জায়গায়'], ['৬', 'Unrestricted Access to Sensitive Business Flows', 'Bot সব ticket কিনে নেয়', 'ব্যবসার নিয়ম, গতি, যন্ত্রের চিহ্ন'],
  ['৭', 'Server Side Request Forgery', 'Server-কে দিয়ে ভেতরের ঠিকানা ডাকানো', 'গন্তব্যের তালিকা, metadata বন্ধ'], ['৮', 'Security Misconfiguration', 'CORS <code>*</code>, লম্বা error', 'Baseline, scan'],
  ['৯', 'Improper Inventory Management', 'ভুলে যাওয়া <code>/v1</code>, খোলা staging', 'Gateway থেকে তালিকা, পুরনো বন্ধ'], ['১০', 'Unsafe Consumption of APIs', 'Partner-এর উত্তর অন্ধভাবে মানা', 'বাইরের data-ও যাচাই']
])}
<h2>ভুলটা code-এ কেমন দেখায়</h2>
${code('python: দুটো function, একটা পার্থক্য', R`
# ❌ login দেখা হলো, মালিক দেখা হলো না; আর যা এলো সব বসে গেল
order = db.get(Order, order_id)
order.update(**request.json)

# ✅ মালিকানা query-র ভেতরে, ঘরের তালিকা বাঁধা
order = db.query(Order).filter_by(id=order_id, owner_id=current_user.id).first()
if not order: abort(404)                       # 403 বললে জানিয়ে দেওয়া হয় order-টা আছে
for k in request.json.keys() & {"note", "address"}: setattr(order, k, request.json[k])`)}
<h2>সবচেয়ে শক্তিশালী test: কে-কী-পারে table</h2>
<p>নিয়মটা আগে মানুষ লেখে: কোন role কোন কাজ পারে। তারপর code <b>সব জোড়া</b> চালিয়ে মেলায়। <code>labs/authz_matrix.py</code>-তে ৪ ধরনের মানুষ × ৪টা কাজ:</p>
${code('bash', 'python3 authz_matrix.py', R`
api_bad: 16টা পরীক্ষা, নিয়ম ভেঙেছে 7টা
   ❌ মালিক          PATCH paid    -> 200
   ❌ অন্য customer  GET order     -> 200
   ❌ অন্য customer  PATCH note    -> 200
   ❌ অন্য customer  PATCH paid    -> 200
   ❌ support        PATCH note    -> 200
   ❌ support        PATCH paid    -> 200
   ❌ support        DELETE order  -> 200
api_good: 16টা পরীক্ষা, নিয়ম ভেঙেছে 0টা`)}
<p>প্রথম লাইনটা দেখুন: <b>মালিক নিজেই</b> নিজের order-কে “paid” করে ফেলল। এটা BOLA নয়, ৩ নম্বর। শুধু “অন্যের জিনিস” পরীক্ষা করলে এটা বাদ যেত। এই table CI-তে রাখুন: নতুন endpoint এলে তার সারি না লিখলে test ফেল করবে।</p>
<h2>Rate limit: কার নামে গুনবেন?</h2>
${tbl(['গোনা', 'আটকায়', 'ফাঁক'], [['IP ধরে', 'একজনের বোকা script', 'হাজার IP; আর এক অফিসের সবাই এক IP'], ['User বা key ধরে', 'বেশি ব্যবহার', 'Login-এর আগে user নেই'], ['লক্ষ্য account ধরে', 'ছড়ানো password আন্দাজ', 'অন্যকে আটকে দেওয়ার সুযোগ; তাই ধীর করুন, lock নয়'], ['<b>খরচ</b> ধরে', 'ভারী query, SMS, AI call', 'খরচ মাপতে হয়']])}
${code('python: token bucket', R`
class Bucket:                                            # রোজ অল্প অল্প ভরে, হঠাৎ কিছুটা চাপ সয়
    def __init__(s, rate, size): s.rate, s.size, s.n, s.t = rate, size, size, 0
    def take(s, now, cost=1):
        s.n = min(s.size, s.n + (now - s.t) * s.rate); s.t = now
        if s.n < cost: return False
        s.n -= cost; return True

b = Bucket(rate=1, size=5)
print("একসাথে ৮টা:", sum(b.take(0) for _ in range(8)), "| ৩ সেকেন্ড পরে ৮টা:", sum(b.take(3) for _ in range(8)))
b = Bucket(1, 5); print("ভারী search, খরচ ৪:", [b.take(0, 4), b.take(0, 4), b.take(4, 4)])`, R`
একসাথে ৮টা: 5 | ৩ সেকেন্ড পরে ৮টা: 3
ভারী search, খরচ ৪: [True, False, True]`)}
<p>সীমা পেরোলে <code>429</code> আর <code>Retry-After</code> দিন। একাধিক server থাকলে গোনাটা একসাথে (যেমন Redis-এ), নইলে ১০ server = ১০ গুণ সীমা।</p>
<h2>GraphQL আর gRPC: একই রোগ, নতুন জায়গা</h2>
<ul><li><b>GraphQL:</b> এক অনুরোধে গভীর nested প্রশ্ন; তাই গভীরতা ও খরচের সীমা। Authorization প্রতিটা <b>field/resolver</b>-এ, শুধু ঢোকার মুখে নয়। Production-এ introspection বন্ধ করা যায়, কিন্তু সেটা রক্ষা নয়।</li><li><b>gRPC:</b> “ভেতরের service, তাই বিশ্বস্ত” ভাবা হয়। mTLS দিয়ে পরিচয়, তারপরও method ধরে অনুমতি।</li></ul>
<h2>Webhook: উল্টো দিকের API</h2>
<p>Payment কোম্পানি আপনাকে জানায় “টাকা এসেছে”। কিন্তু ওই ঠিকানায় <b>যে কেউ</b> POST করতে পারে। তাই চারটা যাচাই:</p>
${code('python', R`
import hashlib, hmac
KEY, seen = b"lab-only", set()
sign = lambda t, body: hmac.new(KEY, f"{t}.".encode() + body, hashlib.sha256).hexdigest()

def accept(t, body, sig, event_id, now):
    if not hmac.compare_digest(sign(t, body).encode(), sig.encode()): return "না: সই মেলেনি"    # কাঁচা body-তে, parse করার আগে
    if abs(now - t) > 300: return "না: পুরনো"
    if event_id in seen: return "আগেই হয়েছে"                                                  # একই খবর দুবার আসা স্বাভাবিক
    seen.add(event_id); return "ঠিক"

b = b'{"order":1,"paid":900}'; s = sign(1000, b)
print(accept(1000, b, s, "ev1", 1010), "|", accept(1000, b, s, "ev1", 1020), "|", accept(1000, b.replace(b"900", b"1"), s, "ev2", 1010), "|", accept(1000, b, s, "ev3", 9999))`, R`
ঠিক | আগেই হয়েছে | না: সই মেলেনি | না: পুরনো`)}
<h2>Inventory: যা জানেন না, তা রক্ষা করবেন কীভাবে</h2>
${flow([['Gateway log', 'আসলে কী কী ডাকা হয়', 'info'], ['OpenAPI file', 'কী থাকার কথা', 'info'], ['ফারাক', 'লেখা নেই অথচ চলে = shadow', 'bad'], ['মালিক', 'প্রতিটার দল', 'warn'], ['অবসর', 'তারিখ, সতর্কতা, বন্ধ', 'good']])}
<h2>কোন log রাখবেন</h2>
<p>User, object id, কাজ, সিদ্ধান্ত (200/403/404), key-র পরিচয় (key নয়), request id। এগুলো থাকলে BOLA-র চেষ্টা ধরা যায়: <b>এক user, পাঁচ মিনিটে ৩০০টা আলাদা order id, বেশির ভাগ 404</b>। Body বা token log করবেন না।</p>
${lab('API ভাঙুন, তারপর বাঁধুন', `<ol><li><code>authz_matrix.py</code>-তে নতুন role <code>auditor</code> যোগ করুন: সব পড়তে পারে, কিছু লিখতে পারে না। আগে নিয়ম, তারপর test লাল, তারপর code।</li><li><code>vuln_shop.py</code> চালিয়ে দুজন user বানিয়ে একজনের id আরেকজনের হয়ে চেষ্টা করুন। শুধু নিজের কপিতে।</li><li>Token bucket-এ login-এর জন্য দুটো গোনা একসাথে দিন: IP আর লক্ষ্য account।</li><li>নিজের কোনো project-এর সব endpoint লিখুন। প্রতিটার পাশে: কে ডাকতে পারে, কোথায় যাচাই হয়। ফাঁকা ঘর = finding।</li></ol>`)}
${oops([['UUID দিলেই নিরাপদ', 'Link, log আর email-এ id বেরোয়', 'UUID ভালো, কিন্তু মালিকানা যাচাই চাই'], ['“ভেতরের API”', 'একজন ঢুকলেই সব খোলা', 'ভেতরেও পরিচয় + অনুমতি'], ['পুরো object ফেরত', 'Password hash, phone বেরোয়', 'উত্তরের আলাদা schema'], ['API key = user', 'কে করল জানা যায় না', 'Key app চেনায়, token user চেনায়']])}`,
sum: ['Login ঠিক মানে অনুমতি ঠিক নয়।', 'মালিকানা আর ঘরের তালিকা, দুটোই যাচাই।', 'কে-কী-পারে table CI-তে চালান।', 'Webhook-এ সই, সময়, একবারই।'],
quiz: [
  { q: 'Login করা user <code>/orders/1002</code> লিখে অন্যের order পেল। কোনটা?', o: ['SQL injection', 'BOLA', 'DDoS', 'XSS'], a: 1, why: 'Authentication আছে, কিন্তু object-এর মালিকানা যাচাই নেই।' },
  { q: 'Profile update-এ কেউ <code>"role":"admin"</code> পাঠাল আর সেটা বসে গেল। সমাধান?', o: ['WAF', 'লেখা যায় এমন ঘরের তালিকা', 'HTTPS', 'লম্বা password'], a: 1, why: 'একে mass assignment বলে; API Top 10-এর ৩ নম্বরের ভেতরে।' },
  { q: 'WAF কেন BOLA ধরে না?', o: ['WAF ধীর', 'অনুরোধটা স্বাভাবিক দেখতে; WAF জানে না order কার', 'HTTPS-এর জন্য', 'ধরে'], a: 1, why: 'মালিকানা app-এর জ্ঞান। তাই যাচাইও app-এ।' }],
iv: [
  ['BOLA কীভাবে ঠেকাবেন ও খুঁজবেন?', 'প্রতিটা query-তে মালিক বা tenant-এর শর্ত, এক জায়গায় authorization, default নিষেধ। Test: দুই user-এর id অদলবদল, পুরো matrix CI-তে। Detection: এক user-এর অনেক আলাদা id, বেশি 404/403।'],
  ['403 না 404 দেবেন?', 'জিনিসটা আছে কি না তা-ই সংবেদনশীল হলে 404। নিজের প্রতিষ্ঠানের ভেতরে, যেখানে user জানে জিনিসটা আছে, 403 বেশি সহায়ক। যা-ই হোক, একরকম রাখুন ও log-এ আসল কারণ লিখুন।'],
  ['API key, OAuth token, mTLS: কখন কোনটা?', 'Key: কোন app, কম ঝুঁকি, সহজ। OAuth: user-এর হয়ে, সীমিত scope ও মেয়াদ। mTLS বা private_key_jwt: server-থেকে-server, উঁচু ঝুঁকি। সব ক্ষেত্রে বদলানোর পথ চাই।'],
  ['Public API-তে rate limit কীভাবে সাজাবেন?', 'একাধিক স্তর: edge-এ IP, gateway-তে key, login-এ লক্ষ্য account, ভারী কাজে খরচ। Token bucket, কেন্দ্রীয় গোনা, 429 + Retry-After, আর আলাদা সীমা ও নজর partner-দের জন্য।'],
  ['API gateway থাকলে app-এ যাচাই লাগবে?', 'হ্যাঁ। Gateway পরিচয়, সীমা ও schema দেখে; object কার, তা app জানে। আর gateway এড়িয়ে ভেতর থেকে ডাকা যায়।'],
  ['Multi-tenant SaaS-এ tenant আলাদা রাখবেন কীভাবে?', 'Tenant id token থেকে, request থেকে নয়; প্রতিটা query-তে, সম্ভব হলে database-এর row-level security-তেও; cache, queue, file ও log-এ আলাদা; cross-tenant test CI-তে।']
]});

HB.ch({ id: 'azure-entra', after: 'aws-security', part: 7, title: 'Microsoft Entra ID ও Azure', en: 'Entra ID, Microsoft 365 and Azure',
goals: ['Entra role আর Azure role আলাদা করতে', 'Conditional Access-এর ফাঁক খুঁজতে', 'Sign-in log থেকে account দখল ধরতে'],
body: `
<p>অনেক অফিসে email, file, Teams আর login সবই Microsoft-এর। তাই <b>Entra ID</b> (আগের নাম Azure AD) দখল মানে প্রায় পুরো অফিস। AWS অধ্যায়ের ভাবনা এখানেও চলে, শুধু নাম আর ফাঁদ আলাদা।</p>
<h2>মানচিত্র: তিনটা আলাদা জিনিস</h2>
${graph({ h: 240, nodes: { e: [120, 120, 'Entra ID tenant\nuser, group, app', 'vio'], m: [380, 50, 'Microsoft 365\nmail, file, Teams', 'info'], a: [380, 190, 'Azure\nmanagement group', 'info'], s: [610, 190, 'Subscription\nresource group', 'good'] }, edges: [['e', 'm', 'login'], ['e', 'a', 'login'], ['a', 's', 'RBAC নামে']], cap: 'একই পরিচয়, কিন্তু দুই আলাদা অনুমতির জগৎ' })}
${tbl(['', 'Entra role', 'Azure RBAC role'], [['কীসের ওপর', 'User, group, app, নিয়ম', 'VM, storage, database'], ['উদাহরণ', 'Global Administrator', 'Owner, Contributor, Reader'], ['কোথায় দেয়', 'Tenant', 'Management group → subscription → resource group → resource'], ['ফাঁদ', 'Global Admin একটা switch দিয়ে সব subscription-এ নিজেকে access দিতে পারে', 'Owner অন্যকে access দিতে পারে; Contributor পারে না, কিন্তু VM-এ command চালিয়ে তার পরিচয় ব্যবহার করতে পারে']])}
<p>AWS-এর সাথে মেলান: account ≈ subscription, IAM role ≈ managed identity, SCP ≈ Azure Policy (deny), CloudTrail ≈ Activity Log, KMS ≈ Key Vault। হুবহু এক নয়, কিন্তু শুরুতে কাজে লাগে।</p>
<h2>Conditional Access: যদি... তবে...</h2>
<p>“যদি admin, admin portal-এ, তবে phishing-resistant MFA আর চেনা যন্ত্র।” এমন অনেকগুলো নিয়ম <b>একসাথে</b> খাটে; যতগুলো মেলে সবগুলোর দাবি পূরণ করতে হয়, আর block সবার ওপরে। বিপদ সেখানে, যেখানে <b>কোনো নিয়মই মেলে না</b>। তখন password-ই যথেষ্ট।</p>
<p><code>labs/ca_policy.py</code> একটা সরল মডেল: সব সম্ভব অবস্থা চালিয়ে ফাঁক খোঁজে।</p>
${code('bash', 'python3 ca_policy.py', R`
এখন: 32টা অবস্থার মধ্যে 14টায় শুধু password যথেষ্ট
   guest      6টা, যেমন mail/browser/managed
   breakglass 8টা, যেমন mail/browser/managed
ঠিক করার পরে: 32টা অবস্থার মধ্যে 4টায় শুধু password যথেষ্ট
   breakglass 4টা, যেমন mail/browser/managed`)}
<p>নিয়ম তিনটা পড়লে মনে হয় “সবার MFA আছে”। কিন্তু <code>guest</code> কোথাও নেই। বাস্তবে একই ভুল হয় নিচের কারণে:</p>
${tbl(['ফাঁক', 'কেন থাকে', 'কী করবেন'], [['“All users” থেকে বাদের দল', 'সাময়িক ছাড়, কেউ ফেরত আনেনি', 'দলটার সদস্য বদলালে alert, মাসে review'], ['Report-only-তে পড়ে থাকা নিয়ম', 'Test শেষে চালু করতে ভোলা', 'তারিখ বেঁধে দিন'], ['Legacy authentication', 'পুরনো mail protocol MFA বোঝে না', 'সবার জন্য block'], ['অতিথি আর service principal', 'আলাদা ধরনের নিয়ম লাগে', 'দুটোর জন্য আলাদা নিয়ম'], ['“চেনা অফিস IP” হলে MFA নেই', 'ভেতরে ঢুকলেই ছাড়', 'যন্ত্রের অবস্থা দিয়ে, শুধু IP দিয়ে নয়']])}
<h2>App registration, service principal আর consent</h2>
<p>কেউ একটা app-কে বলল “আমার mail পড়তে পারো”। এখন app-টার নিজের token আছে। Password বদলালেও, MFA থাকলেও access চলতে পারে। এটাই <b>consent phishing</b>: login পাতা আসল Microsoft-এরই, ঠকানোটা “Accept” button-এ।</p>
<ul><li>User-কে শুধু যাচাই করা publisher-এর কম-ঝুঁকির অনুমতিতে সম্মতি দিতে দিন; বাকিটা admin-এর অনুমোদনে।</li><li><b>Application permission</b> (যেমন সবার mail পড়া) আর <b>delegated permission</b> (নিজের mail) এক নয়। প্রথমটা tenant জুড়ে।</li><li>App-এর নতুন secret বা certificate যোগ হলে alert। Attacker এভাবে স্থায়ী দরজা রাখে।</li></ul>
<h2>Managed identity: password-ই নেই</h2>
<p>VM বা function-কে Azure নিজেই পরিচয় দেয়; code শুধু token চায়। Code-এ কোনো secret লাগে না। সাবধান: ওই VM-এ যে ঢুকবে, সে-ও ওই পরিচয় পাবে, তাই অনুমতি ছোট রাখুন। GitHub Actions থেকে এলে <b>workload identity federation</b> (OIDC), client secret নয়।</p>
<h2>দশটা কাজ, আগে এগুলো</h2>
<ol><li>Global Administrator ৫ জনের কম, আলাদা cloud-only account, phishing-resistant MFA।</li><li>দুটো break-glass account, ব্যবহারে alert।</li><li>সবার MFA; admin-দের passkey বা FIDO2।</li><li>Legacy auth আর অদরকারি device code flow বন্ধ।</li><li><b>PIM</b> দিয়ে দরকারে role, স্থায়ী নয়।</li><li>App consent নিয়ন্ত্রণ।</li><li>বাইরের ঠিকানায় auto-forward বন্ধ।</li><li>Storage account-এ public access ও shared key যত কম সম্ভব; private endpoint।</li><li>Azure Policy দিয়ে নিষেধ: public IP, encryption ছাড়া disk, ভুল region।</li><li>Entra, Activity, Key Vault ও M365 audit log SIEM-এ, ন্যূনতম ৯০ দিন, সম্ভব হলে এক বছর।</li></ol>
<h2>Account দখলের গল্প, log-এ</h2>
${flow([['Sign-in', 'নতুন দেশ, নতুন যন্ত্র, MFA “আগেই পূরণ”', 'bad'], ['MFA method', 'নতুন phone যোগ', 'bad'], ['Inbox rule', '“invoice” লেখা mail লুকাও', 'bad'], ['App consent', 'Mail.Read', 'warn'], ['পাঠাল', '২০০ জনকে link', 'bad']])}
${code('KQL: ঝুঁকির login-এর এক ঘণ্টার মধ্যে স্থায়ী হওয়ার চেষ্টা', R`
let risky = SigninLogs
| where TimeGenerated > ago(1d) and ResultType == "0"
| where RiskLevelDuringSignIn in ("medium", "high")
| project user = tolower(UserPrincipalName), t0 = TimeGenerated, IPAddress, AppDisplayName;
AuditLogs
| where TimeGenerated > ago(1d)
| where OperationName in ("User registered security info", "Consent to application", "Add service principal credentials")
| extend user = tolower(tostring(InitiatedBy.user.userPrincipalName))
| join kind=inner risky on user
| where TimeGenerated between (t0 .. t0 + 1h)
| project TimeGenerated, user, OperationName, IPAddress, AppDisplayName`)}
<p>সবচেয়ে ভুল বোঝা লাইন: <b>“MFA requirement satisfied by claim in the token”</b>। মানে user এখন MFA দেয়নি; আগে দেওয়া একটা session ব্যবহার হয়েছে। চুরি করা cookie-ও ঠিক এমন দেখায়। তাই “MFA তো হয়েছে” বলে alert বন্ধ করবেন না।</p>
<h3>সামলানোর ক্রম</h3>
<ol><li>Account বন্ধ বা password বদল, <b>সাথে সব session বাতিল</b>।</li><li>নতুন যোগ হওয়া MFA method আর যন্ত্র সরান।</li><li>Inbox rule, forwarding, delegate দেখুন।</li><li>ওই user-এর app consent আর token বাতিল।</li><li>কোন mail ও file দেখা হয়েছে: purview/unified audit log।</li><li>একই IP, user agent বা app দিয়ে বাকি সবাইকে খুঁজুন।</li></ol>
${warn('On-prem আর cloud জোড়া', 'দুটোকে জোড়ে যে server (Entra Connect), সেটা Tier 0। সেখানে ঢুকলে দুই জগতেই যাওয়া যায়। Cloud-এর admin account on-prem থেকে sync করবেন না।')}
${lab('ফাঁক খুঁজুন', `<ol><li><code>ca_policy.py</code>-এর <code>DIM</code>-এ <code>"country": ("home", "abroad")</code> যোগ করুন। কয়টা অবস্থা হলো? কোন নিয়ম লাগবে?</li><li>“অফিসের IP-তে MFA লাগবে না” নিয়মটা যোগ করলে কয়টা নতুন ফাঁক হয়?</li><li>নিজের Microsoft বা Google account-এ সাম্প্রতিক sign-in আর connected app দেখুন।</li><li>Azure-এর free account থাকলে: একটা storage account বানিয়ে public access বন্ধের Azure Policy দিন, তারপর ভাঙার চেষ্টা করুন। শেষে resource group মুছুন, খরচ দেখুন।</li></ol>`)}
${oops([['শুধু password বদল', 'Session আর app token চালু', 'Session, consent, MFA method একসাথে'], ['সব IT = Global Admin', 'একজন গেলে সব', 'ছোট role + PIM'], ['নিয়ম চালু, ফাঁক মাপা হয়নি', 'Guest আর legacy খোলা', 'What If tool, সব জোড়ার test'], ['Service principal-এর secret ২ বছর', 'ফাঁস হলে কেউ জানে না', 'Federation বা managed identity']])}`,
sum: ['Entra role আর Azure role দুই আলাদা জগৎ।', 'যেখানে কোনো নিয়ম মেলে না, সেখানেই ফাঁক।', '“MFA satisfied by claim” মানে এখন MFA হয়নি।', 'দখল হলে session, method, rule, consent সব দেখুন।'],
quiz: [
  { q: 'Consent phishing-এ password বদলানো কেন যথেষ্ট নয়?', o: ['Password দুর্বল', 'App-টার নিজের অনুমতি ও token আছে', 'MFA বন্ধ', 'যথেষ্ট'], a: 1, why: 'App-এর consent আর token আলাদাভাবে বাতিল করতে হয়।' },
  { q: 'VM-এর code থেকে Key Vault পড়তে সবচেয়ে ভালো?', o: ['Code-এ client secret', 'Managed identity', 'Admin-এর password', 'Public Key Vault'], a: 1, why: 'রাখার মতো কোনো secret-ই থাকে না; অনুমতি শুধু ওই vault-এ।' },
  { q: 'সবচেয়ে আগে কোন নিয়মে ফাঁক খুঁজবেন?', o: ['নামের বানানে', 'বাদ দেওয়া দল, guest, legacy protocol-এ', 'রঙে', 'শুধু admin-এ'], a: 1, why: 'Attacker নিয়ম ভাঙে না, যেখানে নিয়ম নেই সেখান দিয়ে ঢোকে।' }],
iv: [
  ['Entra role আর Azure RBAC-এর পার্থক্য?', 'Entra role directory-র ওপর (user, app, নিয়ম); Azure RBAC resource-এর ওপর, scope ধরে নিচে নামে। Global Admin নিজেকে subscription access দিতে পারে, তাই দুটোই Tier 0।'],
  ['একজনের M365 account দখল হয়েছে। কী করবেন?', 'Session বাতিল ও password, নতুন MFA method/যন্ত্র সরানো, inbox rule ও forwarding, app consent, দেখা mail/file, ভেতরে পাঠানো phishing মোছা, একই চিহ্ন বাকি tenant-এ, তারপর কীভাবে ঢুকল।'],
  ['Conditional Access কীভাবে নিরাপদে চালু করবেন?', 'Break-glass বাদ রেখে, report-only-তে এক-দুই সপ্তাহ, প্রভাব দেখা, pilot দল, তারপর সবাই। ব্যতিক্রমের মেয়াদ, নিয়ম code হিসেবে, আর ফাঁক খোঁজার test।'],
  ['AWS জানেন, Azure জানেন না। প্রথম সপ্তাহে কী শিখবেন?', 'Entra বনাম RBAC, hierarchy, managed identity, NSG/private endpoint, Key Vault, Azure Policy, Activity Log। তারপর একই ছোট app Terraform দিয়ে বানিয়ে পার্থক্য লেখা।'],
  ['Managed identity-র ঝুঁকি কী?', 'Secret নেই, কিন্তু যন্ত্রে code চালাতে পারলে তার পরিচয় পাওয়া যায়। তাই least privilege, metadata endpoint-এ SSRF রক্ষা, আলাদা identity, আর তার অস্বাভাবিক ব্যবহার নজর।']
]});

HB.ch({ id: 'purple-deception', after: 'threat-hunting', part: 5, title: 'Purple team আর ফাঁদ পাতা', en: 'Purple Teaming and Deception',
goals: ['রক্ষা সত্যি কাজ করে কি না মাপতে', 'ATT&CK coverage সৎভাবে দেখাতে', 'প্রায় শূন্য false positive-এর ফাঁদ বসাতে'],
body: `
<p>আগুনের alarm আছে, কিন্তু শেষ কবে ধোঁয়া দিয়ে দেখেছেন? Security-তেও “rule আছে” আর “rule কাজ করে” এক নয়। এই অধ্যায়ে দুটো হাতিয়ার: <b>নিজে পরীক্ষা করা</b>, আর <b>ফাঁদ</b>।</p>
<h2>Red, blue, purple</h2>
${tbl(['', 'কী করে', 'শেষে কী পান'], [['<b>Pentest</b>', 'যত বেশি পারে দুর্বলতা খোঁজে', 'ঠিক করার তালিকা'], ['<b>Red team</b>', 'চুপচাপ একটা লক্ষ্যে পৌঁছায়', '“আমরা কি টের পেতাম?”'], ['<b>Blue team</b>', 'ধরে ও থামায়', 'রোজকার রক্ষা'], ['<b>Purple team</b>', 'দুই দল এক টেবিলে: একটা কৌশল চালাও, দেখো, ঠিক করো, আবার', 'একই দিনে ভালো rule']])}
<p>ছোট দলের জন্য purple সবচেয়ে লাভজনক। Red team আগে করলে ৪০ পাতার report পাবেন যে “সব পেরেছি”, যা আগেই জানতেন।</p>
<h2>এক চক্র, ৪৫ মিনিট</h2>
${flow([['বাছুন', 'Threat intel থেকে একটা technique', 'info'], ['ভাবুন', 'কোন log-এ কী দেখার কথা?', 'info'], ['চালান', 'Lab বা অনুমোদিত যন্ত্রে, নিরাপদ test', 'warn'], ['দেখুন', 'Log? Alert? মানুষ বুঝল?', 'info'], ['ঠিক', 'Log চালু বা rule লেখা', 'good'], ['আবার', 'ধরা না পড়া পর্যন্ত', 'good']])}
<p><b>Atomic Red Team</b>-এর মতো open source সংগ্রহে প্রতিটা technique-এর ছোট, নিরাপদ পরীক্ষা আর cleanup command আছে। নিয়ম: লিখিত অনুমতি, কোন যন্ত্রে ও কখন, SOC-এর কে জানে, থামানোর শব্দ, আর শেষে পরিষ্কার।</p>
<h2>ব্যর্থতা কোন ধাপে?</h2>
<p>“ধরা পড়েনি” লিখলে কিছু ঠিক করা যায় না। পাঁচটা স্তরে ভাগ করুন:</p>
${code('python', R`
STAGE = ("আটকেছে", "log এলো", "alert হলো", "৩০ মিনিটে মানুষ দেখল", "ঠিক সিদ্ধান্ত")
T = {"T1053.005 scheduled task": (0, 1, 1, 1, 1), "T1136.001 নতুন local user": (0, 1, 0, 0, 0), "T1685.005 log মোছা": (0, 1, 1, 0, 0),
     "T1059.001 encoded PowerShell": (0, 0, 0, 0, 0), "T1566.001 attachment": (1, 1, 1, 1, 1)}
FIX = ("log চালু করুন", "rule লিখুন", "severity বা কাজের ভাগ দেখুন", "playbook ঠিক করুন")
for name, r in T.items():
    bad = next((i for i in range(1, 5) if not r[i]), None)
    print(f"{name:32}", "ঠিক আছে" if bad is None else f"থেমেছে “{STAGE[bad]}”-এর আগে -> {FIX[bad-1]}")
print("rule আছে:", sum(r[2] for r in T.values()), "/ 5 | শেষ পর্যন্ত কাজ করেছে:", sum(r[4] for r in T.values()), "/ 5")`, R`
T1053.005 scheduled task         ঠিক আছে
T1136.001 নতুন local user        থেমেছে “alert হলো”-এর আগে -> rule লিখুন
T1685.005 log মোছা               থেমেছে “৩০ মিনিটে মানুষ দেখল”-এর আগে -> severity বা কাজের ভাগ দেখুন
T1059.001 encoded PowerShell     থেমেছে “log এলো”-এর আগে -> log চালু করুন
T1566.001 attachment             ঠিক আছে
rule আছে: 3 / 5 | শেষ পর্যন্ত কাজ করেছে: 2 / 5`)}
<p>তিনটা ব্যর্থতা, তিন ধরনের সমাধান, প্রায়ই তিন আলাদা দলের কাজ। আর শেষ লাইনটা দেখুন: “rule আছে” গুনলে ৩, সত্যি কাজ করেছে ২।</p>
<h2>ATT&CK heatmap-এর মিথ্যা</h2>
<p>সবুজ রঙে ভরা heatmap দেখতে সুন্দর, কিন্তু প্রায়ই মানে “এই technique-এর নামে একটা rule আছে”। একটা technique ২০ ভাবে করা যায়। তাই রঙের বদলে লিখুন:</p>
<ul><li><b>কোন পদ্ধতি</b> (procedure) পরীক্ষা হয়েছে, শুধু technique নয়।</li><li><b>শেষ কবে</b> সফল পরীক্ষা। ৯০ দিনের পুরনো সবুজ = ধূসর।</li><li>কোন platform-এ। Windows-এ ধরে মানে Linux-এ ধরে না।</li><li>আপনার শত্রু কি এটা ব্যবহার করে? ২০টা দরকারি technique, ২০০টা নামমাত্রের চেয়ে ভালো।</li></ul>
<h2>Deception: যা কেউ ছোঁবে না</h2>
<p>সাধারণ rule-এর সমস্যা হলো ভালো কাজও খারাপের মতো দেখায়। ফাঁদে সেই সমস্যা নেই: নকল account-এ <b>কারোরই</b> login করার কারণ নেই। তাই একটা alert-ই যথেষ্ট।</p>
${tbl(['ফাঁদ', 'কোথায়', 'কী ধরে'], [['নকল service account', 'Active Directory, লম্বা random password', 'Directory ঘাঁটা, password spray'], ['নকল file', 'File share-এ, লোভনীয় নাম', 'Data খোঁজা, ভেতরের লোক'], ['নকল cloud key (honeytoken)', 'Repo, wiki, laptop', 'কোন জায়গা ফাঁস হয়েছে'], ['নকল server (honeypot)', 'ভেতরের খালি IP-তে', 'Internal scan'], ['নকল সারি', 'Customer table-এ এমন email যা কোথাও ব্যবহার হয় না', 'Database চুরি ও বিক্রি']])}
${code('bash', 'python3 canary.py', R`
🚨 09:40 logon user=svc-backup-old host=pc-11
      AD-তে রাখা নকল service account
🚨 09:41 open user=rina file=passwords-2024.xlsx
      file server-এ নকল file
🚨 09:44 api key=laptop-rina-53b81307fc ip=203.0.113.50
      রিনার laptop-এ নকল key
6টা event, 3টা alert
token কোথাকার: laptop-rina | বানানো token: None`)}
<p>তিন লাইনেই গল্পটা পরিষ্কার: <code>pc-11</code> আক্রান্ত, রিনার account ব্যবহার হচ্ছে, আর চার মিনিটের মধ্যে key বাইরে গেছে। লক্ষ করুন token-এর ভেতরেই লেখা <b>কোথায় রাখা ছিল</b>। প্রতিটা জায়গায় আলাদা token না দিলে শুধু জানতেন “কোথাও থেকে ফাঁস”।</p>
${warn('ফাঁদ যেন ফাঁদে না ফেলে', 'নকল account-এর কোনো ক্ষমতা থাকবে না। Honeypot আলাদা network-এ, যেন ওখান থেকে এগোনো না যায়। Backup, antivirus আর search indexer file ছোঁয়, তাই আগে এক সপ্তাহ দেখে ছাড় দিন। ফাঁদের তালিকা গোপন, কিন্তু SOC lead আর IR দল জানবে। আর এটা কর্মীকে ফাঁসানোর জন্য নয়: “বেতনের তালিকা” নামের file কৌতূহলে খোলা মানুষ অপরাধী নয়।')}
<h2>Management-কে কী দেখাবেন</h2>
${tbl(['খারাপ মাপ', 'ভালো মাপ'], [['“১,২০০টা rule আছে”', 'বাছা ২০টা technique-এর মধ্যে কয়টা ৯০ দিনে প্রমাণিত'], ['“৯০% ATT&CK coverage”', 'শুরু থেকে ধরা পর্যন্ত মধ্যম সময়'], ['“Red team হয়েছে”', 'গত বারের পাওয়া সমস্যার কয়টা আবার পরীক্ষা করে বন্ধ']])}
${lab('নিজের lab-এ এক চক্র', `<ol><li>আপনার SOC lab-এ একটা নিরীহ technique বাছুন: নতুন local user তৈরি। আগে লিখুন কোন log-এ কী আশা করেন।</li><li>করুন, দেখুন, ওপরের পাঁচ স্তরে নম্বর দিন। ফাঁক ঠিক করে আবার।</li><li><code>canary.py</code>-তে নতুন ফাঁদ যোগ করুন: database-এর নকল email। কোন log-এ ধরা পড়বে?</li><li>একটা file share-এ নকল file রেখে তার ওপর file audit চালু করুন। এক সপ্তাহে কে ছুঁল? ভালো program-ও ছোঁয়?</li></ol>`)}
${oops([['Production-এ না বলে test', 'আসল incident ভেবে রাত জাগা', 'লিখিত অনুমতি, সময়, যোগাযোগ'], ['Rule লিখে test নয়', 'মিথ্যা নিরাপত্তা', 'নিয়মিত, নিজে চলা পরীক্ষা'], ['সব জায়গায় একই honeytoken', 'উৎস জানা যায় না', 'জায়গা ধরে আলাদা'], ['ফাঁদের alert-এ কেউ নেই', 'সেরা সংকেত নষ্ট', 'সবচেয়ে উঁচু severity + playbook']])}`,
sum: ['Rule আছে ≠ rule কাজ করে।', 'ব্যর্থতা কোন স্তরে, সেটাই সমাধান বলে দেয়।', 'Coverage-এ তারিখ আর পদ্ধতি লিখুন।', 'ফাঁদ: কম খরচ, প্রায় শূন্য false positive।'],
quiz: [
  { q: 'Purple test-এ log এসেছে, alert হয়নি। কার কাজ?', o: ['Firewall দল', 'Detection: rule লেখা বা ঠিক করা', 'HR', 'কারো না'], a: 1, why: 'Data আছে, সিদ্ধান্ত নেই। Log না এলে সমস্যা আরও আগে।' },
  { q: 'নকল service account-এ একটা মাত্র failed login। কী করবেন?', o: ['একটা মাত্র, বন্ধ', 'উঁচু অগ্রাধিকারে তদন্ত', 'অপেক্ষা ১০টা হওয়ার', 'Account মোছা'], a: 1, why: 'এই account কেউ ব্যবহার করে না, তাই একটা চেষ্টাও অস্বাভাবিক।' },
  { q: 'ছোট দল, প্রথমবার। কোনটা আগে?', o: ['গোপন red team', 'Purple team', 'কিছু না', 'Zero-day কেনা'], a: 1, why: 'একসাথে বসে শেখা ও সাথে সাথে ঠিক করা; গোপন পরীক্ষা পরে।' }],
iv: [
  ['Red team আর purple team কখন কোনটা?', 'মৌলিক detection না থাকলে purple: দ্রুত শেখা। Detection ও response পরিণত হলে red team: মানুষ, process আর প্রযুক্তি একসাথে পরীক্ষা, লক্ষ্য ধরে।'],
  ['ATT&CK coverage কীভাবে মাপবেন?', 'আপনার শত্রু ও সম্পদ থেকে বাছা technique, procedure স্তরে test, log-alert-response আলাদা, শেষ সফল পরীক্ষার তারিখ, platform। শতাংশ নয়, ফাঁকের তালিকা ও মালিক।'],
  ['Honeytoken কোথায় রাখবেন?', 'যেখানে attacker প্রথমে খোঁজে: developer laptop, CI variable, wiki, private repo, AD description। প্রতিটা আলাদা, ক্ষমতাহীন, ব্যবহারে বড় alert, আর playbook-এ লেখা: ওই জায়গা আক্রান্ত ধরে নিন।'],
  ['Production-এ adversary emulation নিরাপদ করবেন কীভাবে?', 'লিখিত scope, নিষিদ্ধ system, ধ্বংসাত্মক ধাপের নিরীহ বিকল্প, change window, জরুরি যোগাযোগ, cleanup যাচাই, আগে lab-এ চালানো, প্রতিটা কাজের সময়সহ log।'],
  ['Purple exercise-এর ফল কেউ ঠিক করছে না। কী করবেন?', 'প্রতিটা finding-এর মালিক ও তারিখ, ৩টা সবচেয়ে বড় আগে, ঠিক হওয়ার প্রমাণ = আবার পরীক্ষা, management-এ দেখানো: কত দিন খোলা। আর exercise ছোট রাখা, যাতে ঠিক করার সময় থাকে।']
]});
})();
