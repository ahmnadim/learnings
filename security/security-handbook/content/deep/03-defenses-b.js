(() => { const R = String.raw;

HB.deep('active-directory', { body: `
<h2>Kerberos: সিনেমা হলের ticket</h2>
${seq(['User', 'DC (KDC)', 'File server'], [
  [0, 1, 'AS-REQ: আমি salma (4768)'], [1, 0, 'TGT: সারাদিনের pass', 'good'], [0, 1, 'TGS-REQ: FS01-এ যাব (4769)'], [1, 0, 'Service ticket', 'good'], [0, 2, 'এই নিন ticket (4624)'], [2, 0, 'আসুন', 'good']
], 'Password একবারও file server-এ যায় না; বন্ধনীতে Windows Event ID')}
<p>Service ticket-টা <b>ওই service account-এর password দিয়ে</b> encrypt করা থাকে। এখানেই একটা বিখ্যাত আক্রমণের জন্ম।</p>
<h2>চেনা আক্রমণ: কী, কীভাবে ধরবেন, কীভাবে থামাবেন</h2>
${tbl(['আক্রমণ', 'সহজ কথায়', 'ধরার চিহ্ন', 'থামানো'], [
  ['<b>Kerberoasting</b><br>T1558.003', 'যেকোনো user service ticket চেয়ে বাড়ি নিয়ে password ভাঙে', '4769, encryption <code>0x17</code> (RC4), অল্প সময়ে অনেক service', '২৫+ অক্ষরের password, gMSA, AES'],
  ['<b>AS-REP roasting</b><br>T1558.004', 'Pre-auth বন্ধ account-এর উত্তর নিয়ে ভাঙে', '4768, pre-auth type 0', 'ওই option বন্ধ'],
  ['<b>DCSync</b><br>T1003.006', 'নিজেকে DC সেজে সব hash চায়', '4662, replication অধিকার, source DC নয়', 'Replication অধিকার কার আছে দেখা'],
  ['<b>Golden ticket</b><br>T1558.001', '<code>krbtgt</code>-এর hash দিয়ে নিজে pass ছাপায়', '4769 আছে কিন্তু আগে 4768 নেই', '<code>krbtgt</code> password দুবার বদল'],
  ['<b>AD CS</b>-এর ভুল template', 'সাধারণ user admin-এর certificate তোলে', '4886, 4887', 'Template-এর অনুমতি ঠিক করা']
])}
<h2>নিজের AD-তে ১০ মিনিটের স্বাস্থ্য পরীক্ষা</h2>
${code('powershell (শুধু পড়ে, কিছু বদলায় না)', R`
# ১. Domain Admins-এ আসলে কারা (ভেতরের group-সহ)
Get-ADGroupMember "Domain Admins" -Recursive | Select-Object Name, SamAccountName

# ২. Kerberoast হতে পারে এমন user, password কত পুরনো
Get-ADUser -Filter 'ServicePrincipalName -like "*"' -Properties PasswordLastSet |
  Sort-Object PasswordLastSet | Select-Object Name, PasswordLastSet, Enabled

# ৩. Pre-auth বন্ধ
Get-ADUser -Filter 'DoesNotRequirePreAuth -eq $true' | Select-Object Name

# ৪. Password কখনো শেষ হয় না
Get-ADUser -Filter 'PasswordNeverExpires -eq $true -and Enabled -eq $true' | Measure-Object

# ৫. ৯০ দিন ব্যবহার হয়নি
Search-ADAccount -AccountInactive -TimeSpan 90.00:00:00 -UsersOnly | Where-Object Enabled`)}
${tbl(['ভালো', 'খারাপ'], [
  ['Domain Admin ২-৫ জন, আলাদা account', '৩০ জন, রোজকার email account-ই admin'],
  ['Service account gMSA', '<code>svc_sql</code>, password ২০১৭ সাল থেকে একই'],
  ['<code>krbtgt</code> বছরে বদলায়', 'Domain তৈরির দিন থেকে একই']
])}
<h2>Attack path: সোজা পথ নয়, আঁকাবাঁকা</h2>
<p>salma admin নন। কিন্তু salma আছেন “Helpdesk” দলে, Helpdesk পারে <code>svc_backup</code>-এর password reset করতে, আর <code>svc_backup</code> হলো Backup Operators, যারা DC-র file পড়তে পারে। চার ধাপে domain হাতে। <b>BloodHound</b> নামের tool এই পথগুলো graph-এ এঁকে দেয়; defender হিসেবে আগে আপনিই চালান (লিখিত অনুমতিসহ)।</p>
${graph({ h: 150, nodes: { a: [85, 75, 'salma', 'neu'], b: [255, 75, 'Helpdesk', 'info'], c: [440, 75, 'svc_backup', 'warn'], d: [625, 75, 'DC-র\nডেটাবেস', 'bad'] }, edges: [['a', 'b', 'সদস্য'], ['b', 'c', 'reset পারে', 'bad'], ['c', 'd', 'পড়তে পারে', 'bad']], cap: 'মাঝের যেকোনো একটা তীর কাটলেই পথ বন্ধ' })}
<h2>Entra ID (cloud) যোগ হলে</h2>
<ul><li><b>Conditional Access:</b> “Admin হলে: phishing-resistant MFA + অফিসের যন্ত্র।” প্রথমে <i>report-only</i>।</li><li>দুটো break-glass account নিয়মের বাইরে রাখুন, লম্বা password সিন্দুকে, ব্যবহার হলেই alert।</li><li>On-prem AD থেকে sync হওয়া account-কে cloud admin বানাবেন না; একটা ভাঙলে দুটোই যাবে।</li><li>App-এর অনুমতি (<code>Mail.Read</code>, <code>Directory.ReadWrite.All</code>) মানুষের অনুমতির মতোই review করুন।</li></ul>
${lab('নিজের ছোট domain', '<ol><li>Windows Server evaluation VM-এ AD DS বসান (<code>lab.example</code>)। ৮ GB RAM-এর laptop-এ একটা DC আর একটা client চলে।</li><li>৫টা user, ২টা group, ১টা service account বানান। ওপরের ৫টা command চালান।</li><li>ইচ্ছে করে একটা ভুল করুন: কাউকে Domain Admins-এ দিন। Security log-এ <b>4728</b> খুঁজুন। কে দিল, কাকে?</li><li>VM না থাকলে <code>labs/data/windows.jsonl</code>-এ 4720 আর 4728 খুঁজে একই প্রশ্নের উত্তর দিন।</li></ol>')}
${oops([
  ['Service account Domain Admins-এ', 'Kerberoast করলেই খেলা শেষ', 'ঠিক যতটুকু লাগে, gMSA'],
  ['Group-এর ভেতরে group-এর ভেতরে group', 'কেউ জানে না কে admin', '<code>-Recursive</code> দিয়ে মাসিক review'],
  ['DC-তে print spooler, browser, বাড়তি software', 'আক্রমণের পথ বাড়ে', 'DC-তে শুধু DC-র কাজ'],
  ['শুধু 4625 দেখা', 'Kerberos ব্যর্থতা 4771-এ', 'দুটোই সংগ্রহ']
])}`, iv: [
  ['Kerberos কীভাবে কাজ করে?', 'User DC থেকে TGT পায়, সেটা দেখিয়ে নির্দিষ্ট service-এর ticket নেয়, service-কে সেই ticket দেখায়। Password network-এ ঘোরে না।'],
  ['Kerberoasting কী, detection আর প্রতিকার?', 'SPN থাকা account-এর service ticket চেয়ে offline-এ password ভাঙা। 4769-এ RC4 (0x17) আর অল্প সময়ে অনেক service। প্রতিকার: gMSA বা খুব লম্বা password, AES, honeypot SPN।'],
  ['krbtgt password কেন দুবার বদলাতে হয়?', 'আগের password-ও মনে রাখা হয়, তাই একবারে পুরনো key দিয়ে বানানো ticket চলে। প্রথমবারের পর replication আর ticket-এর মেয়াদের সময় দিয়ে দ্বিতীয়বার।'],
  ['AD security review করতে দিলে প্রথম কী দেখবেন?', 'Privileged group-এর সদস্য (recursive), Kerberoastable account, পুরনো/অব্যবহৃত account, delegation, AD CS template, DC-র patch আর log। তারপর BloodHound দিয়ে attack path।'],
  ['Group Policy আক্রমণকারীর কাছে দামি কেন?', 'একটা GPO বদলে হাজার যন্ত্রে একসাথে কিছু চালানো যায়, যেমন ransomware। তাই GPO বদলের (5136) alert আর সীমিত অনুমতি।']
]});

HB.deep('database-security', { body: `
<h2>কোথায় কোথায় data ফাঁস হয়</h2>
${flow([['App', 'SQL injection, বেশি ক্ষমতার account', 'bad'], ['Network', 'TLS ছাড়া connection', 'warn'], ['Database', 'Internet-এ খোলা, default password', 'bad'], ['Backup', 'কেউ পাহারা দেয় না এমন dump file', 'bad'], ['মানুষ', 'Production data নিজের laptop-এ', 'warn']], { cap: 'Database server শক্ত করলেও বাকি চারটা পথ খোলা থাকতে পারে' })}
<h2>Least privilege: app-কে মালিক বানাবেন না</h2>
${code('postgresql', R`
-- App শুধু যা লাগে তাই পারে
CREATE ROLE shop_app LOGIN PASSWORD NULL;              -- password আসবে secret manager থেকে
GRANT CONNECT ON DATABASE shop TO shop_app;
GRANT USAGE ON SCHEMA public TO shop_app;
GRANT SELECT, INSERT, UPDATE ON orders, carts TO shop_app;
GRANT SELECT (id, name, price) ON products TO shop_app;
-- DELETE নেই, DROP নেই, users.password_hash পড়ার অনুমতি নেই

-- রিপোর্টের জন্য আলাদা, শুধু পড়া, সময়সীমাসহ
CREATE ROLE report_ro LOGIN;
GRANT SELECT ON orders TO report_ro;
ALTER ROLE report_ro SET statement_timeout = '30s';
ALTER ROLE report_ro SET default_transaction_read_only = on;`)}
<p>এবার SQL injection হলেও ক্ষতি সীমিত: attacker <code>DROP TABLE</code> বা password hash পড়তে পারবে না। এটাই defense in depth, এক লাইনের <code>GRANT</code>-এ।</p>
<h2>Row-Level Security: একই table, আলাদা চোখ</h2>
${code('postgresql', R`
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices FORCE ROW LEVEL SECURITY;         -- table-এর মালিকের জন্যও
CREATE POLICY tenant_only ON invoices
  USING (tenant_id = current_setting('app.tenant_id')::int);`)}
<p>অনেক গ্রাহকের data এক table-এ থাকলে developer একবার <code>WHERE tenant_id</code> ভুললেই অন্যের data বেরিয়ে যায়। RLS সেই ভুলটা database-এই ধরে।</p>
<h2>চার রকম encryption, চার রকম বিপদ</h2>
${tbl(['ধরন', 'ঠেকায়', 'ঠেকায় না'], [
  ['Disk / TDE', 'Disk বা backup চুরি', 'SQL injection, দখল হওয়া admin'],
  ['TLS', 'পথে আড়িপাতা', 'ভেতরে বসা attacker'],
  ['Column / application-level', 'DBA আর SQL injection-ও শুধু এলোমেলো লেখা পায়', 'App নিজে দখল হলে'],
  ['Tokenization', 'Card নম্বরই থাকে না, শুধু token', 'Token vault দখল হলে']
], '“Encrypted আছে” শুনলে জিজ্ঞেস করুন: কোনটা, আর কোন আক্রমণের বিরুদ্ধে?')}
<h2>Audit: কী লিখবেন, কী নয়</h2>
${tbl(['লিখুন', 'কেন'], [
  ['Login, ব্যর্থ login', 'Brute force, অচেনা source'],
  ['<code>GRANT</code>, <code>CREATE ROLE</code>, <code>ALTER</code>, <code>DROP</code>', 'ক্ষমতা বা কাঠামো বদল'],
  ['গোপন table-এ <code>SELECT</code>', 'কে দেখল'],
  ['App account, কিন্তু app server ছাড়া অন্য IP', 'প্রায় নিশ্চিত বিপদ'],
  ['একবারে অস্বাভাবিক সংখ্যক row', 'বড় চুরি']
])}
<p><b>লিখবেন না:</b> query-র ভেতরের password, card নম্বর। Log নিজেই তখন ফাঁসের জায়গা হয়ে যায়। আর log database-এর DBA-র নাগালের বাইরে পাঠান; নইলে যে অপরাধ করে সে-ই প্রমাণ মোছে।</p>
<h2>Hardening checklist</h2>
<ol><li>শুধু private network; 1433, 3306, 5432, 27017, 6379 internet থেকে বন্ধ।</li><li>Default আর sample account বা database মুছুন।</li><li>প্রতিটা app-এর আলাদা account; মানুষের জন্য SSO + bastion।</li><li>TLS বাধ্যতামূলক (<code>hostssl</code>, <code>require_secure_transport</code>)।</li><li>Backup encrypted, আলাদা account-এ, আর <b>restore করে দেখা</b>।</li><li>Test environment-এ আসল data নয়; লাগলে masked।</li><li>Patch, আর অব্যবহৃত extension বন্ধ।</li></ol>
${lab('Least privilege চোখে দেখা', `${code('bash', R`
docker run --rm -d --name labdb -e POSTGRES_HOST_AUTH_METHOD=trust postgres:17
docker exec -i labdb psql -U postgres <<'SQL'
CREATE TABLE orders(id int, item text); INSERT INTO orders VALUES (1, 'boi');
CREATE TABLE users(id int, password_hash text);
CREATE ROLE shop_app LOGIN; GRANT SELECT, INSERT ON orders TO shop_app;
SQL
docker exec labdb psql -U shop_app -d postgres -c "SELECT * FROM orders"
docker exec labdb psql -U shop_app -d postgres -c "SELECT * FROM users"
docker exec labdb psql -U shop_app -d postgres -c "DROP TABLE orders"
docker stop labdb`, R`
 id | item
----+------
  1 | boi
(1 row)
ERROR:  permission denied for table users
ERROR:  must be owner of table orders`)}<p>Port publish করা হয়নি, তাই <code>trust</code> এখানে চলে। আসল কাজে কখনো নয়।</p>`)}
${oops([
  ['App চলে <code>root</code> / <code>sa</code> / <code>postgres</code> দিয়ে', 'একটা injection মানে পুরো server', 'আলাদা ছোট role'],
  ['Connection string git-এ', 'পুরনো commit-এও থেকে যায়', 'Secret manager; ফাঁস হলে বদলান, শুধু মুছবেন না'],
  ['Production-এর কপি developer-এর laptop-এ', 'Laptop হারালে breach', 'Masked বা বানানো data']
])}`, iv: [
  ['Database নিরাপত্তায় প্রথম ৩টা কাজ কী?', 'Internet থেকে সরানো, app-এর জন্য least privilege account, আর encrypted ও পরীক্ষিত backup। তারপর audit ও TLS।'],
  ['TDE কী ঠেকায়, কী ঠেকায় না?', 'Disk বা file চুরি ঠেকায়। চলমান database-এ যে বৈধ বা injected query চালায়, সে plain data-ই পায়।'],
  ['একজন DBA-র ক্ষমতা কীভাবে নিয়ন্ত্রণ করবেন?', 'নিজের নামে account, PAM দিয়ে JIT, session log, audit log তাঁর নাগালের বাইরে, গোপন column app-level encryption, আর দায়িত্ব ভাগ (separation of duties)।'],
  ['Multi-tenant app-এ tenant data মেশা কীভাবে ঠেকাবেন?', 'প্রতিটা query-তে tenant scope, database-এ RLS, tenant id user-এর input থেকে নয় session থেকে, আর cross-tenant automated test।'],
  ['Redis বা MongoDB internet-এ খোলা পেলেন। কী করবেন?', 'সাথে সাথে network বন্ধ, কতদিন খোলা ছিল ও কে ঢুকেছে log-এ দেখা, ভেতরের secret বদল, data বদলানো/মোছা হয়েছে কি না, তারপর auth ও monitoring। Incident হিসেবে ধরতে হবে।']
]});

HB.deep('cloud-cspm', { body: `
<h2>Cloud-এ সীমানা হলো পরিচয়</h2>
<p>Data center-এ attacker-কে network দিয়ে আসতে হয়। Cloud-এ একটা ফাঁস হওয়া <b>access key</b> থাকলেই হয়; সে যেকোনো দেশ থেকে API ডেকে সব করতে পারে। তাই cloud security-র অর্ধেকই IAM।</p>
${code('json: ভাঙা policy', R`
{ "Effect": "Allow", "Action": "*", "Resource": "*" }`)}
${code('json: labs/configs/iam-policy-good.json', R`
{
  "Sid": "ReadOneReportFolder",
  "Effect": "Allow",
  "Action": "s3:GetObject",
  "Resource": "arn:aws:s3:::example-reports/monthly/*",
  "Condition": { "Bool": { "aws:SecureTransport": "true" } }
}`)}
<p>চারটা প্রশ্নের উত্তর এক policy-তে: <b>কী করতে পারে, কোথায়, কোন শর্তে</b>, আর (যার গায়ে লাগানো) <b>কে</b>। AWS-এ হিসাবটা: explicit Deny সবার ওপরে, তারপর Allow, কিছু না থাকলে Deny।</p>
<h2>CloudTrail পড়া: একটা ছোট অপরাধকাহিনি</h2>
${code('labs/data/cloudtrail.jsonl (সংক্ষেপে)', R`
23:02  ConsoleLogin                   old-contractor  203.0.113.50  MFA=No
23:04  ListBuckets                    old-contractor  203.0.113.50
23:05  CreateAccessKey (backup-admin) old-contractor  203.0.113.50
23:07  StopLogging (main-trail)       old-contractor  203.0.113.50
23:09  AuthorizeSecurityGroupIngress  old-contractor  0.0.0.0/0 port 22`)}
<ol><li>চলে যাওয়া contractor-এর account এখনো চালু, MFA নেই। <b>Leaver</b> প্রক্রিয়া ব্যর্থ।</li><li>কী কী আছে দেখল।</li><li><b>অন্য</b> user-এর নামে নতুন key বানাল: এটা persistence। পুরনো account বন্ধ করলেও সে থাকবে।</li><li>Log বন্ধ করল। এটা প্রায় কখনো বৈধ নয়, তাই সবচেয়ে জোরালো alert এখানে।</li><li>SSH সবার জন্য খুলল।</li></ol>
${code('bash', `python3 mini_sigma.py rules data/cloudtrail.jsonl`, R`
[CRITICAL] 2026-05-04T23:07:00Z  CloudTrail Logging Stopped  (aws, old-contractor)
[MEDIUM  ] 2026-05-04T23:02:00Z  AWS Console Login Without MFA  (aws, old-contractor)
[HIGH    ] 2026-05-04T23:09:00Z  Security Group Opened To The World  (aws, old-contractor)`)}
<h2>ফাঁস হওয়া key: প্রথম ৩০ মিনিট</h2>
${flow([['Key <b>inactive</b>', 'Delete নয়; তদন্তে ID লাগবে', 'bad'], ['Session কাটুন', 'ওই role/user-এর পুরনো session বাতিলের policy', 'bad'], ['কী করেছে?', 'CloudTrail-এ key ID দিয়ে, <b>সব region</b>', 'warn'], ['রেখে যাওয়া জিনিস', 'নতুন user, key, role, Lambda, EC2', 'warn'], ['মূল কারণ', 'Key কোথায় ছিল? git? laptop?'], ['স্থায়ী সমাধান', 'Role + অল্প মেয়াদের credential', 'good']])}
<h2>CSPM finding সাজানো</h2>
<p>প্রথম দিন CSPM চালালে ৩,০০০ finding আসবে। সব সমান নয়:</p>
${tbl(['অগ্রাধিকার', 'মেলান', 'উদাহরণ'], [
  ['১', 'Internet-এ খোলা <b>+</b> দুর্বল <b>+</b> ক্ষমতাবান role', 'Public VM, critical CVE, admin role'],
  ['২', 'গোপন data <b>+</b> public', 'NID-সহ খোলা bucket'],
  ['৩', 'MFA ছাড়া admin', 'Root account-এ MFA নেই'],
  ['৪', 'Log বন্ধ', 'একটা region-এ CloudTrail নেই'],
  ['পরে', 'বাকি সব best practice', 'Tag নেই']
], 'তিনটা ছোট সমস্যা মিলে একটা বড় পথ হয়। একে toxic combination বলে')}
<h2>ঠিক করা নয়, হতেই না দেওয়া</h2>
<ul><li><b>Guardrail:</b> Service Control Policy দিয়ে পুরো organization-এ <code>cloudtrail:StopLogging</code> নিষেধ।</li><li><b>Infrastructure as Code:</b> ভুলটা deploy-এর আগেই pipeline-এ ধরা পড়ে।</li><li><b>Account আলাদা:</b> prod, dev, log প্রতিটা আলাদা account। একটা পড়লে বাকিরা বাঁচে।</li><li><b>Budget alert:</b> চুরি করা key দিয়ে crypto mining সবচেয়ে আগে ধরা পড়ে বিলে।</li></ul>
${lab('নিজের free-tier account শক্ত করুন', '<ol><li>Root user-এ MFA দিন, root-এর access key থাকলে মুছুন। এরপর root দিয়ে রোজকার কাজ নয়।</li><li>নিজের জন্য IAM Identity Center user বানান।</li><li>১ ডলারের budget alert বসান।</li><li>সব region-এর জন্য একটা CloudTrail trail চালু করুন।</li><li><b>Prowler</b> (open source) চালান: <code>prowler aws --severity critical high</code>। প্রথম ৫টা finding-এর জন্য লিখুন: কী, কেন বিপদ, কীভাবে ঠিক করবেন।</li></ol><p>কাজ শেষে বাড়তি resource মুছুন, নইলে বিল আসবে।</p>')}
${oops([
  ['Access key code বা git-এ', 'Bot মিনিটের মধ্যে খুঁজে পায়', 'Role, OIDC, secret scanning'],
  ['CSPM-এর সব finding developer-এর কাছে ছুড়ে দেওয়া', 'কেউ কিছু করে না', '১০টা বাছা, মালিক ও কারণসহ'],
  ['শুধু একটা region দেখা', 'Attacker অব্যবহৃত region-এ যায়', 'সব region-এ log; অব্যবহৃত region SCP দিয়ে বন্ধ']
])}`, iv: [
  ['Shared responsibility model কী?', 'Provider দেখে cloud-এর ভিত্তি (data center, hypervisor), আপনি দেখেন cloud-এর ভেতরে যা রাখেন: IAM, data, config। সীমারেখা IaaS, PaaS, SaaS-এ আলাদা, কিন্তু data আর access সবসময় আপনার।'],
  ['AWS access key GitHub-এ চলে গেছে। কী করবেন?', 'সাথে সাথে inactive, session বাতিল, CloudTrail-এ সব region-এ ওই key-র কাজ দেখা, রেখে যাওয়া user/key/resource খোঁজা, git থেকে মোছা যথেষ্ট নয় তা বোঝা, তারপর role/OIDC আর push protection।'],
  ['IAM role আর user-এর পার্থক্য?', 'User-এর স্থায়ী credential থাকে; role কেউ সাময়িকভাবে নেয় আর অল্প মেয়াদের token পায়। Server, pipeline আর cross-account-এ role।'],
  ['CSPM-এ ৩০০০ finding। কোথা থেকে শুরু?', 'Internet exposure, exploitable vulnerability, privilege আর data-র মিল যেখানে। তারপর root cause ধরে দলবেঁধে ঠিক করা, আর IaC/SCP দিয়ে নতুন করে হওয়া বন্ধ।'],
  ['Cloud-এ কোন log অবশ্যই চাই?', 'Control plane (CloudTrail), identity login, গুরুত্বপূর্ণ bucket-এর data event, VPC flow, DNS। আলাদা log account-এ, মোছা-নিরোধক ভাবে।']
]});

HB.deep('ot-iot', { body: `
<h2>কারখানার network পড়া</h2>
${tbl(['Protocol', 'Port', 'কী করে', 'সমস্যা'], [
  ['Modbus TCP', '502', 'PLC-র মান পড়া ও লেখা', 'কোনো login নেই: যে পৌঁছায় সে-ই লিখতে পারে'],
  ['S7comm', '102', 'Siemens PLC', 'পুরনো version-এ দুর্বল সুরক্ষা'],
  ['DNP3', '20000', 'বিদ্যুৎ, পানি', 'Secure version আছে, অনেকে চালু করে না'],
  ['OPC UA', '4840', 'আধুনিক, তথ্য আদান-প্রদান', 'Encryption আছে, চালু করতে হয়'],
  ['BACnet', '47808/udp', 'AC, lift, আলো', 'প্রায়ই internet-এ খোলা পাওয়া যায়']
])}
<p>Modbus-এ function code <b>3</b> মানে পড়া, <b>6</b> আর <b>16</b> মানে লেখা। তাই সবচেয়ে দামি OT alert-গুলোর একটা: <b>“engineering workstation ছাড়া অন্য কেউ function 6 বা 16 পাঠিয়েছে।”</b></p>
<h2>OT-তে কাজের সোনার নিয়ম</h2>
${tbl(['IT-তে যা করেন', 'OT-তে করলে', 'তার বদলে'], [
  ['<code>nmap -A</code> দিয়ে scan', 'পুরনো PLC থেমে যেতে পারে, উৎপাদন বন্ধ', 'Passive: SPAN থেকে শুধু শোনা'],
  ['মঙ্গলবারের patch', 'Line বন্ধ করতে হয়, vendor-এর warranty', 'বছরে ১-২ বার shutdown-এ; মাঝে network দিয়ে ঢেকে রাখা'],
  ['আক্রান্ত হলে সাথে সাথে isolate', 'Safety system অন্ধ হতে পারে', 'কারখানার engineer-এর সাথে সিদ্ধান্ত'],
  ['EDR বসানো', 'Windows XP, vendor-এর নিষেধ', 'Application allowlist, network নজরদারি']
])}
${warn('মানুষের জীবন আগে', 'OT-তে ভুল পদক্ষেপে বিস্ফোরণ বা আঘাত হতে পারে। যত urgent alert-ই হোক, plant operator-কে ছাড়া কোনো controller বা network কাটবেন না।')}
<h2>IT আর OT-র মাঝখানের সেতু</h2>
${graph({ h: 210, nodes: { it: [90, 70, 'IT network\nLevel 4-5', 'info'], f1: [250, 70, 'Firewall', 'good'], dmz: [410, 70, 'Industrial DMZ\njump host, কপি', 'warn'], f2: [565, 70, 'Firewall', 'good'], ot: [565, 175, 'OT network\nLevel 0-3', 'bad'], v: [250, 175, 'Vendor\nMFA + সময়সীমা', 'vio'] }, edges: [['it', 'f1', ''], ['f1', 'dmz', ''], ['dmz', 'f2', ''], ['f2', 'ot', ''], ['v', 'dmz', 'session record', 'dash']], cap: 'IT থেকে OT-তে কোনো সরাসরি পথ নেই; সবাই DMZ-তে থামে' })}
<ul><li>Historian (উৎপাদনের হিসাব) DMZ-তে <b>কপি</b> হয়; অফিস কপি দেখে, আসলটা নয়।</li><li>Vendor সবসময়-চালু VPN পায় না। চাইলে ২ ঘণ্টার জন্য খোলে, session record হয়।</li><li>OT-র নিজের AD, অফিসের AD নয়। এতে অফিসে ransomware হলেও কারখানা চলে।</li></ul>
<h2>মান আর কাঠামো</h2>
<p><b>IEC 62443</b>: OT security-র মূল মান; network-কে <b>zone</b> আর তাদের মাঝের <b>conduit</b>-এ ভাগ করে। <b>NIST SP 800-82</b>: বিনামূল্যের বিস্তারিত guide। <b>ATT&CK for ICS</b>: OT আক্রমণের আলাদা matrix, যেখানে “Inhibit Response Function”-এর মতো tactic আছে।</p>
<h2>IoT যন্ত্র কেনার আগে ৭ প্রশ্ন</h2>
<ol><li>Default password বদলাতে বাধ্য করে?</li><li>কত বছর update দেবে, লিখিত?</li><li>Cloud বন্ধ হলে চলে?</li><li>কোথায় data পাঠায়?</li><li>Update সই করা?</li><li>দুর্বলতা জানানোর ঠিকানা আছে?</li><li>আমাদের আলাদা VLAN-এ চলবে?</li></ol>
${lab('OT ছাড়াই OT বোঝা', `<p>নিজের computer-এ একটা নকল PLC চালিয়ে দেখুন কতটা খোলামেলা:</p>${code('bash', R`
python3 -m venv ot && . ot/bin/activate
pip install pymodbus
# pymodbus-এর documentation-এর "simulator" উদাহরণ দিয়ে 127.0.0.1:5020-তে server চালান,
# তারপর client উদাহরণ দিয়ে একটা register পড়ুন ও লিখুন`)}<ol><li>লেখার সময় কোনো password চাইল? চায়নি। এটাই পুরো OT security-র মূল সমস্যা।</li><li><code>sudo tcpdump -i lo -X port 5020</code> দিয়ে দেখুন: সব খোলা।</li><li>এক পাতায় লিখুন: এই PLC-কে বদলানো যাবে না ধরে নিয়ে কোন ৩টা network control দেবেন?</li></ol>`)}
${oops([
  ['“আমাদের OT air-gapped”', 'USB, vendor laptop, modem দিয়ে প্রায় সবসময় সংযোগ থাকে', 'Passive sensor বসিয়ে প্রমাণ করুন'],
  ['IT দল একা OT-র নিয়ম ঠিক করে', 'কেউ মানে না, বা উৎপাদন থামে', 'Plant engineer-কে শুরু থেকেই রাখুন'],
  ['IoT camera কর্মীদের network-এ', 'সস্তা camera থেকে file server', 'আলাদা VLAN, internet শুধু দরকারে']
])}`, iv: [
  ['IT আর OT security-র মূল পার্থক্য?', 'IT-তে গোপনীয়তা আগে, OT-তে নিরাপত্তা (safety) ও availability। OT যন্ত্র ১৫-২০ বছর চলে, patch কঠিন, scan বিপজ্জনক; তাই passive monitoring ও segmentation মূল ভরসা।'],
  ['Purdue model কী?', 'Level 0-3 OT, 4-5 IT, মাঝে industrial DMZ। উদ্দেশ্য: সরাসরি পথ না রাখা, প্রতিটা সীমানায় নিয়ন্ত্রণ।'],
  ['OT network-এর asset তালিকা কীভাবে বানাবেন?', 'SPAN/TAP থেকে passive discovery, engineering document, হেঁটে দেখা। Active scan শুধু vendor ও operator-এর অনুমতিতে, maintenance window-তে।'],
  ['OT-তে patch দেওয়া যাচ্ছে না। কী করবেন?', 'Compensating control: আলাদা zone, allowlist, IPS virtual patch, vendor access সীমিত, বাড়তি monitoring, আর পরের shutdown-এ patch-এর তারিখ। Risk লিখিতভাবে মানা।'],
  ['IoT যন্ত্রে agent বসে না। নজর রাখবেন কীভাবে?', 'Network দিয়ে: আলাদা VLAN, DNS ও flow baseline। Camera হঠাৎ নতুন দেশে কথা বললে সেটাই alert।']
]});
})();
