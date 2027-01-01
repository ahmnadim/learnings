/* একটা সাধারণ XDR platform-এর menu। কোনো নির্দিষ্ট প্রতিষ্ঠানের data এখানে নেই। */
HB.map = [
  { t: 'Operations: রোজকার কাজ', d: 'সকালে এসে প্রথমে এখানেই তাকাবেন।', r: [
    ['Overview', 'সব মিলিয়ে অবস্থা, আক্রমণের ৫ ধাপ', 'শেষের দিকের ধাপে (Propagation, Exfiltration) কিছু আছে কি?', 'kill-chain'],
    ['Correlated Threats', 'অনেক উৎস জুড়ে বানানো alert', 'Critical + New, সবার উপরেরটা', 'siem-xdr'],
    ['Alerts', 'একক alert, যেমন Sysmon থেকে', 'Severity, কোন host, কোন process', 'alert-triage'],
    ['Incidents → Management', 'নিশ্চিত ঘটনার তালিকা', 'মালিকহীন বা পুরনো P1/P2', 'incident-response'],
    ['Incidents → States', 'ঘটনা কোন ধাপে', 'অনেক দিন এক জায়গায় আটকে আছে কোনটা', 'incident-response'],
    ['Incidents → Classification', 'ঘটনার ধরন', 'কোন ধরন বারবার ফিরছে', 'incident-response']] },
  { t: 'Investigation: তদন্ত', d: 'সন্দেহ হলে গভীরে যাওয়ার জায়গা।', r: [
    ['Threat Hunting', 'নিজে প্রশ্ন করে খোঁজা', 'ছোট সময় + একটা IP/host/user দিয়ে শুরু', 'threat-hunting'],
    ['Remote Admin', 'RDP, SSH দিয়ে দূর থেকে চালানো', 'অচেনা উৎস, অসময়', 'lateral-movement'],
    ['Brute Force', 'বারবার login চেষ্টা', 'এরপর সফল login হয়েছে কি?', 'brute-force'],
    ['Lateral Movement', 'ভেতরে ছড়ানো', 'এক উৎস থেকে অনেক গন্তব্য', 'lateral-movement'],
    ['Threat Intel', 'চেনা খারাপ IP/domain-এর সাথে মিল', 'যোগাযোগটা কে শুরু করেছে, allowed কি না', 'threat-intel'],
    ['C&amp;C Intrusion', 'Malware-এর নির্দেশ নেওয়া', 'নিয়মিত সময়ের ছন্দ (beacon)', 'c2'],
    ['Data Exfiltration', 'Data বাইরে যাওয়া', 'কত, কখন, কোথায়, কে', 'exfiltration'],
    ['OT/IoT Threats', 'কারখানা ও ছোট যন্ত্র', 'IT যন্ত্র কি OT protocol-এ কথা বলছে?', 'ot-iot']] },
  { t: 'Visibility: কী দেখা যাচ্ছে', d: 'প্রতিটা উৎসের নিজের পাতা।', r: [
    ['Network', 'IDS-এর alert', 'কোন IP সবচেয়ে বেশি আক্রান্ত', 'ids-ips'],
    ['Identities Access', 'AD-র ঝুঁকিপূর্ণ account', 'Domain Admin সংখ্যা বদলেছে?', 'active-directory'],
    ['Firewall', 'সীমানার traffic', 'Allowed কিন্তু High/Critical', 'firewall'],
    ['WAF', 'Website-এ আক্রমণ', 'Block হয়নি এমন আক্রমণ', 'waf'],
    ['EDR', 'যন্ত্রে সন্দেহজনক আচরণ', 'High severity unresolved', 'edr'],
    ['Database', 'Database-এ কে কী করল', 'বড় SELECT, DROP, GRANT', 'database-security'],
    ['CSPM', 'Cloud-এর ভুল setting', 'Public হয়ে থাকা resource', 'cloud-cspm'],
    ['Web', 'Website scan-এর ফল', 'Info বাদ দিয়ে Medium+', 'hardening']] },
  { t: 'Assets ও Posture: নিজের ঘর গোছানো', d: 'আক্রমণের আগেই ফাঁক বন্ধ করার কাজ।', r: [
    ['Assets → Agents', 'কোন যন্ত্রে sensor আছে', 'Disconnected কোনগুলো, কেন?', 'edr'],
    ['Assets → Inventory', 'Network-এ কী কী আছে', 'গতকাল ছিল না এমন নতুন host', 'attack-surface'],
    ['SafeCheck → Configuration', 'Setting-এর Pass/Fail', 'গত সপ্তাহে Pass, এখন Fail', 'hardening'],
    ['SafeCheck → Vulnerability', 'CVE-র তালিকা', 'KEV + internet-এ খোলা', 'vulnerability'],
    ['SafeCheck → Web', 'Website-এর quick / comprehensive scan', 'অনুমতি আছে তো?', 'scanning-pentest'],
    ['Exposure → Credential Leakage', 'ফাঁস হওয়া password', 'Account এখনো চালু?', 'brute-force'],
    ['Exposure → Discovery', 'বাইরে থেকে আপনাকে কেমন দেখায়', 'ভুলে যাওয়া subdomain', 'attack-surface']] },
  { t: 'Administration ও AI', d: 'Platform নিজে চালানো।', r: [
    ['Tenant / User Management', 'কোন প্রতিষ্ঠান, কে কী পারে', 'অদরকারি admin, চাকরি ছাড়া লোক', 'governance'],
    ['Audit Logs', 'Platform-এ কে কী করল', 'অচেনা IP থেকে admin কাজ', 'governance'],
    ['Scheduled Scans', 'নিয়মিত scan', 'সময়টা SOC জানে তো?', 'scanning-pentest'],
    ['Reports', 'Management-এর জন্য সারাংশ', 'সংখ্যা নয়, সিদ্ধান্ত', 'governance'],
    ['Insights', 'AI সহকারী', 'উত্তরটা মূল data দিয়ে মেলান', 'ai-security']] }
];
