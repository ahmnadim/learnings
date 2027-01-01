(() => { const R = String.raw;

HB.more('computer-basics', { body: `
<h2>প্রতিটা process-এর আলাদা পৃথিবী</h2>
<p>দুটো program একই memory-ঠিকানা ব্যবহার করলেও একে অন্যেরটা দেখে না। কারণ ঠিকানাগুলো <b>নকল</b> (virtual)। CPU-র ভেতরের একটা অংশ (MMU) প্রতিটা নকল ঠিকানাকে আসল RAM-এ মেলায়, আর মেলানোর খাতাটা (page table) লেখে শুধু kernel।</p>
${code('python: সন্তান বদলাল, বাবা টের পেল না (Linux, Mac)', R`
import os
x = ["আসল"]; here = id(x)
if os.fork() == 0:                        # process-এর হুবহু কপি
    x[0] = "বদলানো"
    os._exit(0 if id(x) == here else 1)   # সন্তানের কাছে ঠিকানাটা একই
_, status = os.wait()
print("একই ঠিকানা:", status == 0, "| বাবার কাছে:", x[0])`, R`
একই ঠিকানা: True | বাবার কাছে: আসল`)}
<p>একই ঠিকানা, আলাদা জিনিস। তাই browser এক tab-কে আলাদা process-এ রাখে: এক site-এর code ভেঙে বেরোলেও অন্য tab-এর memory তার নাগালে নেই। আর এ জন্যই <b>অন্য process-এর memory পড়া</b> একটা আলাদা অনুমতি, আর EDR-এর চোখে বড় সংকেত।</p>
${tbl(['Memory-র অংশ', 'কী থাকে', 'অনুমতি', 'কেন জরুরি'], [['Code', 'Program-এর নির্দেশ', 'পড়া + চালানো', 'লেখা যায় না, তাই চলতি code বদলানো কঠিন'], ['Heap', 'চলার সময়ের data', 'পড়া + লেখা', 'চালানো যায় না (NX/DEP)'], ['Stack', 'Function-এর হিসাব', 'পড়া + লেখা', 'Overflow-র চেনা জায়গা'], ['Library', 'ভাগাভাগির code', 'পড়া + চালানো', 'প্রতিবার আলাদা ঠিকানায় (ASLR)']])}
<p>একটা অংশ একসাথে <b>লেখা আর চালানো</b> যায়? সাধারণ program-এ বিরল (browser-এর মতো JIT বাদে)। Memory-তে লুকানো code খোঁজার প্রথম প্রশ্ন এটাই।</p>
<h2>সংখ্যা যেখানে মিথ্যা বলে</h2>
${code('python', R`
import struct
print(struct.pack("<I", 1).hex(), struct.pack(">I", 1).hex())          # একই ১: PC-র ভেতরে, আর network-এ
size = (70_000 * 70_000) & 0xFFFFFFFF                                   # ৩২ bit-এ যতটুকু ধরে
print(f"দরকার {70_000*70_000:,} byte, ৩২ bit বলছে {size:,}")
print(struct.unpack("<i", struct.pack("<I", 4_294_967_295))[0])         # বিশাল সংখ্যা, চিহ্ন ধরে পড়লে`, R`
01000000 00000001
দরকার 4,900,000,000 byte, ৩২ bit বলছে 605,032,704
-1`)}
<p>দ্বিতীয় লাইনটা <b>integer overflow</b>। Program ৬০ কোটি byte-এর জায়গা নিল, তারপর ৪৯০ কোটি byte লিখতে গেল। বহু বড় দুর্বলতার শুরু এই এক লাইনে। তৃতীয়টা: “আকার ১০০-র কম?” যাচাইয়ে <code>-1</code> পাস করে যায়, তারপর copy-র সময় সেটাই হয়ে যায় ৪২৯ কোটি।</p>
<h2>দেখতে এক, আসলে আলাদা</h2>
${code('python', R`
import unicodedata as u
real, fake = "apple", "\u0430pple"                              # দ্বিতীয়টার প্রথম অক্ষর Cyrillic
print(real, fake, real == fake, u.name(fake[0]))
print(fake.encode("idna"))                                     # domain হলে browser আসলে যা খোঁজে
a, b = "\u09af\u09bc", "\u09df"                                # য় লেখার দুই উপায়
print(a == b, u.normalize("NFC", a) == u.normalize("NFC", b))`, R`
apple аpple False CYRILLIC SMALL LETTER A
b'xn--pple-43d'
False True`)}
<p>প্রথমটা নকল domain-এর কৌশল; তাই mail filter আর browser <code>xn--</code> দেখে সতর্ক হয়। দ্বিতীয়টা বাংলাভাষীদের রোজকার bug: “রায়” নামে খুঁজে পাওয়া যায় না, কারণ একজন এক অক্ষরে, আরেকজন দুই অক্ষরে লিখেছে। Security-তে নিয়ম: <b>আগে একরকম করুন (normalize), তারপর যাচাই</b>। উল্টো ক্রমে যাচাই ফাঁকি দেওয়া যায়।</p>
<h2>Disk-এ মোছা মানে কী</h2>
<p>Folder আসলে একটা তালিকা: নাম → নম্বর (inode)। File-এর data থাকে inode-এর পেছনে। <code>rm</code> শুধু তালিকা থেকে নামটা কাটে। শেষ নামটা কাটা গেলে আর কেউ খুলে না রাখলে তবেই জায়গাটা “ফাঁকা” লেখা হয়।</p>
${code('python: মোছা file এখনো পড়া যাচ্ছে (Linux, Mac)', R`
import os, tempfile
d = tempfile.mkdtemp(); p = d + "/note"
open(p, "w").write("গোপন"); os.link(p, d + "/second")
print("নাম কয়টা:", os.stat(p).st_nlink)
f = open(p); os.remove(p); os.remove(d + "/second")
print("folder:", os.listdir(d), "| তবু পড়া যায়:", f.read(), "| নাম:", os.fstat(f.fileno()).st_nlink)
f.close(); os.rmdir(d)`, R`
নাম কয়টা: 2
folder: [] | তবু পড়া যায়: গোপন | নাম: 0`)}
<ul><li>চলতে থাকা malware নিজের file মুছে দিলেও <code>/proc/PID/exe</code> থেকে ফেরানো যায় (<a href="#/ch/linux">Linux অধ্যায়</a>)।</li><li>Disk ভরে আছে, কিন্তু file নেই? কোনো process মোছা log ধরে রেখেছে: <code>lsof +L1</code>।</li><li>SSD-তে “overwrite করে মোছা” ভরসার নয়; যন্ত্র অন্য জায়গায় লিখতে পারে। তাই <b>শুরু থেকে encrypt</b>, আর মোছা মানে key ফেলে দেওয়া।</li></ul>
<h2>বিদ্যুৎ চাপা থেকে login পর্যন্ত</h2>
${flow([['Firmware', 'UEFI, যন্ত্রের নিজের code', 'warn'], ['Bootloader', 'সই মিললে চলে', 'info'], ['Kernel', 'Memory, driver', 'info'], ['প্রথম process', 'systemd, PID 1', 'info'], ['Service', 'sshd, EDR, …', 'good'], ['Login', 'আপনার shell', 'good']])}
<p>নিয়ম: <b>যে আগে চলে, সে পরের সবাইকে ঠকাতে পারে</b>। EDR পাঁচ নম্বরে চলে, তাই দুই নম্বরে বসা কিছু সে নিজে দেখে না। এ জন্যই Secure Boot আর TPM দরকার; <a href="#/ch/endpoint-mobile">Endpoint অধ্যায়ে</a> সেটা হাতে-কলমে।</p>
<h2>কেন computer ধীর লাগে, আর আক্রমণকারী সেটা কীভাবে পড়ে</h2>
${tbl(['কাজ', 'মোটামুটি সময়', 'মানুষের মাপে'], [['CPU-র ভেতরের cache', '১ ন্যানোসেকেন্ড', '১ সেকেন্ড'], ['RAM', '১০০ ন্যানোসেকেন্ড', 'দেড় মিনিট'], ['SSD', '১০০ মাইক্রোসেকেন্ড', 'এক দিনের একটু বেশি'], ['ঢাকা থেকে Singapore, যাওয়া-আসা', '৫০-৮০ মিলিসেকেন্ড', 'প্রায় দুই বছর']], 'ক্রমটা মনে রাখুন, সংখ্যা নয়')}
<p>Cache আর RAM-এর এই ১০০ গুণ ফারাক মেপে বলা যায় অন্য কেউ একটু আগে কোন ঠিকানা ছুঁয়েছে। Spectre আর Meltdown (২০১৮) এভাবেই দেয়ালের ওপারের memory পড়েছিল। শিক্ষা: <b>সময়ও একটা তথ্য</b>। Password তুলনায় <code>==</code> না দিয়ে <code>hmac.compare_digest</code> দেওয়ার কারণও এটা।</p>
${lab('ভেতরের যন্ত্র', `<ol><li>Linux-এ <code>cat /proc/self/maps</code>। <code>r-xp</code>, <code>rw-p</code> মেলান। কোনো <code>rwxp</code> আছে?</li><li><code>strace -c ls</code> চালান। কয়টা system call? সবচেয়ে বেশি কোনটা?</li><li>নিজের নামের একটা অক্ষর বদলে দেখতে-একই নাম বানান, তারপর ধরার একটা function লিখুন: এক শব্দে দুই লিপি থাকলে সতর্ক।</li><li>১ GB-র file খুলে রেখে মুছুন। <code>df</code> আর <code>du</code> কেন মেলে না?</li></ol>`)}`,
iv: [
  ['Virtual memory security-তে কী দেয়?', 'Process-এর মাঝে দেয়াল, page ধরে পড়া/লেখা/চালানোর অনুমতি, আর ASLR-এর সুযোগ। দেয়াল ভাঙে kernel bug, debug-এর অনুমতি, বা side channel-এ।'],
  ['Integer overflow কীভাবে বিপজ্জনক হয়?', 'আকারের হিসাব ছোট হয়ে যায়, তাই কম জায়গা নেওয়া হয়, পরে বেশি লেখা হয়। ঠেকানো: গুণের আগে সীমা যাচাই, checked arithmetic, নিরাপদ ভাষা, sanitizer দিয়ে test।'],
  ['যাচাইয়ের আগে normalize কেন?', 'Unicode, URL encoding, path (../) নানা রূপে একই জিনিস লেখা যায়। যাচাই এক রূপ দেখে আর ব্যবহার অন্য রূপে হলে ফাঁক। একবার normalize, যাচাই, তারপর ঠিক সেই মানটাই ব্যবহার।']
]});

HB.more('secure-network', { body: `
<h2>আসল WireGuard, নিজের যন্ত্রের ভেতরে</h2>
<p><code>labs/wg_lab.sh</code> আপনার Linux-এর ভেতরে দুটো আলাদা network বানিয়ে তাদের মাঝে সত্যি WireGuard চালায়। root লাগে না, আসল network ছোঁয় না।</p>
${code('bash', './wg_lab.sh', R`
laptop -> server, নিজের ঠিকানায় (.11) পৌঁছেছে
একই key, অন্যের ঠিকানা সেজে (.99) উত্তর নেই
   server-এর wg0 ফেলে দিয়েছে: 1টা packet
wg0: mtu 1420, বাইরের তার: mtu 1500
1420 byte, ভাঙা নিষেধ      পৌঁছেছে
1421 byte, ভাঙা নিষেধ      উত্তর নেই
অচেনা key দিয়ে          উত্তর নেই`)}
<p>দ্বিতীয় আর তৃতীয় লাইনই WireGuard-এর মূল ভাবনা, <b>cryptokey routing</b>: key ঠিক, decrypt-ও হলো, কিন্তু ভেতরের ঠিকানা ওই key-র নামে লেখা নেই, তাই ফেলা হলো। মানে <b>IP ঠিকানাটা এখানে প্রমাণিত পরিচয়</b>। সাধারণ network-এ source IP যে কেউ লিখতে পারে; <code>wg0</code>-র ভেতরে পারে না। তাই <code>wg0</code>-তে IP ধরে firewall rule লেখা অর্থপূর্ণ।</p>
<p>আর শেষ লাইন: অচেনা key-কে server <b>কোনো উত্তরই দেয় না</b>। Port scan করলে মনে হয় ওখানে কিছু নেই।</p>
<h3>এক byte-এর গল্প</h3>
<p>১৪২০ যায়, ১৪২১ যায় না। বাস্তবে এই অবস্থায় login হয়, ছোট page খোলে, কিন্তু file upload ঝুলে থাকে। বড় packet হারায়, আর “এটা বড়, ছোট করো” খবরটা (ICMP) কেউ firewall-এ আটকে রেখেছে। সমাধান: ওই ICMP ছাড়ুন, বা gateway-তে TCP MSS কমান।</p>
<h2>Wi-Fi password কত লম্বা হলে যথেষ্ট?</h2>
<p>WPA2-Personal-এ password থেকে মূল key বানানো হয় PBKDF2 দিয়ে, ৪০৯৬ বার ঘুরিয়ে, Wi-Fi-র নামকে salt ধরে:</p>
${code('python: IEEE-র প্রকাশিত পরীক্ষার মান', R`
import hashlib, math
pmk = hashlib.pbkdf2_hmac("sha1", b"password", b"IEEE", 4096, 32)
print(pmk.hex()[:32])                                        # মান: f42c6fc52df0ebef9ebb4b90b38a5f90...
rate = 2e6                                                   # সেকেন্ডে আন্দাজ, কয়েকটা GPU; ধরে নেওয়া
for name, space in (("৮ অঙ্ক", 10**8), ("৮ ছোট হাতের অক্ষর", 26**8), ("৪টা এলোমেলো শব্দ", 7776**4), ("৬টা এলোমেলো শব্দ", 7776**6)):
    s = space / rate / 2; t = f"{s:.0f} সেকেন্ড" if s < 1e3 else f"{s/86400:,.1f} দিন" if s < 1e8 else f"{s/3.15e7:,.0f} বছর"
    print(f"{name:20} {math.log2(space):4.0f} bit  গড়ে {t}")`, R`
f42c6fc52df0ebef9ebb4b90b38a5f90
৮ অঙ্ক                 27 bit  গড়ে 25 সেকেন্ড
৮ ছোট হাতের অক্ষর      38 bit  গড়ে 0.6 দিন
৪টা এলোমেলো শব্দ       52 bit  গড়ে 29 বছর
৬টা এলোমেলো শব্দ       78 bit  গড়ে 1,754,554,918 বছর`)}
<p>Phone number দিয়ে Wi-Fi password? প্রথম সারির মতোই, কয়েক মিনিট। অথচ চারটা এলোমেলো শব্দে ২৯ বছর। WPA3-র SAE-তে এই হিসাবটাই উঠে যায়: প্রতিটা আন্দাজের জন্য access point-এর সাথে কথা বলতে হয়, বাড়িতে বসে চালানো যায় না। কিন্তু “WPA2/WPA3 মিশ্র” mode-এ পুরনো পথটা খোলাই থাকে।</p>
<h2>802.1X-এর পেছনের RADIUS</h2>
<p>AP আর RADIUS server-এর মাঝের কথা বহু জায়গায় এখনো UDP-তে, MD5-ভিত্তিক পুরনো যাচাইয়ে চলে। ২০২৪-এর <b>BlastRADIUS</b> (CVE-2024-3596) দেখাল, মাঝপথে বসা কেউ “না”-কে “হ্যাঁ” বানাতে পারে। করণীয়: সব অনুরোধ ও উত্তরে <code>Message-Authenticator</code> বাধ্যতামূলক, আর সম্ভব হলে RADIUS over TLS। EAP ব্যবহার করলে ওই attribute এমনিতেই লাগে, তাই পুরনো PAP/CHAP login-গুলো (switch, VPN) আগে দেখুন।</p>
<h2>SYN flood: মনে না রেখে মনে রাখা</h2>
<p>Server প্রতিটা SYN-এর জন্য খাতায় এক লাইন লেখে। লাখ লাখ নকল SYN-এ খাতা ভরে যায়। <b>SYN cookie</b>-র বুদ্ধি: খাতায় কিছুই লিখো না; তথ্যটা নিজের উত্তরের নম্বরের ভেতরে সই করে দাও। আসল মানুষ সেটা ফেরত আনবে।</p>
${code('python: ভাবনাটা, ছোট করে', R`
import hashlib, hmac
K = b"lab-only"
def cookie(ip, port, minute): return int.from_bytes(hmac.new(K, f"{ip}:{port}:{minute}".encode(), hashlib.sha256).digest()[:4], "big")
def ack_ok(ip, port, n, now): return any(hmac.compare_digest(str(cookie(ip, port, m)), str(n)) for m in (now, now - 1))
table = []                                                     # খাতা
for i in range(100_000): cookie(f"198.51.100.{i % 250}", i % 65536, 10)     # নকল ভিড়: খাতায় কিছু লেখা হয় না
n = cookie("10.20.4.11", 50123, 10)
print("ভিড়ের পরে খাতা:", len(table), "| আসল মানুষ:", ack_ok("10.20.4.11", 50123, n, 11), "| আন্দাজে:", ack_ok("198.51.100.9", 50123, n, 11), "| পুরনো:", ack_ok("10.20.4.11", 50123, n, 15))`, R`
ভিড়ের পরে খাতা: 0 | আসল মানুষ: True | আন্দাজে: False | পুরনো: False`)}
<p>এই নকশাটা চিনে রাখুন: <b>অচেনা মানুষের জন্য কিছু জমা রেখো না, সই করে তার হাতেই দাও</b>। JWT, password reset link আর WireGuard-এর নিজের cookie-ও একই বুদ্ধি।</p>
<h2>VPN gateway আক্রান্ত মনে হলে</h2>
<ol><li>Gateway শুধু patch করলে হবে না। আগে থেকে ঢুকে থাকলে patch দরজা বন্ধ করে, চোরকে বের করে না।</li><li>Vendor-এর integrity checker চালান, config আর image রাখুন, তারপর <b>factory reset + নতুন image</b>।</li><li>ওই যন্ত্র যা জানত সব বদলান: local account, LDAP/AD service account, certificate-এর private key, SAML সই, pre-shared key।</li><li>সব চলমান session কাটুন; নইলে চুরি করা session patch-এর পরেও চলে।</li><li>Gateway-র IP থেকে ভেতরে কোথায় login হয়েছে খুঁজুন। যন্ত্রটা নিজে user নয়, তাই তার থেকে RDP বা SMB প্রায় সবসময় খারাপ।</li></ol>
${lab('ভেঙে দেখা', `<ol><li><code>wg_lab.sh</code>-এ server-এর <code>allowed-ips</code>-এ <code>10.90.0.99/32</code> যোগ করুন। দ্বিতীয় লাইন কী বলে? কেন বিপজ্জনক হতে পারে?</li><li>নিজের Wi-Fi password কোন সারিতে পড়ে? দরকার হলে বদলান।</li><li>SYN cookie-র কোডে মিনিট সরিয়ে দিলে কী আক্রমণ সম্ভব হয়?</li><li>একটা কল্পিত VPN gateway-র জন্য “সে কী কী secret জানে” তালিকা করুন। বেশির ভাগ দল এটা incident-এর রাতে প্রথম লেখে।</li></ol>`)}`,
iv: [
  ['WireGuard-এর cryptokey routing বোঝান।', 'প্রতিটা peer-এর public key-র সাথে AllowedIPs বাঁধা। পাঠানোর সময় ঠিকানা দেখে key বাছে; পাওয়ার পর decrypt করে দেখে source ওই key-র তালিকায় আছে কি না। তাই ভেতরের IP প্রমাণিত, spoof করা যায় না।'],
  ['User বলছে VPN-এ ছোট page চলে, বড় file ঝুলে থাকে।', 'MTU/PMTUD। ping -M do দিয়ে আকার মাপা, ICMP fragmentation-needed আটকানো কি না দেখা, MSS clamp বা MTU কমানো। তারপর কেন ICMP বন্ধ ছিল তা ঠিক করা।'],
  ['Patch করা VPN gateway কেন এখনো সন্দেহজনক?', 'Patch-এর আগেই ঢোকা হতে পারে: webshell, চুরি session, নতুন account, নিয়ে যাওয়া secret। তাই integrity, reset, সব secret বদল, session বাতিল, আর ভেতরে hunt।']
]});

HB.more('pki', { body: `
<h2>Certificate Transparency কীভাবে মিথ্যা বলতে পারে না</h2>
<p>CT log-এ শত কোটি certificate। সব না নামিয়ে কীভাবে বিশ্বাস করবেন যে একটা তাতে <b>আছে</b>, আর log-এর মালিক চুপচাপ কিছু <b>বদলায়নি</b>? উত্তর <b>Merkle tree</b>: জোড়ায় জোড়ায় hash করে ওপরে ওঠা, শেষে একটাই মাথা।</p>
${graph({ h: 260, nodes: { r: [360, 40, 'মাথা\nসই করা', 'vio'], a: [200, 125, 'hash(১,২)', 'info'], b: [520, 125, 'hash(৩,৪)', 'good'], c1: [110, 215, 'cert ১', 'info'], c2: [290, 215, 'cert ২', 'good'], c3: [430, 215, 'cert ৩', 'info'], c4: [610, 215, 'cert ৪', 'info'] }, edges: [['c1', 'a', ''], ['c2', 'a', ''], ['c3', 'b', ''], ['c4', 'b', ''], ['a', 'r', ''], ['b', 'r', '']], cap: 'cert ১ যে আছে তা প্রমাণে শুধু সবুজ দুটো লাগে: cert ২-এর hash আর hash(৩,৪)' })}
${code('bash', 'python3 ct_log.py', R`
log-এর মাথা: af9ab221357db968 | প্রমাণে hash লাগে: 10 টা, মোট 320 byte
site613 আছে: True | নকলটা আছে: False
চুপচাপ একটা বদলালে মাথা মেলে: False
        1,000 certificate -> প্রমাণে সর্বোচ্চ 10টা hash
    1,000,000 certificate -> প্রমাণে সর্বোচ্চ 20টা hash
1,000,000,000 certificate -> প্রমাণে সর্বোচ্চ 30টা hash`)}
<p>শত কোটির প্রমাণ ৩০টা hash, এক kilobyte-এরও কম। একই গাছ Git, software supply chain-এর Rekor log, আর backup-এর অখণ্ডতা যাচাইয়েও।</p>
<p>একটা সীমা: মাথার hash মিললেই হয় না, <b>সবাইকে একই মাথা দেখাচ্ছে</b> কি না তা-ও জানতে হয়। তাই একাধিক log, আর আলাদা monitor-রা মাথা মিলিয়ে দেখে।</p>
<h2>শিকলে সীমা বাঁধা</h2>
${tbl(['ঘর', 'কী বলে', 'না থাকলে'], [['<code>basicConstraints CA:TRUE, pathlen:0</code>', 'এ সই করতে পারে, কিন্তু নিচে আর CA নয়', 'Intermediate নিজের অধীনে যত খুশি CA বানায়'], ['<code>nameConstraints permitted .corp.example</code>', 'শুধু এই নামের জন্য', 'অফিসের ভেতরের CA দিয়ে যেকোনো bank-এর নকল certificate'], ['<code>extendedKeyUsage serverAuth</code>', 'শুধু server-এর জন্য', 'Wi-Fi certificate দিয়ে code সই'], ['<code>keyUsage keyCertSign</code>', 'Certificate-এ সই করার অনুমতি', 'সাধারণ key CA সাজে']])}
<p>দ্বিতীয়টা সবচেয়ে বেশি বাদ পড়ে। অফিস যখন সব laptop-এ নিজের root বসায়, সেই root-এর key চুরি গেলে চোর <b>সবার সব site</b>-এর মাঝখানে বসতে পারে। Name constraint থাকলে ক্ষতি অফিসের নামেই আটকে থাকে।</p>
<h2>AD CS: নীরব admin-কারখানা</h2>
<p>Windows অফিসের CA-তে certificate-এর ছাঁচকে বলে template। একটা template বিপজ্জনক হয় যখন <b>চারটাই</b> একসাথে সত্যি:</p>
<ol><li>সাধারণ user (Domain Users) চাইতে পারে।</li><li>আবেদনকারী নিজেই নাম (SAN) লিখে দিতে পারে।</li><li>Certificate দিয়ে login করা যায় (Client Authentication)।</li><li>কেউ অনুমোদন করে না।</li></ol>
<p>চারটার যেকোনো একটা ভাঙলেই পথ বন্ধ। তাই ঠিক করার ক্রম: আগে (২) বন্ধ, না পারলে (৪) চালু, তারপর (১) ছোট করা। নজর: CA-র event <b>4886</b> (চাওয়া হলো) আর <b>4887</b> (দেওয়া হলো), যেখানে আবেদনকারী আর certificate-এর নাম আলাদা (CA-তে auditing চালু না থাকলে এগুলো লেখাই হয় না)। CA server নিজে Tier 0। আর মনে রাখুন, এভাবে পাওয়া certificate <b>password বদলালেও চলে</b>; তাই revoke করতে হবে।</p>
<h2>নবায়নের ভিড়</h2>
<p>৫,০০০টা server একই দিনে বসিয়েছেন। ৬০ দিন পরে সবাই একই মিনিটে নবায়ন চাইবে, CA-র rate limit-এ আটকাবে, আর সবাই একসাথে মরবে। তাই <b>jitter</b>:</p>
${code('python', R`
import random
from collections import Counter
random.seed(4); N, LIMIT = 5000, 300                       # CA ঘণ্টায় ৩০০টা দেয় (ধরে নেওয়া)
def worst(hours):                                          # এত ঘণ্টা জুড়ে ছড়ালে সবচেয়ে ব্যস্ত ঘণ্টা
    return max(Counter(random.randrange(hours) for _ in range(N)).values())
for h in (1, 24, 24 * 7): print(f"{h:>3} ঘণ্টায় ছড়ানো: ব্যস্ততম ঘণ্টায় {worst(h):>4}", "ঠিক আছে" if worst(h) <= LIMIT else "আটকাবে")`, R`
  1 ঘণ্টায় ছড়ানো: ব্যস্ততম ঘণ্টায় 5000 আটকাবে
 24 ঘণ্টায় ছড়ানো: ব্যস্ততম ঘণ্টায়  242 ঠিক আছে
168 ঘণ্টায় ছড়ানো: ব্যস্ততম ঘণ্টায়   47 ঠিক আছে`)}
<p>আর আগে থেকে ভাবুন: CA নিজেই যদি ভুল করে আর ২৪ ঘণ্টায় সব certificate বাতিল করতে হয়? এমন হয়েছে। <b>ACME Renewal Information (ARI)</b> মানা client নিজে থেকেই আগে নবায়ন করে। আপনার মহড়া: “আজ রাতে সব certificate বদলাও” কত ঘণ্টা লাগে?</p>
<h2>Root key-র অনুষ্ঠান</h2>
<p>Root CA-র key বানানো একটা <b>key ceremony</b>: লেখা script, সাক্ষী, video, network ছাড়া যন্ত্র, HSM। চাবি খোলার ক্ষমতা ভাগ করা: ৫ জনের মধ্যে যেকোনো ৩ জন লাগে। একজন হারালে বা বেঈমানি করলেও চলে। ভেতরের গণিতটা স্কুলের: দুই বিন্দুতে সরলরেখা, তিন বিন্দুতে parabola।</p>
${code('python: ৩ জন লাগবে ৫ জনের মধ্যে (শেখার জন্য, আসল কাজে তৈরি library)', R`
import itertools, secrets
P = 2**127 - 1                                              # বড় prime
def split(s, need=3, people=5):
    c = [s] + [secrets.randbelow(P) for _ in range(need - 1)]
    return [(x, sum(a * pow(x, i, P) for i, a in enumerate(c)) % P) for x in range(1, people + 1)]
def join(pts):
    t = 0
    for i, (x, y) in enumerate(pts):
        n = d = 1
        for j, (u, _) in enumerate(pts):
            if i != j: n, d = n * -u % P, d * (x - u) % P
        t = (t + y * n * pow(d, -1, P)) % P
    return t
key = secrets.randbelow(P); parts = split(key)
print("যেকোনো ৩ জনে:", all(join(c) == key for c in itertools.combinations(parts, 3)), "| ২ জনে:", any(join(c) == key for c in itertools.combinations(parts, 2)))`, R`
যেকোনো ৩ জনে: True | ২ জনে: False`)}
<h2>Code signing: মেয়াদ শেষের পরেও</h2>
<p>Software-এর সই বছরখানেক পরেও যাচাই হতে হয়, অথচ certificate-এর মেয়াদ শেষ। তাই <b>timestamp</b>: তৃতীয় পক্ষ সই করে বলে “এই সই এই সময়ে ছিল”। Key চুরি গেলে “অমুক সময়ের পরের সব সই বাতিল” বলা যায়, পুরনো ভালো version বাঁচে। Timestamp না থাকলে হয় সব ভাঙে, নয় কিছুই বাতিল করা যায় না।</p>
<p>নতুন ধারা <b>keyless signing</b> (Sigstore): দীর্ঘদিনের key-ই নেই। CI তার OIDC পরিচয়ে ১০ মিনিটের certificate নেয়, সই করে, key ফেলে দেয়, আর প্রকাশ্য log-এ ঘটনাটা থাকে।</p>
${lab('নিজের CA-কে শক্ত করা', `<ol><li><code>mini_ca.sh</code>-এর intermediate-এ <code>nameConstraints=critical,permitted;DNS:example</code> দিন, তারপর <code>shop.test</code>-এর certificate সই করে যাচাই করুন। কোন error?</li><li><code>ct_log.py</code>-এর পাতা আর গাঁটের <code>0</code>/<code>1</code> prefix সরিয়ে দিন। দুটো hash জোড়া লাগিয়ে একটা নকল “পাতা” বানানো যায়?</li><li>Jitter-এর কোডে CA ৬ ঘণ্টা বন্ধ থাকলে কী হয় যোগ করুন।</li><li>আপনার প্রতিষ্ঠানের (কল্পিত হলেও চলে) ১০টা certificate-এর জন্য এক পাতার “আজ রাতেই সব বদল” পরিকল্পনা লিখুন।</li></ol>`)}`,
iv: [
  ['Merkle tree দিয়ে CT কী প্রমাণ করে, কী করে না?', 'Inclusion: certificate-টা log-এ আছে। Consistency: নতুন log পুরনোটারই বাড়তি, কিছু বদলায়নি। প্রমাণ করে না যে certificate-টা সৎ, বা সবাই একই মাথা দেখছে; তার জন্য monitor ও একাধিক log।'],
  ['AD CS template কখন বিপজ্জনক?', 'যখন সাধারণ user চাইতে পারে, নিজে SAN দিতে পারে, client auth আছে, আর অনুমোদন নেই। যেকোনো একটা ভাঙুন, 4886/4887 নজর দিন, CA-কে Tier 0 ধরুন, পাওয়া certificate revoke করুন।'],
  ['আমাদের CA ২৪ ঘণ্টার মধ্যে সব certificate বাতিল করবে। কী করবেন?', 'তালিকা থেকে আক্রান্তগুলো, গুরুত্ব ধরে ভাগ, ACME দিয়ে জোর করে নবায়ন jitter-সহ, হাতে করা ও pin করাগুলো আলাদা দল, বিকল্প CA, বাইরে থেকে যাচাই। পরে মহড়া ও ARI।']
]});

HB.more('endpoint-mobile', { body: `
<h2>TPM: যন্ত্র কীভাবে প্রমাণ করে সে বদলায়নি</h2>
<p>Laptop-এ একটা ছোট chip আছে, <b>TPM</b>। চালুর সময় প্রতিটা ধাপ পরের ধাপের hash TPM-কে দেয়। TPM সেটা রেজিস্টারে (PCR) “যোগ” করে এমনভাবে, যে পেছনে ফেরা যায় না:</p>
${code('python', R`
import hashlib
H = lambda b: hashlib.sha256(b).digest()
def boot(parts):
    pcr = bytes(32)                                      # বিদ্যুৎ চাপলে শূন্য
    for p in parts: pcr = H(pcr + H(p))                  # extend: পুরনো মানের ওপরেই নতুন
    return pcr.hex()[:16]
good = [b"firmware 1.4", b"bootloader", b"kernel 6.8"]
want = boot(good); print("ভালো boot:", want)
print("bootloader বদল:", boot([good[0], b"bootloader+evil", good[2]]) == want)
print("ক্রম বদল:", boot([good[1], good[0], good[2]]) == want)
print("পরে ঠিক হওয়ার ভান:", boot([b"evil"] + good) == want)
print("firmware update:", boot([b"firmware 1.5", *good[1:]]) == want)`, R`
ভালো boot: fcbe304213926e48
bootloader বদল: False
ক্রম বদল: False
পরে ঠিক হওয়ার ভান: False
firmware update: False`)}
<ul><li><b>Seal:</b> BitLocker-এর key TPM-এ এভাবে রাখা যে PCR ঠিক থাকলে তবেই বেরোয়। Disk খুলে অন্য যন্ত্রে লাগালে বেরোয় না।</li><li><b>Attestation:</b> TPM সই করে PCR-গুলো server-কে পাঠায়। এখন “আমি পরিষ্কার boot হয়েছি” কথাটা মুখের কথা নয়।</li><li><b>শেষ লাইনটাই helpdesk-এর ফোন:</b> firmware update-এও মান বদলায়, তাই BitLocker recovery key চায়। Update-এর আগে suspend, আর recovery key জমা আছে কি না যাচাই।</li></ul>
${warn('TPM-only যথেষ্ট সবসময় নয়', 'PIN ছাড়া BitLocker-এ যন্ত্র চালু হলেই key নিজে নিজে RAM-এ আসে। চুরি যাওয়া laptop-এ সেটা বের করার বাস্তব আক্রমণ আছে। সাধারণ কর্মীর জন্য TPM-only মেনে নেওয়া যায়; admin, ভ্রমণকারী আর সংবেদনশীল দলের জন্য <b>TPM + PIN</b>, আর sleep-এর বদলে hibernate।')}
<h2>Patch ring কত বড় হলে bug ধরা পড়ে?</h2>
<p>একটা update ২% যন্ত্রে ভাঙে (যেমন শুধু এক ধরনের printer driver থাকলে)। ১০টা যন্ত্রের ring কি যথেষ্ট?</p>
${code('python', R`
def seen(n, p): return 1 - (1 - p) ** n
for n in (10, 50, 150, 200): print(f"ring {n:>3}: ২% সমস্যা ধরা পড়ার সম্ভাবনা {seen(n, .02):.0%}, ০.২% সমস্যা {seen(n, .002):.0%}")`, R`
ring  10: ২% সমস্যা ধরা পড়ার সম্ভাবনা 18%, ০.২% সমস্যা 2%
ring  50: ২% সমস্যা ধরা পড়ার সম্ভাবনা 64%, ০.২% সমস্যা 10%
ring 150: ২% সমস্যা ধরা পড়ার সম্ভাবনা 95%, ০.২% সমস্যা 26%
ring 200: ২% সমস্যা ধরা পড়ার সম্ভাবনা 98%, ০.২% সমস্যা 33%`)}
<p>“IT-র ১০ জনে চলেছে” মানে প্রায় কিছুই না। আর সংখ্যার চেয়েও জরুরি <b>বৈচিত্র্য</b>: প্রতিটা model, দল, দেশ আর অদ্ভুত software থেকে অন্তত একটা। IT-র যন্ত্র সবার চেয়ে আলাদা, তাই IT সবচেয়ে খারাপ নমুনা।</p>
<h3>থামানোর নিয়ম আগে লিখুন</h3>
${tbl(['সংকেত', 'থামাও যদি', 'উৎস'], [['Boot হয়নি', 'update-এর ২ ঘণ্টায় ১%-এর বেশি যন্ত্র চুপ', 'EDR/MDM-এর শেষ দেখা'], ['App crash', 'আগের সপ্তাহের দ্বিগুণ', 'Crash telemetry'], ['Helpdesk', 'একই শব্দের ৫টা ticket', 'Ticket system']])}
<p>“যন্ত্র চুপ” সংকেতটা ভাবুন: সবচেয়ে খারাপ ভাঙনে যন্ত্র কোনো error পাঠায় না, শুধু <b>হারিয়ে যায়</b>। তাই error নয়, অনুপস্থিতি মাপুন।</p>
<h2>App নিয়ন্ত্রণ: তালিকা করে নিষেধ, নাকি তালিকা করে অনুমতি?</h2>
<p>খারাপের তালিকা শেষ হয় না। ভালোর তালিকা শেষ হয়, কিন্তু কষ্ট। বাস্তব পথ:</p>
${flow([['Audit mode', '৪-৬ সপ্তাহ শুধু লেখা', 'info'], ['প্রকাশক ধরে', 'সই করা Microsoft, Adobe, …', 'good'], ['Managed installer', 'MDM যা বসায় তা বিশ্বস্ত', 'good'], ['বাকিটা দেখা', 'কে চালায়, কেন', 'warn'], ['Enforce', 'প্রথমে kiosk, finance; শেষে developer', 'bad']])}
<p>User যেখানে লিখতে পারে (<code>Downloads</code>, <code>AppData</code>, <code>Temp</code>) সেখান থেকে চালানো বন্ধ করাই একা বহু trojan থামায়। Path ধরে অনুমতি দিলে দেখুন ওই folder-এ সাধারণ user লিখতে পারে কি না; পারলে নিয়মটা শূন্য।</p>
<h2>Mac-এ তদন্তের প্রথম দশ মিনিট</h2>
${code('bash: macOS', R`
# কে নিজে নিজে চালু হয়?
ls -la ~/Library/LaunchAgents /Library/LaunchAgents /Library/LaunchDaemons
sudo sfltool dumpbtm | less                              # Background item-এর তালিকা (macOS 13+)

# এই file কোথা থেকে এলো, কে সই করেছে?
xattr -l ~/Downloads/App.dmg                             # com.apple.quarantine
codesign -dv --verbose=4 /Applications/App.app 2>&1 | grep -E "Authority|TeamIdentifier"
spctl -a -vv /Applications/App.app

# গত এক ঘণ্টায় Gatekeeper কী বলেছে?
log show --last 1h --predicate 'subsystem == "com.apple.syspolicy"' --style compact`)}
<p>Download করা file-এ <b>quarantine</b> চিহ্ন না থাকাটাও একটা সূত্র: browser চিহ্ন দেয়, <code>curl</code> দেয় না। “এই command-টা Terminal-এ paste করুন” ধরনের ফাঁদ ঠিক এ জন্যই <code>curl</code> ব্যবহার করে।</p>
<h2>Phone থেকে server: “আমি আসল app” কীভাবে বলবে?</h2>
<p><b>Play Integrity</b> (Android) আর <b>App Attest</b> (iOS) দিয়ে server জানতে পারে অনুরোধটা আসল, অবিকৃত app আর মোটামুটি সুস্থ যন্ত্র থেকে। ব্যবহারের নিয়ম:</p>
<ol><li>প্রতিবার server-এর দেওয়া <b>নতুন nonce</b>, অনুরোধের সাথে বাঁধা; নইলে পুরনো উত্তর আবার চালানো যায়।</li><li>যাচাই server-এ, app-এ নয়।</li><li>ফলটা <b>ঝুঁকির একটা নম্বর</b>, হ্যাঁ/না নয়। পুরনো বা সস্তা phone-এর সৎ মানুষ আটকে যায়। টাকা পাঠানোর সীমা কমান, app বন্ধ নয়।</li></ol>
<h2>Jailbreak ধরার দৌড় জেতা যায় না, কিন্তু</h2>
<p>যন্ত্র যার হাতে, শেষ কথা তার। তবু data-র দাম কমানো যায়: key hardware-এ (Secure Enclave/StrongBox) আর “biometric না দিলে ব্যবহার নয়” শর্তে, cache-এ কম data, ছোট মেয়াদের token, আর server-এ অস্বাভাবিক আচরণ দেখা।</p>
${lab('মাপা ও প্রমাণ', `<ol><li>PCR-এর কোডে সঠিক মানের একটা <b>তালিকা</b> রাখুন, যাতে firmware 1.5-ও চলে। তালিকায় কে যোগ করতে পারবে?</li><li>আপনার অফিসে ৮০০ যন্ত্র, ৬টা model। ring ১-এ কয়টা, কোনগুলো? ৯০% সম্ভাবনায় ৩% সমস্যা ধরতে কত লাগে?</li><li>Linux থাকলে <code>sudo tpm2_pcrread sha256:0,4,7</code> দেখুন, kernel update-এর পরে আবার।</li><li>নিজের Mac বা Windows-এ নিজে নিজে চালু হয় এমন সবকিছুর তালিকা করুন। তিনটা অদরকারি সরান।</li></ol>`)}`,
iv: [
  ['Measured boot আর Secure Boot-এর পার্থক্য?', 'Secure Boot সই না মিললে চলতে দেয় না। Measured boot কিছু আটকায় না, যা চলেছে তার hash TPM-এ লেখে, পরে প্রমাণ বা key খোলার শর্ত হয়। দুটো একসাথে সবচেয়ে ভালো।'],
  ['Patch ring-এর আকার কীভাবে ঠিক করবেন?', 'কত বিরল সমস্যা ধরতে চাই তা থেকে: 1-(1-p)^n। সাথে hardware, দল ও software-এর বৈচিত্র্য, থামানোর মাপা শর্ত, আর চুপ হয়ে যাওয়া যন্ত্রের নজর।'],
  ['App allowlisting চালু করতে গিয়ে বিদ্রোহ এড়াবেন কীভাবে?', 'লম্বা audit mode, প্রকাশক ও managed installer ধরে নিয়ম, সহজ অনুরোধের পথ ঘণ্টায় উত্তরসহ, স্থির দল আগে, developer-দের আলাদা নীতি বা VM, আর কী আটকাল তার সাপ্তাহিক পর্যালোচনা।']
]});
})();
