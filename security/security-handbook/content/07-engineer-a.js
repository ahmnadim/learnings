(() => { const R = String.raw;

HB.ch({ id: 'linux', part: 7, title: 'Linux: server-এর ভাষা', en: 'Linux for Security',
goals: ['Terminal-এ file, process আর service খুঁজে বের করতে', 'Permission পড়ে ভুল ধরতে', 'Log থেকে “কে কী করল” বলতে', 'একটা সন্দেহজনক server ১৫ মিনিটে দেখে নিতে'],
body: `
<p>পৃথিবীর বেশির ভাগ server, cloud VM, container আর firewall-এর ভেতরে Linux। Security Engineer-এর জন্য এটা অনেকটা ডাক্তারের stethoscope: প্রতিদিন লাগে। ভালো খবর, রোজকার কাজ ৩০টার মতো command-এ হয়ে যায়।</p>
<h2>কোথায় কী থাকে</h2>
${tbl(['জায়গা', 'কী', 'Security-তে কেন'], [
  ['<code>/etc</code>', 'সব setting', 'এখানে বদল মানে আচরণ বদল'],
  ['<code>/var/log</code>', 'Log', 'তদন্তের শুরু'],
  ['<code>/home</code>, <code>/root</code>', 'মানুষের file', 'SSH key, history'],
  ['<code>/tmp</code>, <code>/dev/shm</code>', 'সবাই লিখতে পারে', 'Malware-এর প্রিয় জায়গা'],
  ['<code>/usr/bin</code>', 'Program', 'এখানে নতুন file সন্দেহজনক'],
  ['<code>/proc</code>', 'চলমান process-এর জানালা', 'মুছে ফেলা program-ও দেখা যায়']
])}
<h2>খোঁজার চার হাতিয়ার</h2>
${code('bash', R`
grep "Failed password" auth.log | head -3      # লেখা খোঁজা
find /etc -mtime -1 -type f                    # গত ২৪ ঘণ্টায় বদলানো file
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head   # কোন IP কতবার
journalctl -u ssh --since "1 hour ago"         # একটা service-এর log`)}
<p><code>|</code> হলো পাইপ: বাঁ দিকের ফল ডান দিকে যায়। ছোট ছোট command জুড়ে বড় প্রশ্নের উত্তর পাওয়াই Linux-এর আসল শক্তি। যেমন:</p>
${code('bash: সবচেয়ে বেশি ব্যর্থ login কার', R`grep "Failed password" data/auth.log | grep -oE 'from [0-9.]+' | sort | uniq -c | sort -rn | head -3`, R`
    240 from 203.0.113.50
     30 from 198.51.100.7
      4 from 10.20.4.11`)}
${flow([['grep', 'ব্যর্থ লাইনগুলো রাখো'], ['grep -o', 'শুধু IP-টুকু নাও'], ['sort', 'একই রকম পাশাপাশি'], ['uniq -c', 'গোনো'], ['sort -rn', 'বড়টা ওপরে', 'good']])}
<h2>Permission পড়া</h2>
${code('bash', R`stat -c '%A %a %n' report.txt`, `-rw-r----- 640 report.txt`)}
<p>তিনটা দল: <b>মালিক</b> <code>rw-</code>, <b>group</b> <code>r--</code>, <b>বাকি সবাই</b> <code>---</code>। সংখ্যায় r=4, w=2, x=1। তাই ৬৪০ মানে মালিক পড়ে-লেখে, group শুধু পড়ে, বাকিরা কিছুই না।</p>
${tbl(['দেখলেন', 'মানে', 'চিন্তা'], [
  ['<code>-rw-------</code> (600)', 'শুধু মালিক', '✅ private key-র জন্য এটাই'],
  ['<code>-rwxrwxrwx</code> (777)', 'সবাই সব পারে', '🔴 প্রায় কখনোই ঠিক নয়'],
  ['<code>-rwsr-xr-x</code> (4755)', 'SUID: যে-ই চালাক, মালিকের ক্ষমতায় চলে', '🟠 মালিক root হলে প্রতিটা চেনা চাই'],
  ['<code>drwxrwxrwt</code> (1777)', 'সবাই লেখে, কিন্তু অন্যেরটা মুছতে পারে না', '✅ <code>/tmp</code>']
])}
${code('bash: ঝুঁকির জায়গা খোঁজা', R`
find / -xdev -perm -4000 -type f 2>/dev/null          # সব SUID program
find /etc /usr -xdev -perm -0002 -type f 2>/dev/null  # সবাই লিখতে পারে এমন system file
getcap -r / 2>/dev/null                               # root ছাড়াই বিশেষ ক্ষমতা`)}
<h2>User, sudo আর root</h2>
<p>Root মানে সব পারে। তাই কেউ root হিসেবে login করবে না; নিজের নামে ঢুকে দরকারে <code>sudo</code>। তাহলে log-এ থাকে <b>কে</b> করল।</p>
${code('/etc/sudoers.d/deploy (visudo দিয়ে বদলান)', R`
# ভালো: একটা মাত্র কাজ
deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart web.service
# খারাপ: এটা আসলে পুরো root, কারণ vim-এর ভেতর থেকে shell খোলা যায়
# deploy ALL=(root) NOPASSWD: /usr/bin/vim`)}
<h2>Process আর network</h2>
${code('bash', R`
ps auxf                         # কে কার সন্তান, গাছের মতো
ss -tulpn                       # কে কোন port-এ শুনছে
ls -l /proc/1234/exe            # এই process-এর আসল file কোনটা? "(deleted)" হলে সন্দেহ
tr '\0' ' ' < /proc/1234/cmdline
systemctl status web.service    # service-এর হাল ও শেষ log`)}
<h2>auditd: কে বদলাল</h2>
${code('labs/configs/audit-handbook.rules (অংশ)', R`
-w /etc/passwd -p wa -k identity
-w /etc/sudoers.d/ -p wa -k sudo_change
-w /etc/ssh/sshd_config -p wa -k ssh_change
-a always,exit -F arch=b64 -S execve -F euid=0 -F auid>=1000 -F auid!=unset -k root_cmd`)}
<p><code>-w</code> নজর রাখো, <code>-p wa</code> লেখা বা বৈশিষ্ট্য বদলালে, <code>-k</code> নাম দাও। পরে <code>ausearch -k identity -i</code>। সবচেয়ে দামি ঘর <b>auid</b>: প্রথমে যে login করেছিল তার পরিচয়, <code>sudo su -</code> করলেও বদলায় না।</p>
<h2>১৫ মিনিটের স্বাস্থ্য পরীক্ষা</h2>
${tbl(['প্রশ্ন', 'Command', 'লাল পতাকা'], [
  ['কে ঢুকেছে?', '<code>last -Faiw | head; who</code>', 'অচেনা IP, রাত ৩টা'],
  ['নতুন user?', '<code>awk -F: \'$3==0 || $3>=1000\' /etc/passwd</code>', 'root ছাড়া কারও UID 0'],
  ['কী চলছে?', '<code>ps aux --sort=-%cpu | head</code>', '<code>/tmp</code> থেকে, CPU ১০০% (miner)'],
  ['কার সাথে কথা?', '<code>ss -tunp</code>', 'অচেনা বাইরের IP'],
  ['থেকে যাওয়ার ব্যবস্থা?', '<code>ls -la /etc/cron.* /etc/systemd/system</code>', 'সম্প্রতি বদলানো'],
  ['চাবি?', '<code>cat ~/.ssh/authorized_keys</code>', 'অচেনা key'],
  ['Package বদলেছে?', '<code>debsums -c</code> বা <code>rpm -Va</code>', '<code>/usr/bin</code>-এ অমিল']
])}
${warn('আক্রান্ত server মিথ্যা বলতে পারে', 'Rootkit <code>ps</code> বা <code>ls</code>-কেও বদলে দিতে পারে। তাই বড় সন্দেহ হলে disk-এর কপি নিয়ে আলাদা যন্ত্রে দেখুন, আর কেন্দ্রীয় log-কে বেশি বিশ্বাস করুন।')}
${lab('নিজের প্রথম তদন্ত', `<ol><li>VirtualBox-এ Ubuntu Server বসান (২ GB RAM যথেষ্ট)। Snapshot নিন।</li><li>ইচ্ছে করে “attacker” হোন: <code>sudo useradd -o -u 0 sysupdate</code> আর একটা cron বসান যেটা প্রতি মিনিটে <code>/tmp/.x</code>-এ সময় লেখে।</li><li>এবার defender হোন: ওপরের table ধরে দুটোই খুঁজে বের করুন। কোন command-এ ধরা পড়ল?</li><li>auditd rule বসিয়ে (<code>sudo augenrules --load</code>) আবার একটা user বানান। <code>ausearch -k identity -i</code>-তে auid কে?</li><li>Snapshot-এ ফিরুন। এক পাতার নোট লিখুন।</li></ol>`)}
${oops([
  ['ইন্টারনেট থেকে <code>curl … | sudo bash</code>', 'অচেনা code root হিসেবে', 'আগে নামিয়ে পড়ুন'],
  ['<code>rm -rf $DIR/*</code>, DIR খালি', 'পুরো disk যেতে পারে', 'Script-এ <code>set -u</code>, আর <code>"${DIR:?}"</code>'],
  ['Password command line-এ', 'History আর <code>ps</code>-এ সবাই দেখে', 'File, environment বা prompt'],
  ['সব কাজ root হয়ে', 'ভুলের দাম অনেক', 'নিজের user + sudo']
])}`,
sum: ['<code>/etc</code> setting, <code>/var/log</code> ডায়েরি, <code>/tmp</code> সন্দেহের জায়গা।', 'grep, sort, uniq জুড়ে বড় প্রশ্নের উত্তর হয়।', 'SUID আর 777 সবসময় প্রশ্ন করুন।', 'auid বলে দেয় sudo-র আড়ালে আসলে কে।'],
quiz: [
  { q: 'একটা private key-র file-এ কোন permission ঠিক?', o: ['777', '644', '600', '755'], a: 2, why: '600 মানে শুধু মালিক পড়তে-লিখতে পারে। SSH এর চেয়ে ঢিলা হলে key ব্যবহারই করে না।' },
  { q: '<code>/etc/passwd</code>-এ <code>sysupdate</code> নামের user-এর UID 0। মানে?', o: ['সাধারণ system account', 'তার ক্ষমতা root-এর সমান', 'Account বন্ধ', 'Password নেই'], a: 1, why: 'Linux নাম নয়, UID দেখে। UID 0 মানেই root।' },
  { q: '<code>/proc/1234/exe</code> দেখাচ্ছে <code>/tmp/.x (deleted)</code>। কেন সন্দেহজনক?', o: ['File পুরনো', 'Program চলছে, কিন্তু নিজের file মুছে ফেলেছে', 'Disk ভরা', 'এটা kernel process'], a: 1, why: 'চিহ্ন লুকাতে malware চালু হয়েই নিজের file মোছে। সাথে /tmp আর লুকানো নাম।' }],
iv: [
  ['Linux server-এ সন্দেহজনক কাজ হচ্ছে মনে হলে কী দেখবেন?', 'Login (last), চলমান process ও তার parent, network connection, নতুন user/key, cron ও systemd, সম্প্রতি বদলানো file, auth ও audit log। আগে volatile তথ্য সংগ্রহ, কিছু না বদলিয়ে।'],
  ['SUID কী, কেন ঝুঁকি?', 'Program মালিকের ক্ষমতায় চলে। Root-মালিকানার SUID program-এ দুর্বলতা বা shell খোলার পথ থাকলে সাধারণ user root হয়ে যায়। GTFOBins-এ এমন তালিকা আছে।'],
  ['<code>chmod 640</code> মানে কী?', 'মালিক পড়ে-লেখে, group পড়ে, অন্যরা কিছু না।'],
  ['<code>su</code> আর <code>sudo</code>-র পার্থক্য?', 'su পুরো অন্য user হয়ে যায়, তার password লাগে; sudo নিজের পরিচয়ে নির্দিষ্ট command, নীতি অনুযায়ী, আর log থাকে।'],
  ['কোন log কোথায়?', 'Debian/Ubuntu: /var/log/auth.log, syslog; RHEL: /var/log/secure, messages; systemd: journalctl; audit: /var/log/audit/audit.log; web server-এর নিজের folder।']
]});

HB.ch({ id: 'windows', part: 7, title: 'Windows ও তার log', en: 'Windows Internals & Event Logs',
goals: ['Windows-এর process, service আর registry বুঝতে', '১৫টা জরুরি Event ID চিনতে', 'PowerShell দিয়ে log থেকে উত্তর বের করতে', 'দরকারি audit policy চালু করতে'],
body: `
<p>অফিসের বেশির ভাগ PC Windows, আর বড় ransomware ঘটনার বেশির ভাগ Active Directory-র ভেতর দিয়ে যায়। Linux-এ log হলো লেখা, Windows-এ log হলো <b>নম্বর</b>। নম্বরগুলো চিনলেই অর্ধেক কাজ শেষ।</p>
<h2>যে process-গুলো সবসময় থাকে</h2>
${tbl(['Process', 'কাজ', 'স্বাভাবিক parent ও path', 'সন্দেহ কখন'], [
  ['<code>lsass.exe</code>', 'Login আর password যাচাই', 'wininit.exe, System32', 'একটার বেশি, বা কেউ এর memory পড়ছে'],
  ['<code>svchost.exe</code>', 'Service-এর খোলস', 'services.exe, <code>-k</code> সহ', '<code>-k</code> নেই, অন্য parent'],
  ['<code>services.exe</code>', 'Service চালায়', 'wininit.exe', 'একটার বেশি'],
  ['<code>explorer.exe</code>', 'Desktop', 'userinit (পরে শেষ হয়ে যায়)', 'Network-এ অচেনা IP'],
  ['<code>winlogon.exe</code>', 'Login পর্দা', 'smss', 'অচেনা child']
])}
<p>নকল নাম চেনার অভ্যাস করুন: <code>scvhost.exe</code>, <code>lsasss.exe</code>, বা ঠিক নাম কিন্তু <code>C:\\Users\\Public\\svchost.exe</code>।</p>
<h2>১৫টা Event ID যেগুলো রোজ লাগে</h2>
${tbl(['ID', 'ঘটনা', 'যা জিজ্ঞেস করবেন'], [
  ['4624 / 4625', 'Login সফল / ব্যর্থ', 'Logon Type, source IP'],
  ['4648', 'অন্যের পরিচয় দিয়ে login চেষ্টা', 'কোন process থেকে?'],
  ['4672', 'Admin ক্ষমতাসহ login', 'এই user-এর admin হওয়ার কথা?'],
  ['4688', 'নতুন process', 'Parent, command line'],
  ['4697 / 7045', 'নতুন service', 'Path কোথায়?'],
  ['4698', 'নতুন scheduled task', 'কী চালায়, কোথা থেকে?'],
  ['4720', 'নতুন user', 'Ticket আছে?'],
  ['4728 / 4732 / 4756', 'Group-এ যোগ', 'কোন group? কে করল?'],
  ['4740', 'Account lock', 'কোন যন্ত্র থেকে?'],
  ['4768 / 4769 / 4771', 'Kerberos', 'Encryption type, source'],
  ['4104', 'PowerShell script-এর পুরো লেখা', 'Decode হওয়া অবস্থায় পাওয়া যায়!'],
  ['5140 / 5145', 'File share ব্যবহার', '<code>ADMIN$</code>, <code>C$</code>?'],
  ['1102', 'Security log মোছা', 'প্রায় সবসময় খারাপ']
])}
<p><b>Logon Type:</b> 2 সামনে বসে, 3 network (SMB), 4 batch, 5 service, 7 unlock, 10 RDP, 11 cached।</p>
<h2>PowerShell দিয়ে প্রশ্ন করা</h2>
${code('powershell (admin)', R`
# গত ২৪ ঘণ্টায় ব্যর্থ login, কে আর কোথা থেকে
Get-WinEvent -FilterHashtable @{ LogName='Security'; Id=4625; StartTime=(Get-Date).AddDays(-1) } |
  ForEach-Object {
    $d = @{}; ([xml]$_.ToXml()).Event.EventData.Data | ForEach-Object { $d[$_.Name] = $_.'#text' }
    [pscustomobject]@{ User = $d.TargetUserName; IP = $d.IpAddress; Type = $d.LogonType }
  } | Group-Object User, IP, Type | Sort-Object Count -Descending | Select-Object Count, Name -First 10

# নতুন service
Get-WinEvent -FilterHashtable @{ LogName='System'; Id=7045 } -MaxEvents 10 |
  Select-Object TimeCreated, @{ n='Service'; e={ $_.Properties[0].Value } }, @{ n='Path'; e={ $_.Properties[1].Value } }`)}
<p><code>-FilterHashtable</code> ব্যবহার করুন, <code>Where-Object</code> দিয়ে পরে ছাঁকা নয়। প্রথমটা log থেকেই বেছে আনে; দ্বিতীয়টা লাখ লাখ event টেনে এনে তারপর ফেলে দেয়।</p>
<h2>যা default-এ বন্ধ, আপনাকে চালু করতে হবে</h2>
<p>নতুন Windows-এ অনেক দরকারি log আসেই না। Group Policy-তে:</p>
${tbl(['Setting', 'কী পাবেন'], [
  ['Audit Process Creation + “Include command line in process creation events”', '4688-এ পুরো command line'],
  ['PowerShell Script Block Logging', '4104'],
  ['Audit Logon, Account Logon, Security Group Management', 'Login ও group বদল'],
  ['Security log-এর আকার ১ GB বা বেশি', 'Default ছোট; ব্যস্ত DC-তে কয়েক ঘণ্টায় মুছে যায়'],
  ['Sysmon, ভালো config-সহ', 'Hash, network, DNS, DLL']
])}
${code('cmd: এখন কী চালু আছে', R`auditpol /get /category:*`)}
<h2>Registry: Windows-এর setting-এর খাতা</h2>
<p>Registry একটা বিশাল গাছ। <b>HKLM</b> পুরো যন্ত্রের, <b>HKCU</b> এখনকার user-এর। Attacker ভালোবাসে কয়েকটা ডাল:</p>
${code('cmd', R`
reg query HKLM\Software\Microsoft\Windows\CurrentVersion\Run
reg query HKCU\Software\Microsoft\Windows\CurrentVersion\Run
reg query "HKLM\Software\Microsoft\Windows NT\CurrentVersion\Winlogon" /v Shell
reg query "HKLM\Software\Microsoft\Windows NT\CurrentVersion\Image File Execution Options" /s /v Debugger`)}
<p>সব autostart এক পর্দায় দেখতে Sysinternals <b>Autoruns</b>: Microsoft-এর সই করা জিনিস লুকিয়ে রাখুন, যা বাকি থাকে সেটাই দেখার।</p>
<h2>Windows-এর নিজের ঢাল</h2>
<ul><li><b>Attack Surface Reduction rules:</b> “Office থেকে child process বন্ধ,” “LSASS থেকে চুরি বন্ধ।” আগে Audit mode।</li><li><b>Credential Guard:</b> চাবি আলাদা virtual সিন্দুকে।</li><li><b>LAPS:</b> প্রতি PC-র আলাদা local admin password।</li><li><b>App Control (WDAC) / AppLocker:</b> শুধু অনুমোদিত program।</li><li><b>BitLocker:</b> laptop হারালেও data নয়।</li></ul>
${lab('নিজের log-এ নিজেকে খুঁজুন', `<ol><li>Windows VM-এ script block logging আর 4688-এর command line চালু করুন (<code>gpedit.msc</code>)।</li><li>৩ বার ভুল password দিন, তারপর ঠিকটা। 4625 আর 4624 খুঁজুন, Logon Type কত?</li><li>PowerShell-এ <code>powershell -enc UABSAEEAQwBUAEkAQwBFAA==</code> চালান (error আসবে, ক্ষতি নেই)। 4688-এ encoded লেখা; 4104-এ কী?</li><li><code>schtasks /create /tn LabTask /tr notepad.exe /sc once /st 23:59</code>; 4698 এলো? না এলে কোন audit setting বাকি? শেষে <code>schtasks /delete /tn LabTask /f</code>।</li></ol><p>Windows নেই? <code>python3 query.py "SELECT time, host, event_id, user FROM win WHERE event_id NOT IN (1)"</code> দিয়ে শুরু করুন।</p>`)}
${oops([
  ['শুধু DC-র log নেওয়া', 'PC-তে local login, process দেখা যায় না', 'Endpoint-এও EDR বা WEF'],
  ['4624 সব SIEM-এ', 'লাখ লাখ, বেশির ভাগ যন্ত্রের নিজের', 'Type ও account দিয়ে ছেঁকে'],
  ['Event ID মুখস্থ, ঘর না পড়া', 'Type 3 আর 10 গুলিয়ে ফেলা', 'প্রতিটার ২-৩টা মূল ঘর']
])}`,
sum: ['Windows-এ ঘটনার ভাষা Event ID।', '4624/4625, 4688, 4698, 4720, 4728, 7045, 1102 দিয়ে বেশির ভাগ গল্প বলা যায়।', 'Command line আর script block logging নিজে চালু করতে হয়।', 'নাম নয়, parent আর path দেখে নকল ধরুন।'],
quiz: [
  { q: 'RDP দিয়ে সফল login কোনটা?', o: ['4625, type 10', '4624, type 10', '4624, type 5', '4688'], a: 1, why: '4624 সফল login, আর type 10 হলো RemoteInteractive অর্থাৎ RDP।' },
  { q: 'Encoded PowerShell-এর আসল লেখা কোথায় পাবেন?', o: ['4624', '1102', '4104', '4740'], a: 2, why: 'Script block logging (4104) চালানোর সময়ের লেখা ধরে, তাই encode খুলে যাওয়ার পরেরটা পাওয়া যায়।' },
  { q: '<code>svchost.exe</code>-এর parent <code>WINWORD.EXE</code>। কী ভাববেন?', o: ['স্বাভাবিক', 'Windows update', 'সন্দেহজনক; আসলটার parent services.exe', 'Printer service'], a: 2, why: 'আসল svchost চালায় services.exe। অন্য parent মানে নকল বা injection।' }],
iv: [
  ['একটা নতুন Domain Admin কে বানাল, কীভাবে বের করবেন?', 'DC-র Security log-এ 4728 (বা 4732/4756): SubjectUserName কে করল, MemberName কাকে। তারপর ওই subject-এর 4624 দিয়ে কোন যন্ত্র থেকে, আর ticket-এর সাথে মেলানো।'],
  ['4688 আর Sysmon 1-এর পার্থক্য?', 'দুটোই process creation। 4688 Windows-এ আছে কিন্তু command line আলাদা করে চালু করতে হয়; Sysmon-এ hash, parent-এর command line, GUID ও ভালো ছাঁকনি পাওয়া যায়।'],
  ['User বলছে account বারবার lock হচ্ছে। কীভাবে খুঁজবেন?', 'DC-তে 4740-এর Caller Computer, তারপর সেই যন্ত্রে 4625 ও process। সাধারণ কারণ: পুরনো password জমা থাকা service, mapped drive, phone। না মিললে brute force।'],
  ['PowerShell-এর অপব্যবহার কীভাবে কমাবেন?', 'Script block logging, Constrained Language Mode + App Control, v2 সরানো, admin-এর জন্য JEA, আর encoded/hidden/download-এর detection। PowerShell পুরো বন্ধ করা সাধারণত বাস্তব নয়।'],
  ['Event log মোছা হলে কী করবেন?', '1102 নিজেই প্রমাণ। কেন্দ্রীয় SIEM-এর কপি দেখা, EDR, অন্য host-এর log; মোছার আগের সময়টায় জোর। শিক্ষা: log সাথে সাথে অন্যত্র পাঠানো।']
]});

HB.ch({ id: 'packets', part: 7, title: 'Packet পড়া: tcpdump ও Wireshark', en: 'Packet Analysis',
goals: ['Capture নিতে ও দরকারি অংশ ছাঁকতে', 'TCP flag দেখে কী ঘটছে বলতে', 'Scan, খোলা password আর beacon চিনতে', 'একটা pcap থেকে ছোট report লিখতে'],
body: `
<p>Log হলো কেউ একজন লিখেছে কী ঘটেছে। Packet হলো <b>যা ঘটেছে সেটাই</b>, CCTV-র মতো। Log যেখানে মেলে না, সেখানে packet-ই শেষ কথা।</p>
<h2>প্রথম capture</h2>
${code('bash', R`
sudo tcpdump -i any -nn -c 20                       # ২০টা packet দেখো
sudo tcpdump -i eth0 -nn -s0 -w out.pcap 'port 53'  # DNS, file-এ
tcpdump -nn -r out.pcap                             # file থেকে পড়ো, root লাগে না`)}
${tbl(['Option', 'কেন'], [
  ['<code>-nn</code>', 'IP আর port নম্বরেই রাখো; নাম খুঁজতে গিয়ে নিজেই DNS শব্দ করে'],
  ['<code>-s0</code>', 'পুরো packet, কাটা নয়'],
  ['<code>-w</code>', 'পরে Wireshark-এ খোলার জন্য'],
  ['<code>-C 100 -W 10</code>', '১০০ MB করে ১০টা file ঘুরে ঘুরে; disk ভরবে না']
])}
${warn('অনুমতি ও গোপনীয়তা', 'Packet-এ মানুষের কথা, password, cookie থাকে। শুধু নিজের lab-এ, বা লিখিত অনুমতিতে। কাজ শেষে নিরাপদে মুছুন।')}
<h2>একটা কথোপকথন পড়ি</h2>
<p><code>labs/make_pcap.py</code> একটা ছোট capture বানায়। চলুন পড়ি:</p>
${code('bash', `tcpdump -nn -r data/capture.pcap | head -8`, R`
IP 10.20.4.31.53124 > 10.20.0.53.53: 6699+ A? shop.example. (30)
IP 10.20.0.53.53 > 10.20.4.31.53124: 6699 1/0/0 A 192.0.2.80 (46)
IP 10.20.4.31.49812 > 192.0.2.80.80: Flags [S], seq 1000, win 64240, length 0
IP 192.0.2.80.80 > 10.20.4.31.49812: Flags [S.], seq 5000, ack 1001, win 64240, length 0
IP 10.20.4.31.49812 > 192.0.2.80.80: Flags [.], ack 1, win 64240, length 0
IP 10.20.4.31.49812 > 192.0.2.80.80: Flags [P.], seq 1:144, ack 1, win 64240, length 143: HTTP: POST /login HTTP/1.1
IP 192.0.2.80.80 > 10.20.4.31.49812: Flags [P.], seq 1:59, ack 144, win 64240, length 58: HTTP: HTTP/1.1 302 Found
IP 10.20.4.31.49812 > 192.0.2.80.80: Flags [F.], seq 144, ack 59, win 64240, length 0`)}
<ol><li>“shop.example-এর ঠিকানা কী?” → “192.0.2.80”।</li><li><code>[S]</code>, <code>[S.]</code>, <code>[.]</code>: তিন ধাপের handshake।</li><li><code>[P.]</code>: <code>POST /login</code>, port <b>80</b>। মানে encryption নেই!</li><li><code>302</code>: login হয়ে অন্য পাতায় পাঠাল, সম্ভবত সফল।</li></ol>
${code('bash: port 80 কেন বিপজ্জনক', R`tcpdump -nn -A -r data/capture.pcap 'dst port 80' | grep password`, `user=salma&password=Sundor2024`)}
<p>পথে যে কেউ, café-র Wi-Fi থেকে internet provider পর্যন্ত, এটা পড়তে পারে। HTTPS কেন লাগে, এর চেয়ে ভালো প্রমাণ নেই।</p>
<h2>TCP flag</h2>
${tbl(['tcpdump-এ', 'নাম', 'মানে'], [
  ['<code>[S]</code>', 'SYN', 'কথা বলতে চাই'],
  ['<code>[S.]</code>', 'SYN-ACK', 'রাজি (port খোলা)'],
  ['<code>[.]</code>', 'ACK', 'পেয়েছি'],
  ['<code>[P.]</code>', 'PSH-ACK', 'এই নিন data'],
  ['<code>[F.]</code>', 'FIN', 'ভদ্রভাবে শেষ'],
  ['<code>[R]</code>, <code>[R.]</code>', 'RST', 'মুখের ওপর দরজা বন্ধ']
])}
<h2>Port scan চেনা</h2>
${code('bash', R`
tcpdump -nn -r data/capture.pcap 'tcp[tcpflags] == tcp-syn' | wc -l
tcpdump -nn -r data/capture.pcap 'host 198.51.100.24 and tcp[tcpflags] == (tcp-syn|tcp-ack)'`, R`
11
IP 192.0.2.80.80  > 198.51.100.24.40004: Flags [S.], seq 9, ack 2, win 64240, length 0
IP 192.0.2.80.443 > 198.51.100.24.40005: Flags [S.], seq 9, ack 2, win 64240, length 0`)}
<p>১১টা SYN: একটা salma-র, বাকি ১০টা এক IP থেকে ১০টা আলাদা port-এ। চেহারা: <b>এক source, বহু port, প্রায় কোনো data নেই</b>। উত্তর পেয়েছে দুটো, অর্থাৎ attacker এখন জানে 80 আর 443 খোলা।</p>
<h2>Wireshark: চোখ দিয়ে দেখা</h2>
${tbl(['কাজ', 'Display filter বা menu'], [
  ['একটা host', '<code>ip.addr == 10.20.4.31</code>'],
  ['শুধু HTTP request', '<code>http.request</code>'],
  ['Login form', '<code>http.request.method == "POST"</code>'],
  ['শুধু SYN (scan)', '<code>tcp.flags.syn == 1 && tcp.flags.ack == 0</code>'],
  ['TLS-এ কোন site', '<code>tls.handshake.extensions_server_name</code>'],
  ['লম্বা DNS নাম', '<code>dns.qry.name.len > 50</code>'],
  ['পুরো কথোপকথন', 'Packet-এ right click → Follow → TCP Stream'],
  ['কে কার সাথে কত', 'Statistics → Conversations'],
  ['File বের করা', 'File → Export Objects → HTTP']
])}
${tip('দুই রকম filter গুলাবেন না', '<b>Capture filter</b> (tcpdump-এর <code>port 53</code>) ঠিক করে কী জমা হবে। <b>Display filter</b> (Wireshark-এর <code>dns</code>) ঠিক করে কী দেখাবে। প্রথমটায় বাদ দিলে আর ফেরত আসে না।')}
<h2>অচেনা pcap পেলে: ১০ মিনিটের পদ্ধতি</h2>
${flow([['Statistics', 'কত সময়, কোন protocol, কে সবচেয়ে বেশি'], ['DNS', 'কোন নাম খুঁজেছে? অদ্ভুত কিছু?'], ['HTTP / TLS', 'কোন site, কোন user-agent'], ['File', 'কী নামল? hash', 'warn'], ['ছন্দ', 'সমান ব্যবধানে কিছু?', 'warn'], ['লিখুন', 'সময়, IP, প্রমাণ (packet নম্বর)', 'good']])}
${lab('আসল malware traffic পড়া', '<ol><li>আগে <code>data/capture.pcap</code> Wireshark-এ খুলে ওপরের সব নিজে খুঁজুন।</li><li><code>malware-traffic-analysis.net</code>-এর “Traffic Analysis Exercises” থেকে একটা সহজ অনুশীলন নিন। <b>File-গুলো আলাদা VM-এ রাখুন</b>; pcap-এর ভেতরে আসল malware থাকতে পারে, export করে চালাবেন না।</li><li>উত্তর দিন: আক্রান্ত host-এর IP, MAC, নাম, user; কোন domain থেকে শুরু; C2-র IP।</li><li>৩ অনুচ্ছেদের report লিখে site-এর উত্তরের সাথে মেলান।</li></ol>')}
${oops([
  ['ব্যস্ত server-এ filter ছাড়া capture', 'Disk ভরে server অচল', 'Filter + <code>-C -W</code>'],
  ['ভুল interface', 'কিছুই দেখা যায় না', '<code>tcpdump -D</code>, আগে <code>-c 10</code>'],
  ['একদিকের traffic দেখে সিদ্ধান্ত', 'উত্তরটা অন্য পথে গেছে', 'Sensor দুই দিক দেখে কি না যাচাই']
])}`,
sum: ['Packet হলো আসল প্রমাণ, log হলো বর্ণনা।', 'SYN → SYN-ACK মানে খোলা, SYN → RST মানে বন্ধ।', 'Port 80-তে password খোলা পড়া যায়।', 'এক source, বহু port, data নেই: scan।'],
quiz: [
  { q: 'SYN-এর উত্তরে <code>[R.]</code> এলো। মানে?', o: ['Port খোলা', 'Port বন্ধ, কিন্তু host আছে', 'Firewall চুপ', 'Login ব্যর্থ'], a: 1, why: 'RST দিয়ে host জানাল ওই port-এ কেউ শুনছে না। Firewall drop করলে কোনো উত্তরই আসত না।' },
  { q: 'Capture-এ <code>-nn</code> কেন দেবেন?', o: ['দ্রুত ইন্টারনেট', 'নাম খুঁজতে বাড়তি DNS query না করা আর আসল নম্বর দেখা', 'Encrypt করতে', 'File ছোট করতে'], a: 1, why: 'নাম খুঁজলে ধীর হয়, নিজেই শব্দ করে, আর attacker-এর DNS-ও টের পেতে পারে।' },
  { q: 'TLS traffic-এ decrypt ছাড়াই কোনটা সাধারণত দেখা যায়?', o: ['Password', 'পুরো URL', 'Server name (SNI), আকার, সময়', 'Cookie'], a: 2, why: 'ECH না থাকলে SNI খোলা যায়। URL-এর path, cookie, password encrypted।' }],
iv: [
  ['TCP three-way handshake আর তার flag?', 'SYN, SYN-ACK, ACK। এরপর data; শেষে FIN, বা হঠাৎ শেষে RST।'],
  ['pcap-এ port scan কীভাবে চিনবেন?', 'এক source থেকে অল্প সময়ে বহু port বা host-এ SYN, বেশির ভাগের উত্তরে RST বা কিছুই না, data প্রায় শূন্য।'],
  ['একটা 2 GB pcap দেওয়া হলো। কোথা থেকে শুরু?', 'সময়, protocol hierarchy, conversations; তারপর DNS, HTTP/TLS SNI, বড় স্থানান্তর, নিয়মিত ছন্দ। বড় হলে Zeek দিয়ে log বানিয়ে।'],
  ['tcpdump আর Wireshark কখন কোনটা?', 'tcpdump server-এ capture ও দ্রুত দেখা, script-এ; Wireshark গভীর বিশ্লেষণ, stream জোড়া। সাধারণত প্রথমটায় ধরে দ্বিতীয়টায় খোলা।'],
  ['Encrypted traffic-এ malware কীভাবে ধরবেন?', 'SNI, certificate, JA4, ছন্দ ও আকার, গন্তব্যের বিরলতা, আগের DNS, আর endpoint-এর process তথ্য মিলিয়ে।']
]});

HB.ch({ id: 'scripting', part: 7, title: 'Python ও Bash: কাজ automate করা', en: 'Security Automation',
goals: ['Python দিয়ে log parse ও গোনা', 'API থেকে তথ্য আনা, ভুল সামলে', 'নিরাপদ script লেখা', 'ছোট automated test লেখা'],
body: `
<p>একই কাজ তৃতীয়বার হাতে করছেন? ওটা script-এর কাজ। Security Engineer-কে software developer হতে হয় না, কিন্তু ৫০-১০০ লাইনের ভরসাযোগ্য script লিখতে পারতে হয়। চাকরির বিজ্ঞাপনে Python সবচেয়ে বেশি চাওয়া হয়।</p>
<h2>যতটুকু Python জানলে শুরু করা যায়</h2>
${code('python', R`
from collections import Counter, defaultdict

fails = Counter()                       # গোনার জন্য
users = defaultdict(set)                # IP → কোন কোন user

with open("data/auth.log") as f:        # with: নিজে থেকেই file বন্ধ হবে
    for line in f:                      # এক লাইন করে; ১০ GB file-ও চলে
        if "Failed password" not in line:
            continue
        parts = line.split()
        ip = parts[parts.index("from") + 1]
        fails[ip] += 1

for ip, n in fails.most_common(3):
    print(f"{ip:16} {n}")`, R`
203.0.113.50     240
198.51.100.7     30
10.20.4.11       4`)}
<p>List, dictionary, set, loop, function আর <code>with open</code>: এই ছয়টা দিয়েই security-র বেশির ভাগ script হয়।</p>
<h2>Regex: এলোমেলো লেখা থেকে ঘর</h2>
${code('python', R`
import re
LINE = re.compile(r"^(\S+) \S+ sshd\[\d+\]: (Failed|Accepted) \w+ for (?:invalid user )?(\S+) from (\S+) port")
m = LINE.match("2026-05-04T02:16:18Z web01 sshd[6781]: Accepted password for deploy from 203.0.113.50 port 51514 ssh2")
print(m.groups())`, `('2026-05-04T02:16:18Z', 'Accepted', 'deploy', '203.0.113.50')`)}
${tbl(['চিহ্ন', 'মানে'], [
  ['<code>\\S+</code>', 'ফাঁকা নয় এমন এক বা বেশি অক্ষর'],
  ['<code>\\d+</code>', 'এক বা বেশি অঙ্ক'],
  ['<code>( )</code>', 'এই অংশটা রেখে দাও'],
  ['<code>(?: )?</code>', 'থাকতেও পারে, না-ও পারে; রাখার দরকার নেই'],
  ['<code>^</code>', 'লাইনের শুরু']
])}
<h2>API থেকে তথ্য: পুরো ভদ্রভাবে</h2>
${code('python: enrich.py', R`
import json, os, sys, time
import urllib.error, urllib.request

KEY = os.environ["INTEL_API_KEY"]                     # code-এ নয়, environment থেকে
URL = "https://intel.example/api/v1/ip/{}"

def lookup(ip, tries=3):
    req = urllib.request.Request(URL.format(ip), headers={"Authorization": f"Bearer {KEY}"})
    for i in range(tries):
        try:
            with urllib.request.urlopen(req, timeout=10) as r:   # timeout ছাড়া চিরকাল ঝুলবে
                return json.load(r)
        except urllib.error.HTTPError as e:
            if e.code == 404: return None                        # অজানা IP: ভুল নয়
            if e.code not in (429, 500, 502, 503): raise
        except urllib.error.URLError:
            pass
        time.sleep(2 ** i)                                       # ১, ২, ৪ সেকেন্ড
    raise RuntimeError(f"{ip}: {tries} বার চেষ্টা ব্যর্থ")`)}
<p>খেয়াল করুন চারটা অভ্যাস: গোপন key environment থেকে, timeout, শুধু সাময়িক ভুলে আবার চেষ্টা, আর শেষ পর্যন্ত না হলে <b>চুপ নয়, চিৎকার</b>। “তথ্য পাইনি” আর “IP ভালো” এক কথা নয়; গুলিয়ে ফেললে attacker ছাড় পেয়ে যায়।</p>
<h2>Bash: ছোট কাজের আঠা</h2>
${code('bash: top_fails.sh', R`
#!/usr/bin/env bash
set -euo pipefail                       # ভুল হলে থামো, অজানা variable-এ থামো
LOG=\${1:?ব্যবহার: $0 auth.log}
awk '/Failed password/ { for (i=1;i<=NF;i++) if ($i=="from") n[$(i+1)]++ }
     END { for (ip in n) if (n[ip] >= 10) print n[ip], ip }' "$LOG" | sort -rn`.replace('\\$', '$'), R`
240 203.0.113.50
30 198.51.100.7`)}
<p>নিয়ম: ২০ লাইন পেরোলে বা JSON, তারিখ, API এলে Bash ছেড়ে Python-এ যান।</p>
<h2>নিরাপদ script-এর নিয়ম</h2>
${code('python', R`
# ভাঙা: host-এর জায়গায় "x; rm -rf ~" এলে?
os.system(f"ping -c1 {host}")

# ঠিক: তালিকা দিলে shell মাঝে আসে না
ipaddress.ip_address(host)                                   # আগে যাচাই
subprocess.run(["ping", "-c1", host], check=True, timeout=5)`)}
<ul><li>বদলায় বা মোছে এমন script-এ <code>--dry-run</code>, আর সেটাই default।</li><li>কী করল তা log করুন, কিন্তু secret নয়।</li><li>অবিশ্বস্ত data-য় <code>eval</code>, <code>pickle.load</code>, <code>yaml.load</code> নয়; <code>yaml.safe_load</code>।</li><li>দুবার চালালেও যেন ক্ষতি না হয় (idempotent)।</li></ul>
<h2>Test: script-কে বিশ্বাস করার উপায়</h2>
${code('python: labs/test_labs.py থেকে', R`
def test_ssh_ignores_one_typo(self):
    line = "2026-05-04T09:00:00Z web01 sshd[1]: Failed password for rina from 10.20.4.11 port 5 ssh2"
    self.assertEqual(ssh_bruteforce.analyze([line]), ([], []))`)}
<p>এই test বলে: “রিনা একবার ভুল করলে alert উঠবে না।” কাল কেউ threshold বদলালে test ভেঙে জানিয়ে দেবে। Detection-এর জন্য অন্তত দুটো test লাগে: <b>খারাপটা ধরে</b>, আর <b>ভালোটা ছাড়ে</b>।</p>
<h2>Git: সব কাজের ভিত্তি</h2>
${code('bash', R`
git switch -c add-dns-rule          # আলাদা শাখায় কাজ
git add rules/dns_tunnel.yml
git diff --staged                   # commit-এর আগে নিজে দেখুন, secret ঢুকল?
git commit -m "Add DNS tunneling rule, tested on lab data"
git push -u origin add-dns-rule     # তারপর pull request`)}
${lab('নিজের প্রথম tool', `<ol><li><code>labs/</code>-এ <code>python3 -m unittest -v test_labs</code> চালান। সব পাস?</li><li>নতুন script লিখুন <code>summary.py</code>: <code>access.log</code> পড়ে দেবে (ক) মোট request, (খ) status code অনুযায়ী সংখ্যা, (গ) সবচেয়ে বেশি 404 পাওয়া ৩টা IP। <code>web_log.py</code>-এর <code>parse()</code> ব্যবহার করুন।</li><li><code>--json</code> option যোগ করুন (<code>argparse</code>)।</li><li>দুটো test লিখুন: খালি file, আর একটা ভাঙা লাইন।</li><li>README-সহ নিজের GitHub-এ দিন: কী করে, কীভাবে চালায়, নমুনা ফল।</li></ol>`)}
${oops([
  ['<code>except: pass</code>', 'ভুল চুপচাপ হারায়, alert আসে না', 'নির্দিষ্ট ভুল ধরুন, বাকি উঠতে দিন'],
  ['পুরো file <code>.read()</code>', '২০ GB log-এ memory শেষ', 'লাইন ধরে পড়ুন'],
  ['AI-এর দেওয়া script না পড়ে চালানো', 'কী করছে জানেন না', 'প্রতিটা লাইন বুঝুন, আগে lab-এ']
])}`,
sum: ['গোনা, ভাগ করা, ছাঁকা: security script-এর ৮০% এটুকুই।', 'Secret environment থেকে, সব network কাজে timeout।', 'Shell-এ user-এর লেখা জোড়া নয়, তালিকা দিয়ে চালান।', 'Detection-এর test দুটো: ধরে, আর ছাড়ে।'],
quiz: [
  { q: 'API key কোথায় রাখবেন?', o: ['Script-এর ওপরে', 'README-তে', 'Environment বা secret manager-এ', 'Private repo-র code-এ'], a: 2, why: 'Private repo-ও কপি হয়, fork হয়, ফাঁস হয়। Code-এ secret কখনো নয়।' },
  { q: 'Intel API timeout করল। Script কী করবে?', o: ['IP-কে ভালো ধরবে', 'আবার চেষ্টা, না হলে “যাচাই হয়নি” জানাবে', 'IP block করবে', 'কিছু না বলে থামবে'], a: 1, why: 'উত্তর না পাওয়া আর নিরাপদ হওয়া এক নয়। অবস্থাটা স্পষ্ট জানাতে হবে।' },
  { q: '<code>os.system("ping " + host)</code>-এর সমস্যা?', o: ['ধীর', 'Command injection', 'Python 3-এ চলে না', 'কোনো সমস্যা নেই'], a: 1, why: 'host-এর ভেতরে <code>;</code> বা <code>&&</code> দিয়ে অন্য command চালানো যায়।' }],
iv: [
  ['কোনো কাজ automate করার উদাহরণ দিন।', 'কী হাতে করতেন, কত সময় লাগত, script কী করে, ভুল হলে কী হয়, কত সময় বাঁচল। যেমন lab-এর SSH analyzer বা vulnerability priority tool, test-সহ।'],
  ['লেখার পরীক্ষা: log থেকে সবচেয়ে বেশি ব্যর্থ ৫টা IP বের করুন।', 'Counter, লাইন ধরে পড়া, regex, most_common(5)। বলতে বলতে লিখুন; খালি file, ভাঙা লাইন, IPv6-এর কথা তুলুন।'],
  ['১০০ GB log কীভাবে process করবেন?', 'Memory-তে পুরোটা নয়: streaming, আগে grep/সময় দিয়ে ছাঁকা, ভাগ করে সমান্তরালে, বা SIEM/Zeek/DuckDB-র মতো ঠিক tool।'],
  ['Script production-এ দেওয়ার আগে কী কী দেখবেন?', 'Review, test, dry-run, timeout ও retry, ছোট permission, secret ব্যবস্থাপনা, log, ব্যর্থ হলে alert, আর বন্ধ করার উপায়।'],
  ['Bash আর Python কখন কোনটা?', 'Command জোড়া ও ছোট কাজ Bash; data কাঠামো, API, error সামলানো, test লাগলে Python।']
]});

HB.ch({ id: 'siem-query', part: 7, title: 'SIEM-এ প্রশ্ন করা: SQL, SPL, KQL', en: 'Querying Logs',
goals: ['ছয়টা মূল কাজ দিয়ে যেকোনো query পড়তে', 'একই প্রশ্ন SQL, Splunk আর KQL-এ লিখতে', 'Join, সময়ের জানালা আর বিরলতা ব্যবহার করতে', 'ধীর query দ্রুত করতে'],
body: `
<p>SIEM-এর ভেতরে কোটি কোটি লাইন। কেউ পড়ে শেষ করতে পারবে না; <b>প্রশ্ন করতে</b> জানতে হয়। সুখবর: Splunk, Sentinel, Elastic, সবার ভাষা আলাদা হলেও চিন্তা একই।</p>
${ex('', 'লাইব্রেরিয়ানকে বলেন: “২০২৫ সালের বই (ছাঁকা), লেখক অনুযায়ী গোনা (দল করা), যাঁদের ৫টার বেশি (আবার ছাঁকা), বেশি থেকে কম (সাজানো)।” Query ঠিক এটাই।')}
<h2>ছয়টা কাজ, তিন ভাষা</h2>
${tbl(['কাজ', 'SQL', 'Splunk SPL', 'KQL (Sentinel, Defender)'], [
  ['ছাঁকা', '<code>WHERE result=\'Failed\'</code>', '<code>result=Failed</code>', '<code>| where result == "Failed"</code>'],
  ['ঘর বাছা', '<code>SELECT ip, user</code>', '<code>| table ip, user</code>', '<code>| project ip, user</code>'],
  ['গোনা', '<code>COUNT(*) … GROUP BY ip</code>', '<code>| stats count BY ip</code>', '<code>| summarize count() by ip</code>'],
  ['আলাদা কয়টা', '<code>COUNT(DISTINCT user)</code>', '<code>dc(user)</code>', '<code>dcount(user)</code>'],
  ['গোনার পরে ছাঁকা', '<code>HAVING n > 10</code>', '<code>| where n > 10</code>', '<code>| where n > 10</code>'],
  ['সাজানো', '<code>ORDER BY n DESC</code>', '<code>| sort -n</code>', '<code>| order by n desc</code>'],
  ['সময় ভাগ', '<code>strftime(\'%H\', time)</code>', '<code>| bin _time span=1h</code>', '<code>bin(TimeGenerated, 1h)</code>']
])}
<h2>হাতে-কলমে: কিছু না কিনেই</h2>
<p><code>labs/query.py</code> lab-এর log-গুলো SQL table বানিয়ে দেয়। চলুন চারটা আসল প্রশ্ন করি।</p>
<h3>১. কে আন্দাজে password চেষ্টা করছে?</h3>
${code('bash', R`python3 query.py "
SELECT ip, COUNT(*) AS fails, COUNT(DISTINCT user) AS users
FROM auth WHERE result='Failed'
GROUP BY ip HAVING fails >= 10 ORDER BY fails DESC"`, R`
ip            fails  users
------------  -----  -----
203.0.113.50  240    4
198.51.100.7  30     30
(2 rows)`)}
<p>শেষ column-টা গল্প বদলে দেয়: ২৪০ বার ৪ জনের ওপর (brute force), আর ৩০ বার ৩০ জনের ওপর (spraying)।</p>
<h3>২. তাদের কেউ কি ঢুকতে পেরেছে? (join)</h3>
${code('bash', R`python3 query.py "
SELECT a.time, a.ip, a.user, f.fails FROM auth a
JOIN (SELECT ip, COUNT(*) AS fails FROM auth
      WHERE result='Failed' GROUP BY ip HAVING fails >= 20) f ON f.ip = a.ip
WHERE a.result='Accepted'"`, R`
time                  ip            user    fails
--------------------  ------------  ------  -----
2026-05-04T02:16:18Z  203.0.113.50  deploy  240
(1 rows)`)}
<p>দুটো আলাদা তালিকা (সন্দেহজনক IP, সফল login) একটা ঘর দিয়ে জোড়া লাগল। <b>Correlation মানে এটাই।</b></p>
<h3>৩. কখন data বেরোল?</h3>
${code('bash', R`python3 query.py "
SELECT strftime('%H:00', time) AS hour, SUM(bytes_out)/1e9 AS gb
FROM flows WHERE src='10.20.0.12' GROUP BY hour HAVING gb > 0.01"`, R`
hour   gb
-----  -------
21:00  21.7602
(1 rows)`)}
<h3>৪. কোন গন্তব্যে শুধু একজন যায়? (বিরলতা)</h3>
${code('bash', R`python3 query.py "
SELECT dst, COUNT(DISTINCT src) AS clients, COUNT(*) AS n
FROM flows GROUP BY dst HAVING clients = 1 AND n >= 20"`, R`
dst           clients  n
------------  -------  ---
203.0.113.77  1        166
203.0.113.99  1        22
(2 rows)`)}
<p>১,৮২২টা flow থেকে মাত্র দুটো লাইন, আর দুটোই অপরাধী: একটা C2, একটা চুরির গন্তব্য।</p>
<h2>একই প্রশ্ন SPL আর KQL-এ</h2>
${code('Splunk SPL: প্রশ্ন ২', R`
index=linux sourcetype=linux_secure ("Failed password" OR "Accepted") earliest=-24h
| rex "(?<result>Failed|Accepted) \w+ for (invalid user )?(?<user>\S+) from (?<ip>\S+)"
| stats count(eval(result="Failed")) AS fails,
        count(eval(result="Accepted")) AS ok,
        values(eval(if(result="Accepted", user, null()))) AS who BY ip
| where fails >= 20 AND ok > 0`)}
${code('KQL: প্রশ্ন ২', R`
Syslog
| where TimeGenerated > ago(1d) and ProcessName == "sshd"
| extend result = extract(@"^(Failed|Accepted) ", 1, SyslogMessage),
         user   = extract(@" for (?:invalid user )?(\S+) from ", 1, SyslogMessage),
         ip     = extract(@" from (\S+) port ", 1, SyslogMessage)
| summarize fails = countif(result == "Failed"),
            ok = countif(result == "Accepted"),
            who = make_set_if(user, result == "Accepted") by ip
| where fails >= 20 and ok > 0`)}
<p>দেখুন, এখানে join লাগেনি: একবারেই দুটো গোনা হলো (<code>countif</code>)। বড় data-য় এটা অনেক দ্রুত।</p>
<h2>দ্রুত query-র ৫ নিয়ম</h2>
<ol><li><b>সময় আগে।</b> সবসময় ছোট জানালা; আগে ১ ঘণ্টা, পরে বাড়ান।</li><li><b>ছাঁকা আগে, জোড়া পরে।</b></li><li><b>দরকারি ঘরগুলোই</b> (<code>project</code>, <code>fields</code>)।</li><li><b><code>has</code>, <code>contains</code> নয়</b> (KQL): পুরো শব্দ খুঁজলে index কাজে লাগে।</li><li><b>Splunk-এ <code>index=*</code> নয়</b>, আর শুরুতে <code>*abc</code> নয়।</li></ol>
<h2>ফল ভুল হওয়ার নীরব কারণ</h2>
${tbl(['কারণ', 'চেহারা', 'যাচাই'], [
  ['Timezone', 'ঘটনা ৬ ঘণ্টা সরে গেছে', 'একটা চেনা ঘটনার সময় মেলান'],
  ['Log দেরিতে আসে', 'শেষ ১০ মিনিট ফাঁকা', 'Event time আর ingestion time তুলনা'],
  ['ঘর খালি (null)', 'Count কম', '<code>isempty()</code> কয়টা?'],
  ['Join-এর সীমা', 'চুপচাপ কেটে যায় (Splunk subsearch)', '<code>stats</code> দিয়ে নতুন করে লিখুন'],
  ['ছোট-বড় হাত', '<code>Salma</code> ≠ <code>salma</code>', '<code>=~</code> বা <code>lower()</code>']
])}
${lab('৮টা প্রশ্ন, নিজে লিখুন', `<p><code>query.py</code> দিয়ে। উত্তর বন্ধনীতে।</p><ol><li>সবচেয়ে বেশি bytes_in কোন host পেয়েছে?</li><li>রাত ১২টা-৬টার মধ্যে কয়টা সফল login? (১)</li><li>কোন domain-এ সবচেয়ে বেশি আলাদা query নাম?</li><li>কোন process-এর parent <code>WINWORD.EXE</code>? (<code>LIKE '%WINWORD.EXE'</code>)</li><li>প্রতি host-এর সবচেয়ে বেশি EPSS-এর CVE, asset-এর owner-সহ (join)।</li><li>মালিক নেই এমন asset-এ কয়টা finding?</li><li>TXT query কোন client সবচেয়ে বেশি করে?</li><li><code>svc_backup</code> নিয়ে সব event, সময় ধরে।</li></ol><p>তারপর যেকোনো তিনটা KQL-এ লিখুন। অনুশীলনের জন্য Microsoft-এর বিনামূল্যের <b>Kusto Detective Agency</b> আর Splunk-এর <b>Boss of the SOC</b> dataset চমৎকার।</p>`)}
${oops([
  ['ফল শূন্য মানে নিরাপদ', 'হয়তো ঘরের নামই ভুল', 'আগে এমন query যেটায় ফল আসবেই'],
  ['একবারে ৪০ লাইনের query', 'কোথায় ভুল বোঝা যায় না', 'এক লাইন যোগ, চালানো, দেখা'],
  ['Average-এ ভরসা', 'একটা বড় মান সব ঢেকে দেয়', 'Median, percentile, max']
])}`,
sum: ['ভাষা আলাদা, চিন্তা এক: ছাঁকা, গোনা, আবার ছাঁকা, সাজানো।', 'COUNT আর COUNT(DISTINCT) একসাথে দেখলে গল্প বদলায়।', 'Join হলো correlation।', 'ফল শূন্য হলে আগে query-কে সন্দেহ করুন।'],
quiz: [
  { q: 'Password spraying খুঁজতে IP-প্রতি কোনটা গুনবেন?', o: ['মোট byte', 'আলাদা user-এর সংখ্যা', 'সফল login-এর গড়', 'Port-এর সংখ্যা'], a: 1, why: 'Spraying-এ প্রতি user-এ চেষ্টা কম, কিন্তু আলাদা user অনেক।' },
  { q: 'KQL-এ <code>COUNT(DISTINCT user)</code>-এর মতো কোনটা?', o: ['count()', 'dcount(user)', 'sum(user)', 'project user'], a: 1, why: 'dcount আলাদা মানের (বড় data-য় আনুমানিক) সংখ্যা দেয়।' },
  { q: 'Query শূন্য ফল দিল। প্রথমে কী করবেন?', o: ['Report-এ লিখবেন “নিরাপদ”', 'ঘরের নাম, সময় আর log আসছে কি না যাচাই', 'Rule মুছবেন', 'SIEM restart'], a: 1, why: 'শূন্য ফল প্রায়ই ভুল নাম, ভুল সময় বা না-আসা log-এর জন্য হয়।' }],
iv: [
  ['ব্যর্থতার পরে সফল login খোঁজার query মুখে বলুন।', 'সময়ের জানালা, IP-প্রতি ব্যর্থ ও সফল আলাদা গোনা, ব্যর্থ ≥ N আর সফল > 0, কোন user, তারপর চেনা NAT/scanner বাদ। চাইলে SPL বা KQL লিখে দেখান।'],
  ['একটা query খুব ধীর। কী করবেন?', 'সময় কমানো, আগে ছাঁকা, নির্দিষ্ট index/table, কম ঘর, wildcard ও join এড়ানো, বারবার লাগলে summary/accelerated data।'],
  ['stats/summarize আর join কখন কোনটা?', 'একই উৎসে একবার ঘুরেই গোনা গেলে stats (দ্রুত, সীমা কম)। আলাদা উৎসের ঘর লাগলে join, ছোট দিকটা আগে ছেঁকে।'],
  ['আপনি Splunk জানেন, আমরা Sentinel চালাই। সমস্যা হবে?', 'চিন্তা একই; উদাহরণ দিয়ে দেখান stats → summarize, dc → dcount, rex → extract/parse। আর বলুন কীভাবে দ্রুত শিখেছেন।'],
  ['একটা query-র ফল ঠিক কি না কীভাবে নিশ্চিত হবেন?', 'চেনা ঘটনা দিয়ে পরীক্ষা, raw log-এ কয়েকটা হাতে মেলানো, null ও timezone দেখা, অন্য উৎসের সাথে তুলনা।']
]});

HB.ch({ id: 'detection-engineering', part: 7, title: 'Detection Engineering ও Sigma', en: 'Detection Engineering',
goals: ['Sigma rule পড়তে ও লিখতে', 'Rule test ও tune করতে', 'Rule-কে code-এর মতো সামলাতে', 'Detection-এর মান মাপতে'],
body: `
<p>SIEM কিনলে সাথে হাজারটা rule আসে, আর সেগুলো দিনে হাজারটা alert দেয়। Detection engineer-এর কাজ হলো এমন rule বানানো যেটা বাজলে analyst চেয়ার ছেড়ে দাঁড়ায়।</p>
${ex('ধোঁয়ার alarm', 'খুব সংবেদনশীল alarm রোজ রান্নার ধোঁয়ায় বাজে; এক মাসে কেউ battery খুলে ফেলে। খুব কম সংবেদনশীল হলে আগুন লাগলেও চুপ। ঠিক মাঝখানটা খুঁজে বের করাই detection engineering।')}
<h2>Sigma: সব SIEM-এর জন্য এক ভাষা</h2>
${code('labs/rules/win_schtasks_user_path.yml', R`
title: Scheduled Task Runs From User-Writable Path
status: experimental
tags:
    - attack.persistence
    - attack.t1053.005
logsource:
    product: windows
    category: process_creation
detection:
    selection:
        Image|endswith: '\schtasks.exe'
        CommandLine|contains: '/create'
    path:
        CommandLine|contains:
            - '\Users\Public\'
            - '\AppData\'
            - '\Temp\'
    condition: selection and path
falsepositives:
    - কিছু installer AppData থেকে চলে
level: high`)}
${tbl(['অংশ', 'মানে'], [
  ['<code>logsource</code>', 'কোন ধরনের log-এ খুঁজব'],
  ['<code>selection</code>-এর ভেতরে একাধিক ঘর', '<b>AND</b>: সব মিলতে হবে'],
  ['এক ঘরে তালিকা', '<b>OR</b>: যেকোনো একটা'],
  ['<code>|endswith</code>, <code>|contains</code>, <code>|contains|all</code>', 'কীভাবে মেলাব'],
  ['<code>condition</code>', 'Block-গুলো জোড়া: <code>selection and not filter</code>'],
  ['<code>falsepositives</code>', 'রাত ৩টার analyst-এর জন্য চিঠি']
])}
${code('bash: সব rule lab data-র ওপর', `python3 mini_sigma.py rules data/windows.jsonl data/cloudtrail.jsonl`, R`
10 rules, 50 events

[CRITICAL] 2026-05-04T23:07:00Z  CloudTrail Logging Stopped  (aws, old-contractor)
[MEDIUM  ] 2026-05-04T23:02:00Z  AWS Console Login Without MFA  (aws, old-contractor)
[HIGH    ] 2026-05-04T23:09:00Z  Security Group Opened To The World  (aws, old-contractor)
[MEDIUM  ] 2026-05-04T21:10:11Z  Archive Created With Password  (FS01, DEMOCORP\svc_backup)
[CRITICAL] 2026-05-04T20:45:00Z  Member Added To Domain Admins  (DC01, svc_backup)
[HIGH    ] 2026-05-04T22:05:00Z  Security Event Log Cleared  (FS01, svc_backup)
[HIGH    ] 2026-05-04T10:07:25Z  Office Application Spawns Shell  (ACC-PC-09, DEMOCORP\salma)
[MEDIUM  ] 2026-05-04T10:07:25Z  PowerShell Encoded Command  (ACC-PC-09, DEMOCORP\salma)
[HIGH    ] 2026-05-04T10:08:21Z  Scheduled Task Runs From User-Writable Path  (ACC-PC-09, DEMOCORP\salma)
[MEDIUM  ] 2026-05-04T20:44:00Z  New Local or Domain User Created  (DC01, svc_backup)`)}
<p>আসল কাজে <code>mini_sigma.py</code> নয়, <b>sigma-cli</b> দিয়ে rule-কে SIEM-এর ভাষায় বদলান:</p>
${code('bash', R`
pipx install sigma-cli
sigma plugin install splunk
sigma convert -t splunk -p splunk_windows rules/win_schtasks_user_path.yml`)}
<h2>গোনা লাগে এমন rule: correlation</h2>
<p>একটা ভুল password কিছু নয়, ১০ মিনিটে ১৫ জন আলাদা user হলে ঘটনা:</p>
${code('sigma correlation', R`
title: Failed Windows Logon
name: failed_logon
logsource: { product: windows, service: security }
detection:
    selection: { EventID: 4625 }
    condition: selection
---
title: Password Spraying From One Source
correlation:
    type: value_count
    rules: [failed_logon]
    group-by: [IpAddress]
    timespan: 10m
    condition: { field: TargetUserName, gte: 15 }
level: high`)}
<h2>একটা rule-এর জীবন</h2>
${flow([['ভাবনা', 'Incident, intel, বা coverage-এর ফাঁক'], ['গবেষণা', 'Lab-এ আক্রমণটা চালিয়ে log দেখুন'], ['লেখা', 'Sigma, ATT&CK tag', 'info'], ['Test', 'খারাপটা ধরে? ভালোটা ছাড়ে?', 'warn'], ['Backtest', '৩০ দিনের পুরনো log-এ কয়বার বাজত?', 'warn'], ['চালু', 'আগে কম severity-তে', 'good'], ['দেখভাল', 'ত্রৈমাসিক: এখনো কাজ করে?', 'good']])}
<h2>Tuning: একটা rule-এর চারটা সংস্করণ</h2>
${tbl(['সংস্করণ', 'শর্ত', '৩০ দিনে', 'সত্যি'], [
  ['v1', 'যেকোনো PowerShell', '৪১,০০০', '২'],
  ['v2', '+ <code>-enc</code> আছে', '৩১০', '২'],
  ['v3', '+ SCCM-এর account + parent বাদ', '২৪', '২'],
  ['v4', '+ parent Office/browser <b>অথবা</b> ভেতরে download', '৩', '২']
], 'সংখ্যাগুলো নমুনা। খেয়াল করুন, সত্যি দুটো কখনো হারায়নি; সেটা প্রতিবার test করতে হয়')}
${warn('ছাড় (exclusion) হলো ছিদ্র', '<p><code>User = svc_sccm</code> বাদ দিলে attacker ওই account নিলেই অদৃশ্য। সবসময় কয়েকটা শর্ত একসাথে: <b>account + parent process + path + host দল</b>। আর প্রতিটা ছাড়ের কারণ ও তারিখ লিখুন।</p>')}
<h2>ভালো alert-এ যা থাকে</h2>
<ol><li><b>কী ঘটেছে</b>, এক বাক্যে।</li><li><b>কেন খারাপ</b> হতে পারে।</li><li><b>প্রথম ৩টা ধাপ:</b> কোন query চালাব।</li><li><b>চেনা false positive।</b></li><li>Asset-এর মালিক ও গুরুত্ব, ATT&CK।</li></ol>
<p>নিয়মটা সহজ: <b>analyst কী করবে তা লিখতে না পারলে rule চালু করবেন না।</b></p>
<h2>Detection-as-Code</h2>
${flow([['Git-এ rule', 'কে, কখন, কেন'], ['Pull request', 'আরেকজন পড়ে'], ['CI test', 'Syntax, ATT&CK tag, ভালো-খারাপ নমুনা', 'warn'], ['নিজে নিজে deploy', 'SIEM-এ', 'good'], ['ভুল হলে revert', 'এক মিনিটে আগের মতো', 'good']])}
${code('python: CI-তে প্রতিটা rule-এর জন্য', R`
for r in rules:
    self.assertTrue(any(mini_sigma.matches(r, e) for e in ev), r["title"])        # খারাপটা ধরে
for r in rules:
    for e in benign:
        self.assertFalse(mini_sigma.matches(r, e), r["title"])                    # ভালোটা ছাড়ে`)}
<h2>মান মাপা</h2>
${tbl(['মাপ', 'হিসাব', 'ভালো মানে'], [
  ['Precision', 'সত্যি alert ÷ সব alert', 'High severity-তে অন্তত অর্ধেক সত্যি'],
  ['Recall', 'ধরা পড়া ÷ সব আক্রমণ', 'Atomic test দিয়ে মাপুন; সঠিক সংখ্যা জানা কঠিন'],
  ['চুপ rule', '৯০ দিনে একবারও বাজেনি', 'ভাঙা, নাকি আক্রমণ হয়নি? test করুন'],
  ['Alert থেকে সিদ্ধান্ত', 'গড় মিনিট', 'বেশি হলে alert-এ তথ্য কম']
])}
${lab('নিজের rule, শুরু থেকে শেষ', `<ol><li><code>labs/rules/</code>-এ নতুন file: 7z বা rar-এর output <code>\\Users\\Public\\</code>-এ গেলে alert।</li><li><code>mini_sigma.py</code> দিয়ে চালান। FS01-এর ঘটনাটা ধরল?</li><li><code>data/windows.jsonl</code>-এ একটা বৈধ event হাতে যোগ করুন: IT দলের <code>7z.exe a D:\\Backup\\logs.7z</code>। Rule চুপ আছে?</li><li><code>test_labs.py</code> আবার চালান। তারপর <code>python3 make_data.py</code> দিয়ে data আগের মতো করুন।</li><li>Rule-এর সাথে analyst-এর জন্য ৩ ধাপের নির্দেশ লিখুন।</li><li>সাহস থাকলে SigmaHQ-র GitHub-এ কয়েকটা rule পড়ে নিজেরটার সাথে তুলনা করুন।</li></ol>`)}
${oops([
  ['IOC দিয়ে সব rule', 'সপ্তাহে বাসি', 'আচরণ; IOC আলাদা তালিকায়, মেয়াদসহ'],
  ['Test ছাড়া চালু', 'ঘরের নাম ভুল, কোনোদিন বাজবে না', 'প্রতিটার অন্তত একটা খারাপ নমুনা'],
  ['একটা rule-এ ২০টা আচরণ', 'কেন বাজল বোঝা যায় না', 'এক rule, এক আচরণ'],
  ['শুধু rule-এর সংখ্যা গোনা', '৮০০টার ৬০০টা মৃত', 'পরীক্ষিত ও প্রাসঙ্গিক কয়টা']
])}`,
sum: ['Sigma: logsource, selection, condition। ঘরের ভেতরে AND, তালিকায় OR।', 'প্রতিটা rule-এর দুটো test: ধরে আর ছাড়ে।', 'ছাড় দিলে কয়েকটা শর্ত একসাথে।', 'Analyst কী করবে তা না লিখে rule চালু নয়।'],
quiz: [
  { q: 'Sigma-তে এক selection-এর ভেতরে দুটো আলাদা ঘর মানে?', o: ['যেকোনো একটা মিললেই হবে', 'দুটোই মিলতে হবে', 'প্রথমটা বাদ', 'দ্বিতীয়টা ছাড়'], a: 1, why: 'আলাদা ঘর AND, আর একটা ঘরের তালিকার মানগুলো OR।' },
  { q: 'SCCM-এর জন্য false positive আসছে। সবচেয়ে নিরাপদ ছাড়?', o: ['PowerShell rule বন্ধ', 'সব SYSTEM account বাদ', 'SCCM-এর account + parent process + script path মিললে বাদ', 'রাতের alert বাদ'], a: 2, why: 'যত শর্ত একসাথে, attacker-এর জন্য ছিদ্র তত ছোট।' },
  { q: 'একটা rule ৯০ দিনে একবারও বাজেনি। প্রথমে কী করবেন?', o: ['মুছে দেবেন', 'আক্রমণটা lab-এ চালিয়ে দেখবেন বাজে কি না', 'Severity বাড়াবেন', 'কিছু না'], a: 1, why: 'হয়তো আক্রমণ হয়নি, হয়তো log আসে না বা ঘরের নাম বদলেছে। Test ছাড়া জানার উপায় নেই।' }],
iv: [
  ['একটা detection কীভাবে বানান, শুরু থেকে শেষ?', 'উৎস (incident/intel/ফাঁক), lab-এ আচরণ তৈরি করে log দেখা, hypothesis, rule, ভালো-খারাপ test, ৩০ দিনের backtest, runbook, কম severity-তে চালু, পরে tune ও নিয়মিত যাচাই।'],
  ['একটা rule-এ প্রচুর false positive। কী করবেন?', 'নমুনা দেখে সাধারণ কারণ, আচরণটা আরও নির্দিষ্ট করা, একাধিক শর্তের ছাড়, threshold বা correlation, তারপর আগের সত্যি ঘটনাগুলো এখনো ধরে কি না test।'],
  ['Precision আর recall-এর টানাপোড়েন?', 'কড়া করলে ভুল alert কমে কিন্তু আক্রমণ বাদ পড়তে পারে। Critical asset-এ recall, সাধারণ PC-তে precision-কে বেশি দাম দেওয়া যায়; দুর্বল সংকেত জুড়ে risk-based alerting।'],
  ['Detection-as-Code কেন?', 'Version, review, automated test, দ্রুত rollback, আর কে কেন বদলাল তার প্রমাণ।'],
  ['আপনার লেখা একটা rule ব্যাখ্যা করুন।', 'Lab-এর <code>win_schtasks_user_path</code>: কেন এই আচরণ, কোন log, কোন path, কী false positive, কীভাবে test করলেন, attacker কীভাবে এড়াতে পারে (COM বা PowerShell cmdlet দিয়ে task) আর তার জন্য 4698।']
]});
})();
