(() => { const R = String.raw;

HB.more('linux', { body: `
<h2>Kernel-এর জানালা: system call</h2>
<p>একটা program নিজে disk, network বা অন্য process ছুঁতে পারে না। প্রতিবার kernel-কে <b>অনুরোধ</b> করতে হয়। এই অনুরোধই system call। ৫ লাইনের হোক বা ৫ লাখ লাইনের, program যা-ই করুক, এই জানালা দিয়েই করে। তাই security-র প্রায় সব হাতিয়ার এখানে বসে।</p>
${code('bash', R`
strace -e trace=openat,read,write cat /etc/hostname 2>&1 >/dev/null | tail -4`, R`
read(3, "lab-pc\n", 131072)             = 7
write(1, "lab-pc\n", 7)                 = 7
read(3, "", 131072)                     = 0
+++ exited with 0 +++`)}
${flow([['Program', 'open("/etc/shadow")'], ['Seccomp', 'এই call আদৌ অনুমোদিত?', 'warn'], ['DAC', 'Permission বা capability', 'warn'], ['LSM', 'AppArmor / SELinux', 'warn'], ['কাজ হলো', 'auditd আর eBPF এখানে দেখে', 'good']])}
<p>কোনো স্তর “না” বললে সেখানেই শেষ। আর auditd, Falco, EDR, সবাই এই একই পথের পাশে দাঁড়িয়ে দেখে। পার্থক্য <b>কোথায়</b> দাঁড়িয়ে আর কত দামে:</p>
${tbl(['দেখার উপায়', 'ভালো দিক', 'সীমা'], [
  ['<code>strace</code>', 'একটা program-এর সব কথা', 'অনেক ধীর করে; শুধু debug-এ'],
  ['auditd', 'সব distro-তে আছে, audit-এ গ্রহণযোগ্য, <code>auid</code>', 'বেশি rule দিলে ধীর, এক event কয়েক লাইনে ভাঙা'],
  ['eBPF (Falco, Tetragon, EDR)', 'দ্রুত, container চেনে, Tetragon থামাতেও পারে', 'নতুন kernel লাগে; root attacker সেটাও বন্ধ করার চেষ্টা করবে'],
  ['<code>/proc</code> পড়া', 'কিছু install লাগে না', 'শুধু এই মুহূর্তের ছবি; যা শেষ হয়েছে দেখা যায় না']
])}
<h2>Root মানে একটা জিনিস নয়, ৪১টা</h2>
<p>পুরনো Linux-এ root সব পারত, বাকিরা কিছু না। এখন root-এর ক্ষমতা টুকরো করা, প্রতিটার নাম <b>capability</b>। Web server-এর port 443 খুলতে পুরো root লাগে না, লাগে শুধু <code>CAP_NET_BIND_SERVICE</code>।</p>
${tbl(['Capability', 'যা পারে', 'কেন সাবধান'], [
  ['<code>CAP_SYS_ADMIN</code>', 'Mount সহ শত রকম কাজ', 'প্রায় পুরো root; কাউকে দেবেন না'],
  ['<code>CAP_DAC_OVERRIDE</code>', 'File permission না মেনে লেখা', '<code>/etc/shadow</code>-ও'],
  ['<code>CAP_SYS_PTRACE</code>', 'অন্য process-এর ভেতর দেখা', 'Memory থেকে secret'],
  ['<code>CAP_SYS_MODULE</code>', 'Kernel module বসানো', 'Kernel নিজেই বদলানো যায়'],
  ['<code>CAP_NET_RAW</code>', 'নিজের হাতে packet বানানো', 'ping-এ লাগে, বাকি app-এ প্রায় কখনো না']
])}
${code('bash', R`
getcap -r / 2>/dev/null                        # SUID-এর মতোই, কিন্তু সবাই দেখতে ভোলে
grep CapEff /proc/self/status                  # এই shell-এর ক্ষমতা, hex-এ
capsh --decode=00000000a80425fb                # hex থেকে নাম`)}
<p>SUID খোঁজার সময় <code>getcap</code> ভুলবেন না। <code>python3</code>-এ <code>cap_setuid</code> বসানো থাকলে সেটা SUID root-এর সমান বিপদ, অথচ <code>find -perm -4000</code> কিছুই দেখাবে না।</p>
<h2>/proc দিয়ে অদ্ভুত process খোঁজা</h2>
<p>একটা program চালু হওয়ার পরে তার file মুছে ফেললেও সে চলতে থাকে। Kernel file-টার data ধরে রাখে, যতক্ষণ process বেঁচে আছে। <code>labs/proc_triage.py</code> একটা নিরীহ <code>sleep</code>-কে <code>/tmp</code>-তে কপি করে চালায়, তারপর file মুছে দেখায়:</p>
${code('bash', 'python3 proc_triage.py --demo', R`
updater -> program-টা disk থেকে মোছা; সবাই লিখতে পারে এমন folder থেকে চলছে
/proc থেকে উদ্ধার করা কপি আসলটার সমান: True`)}
<p>দ্বিতীয় লাইনটা তদন্তে সোনা: <code>cp /proc/PID/exe /mnt/evidence/</code> দিলে মোছা program ফেরত আসে। কিন্তু process মেরে ফেললে বা server restart দিলে <b>চিরতরে শেষ</b>। তাই আগে কপি, পরে kill।</p>
${tbl(['চিহ্ন', 'সন্দেহ কেন', 'নিরীহ কারণ'], [
  ['<code>exe</code>-র শেষে <code>(deleted)</code>', 'নিজেকে লুকাচ্ছে', 'Package update হয়েছে, service restart হয়নি'],
  ['<code>/tmp</code>, <code>/dev/shm</code> থেকে চলছে', 'সেখানে সবাই লিখতে পারে', 'কিছু installer, build tool'],
  ['<code>exe</code> = <code>/memfd:…</code>', 'Disk-এ কখনো ছিলই না', 'কিছু container runtime, browser'],
  ['নাম <code>[kworker/…]</code>, কিন্তু <code>exe</code> আছে', 'আসল kernel thread-এর <code>exe</code> থাকে না', 'প্রায় নেই: সাথে সাথে দেখুন']
])}
<h2>“এই file কি আসল?”: package manager-কে জিজ্ঞেস করুন</h2>
${code('bash', R`
dpkg -S /usr/bin/ssh                 # কোন package-এর? উত্তর না এলে: কে বসাল?
sudo debsums -c                      # Debian/Ubuntu: বদলে যাওয়া file (debsums package লাগে)
rpm -Va | grep '^..5'                # RHEL: 5 মানে hash মেলে না
find /usr/bin /usr/sbin -type f | xargs dpkg -S 2>&1 >/dev/null | grep "no path"   # মালিকহীন program`)}
<p>সীমাটা জানুন: server-এ যে root পেয়েছে, সে hash-এর তালিকাও বদলাতে পারে। গুরুতর ঘটনায় disk-এর কপি অন্য পরিষ্কার যন্ত্রে নিয়ে মেলান।</p>
<h2>SSH key থেকে SSH certificate</h2>
<p>৫০ জন engineer, ৩০০ server। <code>authorized_keys</code> মানে ১৫,০০০ জোড়া, আর কেউ চাকরি ছাড়লে কোথায় কোথায় তার key রইল, কেউ জানে না। সমাধান: server-রা key নয়, একটা <b>CA</b>-কে বিশ্বাস করবে।</p>
${code('bash', R`
ssh-keygen -s user_ca -I rina@demo -n deploy -V +8h -z 42 rina.pub     # CA সই করল
ssh-keygen -L -f rina-cert.pub`, R`
        Type: ssh-ed25519-cert-v01@openssh.com user certificate
        Key ID: "rina@demo"
        Serial: 42
        Valid: from 2027-01-01T22:48:00 to 2027-01-02T06:49:23
        Principals: 
                deploy`)}
<ul><li>Server-এ একটাই লাইন: <code>TrustedUserCAKeys /etc/ssh/user_ca.pub</code></li><li><b>৮ ঘণ্টা পরে নিজেই মরে যায়।</b> চাকরি ছাড়লে খুঁজে খুঁজে মোছার কিছু নেই।</li><li>Log-এ <code>deploy</code> নয়, <code>rina@demo serial 42</code> দেখা যায়।</li><li>দাম: CA-র private key এখন সবচেয়ে দামি জিনিস। HSM বা Vault-এ রাখুন, SSO + MFA-র পেছনে।</li></ul>
<h2>Log-এর বিশ্বাসযোগ্যতা</h2>
<p>Root পাওয়া attacker-এর প্রথম কাজগুলোর একটা log মোছা। যন্ত্রের ভেতরের কোনো log-ই তাই শেষ প্রমাণ নয়। <code>auid</code> (যে মানুষ প্রথমে login করেছিল) <code>sudo</code> বা <code>su</code>-র পরেও বদলায় না, তাই “root করেছে” লেখা থাকলেও আসল মানুষ চেনা যায়। সেটা রক্ষা করুন: event সাথে সাথে বাইরে পাঠান, আর <code>-e 2</code> দিয়ে audit rule তালা দিন, যাতে reboot ছাড়া বদলানো না যায়।</p>
${lab('Kernel-এর চোখে দেখুন', `<ol><li><code>strace -c ls</code> চালান। কোন system call সবচেয়ে বেশি? আন্দাজ আগে লিখুন।</li><li><code>proc_triage.py --demo</code>, তারপর <code>sudo python3 proc_triage.py</code> নিজের যন্ত্রে। কিছু পেলে প্রমাণ করুন নিরীহ কি না।</li><li><code>getcap -r / 2>/dev/null</code>। প্রতিটার কেন লাগে এক বাক্যে লিখুন।</li><li>VM-এ SSH CA বানিয়ে ৫ মিনিটের certificate দিয়ে login করুন। ৬ মিনিটে আবার চেষ্টা করলে server-এর log কী বলে?</li></ol>`)}`,
iv: [
  ['একটা process-এর program file মুছে ফেলা হয়েছে। উদ্ধার সম্ভব?', 'হ্যাঁ, process বেঁচে থাকলে: /proc/PID/exe থেকে কপি, সাথে cmdline, environ, fd, maps। Kill বা reboot করলে হারায়, তাই আগে সংগ্রহ।'],
  ['Linux capability কী? একটা বিপজ্জনক উদাহরণ?', 'Root-এর ক্ষমতা টুকরো করা। CAP_SYS_ADMIN প্রায় root; cap_setuid বসানো interpreter SUID root-এর মতো। getcap দিয়ে খোঁজা, service-এ CapabilityBoundingSet।'],
  ['৩০০ server-এ SSH access কীভাবে সামলাবেন?', 'SSH certificate: SSO + MFA-র পরে ছোট মেয়াদের সই, principal দিয়ে ভূমিকা, TrustedUserCAKeys; বা identity-aware proxy/Session Manager। CA key HSM-এ, session log, আর break-glass পথ।']
]});

HB.more('windows', { body: `
<h2>“Access denied” আসলে কীভাবে ঠিক হয়</h2>
<p>Login করলে Windows আপনাকে একটা <b>token</b> দেয়: আপনি কে (SID), কোন কোন group-এ, কী কী privilege, আর কতটা বিশ্বস্ত (integrity level)। প্রতিটা file, registry key, process-এর গায়ে থাকে একটা তালিকা, <b>DACL</b>। দুটো মিলিয়ে সিদ্ধান্ত।</p>
${graph({ h: 250, nodes: { t: [110, 60, 'Token\nSID, group, level', 'info'], o: [110, 190, 'File\nDACL, label', 'info'], i: [330, 125, 'Integrity\nযথেষ্ট?', 'warn', 'diamond'], a: [530, 125, 'ACE ধরে ধরে\nওপর থেকে নিচে', 'warn'], y: [650, 45, 'হ্যাঁ', 'good', 'round'], n: [650, 205, 'না', 'bad', 'round'] }, edges: [['t', 'i', ''], ['o', 'i', ''], ['i', 'a', ''], ['a', 'y', '', 'good'], ['a', 'n', '', 'bad']], cap: 'প্রথম যে ACE চাওয়া অধিকারের কোনোটায় deny দেয়, সেখানেই শেষ' })}
<p><code>labs/access_check.py</code> এই নিয়মগুলো ছোট করে চালায়:</p>
${code('bash', 'python3 access_check.py', R`
হ্যাঁ  salma পড়ে               ACE 3: Users পর্যন্ত এসে সব মিলল
না     salma লেখে               কোনো ACE বাকিটা দেয়নি: write
না     karim লেখে, সাধারণ       কোনো ACE বাকিটা দেয়নি: write
হ্যাঁ  karim লেখে, elevated     ACE 2: Administrators পর্যন্ত এসে সব মিলল
না     খালি DACL                কোনো ACE বাকিটা দেয়নি: read
হ্যাঁ  NULL DACL                DACL-ই নেই (NULL): সবাই সব পারে!
না     deny আগে                 ACE 1: salma deny
হ্যাঁ  deny পরে (ভুল ক্রম)      ACE 1: Users পর্যন্ত এসে সব মিলল`)}
<p>তিনটা জিনিস এখানে লুকিয়ে আছে, যেগুলো বেশির ভাগ admin-ও জানেন না:</p>
<ol><li><b>Karim admin, তবু পারল না।</b> UAC তাকে দুটো token দেয়; সাধারণটায় Administrators group শুধু “না” বলার জন্য গোনা হয়।</li><li><b>খালি DACL আর NULL DACL উল্টো জিনিস।</b> খালি মানে কেউ পারে না, NULL মানে সবাই সব পারে। Code-এ <code>NULL</code> পাঠানো একটা পুরনো, চেনা দুর্বলতা।</li><li><b>“Deny সবসময় জেতে” পুরো সত্যি নয়।</b> ক্রমই নিয়ম। Windows-এর নিজের tool deny আগে বসায়, কিন্তু script দিয়ে ভুল ক্রমে বসানো যায়।</li></ol>
${code('powershell: আসল যন্ত্রে', R`
whoami /groups                                             # "Group used for deny only" খুঁজুন
whoami /priv
(Get-Acl C:\Shares\Customers).Sddl
icacls C:\Shares\Customers /findsid *S-1-1-0 /t            # Everyone কোথায় কোথায় আছে`)}
<p>Microsoft নিজেই বলে UAC একটা <b>security boundary নয়</b>, সুবিধা মাত্র। আসল দেয়াল: রোজকার কাজে আলাদা, সাধারণ account।</p>
<h2>Login-এর ধরন: credential কোথায় পড়ে থাকে?</h2>
<p>Event 4624-এর <code>LogonType</code> শুধু তথ্য নয়, এটা বলে দেয় ওই যন্ত্রের memory-তে কী রয়ে গেল। যন্ত্রটা পরে আক্রান্ত হলে সেটাই হারাবেন।</p>
${tbl(['Type', 'মানে', 'Credential রয়ে যায়?', 'Admin-এর জন্য নিয়ম'], [
  ['2', 'সামনে বসে', 'হ্যাঁ', 'Domain Admin কখনো PC-তে নয়'],
  ['3', 'Network (share, WinRM)', 'সাধারণত না', 'দূর থেকে কাজের ভালো উপায়'],
  ['4, 5', 'Task, service', 'হ্যাঁ, disk-এও', 'gMSA ব্যবহার করুন'],
  ['8', 'Network, খোলা password', 'হ্যাঁ', 'IIS Basic auth খুঁজে বন্ধ করুন'],
  ['9', '<code>runas /netonly</code>', 'হ্যাঁ', 'কম দেখা যায়; কে করছে জানুন'],
  ['10', 'RDP', 'হ্যাঁ', 'Remote Credential Guard দিয়ে']
])}
<p>রক্ষা তিন স্তরে: <b>Credential Guard</b> (hash আলাদা virtual জায়গায়; নতুন enterprise Windows-এ অনেক ক্ষেত্রে default চালু), <b>Protected Users</b> group (NTLM আর পুরনো encryption বন্ধ), আর <b>tiering</b> (উঁচু account নিচু যন্ত্রে ঢোকেই না)। শেষেরটা সবচেয়ে শক্ত, আর বিনামূল্যে।</p>
<h2>ব্যর্থ login-এর ভেতরের code</h2>
${tbl(['4625 SubStatus', 'মানে', 'অনেকগুলো একসাথে হলে'], [
  ['<code>0xC000006A</code>', 'User ঠিক, password ভুল', 'Brute force বা পুরনো জমা password'],
  ['<code>0xC0000064</code>', 'এমন user-ই নেই', 'কেউ নাম আন্দাজ করছে'],
  ['<code>0xC0000234</code>', 'Locked', 'Spraying, বা ভুলে যাওয়া service'],
  ['<code>0xC0000072</code>', 'Disabled account', '<b>চাকরি ছাড়া মানুষের account কেউ চেষ্টা করছে</b>'],
  ['<code>0xC0000071</code>', 'Password-এর মেয়াদ শেষ', 'সাধারণত নিরীহ']
])}
<p>Kerberos-এ একই তথ্য DC-র 4771 আর 4768-এ: <code>0x18</code> ভুল password, <code>0x6</code> user নেই, <code>0x12</code> account বন্ধ বা locked, <code>0x25</code> ঘড়ি মেলে না (এটা আক্রমণ নয়, NTP ঠিক করুন)।</p>
<h2>LogonId: সব event জোড়ার সুতো</h2>
<p>4624-এ একটা <code>TargetLogonId</code> থাকে। ওই session-এর সব কাজে (4688, 4663, 4672, 4634) একই নম্বর। এটা দিয়ে “কে ঢুকল” থেকে “ঢুকে কী কী করল” পাওয়া যায়:</p>
${code('powershell: এক session-এর পুরো গল্প', R`
$id = '0x3e7a91'                                          # সন্দেহজনক 4624 থেকে
Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624,4672,4688,4663,4634; StartTime=(Get-Date).AddHours(-12)} |
  ForEach-Object {
    $x = [xml]$_.ToXml(); $d = @{}; $x.Event.EventData.Data | ForEach-Object { $d[$_.Name] = $_.'#text' }
    if ($id -in $d.TargetLogonId, $d.SubjectLogonId) {
      [pscustomobject]@{ Time = $_.TimeCreated; Id = $_.Id; What = $d.NewProcessName + $d.ObjectName; From = $d.IpAddress }
    }
  } | Sort-Object Time | Format-Table -AutoSize`)}
<p>সাবধান: নম্বরটা শুধু <b>ওই যন্ত্রে, ওই boot-এ</b> অনন্য। দুই যন্ত্রের LogonId মেলাবেন না, আর <code>0x3e7</code> সবসময় SYSTEM।</p>
<h2>Event কোথা থেকে আসে, কোথায় যায়</h2>
${flow([['ETW', 'Kernel আর app-এর হাজারো উৎস', 'info'], ['Event Log', 'তার ছোট একটা অংশ', 'info'], ['WEF / agent', 'সাথে সাথে বাইরে', 'good'], ['SIEM', 'খোঁজা ও জোড়া'], ['EDR', 'ETW + kernel callback, সরাসরি', 'warn']])}
<p>EDR কেন Event Log-এর চেয়ে বেশি দেখে? কারণ সে লেখা খাতা পড়ে না, সরাসরি উৎসে বসে। কিন্তু Event Log বিনামূল্যে, আর <b>Windows Event Forwarding</b> দিয়ে agent ছাড়াই সব PC থেকে আনা যায়। শুধু দরকারিগুলো আনুন:</p>
${code('xml: WEF subscription-এর query', R`
<QueryList>
  <Query Id="0" Path="Security">
    <Select Path="Security">*[System[(EventID=1102 or EventID=4720 or EventID=4728 or EventID=4732)]]</Select>
    <Select Path="Security">*[System[(EventID=4624)]] and *[EventData[Data[@Name='LogonType']='10']]</Select>
    <Select Path="Microsoft-Windows-PowerShell/Operational">*[System[(EventID=4104)]]</Select>
  </Query>
</QueryList>`)}
${lab('Access check নিজের হাতে', `<ol><li><code>access_check.py</code>-এ একটা case যোগ করুন: salma দুটো group-এ, একটায় allow, একটায় deny, allow আগে। আন্দাজ করুন, তারপর চালান।</li><li>Browser-এর মতো <code>low</code> level-এর একটা token বানান। পড়তে পারে, লিখতে পারে না কেন?</li><li>Windows VM-এ <code>whoami /groups</code> দুবার: সাধারণ আর elevated। ঠিক কোন লাইনগুলো বদলাল?</li><li>নিজের VM-এ ৫টা ভুল login করুন: ভুল password, নেই এমন user, disabled user। SubStatus মিলিয়ে দেখুন।</li></ol>`)}`,
iv: [
  ['একজন user admin group-এ, তবু file লিখতে পারছে না। কেন হতে পারে?', 'UAC-র filtered token (admin SID deny-only), আগে থাকা deny ACE, integrity label, বা share আর NTFS permission-এর মধ্যে কড়াটা। whoami /groups আর effective access দিয়ে যাচাই।'],
  ['LogonType 3 আর 10-এর security পার্থক্য?', 'দুটোই দূর থেকে। 3-এ সাধারণত credential ওই যন্ত্রে থাকে না; 10 (RDP)-এ থাকে, তাই আক্রান্ত যন্ত্রে admin-এর RDP বিপজ্জনক। Remote Credential Guard, tiering।'],
  ['4625-এ 0xC0000072 অনেকগুলো। কী ভাববেন?', 'Disabled account-এ চেষ্টা: সাবেক কর্মীর চুরি হওয়া তালিকা, বা ভুলে যাওয়া service/task। উৎস IP, কোন কোন account, আর একই উৎসের সফল login দেখব।']
]});

HB.more('packets', { body: `
<h2>Encrypted traffic-এ কী কী তবু দেখা যায়</h2>
<p>HTTPS খুলে পড়া যায় না। কিন্তু চিঠির খাম দেখা যায়, আর খামটা অনেক কথা বলে। TLS-এর প্রথম message, <b>ClientHello</b>, যায় খোলা লেখায়। <code>labs/tls_hello.py</code> একটা আসল ClientHello বানিয়ে byte ধরে ধরে পড়ে:</p>
${code('bash', 'python3 tls_hello.py', R`
SNI    shop.example   (খোলা লেখা!)
ALPN   ['h2', 'http/1.1']
TLS    1.3   cipher 31  extension 12
t13d3112h2_e8f1e7e78f70_d41ae481755e  shop.example
t13d3112h2_e8f1e7e78f70_d41ae481755e  অন্য site
t13d311100_e8f1e7e78f70_d41ae481755e  ALPN ছাড়া
t13d0412h2_16476d049b0b_7f28efdaea70  শুধু TLS 1.3`)}
<h3>JA4: program-এর উচ্চারণ</h3>
<p>প্রতিটা TLS library নিজের মতো করে cipher আর extension-এর তালিকা পাঠায়। মানুষের উচ্চারণের মতো। JA4 সেই উচ্চারণের ছোট নাম:</p>
${tbl(['অংশ', 'মানে'], [
  ['<code>t13</code>', 'TCP, TLS 1.3'],
  ['<code>d</code>', 'SNI আছে (domain); <code>i</code> মানে নেই'],
  ['<code>31</code> <code>12</code>', '৩১টা cipher, ১২টা extension'],
  ['<code>h2</code>', 'প্রথম ALPN'],
  ['<code>e8f1e7e78f70</code>', 'সাজানো cipher-এর hash'],
  ['<code>d41ae481755e</code>', 'সাজানো extension (SNI, ALPN বাদে) আর signature algorithm-এর hash']
])}
<p>দেখুন, site বদলালেও নাম একই। তাই প্রশ্ন করা যায়: “User-Agent বলছে Chrome, কিন্তু JA4 বলছে Python। কে মিথ্যা বলছে?” বা “এই JA4 পুরো অফিসে শুধু একটা PC থেকে আসে, কেন?”</p>
${warn('JA4 একটা সূত্র, প্রমাণ নয়', 'একই library ব্যবহার করা হাজারটা ভালো program-এর JA4 এক। আবার library-র update-এ বদলে যায়, আর ইচ্ছা করেও বদলানো যায়। একা JA4 দেখে block করবেন না; বিরলতা, গন্তব্য আর process-এর সাথে মেলান। আর Encrypted Client Hello (ECH) ছড়ালে বাইরের SNI-ও আসল site দেখাবে না।')}
<h2>সংযোগ কেন হলো না: flag পড়ে রোগ ধরা</h2>
${tbl(['যা দেখছেন', 'মানে', 'কোথায় খুঁজবেন'], [
  ['SYN, SYN, SYN… উত্তর নেই', 'মাঝে কেউ ফেলে দিচ্ছে, বা যন্ত্রটাই নেই', 'Firewall drop, route, security group'],
  ['SYN → RST', 'যন্ত্র আছে, ওই port-এ কেউ শুনছে না', 'Service বন্ধ, বা firewall reject'],
  ['SYN → SYN-ACK → আবার SYN-ACK', 'শেষ ACK পৌঁছায় না', 'দুই পথে আলাদা route'],
  ['Handshake ঠিক, ছোট কাজ চলে, বড়টা ঝুলে থাকে', 'MTU: বড় packet হারাচ্ছে', 'VPN; ICMP “too big” আটকানো'],
  ['ClientHello → সাথে সাথে RST', 'SNI দেখে কেউ কাটছে, বা TLS version মেলে না', 'Proxy, NGFW'],
  ['Window 0', 'গ্রহীতা আর নিতে পারছে না', 'Network নয়, app ধীর'],
  ['অনেক retransmission', 'Packet হারাচ্ছে', 'তার, Wi-Fi, ভরা link']
])}
<p>“Firewall আটকাচ্ছে” আর “app নষ্ট”, এই তর্ক capture এক মিনিটে শেষ করে। দুই দিকেই একসাথে ধরুন: এ পাশে বেরিয়েছে, ও পাশে পৌঁছায়নি, মানে মাঝখানে।</p>
<h2>tcpdump-এর filter এত দ্রুত কেন</h2>
<p>আপনার লেখা filter একটা ছোট program হয়ে <b>kernel-এর ভেতরে</b> চলে। যে packet লাগবে না, সেটা আপনার program পর্যন্ত আসেই না:</p>
${code('bash', "tcpdump -y EN10MB -d 'tcp dst port 443'", R`
(000) ldh      [12]                          <- ethernet-এর ধরন
(001) jeq      #0x86dd          jt 2	jf 6    <- IPv6?
(002) ldb      [20]
(003) jeq      #0x6             jt 4	jf 15
(004) ldh      [56]
(005) jeq      #0x1bb           jt 14	jf 15
(006) jeq      #0x800           jt 7	jf 15   <- IPv4?
(007) ldb      [23]
(008) jeq      #0x6             jt 9	jf 15   <- TCP?
(009) ldh      [20]
(010) jset     #0x1fff          jt 15	jf 11  <- fragment হলে বাদ!
(011) ldxb     4*([14]&0xf)
(012) ldh      [x + 16]
(013) jeq      #0x1bb           jt 14	jf 15   <- 443?
(014) ret      #262144                       <- রাখো
(015) ret      #0                            <- ফেলো`)}
<p>(তীরের পরের লেখাগুলো আমার।) ১০ নম্বর লাইনটা দেখুন: packet টুকরো হয়ে এলে প্রথমটা ছাড়া বাকিগুলোয় port লেখা থাকে না, তাই filter সেগুলো <b>চুপচাপ ফেলে দেয়</b>। সন্দেহজনক fragment খুঁজলে আলাদা filter: <code>ip[6:2] &amp; 0x3fff != 0</code>। আর VLAN থাকলে <code>vlan and tcp port 443</code>, নইলে byte-এর জায়গাই সরে যায়।</p>
<h2>Packet মিথ্যা দেখায় কখন</h2>
<ul><li><b>“Checksum incorrect”</b> নিজের যন্ত্র থেকে বেরোনো packet-এ: সাধারণত network card পরে বসায় (offload)। আক্রমণ নয়।</li><li><b>১৫০০-র চেয়ে বড় packet:</b> Kernel বা card কয়েকটা জুড়ে দেখাচ্ছে (GRO/TSO)। তারে এমন যায়নি।</li><li><b>“packets dropped by kernel”:</b> Capture-ই অসম্পূর্ণ। “দেখিনি” তখন “হয়নি” নয়।</li><li><b>শুধু এক দিকের কথা:</b> Mirror port-এর setting, বা ভরা port। দুই দিকের ১ Gbps একটা ১ Gbps mirror port-এ ধরে না।</li></ul>
<h2>কোথায় sensor, কত জায়গা</h2>
${code('python', R`
GB = 1e9
for name, mbps in [("ছোট অফিস", 100), ("data center link", 1000), ("বড় link", 10000)]:
    day = mbps * 1e6 / 8 * 86400
    print(f"{name:18} পুরো packet {day/GB:8,.0f} GB/দিন   প্রতি packet-এর প্রথম 128 byte {day*128/800/GB:7,.0f} GB   flow log (~0.5%) {day*.005/GB:5,.0f} GB")`, R`
ছোট অফিস           পুরো packet    1,080 GB/দিন   প্রতি packet-এর প্রথম 128 byte     173 GB   flow log (~0.5%)     5 GB
data center link   পুরো packet   10,800 GB/দিন   প্রতি packet-এর প্রথম 128 byte   1,728 GB   flow log (~0.5%)    54 GB
বড় link            পুরো packet  108,000 GB/দিন   প্রতি packet-এর প্রথম 128 byte  17,280 GB   flow log (~0.5%)   540 GB`)}
<p>(Link সারাদিন ভরা থাকলে, গড় packet ৮০০ byte ধরে।) তাই বেশির ভাগ জায়গায় উত্তর তিন স্তর: flow সবখানে মাসের পর মাস, <b>Zeek</b>-এর মতো সারাংশ গুরুত্বপূর্ণ জায়গায়, আর পুরো packet শুধু কয়েক জায়গায় ঘুরতে থাকা buffer-এ:</p>
${code('bash', R`
# ২৪টা file, প্রতিটা ১ ঘণ্টার: সবসময় শেষ ২৪ ঘণ্টা হাতে
tcpdump -i eth0 -n -s 256 -G 3600 -W 24 -w '/pcap/hour-%H.pcap' 'not port 22'
# Zeek-এর conn.log: এক লাইনে এক কথোপকথন
zeek-cut -d ts id.orig_h id.resp_h id.resp_p conn_state orig_bytes resp_bytes < conn.log`)}
${tbl(['Zeek conn_state', 'মানে', 'অনেক হলে'], [
  ['<code>SF</code>', 'ঠিকমতো শুরু ও শেষ', 'স্বাভাবিক'],
  ['<code>S0</code>', 'SYN গেছে, উত্তর নেই', 'Scan, বা বন্ধ server'],
  ['<code>REJ</code>', 'RST দিয়ে ফেরত', 'Scan'],
  ['<code>S1</code>', 'শুরু হয়েছে, শেষ দেখা যায়নি', 'লম্বা সংযোগ: tunnel?'],
  ['<code>OTH</code>', 'মাঝখান থেকে দেখা', 'Sensor এক দিক পাচ্ছে না']
])}
${lab('উচ্চারণ চেনা', `<ol><li><code>tls_hello.py</code>-এ <code>hello()</code>-র cipher বদলান (<code>c.set_ciphers("ECDHE+AESGCM")</code>)। JA4-এর কোন অংশ বদলাল, কোনটা নয়?</li><li>নিজের browser-এর traffic ধরে Wireshark-এ ClientHello খুলুন। SNI আর extension গুনুন। Python-এরটার সাথে কী আলাদা?</li><li>VM-এ একটা বন্ধ port আর একটা <code>nft drop</code> করা port-এ <code>curl</code> দিন, দুটোই capture করুন। Table-এর কোন সারি?</li><li>নিজের অফিসের (কাল্পনিক) ৩টা sensor কোথায় বসাবেন, আর কোন প্রশ্নের উত্তর কোনটা দেবে?</li></ol>`)}`,
iv: [
  ['JA4 কী, আর এর সীমা কী?', 'TLS ClientHello-র version, cipher, extension থেকে বানানো client fingerprint; site-নিরপেক্ষ। Library ভাগাভাগি, update ও ইচ্ছাকৃত বদলের কারণে একা প্রমাণ নয়; বিরলতা, User-Agent-এর অমিল, process-এর সাথে জুড়ে।'],
  ['ছোট request চলে, বড় download ঝুলে থাকে। কী সন্দেহ?', 'Path MTU: VPN/tunnel-এ বড় packet আটকায়, ICMP “fragmentation needed” firewall-এ বন্ধ। Capture-এ বড় segment-এর বারবার retransmission; সমাধান MSS clamp আর দরকারি ICMP খোলা।'],
  ['সব packet রাখা সম্ভব নয়। কী রাখবেন?', 'Flow সবখানে দীর্ঘদিন, Zeek/NDR metadata মূল জায়গায়, আর full pcap কয়েক জায়গায় ছোট ঘূর্ণায়মান buffer; alert হলে সেই অংশ আলাদা করে রাখা।']
]});

HB.more('scripting', { body: `
<h2>Production script-এর আসল পরীক্ষা: মাঝখানে বিদ্যুৎ গেলে?</h2>
<p>Log এনে database-এ রাখার script সবাই লেখে। কিন্তু ৬ নম্বর লাইন লেখার পরে, “কতদূর পড়েছি” লেখার <b>আগে</b> বন্ধ হয়ে গেলে? <code>labs/log_pipeline.py</code> ঠিক সেই মুহূর্তে crash করায়:</p>
${code('bash', 'python3 log_pipeline.py', R`
সাধারণ INSERT
   বিদ্যুৎ গেল: লেখা হয়েছে, checkpoint হয়নি
   ১০ লাইনের জায়গায় 13 সারি, আলাদা 10
PRIMARY KEY সহ
   বিদ্যুৎ গেল: লেখা হয়েছে, checkpoint হয়নি
   ১০ লাইনের জায়গায় 10 সারি, আলাদা 10`)}
<p>দুটো পথ আছে, নিখুঁত কোনোটা নয়:</p>
${tbl(['ক্রম', 'Crash হলে', 'কখন'], [
  ['আগে checkpoint, পরে লেখা', 'লাইন <b>হারায়</b>', 'Security log-এ কখনো না'],
  ['আগে লেখা, পরে checkpoint', 'লাইন <b>দুবার</b> আসে', '✅ সাথে প্রতিটা লাইনের নিজের id']
])}
<p>প্রতিটা লাইনের id বানানো হয় file, অবস্থান আর লেখা থেকে। একই লাইন আবার এলে database নিজেই ফিরিয়ে দেয়। এই গুণের নাম <b>idempotent</b>: একবার করুন বা দশবার, ফল এক। Firewall-এ IP block করা, account বন্ধ করা, ticket খোলা, সব automation এভাবে লিখুন।</p>
<p>ওই file-এ আরও তিনটা ছোট জিনিস দেখুন: <code>os.replace</code> (আধা লেখা checkpoint কখনো হয় না), <code>st_ino</code> (logrotate হলে নতুন file চেনা), আর <code>endswith(b"\\n")</code> (আধা লেখা লাইন পরেরবার)।</p>
<h2>Regex যখন নিজেই আক্রমণ</h2>
<p>কিছু regex একটা বাড়তি অক্ষরে দ্বিগুণ সময় নেয়। আমার যন্ত্রে মাপা:</p>
${tbl(['Input: কয়টা a, শেষে !', '<code>^(a+)+$</code>', '<code>^a+$</code>'], [
  ['18', '22 ms', '0.1 ms'], ['20', '57 ms', '0.01 ms'], ['22', '207 ms', '0.01 ms'], ['24', '<b>854 ms</b>', '0.01 ms']
], 'দুটো একই জিনিস মেলায়। ৪০ অক্ষরে প্রথমটা লাগত কয়েক ঘণ্টা')}
<p>কারণ: পুনরাবৃত্তির ভেতরে পুনরাবৃত্তি। না মিললে engine সব রকম ভাগ চেষ্টা করে। আপনার log parser যদি attacker-এর লেখা User-Agent পড়ে, সে এক লাইনে parser থামিয়ে দিতে পারে। ২০১৯-এ এমন একটা WAF regex-ই Cloudflare-কে আধ ঘণ্টা অচল করেছিল। প্রতিকার: nested <code>+</code> নয়, লম্বা input আগে কাটা, আর সম্ভব হলে RE2 (যার সময় সবসময় input-এর সমানুপাতিক)।</p>
<h2>১০০ GB log, অল্প memory</h2>
<p>প্রতিটা IP-র গোনা রাখলে memory ভরে যায়। কিন্তু প্রশ্ন যদি হয় “কারা মোটের ১%-এর বেশি?”, তাহলে মাত্র কয়েকটা ঘর যথেষ্ট (Misra-Gries):</p>
${code('python', R`
import re
def heavy(items, k):
    c = {}
    for x in items:
        if x in c: c[x] += 1
        elif len(c) < k: c[x] = 1
        else: c = {y: n - 1 for y, n in c.items() if n > 1}        # জায়গা নেই: সবার থেকে এক বাদ
    return c

ips = [m[1] for l in open("data/auth.log") if (m := re.search(r"from (\S+) port", l))]
cand = heavy(ips, 3)                                               # মাত্র ৩টা ঘর
exact = {x: ips.count(x) for x in cand}                            # দ্বিতীয়বার পড়ে শুধু এদের ঠিক গোনা
print(len(ips), "লাইন,", len(set(ips)), "আলাদা IP; সবচেয়ে বড়:", max(exact.items(), key=lambda x: x[1]))`, "295 লাইন, 4 আলাদা IP; সবচেয়ে বড়: ('203.0.113.50', 241)")}
<p>নিশ্চয়তা গণিত থেকে: মোটের <code>1/(k+1)</code>-এর বেশি যার, সে তালিকায় থাকবেই। এই ভাবনাই SIEM-এর <code>top</code>, <code>dcount</code>, HyperLogLog-এর পেছনে: <b>একটু ভুল মেনে নিলে হাজার গুণ সস্তা।</b></p>
<h2>হাজার API call: দ্রুত, কিন্তু ভদ্র</h2>
${tbl(['কাজ কেমন', 'ব্যবহার করুন', 'কারণ'], [
  ['অপেক্ষা (API, DNS, file)', '<code>ThreadPoolExecutor</code> বা <code>asyncio</code>', 'CPU বসে থাকে'],
  ['হিসাব (hash, parse)', '<code>ProcessPoolExecutor</code>', 'সাধারণ Python-এ এক সময়ে এক thread-ই Python code চালায় (GIL)'],
  ['দুটোই বিশাল', 'Queue + আলাদা worker', 'একটা ভাঙলে বাকিরা চলে']
])}
${code('python', R`
import random, time
from concurrent.futures import ThreadPoolExecutor

class Busy(Exception): pass

def call(fn, *a, tries=5, base=.01, cap=1.0, sleep=time.sleep):
    for n in range(tries):
        try: return fn(*a)
        except Busy:                                               # শুধু সাময়িক ভুলে (429, 503); 401 বা 400-তে নয়
            if n == tries - 1: raise
            sleep(random.uniform(0, min(cap, base * 2 ** n)))      # full jitter: সবাই একসাথে ফিরে আসে না

seen = {}
def api(ip):
    seen[ip] = seen.get(ip, 0) + 1
    if seen[ip] < 3: raise Busy
    return ip, "clean"

with ThreadPoolExecutor(max_workers=4) as pool:                    # একসাথে সর্বোচ্চ ৪: ওদের server-ও কারও
    r = list(pool.map(lambda ip: call(api, ip), ["192.0.2.1", "192.0.2.2", "192.0.2.3"]))
print(r, "মোট চেষ্টা", sum(seen.values()))`, R`
[('192.0.2.1', 'clean'), ('192.0.2.2', 'clean'), ('192.0.2.3', 'clean')] মোট চেষ্টা 9`)}
<p>Jitter-টা সাজসজ্জা নয়। ৫০০ agent একসাথে ব্যর্থ হয়ে ঠিক ২ সেকেন্ড পরে একসাথে ফিরলে server আবার পড়ে যায়। এলোমেলো অপেক্ষা ভিড় ভাঙে।</p>
<h2>বিপজ্জনক automation-এর ৬টা seat belt</h2>
<ol><li><b>Dry run default।</b> <code>--apply</code> না দিলে শুধু বলবে কী করত।</li><li><b>সীমা।</b> “একবারে ৫টার বেশি account বন্ধ নয়।” Bug হলে ৫,০০০ জন আটকাবে না।</li><li><b>ছোঁয়া যাবে না তালিকা।</b> DC, break-glass account, নিজের IP।</li><li><b>কী করেছে, কেন, আগে কী ছিল:</b> JSON log, যাতে ফেরানো যায়।</li><li><b>Kill switch।</b> একটা file বা flag থাকলে চুপচাপ বেরিয়ে যাবে।</li><li><b>তালিকা খালি বা হঠাৎ দ্বিগুণ হলে থামা।</b> API ভুল করে খালি তালিকা দিলে “সবাই চাকরি ছেড়েছে” ভেবে সব account মুছে দেওয়ার ঘটনা সত্যিই ঘটে।</li></ol>
<h2>Script-ও supply chain</h2>
${code('bash', R`
pip install --require-hashes -r requirements.lock      # version নয়, ঠিক ওই file-টাই
python3 -I tool.py                                     # চলতি folder-এর নকল json.py load হবে না
pip-audit -r requirements.lock`)}
${lab('ভাঙুন, তারপর সারান', `<ol><li><code>log_pipeline.py</code>-তে <code>crash_after</code> ৩, ৬, ৯ দিয়ে দেখুন। কোনটায় কয়টা বাড়তি সারি, আর কেন?</li><li>একটা test লিখুন: মাঝখানে logrotate হলে (নতুন file, একই নাম) কিছু হারায়? পুরনো file-এর শেষ কয়েক লাইনের কী হয়? এটা আসল একটা ফাঁক; কীভাবে সারবেন?</li><li><code>heavy()</code>-তে k=1 দিন। এখনো ঠিক উত্তর আসে? কখন আসবে না?</li><li>নিজের একটা পুরনো script-এ ৬টা seat belt-এর কয়টা আছে? অন্তত দুটো যোগ করুন।</li></ol>`)}`,
iv: [
  ['Exactly-once processing কীভাবে পাবেন?', 'সরাসরি পাওয়া প্রায় অসম্ভব; at-least-once + idempotent লেখা (স্থায়ী event id, unique key/upsert) দিয়ে একই ফল। Checkpoint লেখার পরে, atomic rename দিয়ে।'],
  ['ReDoS কী, কীভাবে ঠেকাবেন?', 'Nested বা overlapping repetition-এ backtracking সূচকীয় হয়, ছোট input-এ CPU আটকে যায়। Pattern সরল করা, input-এর দৈর্ঘ্য সীমা, RE2/timeout, CI-তে regex পরীক্ষা।'],
  ['একটা script স্বয়ংক্রিয়ভাবে account বন্ধ করবে। কী পাহারা দেবেন?', 'Dry-run default, একবারে সর্বোচ্চ সংখ্যা, ব্যতিক্রম তালিকা, অস্বাভাবিক input-এ থামা, audit log ও undo, kill switch, ন্যূনতম অধিকারের token, আর ধীরে চালু করা।']
]});
})();
