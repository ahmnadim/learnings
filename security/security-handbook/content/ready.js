/* আমি কি ready? পাতার তালিকা: [দক্ষতা, অধ্যায় id, দরকারি কি না] */
HB.ready = [
  { t: '🌐 Network ও Linux', d: 'প্রায় সব বিজ্ঞাপনে থাকে।', s: [
    ['TCP handshake এঁকে বোঝাতে পারি, আর SYN scan চিনতে পারি', 'packets', 1],
    ['/24, /26 দেখে কয়টা ঠিকানা বলতে পারি', 'network-basics', 1],
    ['DNS record দেখে SPF/DMARC ঠিক আছে কি না বলতে পারি', 'phishing', 1],
    ['grep, awk, sort, uniq দিয়ে log থেকে উত্তর বের করি', 'linux', 1],
    ['Permission, SUID আর sudo-র ঝুঁকি বুঝি', 'linux', 1],
    ['tcpdump/Wireshark দিয়ে pcap পড়ে গল্প বলতে পারি', 'packets', 1]] },
  { t: '🪟 Windows ও identity', d: 'অফিসের আক্রমণ এখানেই হয়।', s: [
    ['4624, 4625, 4688, 4728, 7045, 1102 না দেখে বলতে পারি', 'windows', 1],
    ['একটা process tree দেখে ভালো-খারাপ আলাদা করি', 'edr', 1],
    ['Kerberos ও Kerberoasting বোঝাতে পারি', 'active-directory', 1],
    ['MFA-র ধরনগুলোর পার্থক্য আর কীভাবে ভাঙে জানি', 'identity', 1],
    ['OAuth/OIDC flow আঁকতে আর JWT যাচাইয়ের ৫ ধাপ বলতে পারি', 'web-identity', 0]] },
  { t: '🔎 SOC ও detection', d: 'SIEM প্রায় সব junior পদে চাওয়া হয়।', s: [
    ['একটা alert ১৫ মিনিটে triage করে পরিষ্কার নোট লিখি', 'alert-triage', 1],
    ['SQL, SPL বা KQL-এ “ব্যর্থতার পরে সফল login” লিখতে পারি', 'siem-query', 1],
    ['একটা Sigma rule লিখে দুই দিকেই test করেছি', 'detection-engineering', 1],
    ['False positive কমাতে নিরাপদ ছাড় দিতে পারি', 'detection-engineering', 1],
    ['একটা hunt hypothesis থেকে report পর্যন্ত করেছি', 'threat-hunting', 0],
    ['IR-এর ধাপ ও প্রথম ঘণ্টার কাজ বলতে পারি', 'incident-response', 1],
    ['Timeline বানিয়ে তথ্য আর অনুমান আলাদা করি', 'forensics', 0]] },
  { t: '🛠️ Engineering', d: 'Analyst থেকে Engineer-কে এটাই আলাদা করে।', s: [
    ['Python-এ test-সহ একটা log tool লিখেছি', 'scripting', 1],
    ['একটা Linux server শক্ত করেছি, আগে-পরে মেপে', 'hardening', 1],
    ['Default-deny firewall ruleset লিখে পরীক্ষা করেছি', 'firewall', 1],
    ['KEV, EPSS, exposure দিয়ে vulnerability সাজাতে পারি', 'vulnerability', 1],
    ['Git-এ branch, PR ও review করে কাজ করি', 'scripting', 1],
    ['CI pipeline-এ secret ও code scan বসিয়েছি', 'cicd', 0]] },
  { t: '☁️ Cloud ও application', d: 'অনেক পদে বাড়তি, কিন্তু দ্রুত দরকারি হয়ে উঠছে।', s: [
    ['IAM policy পড়ে বিপজ্জনক অংশ ধরতে পারি', 'aws-security', 1],
    ['CloudTrail log থেকে কে কী করল বলতে পারি', 'cloud-cspm', 1],
    ['Dockerfile review করে ৫টা ভুল ধরতে পারি', 'containers', 0],
    ['SQLi, XSS, IDOR দেখাতে ও code-এ সারাতে পারি', 'web-attacks', 1],
    ['Code review-এ না-থাকা authorization ধরতে পারি', 'code-review', 0],
    ['একটা feature-এর ৩০ মিনিটের threat model চালাতে পারি', 'secure-architecture', 0]] },
  { t: '🎤 প্রমাণ ও যোগাযোগ', d: 'যোগ্যতা থাকলেও এটা ছাড়া কেউ জানবে না।', s: [
    ['GitHub-এ অন্তত ৩টা শেষ করা project, README-সহ', 'projects', 1],
    ['একটা পুরো incident report লিখেছি', 'case-study', 1],
    ['এক পাতার CV, প্রতিটা লাইনে ফল', 'job-prep', 1],
    ['একটা technical ঘটনা ৪ বাক্যে management-কে বলতে পারি', 'governance', 1],
    ['৫টা STAR গল্প তৈরি', 'job-prep', 1],
    ['অন্তত একটা mock interview দিয়েছি', 'job-prep', 0]] },
  { t: '🏗️ Program চালানো', d: 'Junior থেকে এগোতে এগুলো লাগে। পুরনো টিক ঠিক থাকতে এই ভাগ শেষে।', s: [
    ['Certificate chain-এর ৩টা ভুল error দেখে চিনতে পারি', 'pki', 1],
    ['API-র জন্য কে-কী-পারে table বানিয়ে test চালাই', 'api-security', 1],
    ['অফিসের VPN ও Wi-Fi নিরাপদ কি না বলতে পারি', 'secure-network', 1],
    ['Backup থেকে সত্যি restore করেছি, সময় মেপে', 'resilience', 1],
    ['ঝুঁকি “কারণ → ঘটনা → ফল”-এ লিখতে পারি', 'grc', 1],
    ['স্থায়ী admin কমানোর পরিকল্পনা বোঝাতে পারি', 'privileged-access', 0],
    ['Conditional Access-এর ফাঁক খুঁজতে পারি', 'azure-entra', 0],
    ['সীমাসহ একটা playbook লিখে test করেছি', 'soar', 0],
    ['একটা purple চক্র চালিয়ে ফাঁক ঠিক করেছি', 'purple-deception', 0],
    ['Breach-এ কাকে, কখন জানাতে হয় জানি', 'privacy-law', 0],
    ['Mastery অধ্যায়ের ৪টা capstone শেষ', 'mastery', 0]] }
];
