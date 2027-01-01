(() => { const R = String.raw;

HB.more('active-directory', { body: `
<h2>AD-কে তালিকা নয়, মানচিত্র ভাবুন</h2>
<p>Admin-রা তালিকা দেখেন: “Domain Admins-এ ৪ জন, ঠিক আছে।” কিন্তু আসল প্রশ্ন হলো, <b>কতজন ৪ জনের একজন হয়ে উঠতে পারে?</b> সেটা তালিকায় নেই, আছে সম্পর্কে। <code>labs/attack_path.py</code> ছোট একটা AD-কে graph বানিয়ে দেখায়, আর তারপর সবচেয়ে দরকারি প্রশ্নটা করে: <b>কোন একটা দাগ কাটলে সবচেয়ে বেশি পথ বন্ধ হয়?</b></p>
${code('bash', 'python3 attack_path.py', R`
salma -[AdminTo]-> ACC-PC-09 -[HasSession]-> karim -[MemberOf]-> HelpDesk -[AdminTo]-> FS01 -[HasSession]-> svc_backup -[MemberOf]-> Domain Admins
Domain Admin হতে পারে: ['salma', 'rina', 'karim', 'intern']

একটা দাগ কাটলে কয়জন বাকি থাকে:
  0  FS01 -[HasSession]-> svc_backup
  0  svc_backup -[MemberOf]-> Domain Admins
  1  HelpDesk -[AdminTo]-> FS01
  1  karim -[MemberOf]-> HelpDesk
  3  salma -[AdminTo]-> ACC-PC-09
  ...`)}
<p>চারজন সাধারণ মানুষ Domain Admin থেকে মাত্র কয়েক ধাপ দূরে। কিন্তু <b>একটা</b> কাজ, <code>svc_backup</code>-কে Domain Admins থেকে সরানো, চারজনেরই পথ বন্ধ করে। আর সালমার নিজের PC-র admin অধিকার কাড়লে? তিনজন তবু থাকে। ৫০০টা finding-এর ভেতর থেকে এই <b>choke point</b> খোঁজাই AD security-র আসল কাজ। বাস্তবে এটা করে BloodHound Community Edition; নিজের AD-তে চালাতে লিখিত অনুমতি লাগবে।</p>
<h2>Permission-এর ভেতরে permission: ACL</h2>
<p>AD-তে প্রতিটা object-এর গায়ে আলাদা অনুমতির তালিকা (ACL) থাকে। বছরের পর বছর “একটু অনুমতি দিয়ে দাও” জমে। যে অধিকারগুলো পেলে review করবেন:</p>
${tbl(['অধিকার', 'মানে', 'কার থাকা উচিত'], [
  ['<code>GenericAll</code>', 'সব পারে', 'শুধু Tier 0 admin'],
  ['<code>WriteDacl</code>, <code>WriteOwner</code>', 'অনুমতির তালিকাই বদলাতে পারে', 'শুধু Tier 0'],
  ['<code>ForceChangePassword</code>', 'পুরনোটা না জেনে নতুন password', 'Helpdesk, কিন্তু শুধু সাধারণ user-এর ওপর'],
  ['<code>AddMember</code>', 'Group-এ লোক ঢোকানো', 'সেই group-এর মালিক'],
  ['Replicating Directory Changes <b>All</b>', 'সব password hash-এর কপি চাইতে পারে', 'শুধু DC আর Entra Connect-এর account']
])}
${code('powershell: শুধু পড়ে, কিছু বদলায় না', R`
# Domain-এর মাথায় কার replication অধিকার আছে?
Import-Module ActiveDirectory
$dn   = (Get-ADDomain).DistinguishedName
$guid = '1131f6ad-9c07-11d1-f79f-00c04fc2dcd2'          # Replicating Directory Changes All
(Get-Acl "AD:\$dn").Access | Where-Object { $_.ObjectType -eq $guid } |
  Select-Object IdentityReference, AccessControlType`)}
<p>তালিকায় <code>Domain Controllers</code>, <code>Administrators</code>, <code>Enterprise Domain Controllers</code> ছাড়া কেউ থাকলে কারণ জানতে চান।</p>
<h2>Service account: সবচেয়ে বড় পাওনা</h2>
${flow([['এখন', 'মানুষের দেওয়া password, ২০১৯ থেকে একই, Domain Admin', 'bad'], ['১ম ধাপ', 'কী করে, কোথায় চলে: ৩০ দিন 4624 দেখে তালিকা', 'warn'], ['২য় ধাপ', 'শুধু দরকারি অধিকার; Domain Admin থেকে বাদ', 'warn'], ['৩য় ধাপ', '<b>gMSA</b>: ১২০ অক্ষরের password, নিজে বদলায়', 'good']])}
${code('powershell: gMSA', R`
# Domain-এ একবার (test lab-এ -EffectiveTime পিছিয়ে দেওয়া যায়; production-এ ১০ ঘণ্টা অপেক্ষা)
Add-KdsRootKey -EffectiveImmediately
New-ADServiceAccount -Name gmsa_backup -DNSHostName gmsa_backup.corp.example -PrincipalsAllowedToRetrieveManagedPassword 'BackupServers' -KerberosEncryptionType AES256
# Backup server-এ
Install-ADServiceAccount gmsa_backup; Test-ADServiceAccount gmsa_backup`)}
<p>gMSA হলে কেউ password জানেই না, তাই লেখা থাকে না, আন্দাজও করা যায় না। সাথে সব service account-এ <b>AES only</b>: তাহলে RC4 দিয়ে চাওয়া ticket (4769-এ encryption type <code>0x17</code>) নিজেই একটা সন্দেহ হয়ে দাঁড়ায়।</p>
<h2>Detection: প্রতিটা জরুরি ঘটনার নিজের সুর</h2>
${tbl(['কী খুঁজছেন', 'Event', 'কোন শর্তে বিরল ও অর্থপূর্ণ'], [
  ['একজন অনেক service-এর ticket চায়', '4769', 'এক account, ১০ মিনিটে ১০+ আলাদা service, type 0x17'],
  ['DC ছাড়া কেউ replication চায়', '4662', 'ওপরের GUID, আর account-এর নামের শেষে <code>$</code> নেই বা DC নয়'],
  ['Pre-auth ছাড়া account', '4768', 'Pre-Authentication Type 0'],
  ['Tier 0 group বদল', '4728, 4732, 4756', 'যেকোনো একটাই alert'],
  ['ACL বদল', '5136', 'nTSecurityDescriptor, Tier 0 object-এ'],
  ['Certificate template বদল', '4899, 4900', 'যেকোনো একটাই alert']
])}
${code('kql', R`
SecurityEvent
| where EventID == 4769 and Status == "0x0" and TicketEncryptionType == "0x17"
| where ServiceName !endswith "$" and ServiceName != "krbtgt"
| summarize services = dcount(ServiceName), names = make_set(ServiceName, 10) by TargetUserName, IpAddress, bin(TimeGenerated, 10m)
| where services >= 5`)}
<p>আরও শক্ত উপায়: একটা <b>ফাঁদ (honey) account</b>। সুন্দর নামের একটা service account, যেটা কেউ কোনোদিন ব্যবহার করে না। তার ticket কেউ চাইলে সেটা প্রায় নিশ্চিত সমস্যা, কোনো threshold লাগে না।</p>
<h2>Certificate Services (AD CS): ভুলে যাওয়া Tier 0</h2>
<p>AD CS প্রতিষ্ঠানের নিজের CA। এর certificate দিয়ে login করা যায়, তাই একটা ঢিলা template মানে যে কেউ অন্যের পরিচয়পত্র বানাতে পারে। যে জোড়াটা খুঁজবেন: <b>সাধারণ user আবেদন করতে পারে + আবেদনকারী নিজেই নাম ঠিক করতে পারে + login-এ ব্যবহারযোগ্য + অনুমোদন লাগে না।</b> চারটার যেকোনো একটা বন্ধ করলেই পথ বন্ধ। CA server-কে DC-র সমান পাহারা দিন। অডিটের জন্য PSPKIAudit বা Locksmith।</p>
<h2>krbtgt আর পুরো forest ফেরানো</h2>
<p><code>krbtgt</code> account-এর key দিয়ে domain-এর সব ticket সই হয়। এটা চুরি হলে password reset করে লাভ নেই। তাই:</p>
<ol><li>বছরে অন্তত একবার, আর যেকোনো Domain Admin ফাঁসে: krbtgt <b>দুবার</b> reset। কেন দুবার? AD আগের password-ও মনে রাখে। মাঝে অন্তত ticket-এর মেয়াদ (default ১০ ঘণ্টা) আর replication শেষ হওয়ার অপেক্ষা।</li><li>AD backup <b>domain-এর বাইরে</b>, offline কপি সহ। Backup server নিজে domain-এ থাকলে domain-এর সাথে সে-ও যাবে।</li><li>বছরে একবার আলাদা network-এ <b>forest recovery মহড়া</b>। Microsoft-এর guide লম্বা; প্রথমবার ঘটনার রাতে পড়ার জিনিস নয়।</li></ol>
<h2>৯০ দিনে AD শক্ত করা</h2>
${tbl(['সময়', 'কাজ', 'প্রমাণ'], [
  ['সপ্তাহ ১-২', 'Domain Admins ৫-এর নিচে; service account বাদ; LAPS', 'আগে-পরের সংখ্যা'],
  ['সপ্তাহ ৩-৪', 'NTLMv1, SMBv1, LLMNR বন্ধ; SMB ও LDAP signing (আগে audit)', 'GPO + ভাঙা app-এর তালিকা'],
  ['মাস ২', 'Admin-দের আলাদা account ও PAW; Protected Users group', 'Tier 0 login শুধু PAW থেকে'],
  ['মাস ৩', 'gMSA, AD CS ঠিক করা, honey account, krbtgt reset', 'Attack path-এর সংখ্যা কমার graph']
])}
${lab('Choke point খোঁজা', `<ol><li><code>attack_path.py</code>-তে <code>svc_backup → Domain Admins</code> লাইনটা মুছে চালান। কারও পথ বাকি আছে?</li><li>এবার সেটা রেখে নিজের একটা নতুন সম্পর্ক যোগ করুন যেটা আবার পথ খোলে। বাস্তবে সেটা কোন “ছোট অনুরোধ” হতে পারত?</li><li>Windows Server eval-এ ছোট domain বানিয়ে ওপরের replication পরীক্ষাটা চালান।</li><li>একটা honey service account-এর নকশা লিখুন: নাম, বিবরণ, কোন event-এ alert, কে সাড়া দেবে।</li></ol>`)}`,
iv: [
  ['AD-তে ৫০০টা finding। কোথা থেকে শুরু করবেন?', 'Graph ধরে choke point: যেটা কাটলে Tier 0-তে সবচেয়ে বেশি পথ বন্ধ হয়। সাধারণত service account-এর বাড়তি অধিকার, server-এ admin session, AD CS template, বিপজ্জনক ACL।'],
  ['krbtgt দুবার reset কেন?', 'AD বর্তমান ও আগের দুটো key-ই মানে। একবার বদলালে চুরি করা key “আগেরটা” হয়ে তবু চলে। দ্বিতীয়বার বদলালে বাদ যায়; মাঝে replication আর ticket মেয়াদের অপেক্ষা।'],
  ['gMSA কী সমস্যা মেটায়?', 'Service account-এর পুরনো, জানা, দুর্বল password। AD নিজে লম্বা password বানায় ও বদলায়, শুধু নির্দিষ্ট host নিতে পারে, interactive login হয় না।']
]});

HB.more('database-security', { body: `
<h2>কে কী বদলাল: নিজের audit যন্ত্র বানাই</h2>
<p>“কাল রাতে এই গ্রাহকের নাম কে বদলেছে?” Database নিজে থেকে এর উত্তর রাখে না। PostgreSQL-এ একটা trigger দিয়ে রাখানো যায়। নিচের পুরোটা <code>postgres:17</code> container-এ চালিয়ে দেখা:</p>
${code('sql', R`
CREATE SCHEMA audit;
CREATE TABLE audit.log(at timestamptz DEFAULT now(), who text, app text, ip inet, op text, old jsonb, new jsonb);

CREATE FUNCTION audit.write() RETURNS trigger LANGUAGE plpgsql
  SECURITY DEFINER SET search_path = pg_catalog, audit AS $$          -- এই দুটো লাইন জরুরি, নিচে দেখুন
BEGIN
  INSERT INTO audit.log(who, app, ip, op, old, new)
  VALUES (session_user, current_setting('application_name'), inet_client_addr(), TG_OP,
          CASE WHEN TG_OP <> 'INSERT' THEN to_jsonb(OLD) END,
          CASE WHEN TG_OP <> 'DELETE' THEN to_jsonb(NEW) END);
  RETURN COALESCE(NEW, OLD);
END $$;

CREATE TRIGGER t AFTER INSERT OR UPDATE OR DELETE ON customers
  FOR EACH ROW EXECUTE FUNCTION audit.write();`)}
<p>এবার <code>support</code> নামের একজন সীমিত user নাম বদলাল, তারপর নিজের চিহ্ন মুছতে চাইল:</p>
${code('sql', R`
UPDATE customers SET name = 'changed' WHERE id = 7;
DELETE FROM audit.log;
-- admin হিসেবে দেখা
SELECT who, app, op, old->>'name' AS old, new->>'name' AS new FROM audit.log;`, R`
UPDATE 1
ERROR:  permission denied for schema audit
   who   |      app      |   op   |    old     |   new
---------+---------------+--------+------------+---------
 support | support-panel | UPDATE | customer 7 | changed`)}
<p>কীভাবে সম্ভব হলো: support-এর audit table-এ কোনো অধিকার নেই, তবু লেখা হলো? কারণ <code>SECURITY DEFINER</code>: function-টা তার <b>মালিকের</b> ক্ষমতায় চলে। এটা শক্তিশালী, আর তাই বিপজ্জনক: <code>SET search_path</code> না দিলে কেউ একই নামের নিজের function বসিয়ে মালিকের ক্ষমতা নিতে পারে। নিজের database-এ খুঁজুন:</p>
${code('sql: search_path ছাড়া SECURITY DEFINER function', R`
SELECT n.nspname, p.proname, pg_get_userbyid(p.proowner) AS owner
FROM pg_proc p JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE p.prosecdef AND n.nspname NOT IN ('pg_catalog', 'information_schema')
  AND (p.proconfig IS NULL OR NOT EXISTS (SELECT 1 FROM unnest(p.proconfig) c WHERE c LIKE 'search_path=%'));`)}
<p>Trigger-এর সীমাও জানুন: <code>SELECT</code> ধরে না, আর superuser বন্ধ করতে পারে। পড়ার হিসাবের জন্য <b>pgaudit</b>, আর log সাথে সাথে database-এর বাইরে।</p>
<h2>Masking: দেখাব, কিন্তু সব নয়</h2>
${code('sql', R`
CREATE VIEW customers_masked AS
  SELECT id, name, left(phone, 3) || '*****' || right(phone, 3) AS phone FROM customers;
GRANT SELECT ON customers_masked TO support;

-- support হিসেবে
SELECT * FROM customers_masked WHERE id = 7;
SELECT phone FROM customers WHERE id = 7;`, R`
 id |  name   |    phone
----+---------+-------------
  7 | changed | 017*****007

ERROR:  permission denied for table customers`)}
<p>Support-এর কাজ হলো নম্বর <b>মেলানো</b>, জানা নয়। শেষ তিন অঙ্কই যথেষ্ট। পুরো নম্বর লাগলে আলাদা বোতাম, কারণ লেখা, আর প্রতিবার log।</p>
<h2>Encryption কোথায় বসাবেন: query-র দাম</h2>
${tbl(['উপায়', 'কে পড়তে পারে না', 'খোঁজা যায়?', 'কখন'], [
  ['Disk / TDE', 'Disk চোর', 'হ্যাঁ, কিছুই বদলায় না', 'সবসময়, ভিত্তি'],
  ['Column, DB-র ভেতরে key', 'Backup চোর', 'হ্যাঁ, decrypt করে', 'Key কিন্তু log-এ ফাঁস হতে পারে'],
  ['<b>App-এ encrypt</b>, key KMS-এ', 'DBA, DB চোর, SQLi', 'না', 'NID, স্বাস্থ্য তথ্য'],
  ['App-এ encrypt + blind index', 'ওপরের সবাই', 'হুবহু মিল খোঁজা যায়', 'Phone দিয়ে গ্রাহক খোঁজা']
])}
${code('python: blind index', R`
import hashlib, hmac, re
def blind_index(phone, key):                       # key encryption-এর key থেকে আলাদা, KMS-এ
    norm = re.sub(r"\D", "", phone)[-10:]          # +880 17.. আর 017.. যেন একই হয়
    return hmac.new(key, norm.encode(), hashlib.sha256).hexdigest()[:32]

k = b"demo-only-32-byte-key-from-a-kms"
print(blind_index("+880 1700-000007", k) == blind_index("01700000007", k))
# table: phone_enc (AES-GCM), phone_bidx (index)।  WHERE phone_bidx = ?`, 'True')}
<p>সাধারণ SHA-256 কেন নয়, HMAC কেন? বাংলাদেশের মোবাইল নম্বর সম্ভব মোটে ৭০ কোটির মতো (<code>013</code> থেকে <code>019</code>, তারপর ৮ অঙ্ক)। সব হিসাব করে table বানানো একটা laptop-এর কাজ। গোপন key থাকলে সেটা আর হয় না।</p>
<h2>নিজেকে বাঁচানোর সীমা</h2>
${code('sql', R`
ALTER ROLE shop_app SET statement_timeout = '5s';
ALTER ROLE shop_app SET idle_in_transaction_session_timeout = '30s';
ALTER ROLE shop_app CONNECTION LIMIT 40;
ALTER ROLE analyst  SET default_transaction_read_only = on;

SET statement_timeout = '200ms'; SELECT pg_sleep(1);`, 'ERROR:  canceling statement due to statement timeout')}
<p>এগুলো performance-এর setting মনে হয়, কিন্তু security-ও: একটা ভারী query দিয়ে পুরো দোকান বন্ধ করা যায় না, আর চুরি করা app account দিয়ে ঘণ্টাব্যাপী পুরো table টানা কঠিন হয়।</p>
<h2>বড় পরিমাণে পড়া ধরা</h2>
<p>App সাধারণত এক গ্রাহকের সারি পড়ে। ৫০,০০০ সারি একবারে মানে হয় report, নয় চুরি। তিনটা সহজ ফাঁদ:</p>
<ol><li><b>সারির সংখ্যা:</b> app-এর স্তরে প্রতিটা response-এর সারি গুনুন, স্বাভাবিকের ১০ গুণে alert।</li><li><b>Canary row:</b> এমন একজন নকল গ্রাহক যাকে কোনো বৈধ কাজে খোলা হয় না। তার email-এ কোনোদিন mail এলে? আপনার table বাইরে গেছে, আর আপনি জানলেন সবার আগে।</li><li><b>সময় ও উৎস:</b> app-এর account শুধু app server-এর IP থেকে আসবে (<code>pg_hba.conf</code>-এ বাঁধুন)। অন্য কোথাও থেকে এলে সরাসরি critical।</li></ol>
<h2>Backup আর test database: পেছনের দরজা</h2>
<p>Production-এ সব তালা, কিন্তু রাতে backup যায় একটা খোলা share-এ, আর developer-এর test database-এ আসল গ্রাহকের কপি। নিয়ম: backup-ও encrypted ও আলাদা account-এ; test-এ যাওয়ার পথে <b>automatic anonymize</b>, আর সেটা না চললে কপিই যাবে না। শুধু নাম মোছা যথেষ্ট নয়: জন্মতারিখ + এলাকা + লিঙ্গ মিলিয়েও মানুষ চেনা যায়।</p>
${lab('Audit আর masking নিজে চালান', `<ol><li><code>docker run -d --rm --name lab-pg -e POSTGRES_PASSWORD=lab postgres:17-alpine</code>, তারপর <code>docker exec -it lab-pg psql -U postgres</code>। ওপরের সব চালান।</li><li><code>support</code> হয়ে audit ফাঁকি দেওয়ার তিনটা চেষ্টা করুন। কোনোটা পারলে সারান।</li><li><code>SET application_name</code> user নিজেই বদলাতে পারে। তাহলে audit-এর কোন ঘরকে বিশ্বাস করবেন, কোনটাকে নয়?</li><li>Canary row যোগ করে এমন query লিখুন যেটা audit log-এ তার উপস্থিতি ধরে। শেষে <code>docker stop lab-pg</code>।</li></ol>`)}`,
iv: [
  ['DBA-র কাছ থেকেও data লুকাতে হলে?', 'App স্তরে encrypt, key KMS-এ যেখানে DBA-র অধিকার নেই; খোঁজার জন্য blind index; DBA-র কাজ PAM ও session log-এ। DB-র ভেতরের encryption এখানে যথেষ্ট নয়।'],
  ['SECURITY DEFINER function-এর ঝুঁকি?', 'মালিকের ক্ষমতায় চলে। search_path নির্দিষ্ট না থাকলে বা ভেতরে dynamic SQL থাকলে ক্ষমতা বৃদ্ধি। search_path বাঁধা, PUBLIC থেকে EXECUTE তোলা, parameter ব্যবহার।'],
  ['Phone number hash করে রাখলে কি নিরাপদ?', 'না, সম্ভাব্য মান কম বলে সব হিসাব করে ফেলা যায়। গোপন key-সহ HMAC (blind index), আর আসলটা AEAD দিয়ে encrypted।']
]});

HB.more('cloud-cspm', { body: `
<h2>Cloud-এর দুই জগৎ: control plane আর data plane</h2>
<p>পুরনো data center-এ server বন্ধ করতে ঘরে ঢুকতে হতো। Cloud-এ একটা API call-ই যথেষ্ট। তাই দুটো আলাদা জিনিস পাহারা দিতে হয়:</p>
${tbl(['', 'Control plane', 'Data plane'], [
  ['কী', 'জিনিস বানানো, বদলানো, মোছা', 'ভেতরের data পড়া-লেখা'],
  ['উদাহরণ', '<code>CreateUser</code>, <code>PutBucketPolicy</code>', '<code>GetObject</code>, SQL query'],
  ['Log', 'CloudTrail management event: default-এ আছে', 'CloudTrail <b>data event</b>: আলাদা চালু করতে হয়, খরচ আছে'],
  ['ফাঁক', 'সব region দেখা হচ্ছে তো?', '“কোন file গেছে?” প্রশ্নের উত্তর নেই']
])}
<p>ঘটনার দিনে সবচেয়ে বেশি শোনা আক্ষেপ: “data event চালু ছিল না।” সব bucket-এ লাগবে না, কিন্তু গ্রাহকের data আছে এমন bucket-এ <b>আজই</b> চালু করুন।</p>
<h2>একটা IAM policy পড়ার ৫ প্রশ্ন</h2>
${code('json', R`
{ "Version": "2012-10-17",
  "Statement": [{
    "Effect": "Allow",
    "Action": ["s3:GetObject", "s3:ListBucket"],
    "Resource": ["arn:aws:s3:::shop-invoices", "arn:aws:s3:::shop-invoices/*"],
    "Condition": {
      "StringEquals": { "aws:PrincipalOrgID": "o-exampleorgid" },
      "Bool": { "aws:SecureTransport": "true" }
    } }] }`)}
<ol><li><b>কে?</b> (কার গায়ে লাগানো, বা <code>Principal</code>)</li><li><b>কী কাজ?</b> <code>*</code> আছে? লেখা বা মোছা আছে?</li><li><b>কিসের ওপর?</b> Bucket আর তার ভেতরের object আলাদা ARN।</li><li><b>কোন শর্তে?</b> শর্ত নেই মানে সবসময়, সবখান থেকে।</li><li><b>এটা দিয়ে কি নিজের ক্ষমতা বাড়ানো যায়?</b> <code>iam:*</code>, <code>PassRole</code>, policy বদলানো।</li></ol>
${code('python: ঝুঁকিপূর্ণ statement খোঁজা', R`
import json
RISKY = ("iam:passrole", "iam:create", "iam:attach", "iam:put", "iam:update", "sts:assumerole", "kms:decrypt", "s3:put", "s3:delete")
as_list = lambda x: x if isinstance(x, list) else [x]

def review(policy):
    for i, s in enumerate(as_list(policy["Statement"])):
        if s["Effect"] != "Allow": continue
        acts, res, cond = [a.lower() for a in as_list(s.get("Action", []))], as_list(s.get("Resource", [])), s.get("Condition")
        if "NotAction" in s: yield i, "HIGH", "NotAction: তালিকার বাইরের সব অনুমোদিত"
        if "*" in acts: yield i, "CRITICAL", "সব কাজ"
        for a in acts:
            if a.endswith(":*"): yield i, "HIGH", f"{a}: পুরো service"
            if "*" in res and a.startswith(RISKY): yield i, "HIGH", f"{a} সব resource-এ"
        if s.get("Principal") in ("*", {"AWS": "*"}) and not cond: yield i, "CRITICAL", "পুরো দুনিয়ার জন্য খোলা"

bad = {"Statement": [{"Effect": "Allow", "Action": ["s3:*", "iam:PassRole"], "Resource": "*"},
                     {"Effect": "Allow", "Principal": "*", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::x/*"}]}
for f in review(bad): print(*f)`, R`
0 HIGH s3:*: পুরো service
0 HIGH iam:passrole সব resource-এ
1 CRITICAL পুরো দুনিয়ার জন্য খোলা`)}
<p>এটা CI-তে বসান: pull request-এ বিপজ্জনক policy এলে merge হওয়ার আগেই ধরা পড়বে। বড় কাজে AWS-এর নিজের <code>accessanalyzer validate-policy</code> আর <code>check-no-new-access</code>।</p>
<h2>Guardrail: ভুলটা অসম্ভব করে দেওয়া</h2>
${code('json: SCP (পুরো organization-এর ওপর)', R`
{ "Version": "2012-10-17", "Statement": [
  { "Sid": "ProtectLogging", "Effect": "Deny",
    "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "guardduty:DeleteDetector", "config:StopConfigurationRecorder"],
    "Resource": "*",
    "Condition": { "ArnNotLike": { "aws:PrincipalArn": "arn:aws:iam::*:role/security-break-glass" } } },
  { "Sid": "OnlyOurRegions", "Effect": "Deny",
    "NotAction": ["iam:*", "organizations:*", "route53:*", "cloudfront:*", "sts:*", "support:*"],
    "Resource": "*",
    "Condition": { "StringNotEquals": { "aws:RequestedRegion": ["ap-southeast-1", "ap-south-1"] } } },
  { "Sid": "NoLongLivedKeys", "Effect": "Deny", "Action": "iam:CreateAccessKey", "Resource": "*" }]}`)}
<p>CSPM বলে “ভুল হয়েছে, ঠিক করো।” Guardrail বলে “এই ভুল করাই যাবে না।” দ্বিতীয়টা হাজার ticket বাঁচায়। তবে SCP আগে একটা <b>test OU</b>-তে: বিশ্বব্যাপী service (IAM, Route 53) region-এর নিয়মে আটকে গেলে অদ্ভুত সমস্যা হয়। আর মনে রাখুন, SCP management account-এর ওপর কাজ করে না, তাই সেখানে কোনো কাজ চালাবেন না।</p>
<h2>CSPM finding থেকে ঝুঁকির পথ</h2>
<p>১০,০০০ finding-এর তালিকা কেউ শেষ করতে পারে না। আধুনিক CSPM (CNAPP) আলাদা finding জুড়ে <b>পথ</b> দেখায়:</p>
${flow([['Internet থেকে খোলা', 'finding: medium', 'warn'], ['চেনা CVE আছে', 'finding: high', 'warn'], ['Role সব bucket পড়ে', 'finding: medium', 'warn'], ['Bucket-এ গ্রাহকের data', 'তথ্য মাত্র', 'info'], ['একসাথে', '<b>CRITICAL: আজই</b>', 'bad']])}
<p>একা একা কোনোটাই critical ছিল না। চারটার যেকোনো একটা ভাঙলে পথটা ভাঙে, তাই সবচেয়ে সহজটা বাছুন: এখানে role-এর অনুমতি কমানো, কোনো downtime ছাড়াই।</p>
<h2>Cloud-এ detection: যে ১০টা event-এ alert রাখবেনই</h2>
${tbl(['Event', 'কেন'], [
  ['Root login', 'বছরে এক-দুবারের বেশি হওয়ার কথা নয়'],
  ['<code>StopLogging</code>, <code>DeleteTrail</code>, <code>DeleteDetector</code>', 'চোখ বন্ধ করা'],
  ['<code>CreateAccessKey</code>, <code>CreateLoginProfile</code>', 'থেকে যাওয়ার পথ'],
  ['<code>UpdateAssumeRolePolicy</code>', 'বাইরের account-কে বিশ্বাস করানো'],
  ['<code>PutBucketPolicy</code> বা public access block সরানো', 'Data খুলে দেওয়া'],
  ['<code>ModifySnapshotAttribute</code>, <code>ModifyDBSnapshotAttribute</code>', 'Snapshot অন্য account-কে দেওয়া: চুপচাপ পুরো disk চুরি'],
  ['<code>AuthorizeSecurityGroupIngress</code> 0.0.0.0/0', 'দরজা খোলা'],
  ['<code>GetCallerIdentity</code> অচেনা IP থেকে', 'চুরি করা key দিয়ে “আমি কে?”'],
  ['অব্যবহৃত region-এ <code>RunInstances</code>', 'Crypto mining'],
  ['<code>ScheduleKeyDeletion</code>', 'KMS key মোছা মানে data হারানো']
])}
<h2>Azure আর GCP-তে একই চিন্তা</h2>
${tbl(['ধারণা', 'AWS', 'Azure', 'GCP'], [
  ['পরিচয়', 'IAM role', 'Entra ID + managed identity', 'IAM + service account'],
  ['সীমানা', 'Account, OU', 'Subscription, management group', 'Project, folder'],
  ['Guardrail', 'SCP', 'Azure Policy', 'Organization policy'],
  ['API log', 'CloudTrail', 'Activity log', 'Cloud Audit Logs'],
  ['Threat detection', 'GuardDuty', 'Defender for Cloud', 'Security Command Center'],
  ['সাধারণ ভুল', 'IAM user-এর পুরনো key', 'Subscription Owner অনেক বেশি', 'Default service account-এ Editor']
])}
${lab('Policy review যন্ত্র', `<ol><li>ওপরের <code>review()</code> চালান <code>labs/configs/iam-policy-good.json</code>-এর ওপর। কিছু ধরল? সত্যিই সমস্যা, না false positive?</li><li><code>NotAction</code> আর <code>Condition</code> ছাড়া cross-account Principal-এর নিয়ম যোগ করুন, সাথে দুটো test।</li><li><code>labs/data/cloudtrail.jsonl</code>-এ ওপরের ১০টা event-এর কোনগুলো আছে খুঁজুন।</li><li>নিজের ভাষায় একটা SCP লিখুন যেটা “public snapshot ভাগ করা” ঠেকায়। কোন বৈধ কাজ ভাঙতে পারে?</li></ol>`)}`,
iv: [
  ['CSPM আর guardrail-এর পার্থক্য?', 'CSPM ভুল হওয়ার পরে খোঁজে; guardrail (SCP, Azure Policy, IaC check) ভুল হতেই দেয় না। বারবার আসা finding-কে guardrail-এ বদলানো লক্ষ্য।'],
  ['চুরি হয়েছে কোন S3 object, কীভাবে জানবেন?', 'CloudTrail data event বা S3 server access log। না থাকলে নিশ্চিত বলা যায় না; CloudWatch-এর byte metric আর VPC flow দিয়ে আন্দাজ। তাই সংবেদনশীল bucket-এ আগে থেকে data event।'],
  ['Snapshot sharing কেন ঝুঁকি?', 'Disk বা DB-র পুরো কপি অন্য account-কে দেওয়া যায়, network দিয়ে data না গিয়েই। Snapshot encryption নিজের KMS key-তে, sharing-এ SCP বা alert।']
]});

HB.more('ot-iot', { body: `
<h2>OT-র visibility: না ছুঁয়ে দেখা</h2>
<p>IT-তে inventory বানাতে scan করি। OT-তে একটা পুরনো PLC অচেনা packet পেলে থেমে যেতে পারে, আর তার সাথে হয়তো একটা পাম্প। তাই OT-তে নিয়ম: <b>শুনুন, জিজ্ঞেস করবেন না।</b></p>
${graph({ h: 250, nodes: { p: [90, 70, 'PLC', 'warn'], h: [90, 185, 'HMI', 'info'], s: [290, 125, 'Switch\n(SPAN port)', 'neu'], t: [480, 125, 'Passive sensor\nশুধু শোনে', 'good'], m: [640, 125, 'মানচিত্র,\nalert', 'vio'] }, edges: [['p', 's', ''], ['h', 's', ''], ['s', 't', 'কপি'], ['t', 'm', '']], cap: 'Sensor-এর কোনো packet OT network-এ যায় না; সম্ভব হলে data diode বা TAP' })}
<p>৪ সপ্তাহ শুনলেই পাওয়া যায়: কোন যন্ত্র আছে, কে কার সাথে কথা বলে, কোন protocol, কোন firmware। OT-র বড় সুবিধা: <b>traffic প্রায় একই থাকে।</b> HMI-১ রোজ PLC-৩ থেকে একই register পড়ে। তাই “নতুন যেকোনো জুটি” নিজেই একটা শক্ত alert, যেটা IT-তে অসম্ভব।</p>
<h2>Modbus পড়া: কোনটা পড়া, কোনটা লেখা</h2>
<p>Modbus-এ কোনো password নেই, কে পাঠাচ্ছে তার যাচাই নেই। Security পুরোটাই network-এর ওপর। তাই function code চেনা দরকার:</p>
${tbl(['Code', 'কাজ', 'পাহারা'], [
  ['1, 2, 3, 4', 'পড়া (coil, input, register)', 'স্বাভাবিক; নতুন উৎস হলে alert'],
  ['5, 6', 'একটা মান <b>লেখা</b>', 'শুধু নির্দিষ্ট HMI বা engineering station'],
  ['15, 16', 'একসাথে অনেক মান <b>লেখা</b>', 'একই, আরও কড়া'],
  ['8, 43', 'Diagnostic, যন্ত্রের পরিচয়', 'রক্ষণাবেক্ষণের সময় ছাড়া প্রশ্ন']
])}
${code('python: Modbus/TCP request পড়া (নিজের capture বিশ্লেষণে)', R`
import struct
WRITE = {5: "write coil", 6: "write register", 15: "write coils", 16: "write registers"}
ALLOWED_WRITERS = {"10.50.2.10"}                      # HMI-1

def check(src, payload):
    tid, proto, length, unit, fc, addr = struct.unpack("!HHHBBH", payload[:10])
    if proto != 0: return "Modbus নয়"
    if fc in WRITE and src not in ALLOWED_WRITERS: return f"ALERT {src} -> unit {unit}: {WRITE[fc]} addr {addr}"
    return f"ok function {fc} addr {addr}"

read  = struct.pack("!HHHBBHH", 1, 0, 6, 1, 3, 100, 10)
write = struct.pack("!HHHBBHH", 2, 0, 6, 1, 6, 100, 999)
print(check("10.50.2.10", read)); print(check("10.50.2.10", write)); print(check("10.50.4.77", write))`, R`
ok function 3 addr 100
ok function 6 addr 100
ALERT 10.50.4.77 -> unit 1: write register addr 100`)}
<p>একই নিয়ম Suricata-র <code>modbus</code> keyword বা OT firewall-এর deep packet inspection দিয়েও লেখা যায়: “এই উৎস শুধু <b>পড়তে</b> পারে।”</p>
<h2>Zone আর conduit: IEC 62443-এর হৃদয়</h2>
<p><b>Zone</b> হলো একই রকম ঝুঁকির যন্ত্রের দল। <b>Conduit</b> হলো দুই zone-এর মাঝের একমাত্র অনুমোদিত পথ। প্রতিটা zone-এর একটা লক্ষ্য মাত্রা (Security Level) থাকে:</p>
${tbl(['SL', 'কার বিরুদ্ধে'], [
  ['1', 'ভুল করে করা'],
  ['2', 'ইচ্ছাকৃত, সাধারণ উপায়ে'],
  ['3', 'দক্ষ, OT জানে এমন আক্রমণকারী'],
  ['4', 'বড় সম্পদসহ দল (রাষ্ট্রীয়)']
])}
${code('conduit-এর কাগজ (প্রতিটা পথের জন্য একটা)', R`
Conduit  C-07
থেকে      Zone DMZ (historian replica)      SL-2
এ         Zone Control (historian)          SL-3
দিক       Control -> DMZ, শুধু এই দিকে        DMZ কখনো শুরু করে না
কী        TCP 5450, শুধু পড়ার কপি
কে চায়    Production planning, মালিক: প্ল্যান্ট ম্যানেজার
বন্ধ হলে   Report ১ দিন দেরি, উৎপাদন চলে        <- জরুরি অবস্থায় আগে এটা কাটা যায়
পরীক্ষা    ২০২৬-১১-১২, পরেরটা ২০২৭-০৫`)}
<p>শেষের আগের লাইনটা সবচেয়ে দামি। IT-তে ransomware ঢুকলে OT বাঁচাতে কোন তার আগে কাটবেন, সেটা আগেই লেখা।</p>
<h2>Vendor-এর remote access: সবচেয়ে বড় দরজা</h2>
${flow([['Vendor অনুরোধ করে', 'কারণ ও সময়সহ'], ['প্ল্যান্ট অনুমোদন দেয়', 'মানুষ, phone-এ যাচাই', 'warn'], ['MFA + jump host', 'DMZ-তে; সরাসরি PLC নয়', 'warn'], ['Session record', 'কেউ একজন দেখছে', 'info'], ['সময় শেষে নিজে বন্ধ', 'Default অবস্থা: বন্ধ', 'good']])}
<p>যা চলবে না: cabinet-এর ভেতরে লাগানো একটা 4G modem, বা সারাক্ষণ চালু TeamViewer। এমন “সুবিধা” খুঁজতে network নয়, <b>হেঁটে cabinet খুলে</b> দেখতে হয়।</p>
<h2>Patch করা যায় না, তাহলে?</h2>
${tbl(['বিকল্প', 'কী করে'], [
  ['Allow-listing (অনুমোদিত program ছাড়া কিছু নয়)', 'HMI-তে আদর্শ: program বদলায়ই না'],
  ['USB station', 'সব USB আগে একটা scan যন্ত্রে; HMI-র port তালাবন্ধ'],
  ['PLC-র key switch RUN-এ', 'শারীরিক চাবি: program বদলানো অসম্ভব, বিনামূল্যে'],
  ['Logic-এর backup + hash', 'মাসে একবার মেলানো: program কেউ বদলেছে?'],
  ['Virtual patch (IPS)', 'শুধু ওই দুর্বলতার traffic আটকানো, আগে alert mode-এ']
])}
<h2>IoT: একটা camera-র পেছনের পৃথিবী</h2>
<p>একটা সস্তা camera কিনলে আপনি কেনেন: একটা ছোট Linux, হয়তো একই default password লাখো যন্ত্রে, অচেনা দেশের cloud, আর দুই বছর পরে বন্ধ হওয়া update। EU-র <b>Cyber Resilience Act</b> আর UK-র PSTI আইন এখন নির্মাতাকে বাধ্য করছে: সার্বজনীন default password নয়, update-এর মেয়াদ লিখে দেওয়া, দুর্বলতা জানানোর ঠিকানা। কেনার সময় এই তিনটা প্রশ্ন নিজেও করুন।</p>
${code('nftables: IoT VLAN', R`
chain iot_forward {
  ct state established,related accept
  iifname "iot" ip daddr 10.40.0.5 tcp dport 554 accept       # শুধু নিজের recorder
  iifname "iot" ip daddr 10.20.0.53 udp dport 53 accept       # শুধু নিজের DNS
  iifname "iot" limit rate 5/minute log prefix "iot-drop: "
  iifname "iot" drop                                          # internet আর LAN, দুটোই না
}`)}
${lab('OT-র চোখে দেখা', `<ol><li>ওপরের Modbus Python-এ আরেকটা নিয়ম যোগ করুন: register 100-এর মান ০-৫০০-র বাইরে হলে alert, উৎস ঠিক থাকলেও। কেন এটা দরকার?</li><li>নিজের বাসার network-এ <code>ip neigh</code> দিয়ে যন্ত্রের তালিকা বানান। কোনগুলো IoT? Router-এ guest network-এ সরান।</li><li>একটা পানির পাম্প স্টেশন কল্পনা করে ৩টা zone আর ৩টা conduit-এর কাগজ লিখুন। IT-তে ransomware হলে কোনটা আগে কাটবেন?</li></ol>`)}`,
iv: [
  ['OT-তে asset inventory কীভাবে করবেন?', 'Passive monitoring (SPAN/TAP), config file ও engineering project file পড়া, আর হেঁটে দেখা। Active scan শুধু vendor-অনুমোদিত, রক্ষণাবেক্ষণের সময়, আগে test bench-এ।'],
  ['IEC 62443-এ zone ও conduit কী?', 'একই security চাহিদার যন্ত্রের দল zone; তাদের মাঝে নিয়ন্ত্রিত, লিখিত পথ conduit। প্রতিটা zone-এর লক্ষ্য Security Level থেকে control ঠিক হয়।'],
  ['IT-তে ransomware ঢুকেছে। OT-র জন্য প্রথমে কী করবেন?', 'আগে লেখা ক্রমে IT-OT conduit কাটা, প্ল্যান্টের সাথে কথা বলে নিরাপদ পরিচালনা (দরকারে হাতে), OT-তে vendor access বন্ধ, historian ও HMI যাচাই, কারও অনুমতি ছাড়া PLC না ছোঁয়া।']
]});
})();
