(() => { const R = String.raw;

HB.ch({ id: 'projects', part: 8, title: '৬টা portfolio project', en: 'Portfolio Projects',
goals: ['GitHub-এ দেখানোর মতো ৬টা কাজ বানাতে', 'প্রতিটার README এমনভাবে লিখতে যেন ২ মিনিটে বোঝা যায়', 'কোনটা কোন পদের জন্য সেটা জানতে'],
body: `
<p>“আমি SIEM জানি” সবাই লেখে। “এই হলো আমার SOC lab, এই ১০টা rule, এই test, আর এই হলো যেটা কাজ করেনি”, এটা খুব কম মানুষ দেখাতে পারে। অভিজ্ঞতা না থাকলে <b>প্রমাণই আপনার অভিজ্ঞতা</b>।</p>
${tbl(['#', 'Project', 'প্রমাণ করে', 'সময়', 'কোন পদ'], [
  ['১', 'নিজের SOC lab', 'SIEM চালানো, log আনা, alert দেখা', '১৫ ঘণ্টা', 'SOC, Security Engineer'],
  ['২', 'Python log analyzer', 'Code, test, security চিন্তা', '১০ ঘণ্টা', 'সব'],
  ['৩', '১০টা detection rule', 'Detection engineering', '১৫ ঘণ্টা', 'SOC, Detection'],
  ['৪', 'Cloud hardening + pipeline', 'AWS, Terraform, CI/CD', '২০ ঘণ্টা', 'Cloud, DevSecOps'],
  ['৫', 'Threat model + code review', 'AppSec, architecture, লেখা', '৮ ঘণ্টা', 'AppSec, Security Engineer'],
  ['৬', 'পুরো incident report', 'তদন্ত ও যোগাযোগ', '৮ ঘণ্টা', 'SOC, IR']
], 'সময় আনুমানিক। সব ছয়টা লাগবে না: পছন্দের পদ অনুযায়ী ৩টা খুব ভালো করে করুন')}
${warn('নিজের কাজ নিজে করুন', 'এই বইয়ের lab file হুবহু কপি করে নিজের বলে দেখাবেন না। Interview-এ দুটো প্রশ্নেই ধরা পড়বে। এগুলোকে শুরু ধরে বদলান, বাড়ান, আর উৎস উল্লেখ করুন।')}

<h2>Project ১: নিজের SOC lab</h2>
${graph({ h: 240, nodes: { a: [100, 60, 'Attacker VM\nKali', 'bad'], l: [330, 60, 'Linux VM\nagent', 'info'], w: [330, 180, 'Windows VM\nSysmon + agent', 'info'], s: [590, 120, 'Wazuh\nserver', 'good'] }, edges: [['a', 'l', 'SSH চেষ্টা', 'bad'], ['a', 'w', 'test', 'bad'], ['l', 's', 'log'], ['w', 's', 'log']], cap: 'সব VM একটা host-only network-এ; internet থেকে আলাদা' })}
<ol><li>Wazuh server বসান (official quickstart), Linux ও Windows agent জুড়ুন।</li><li>৫টা আক্রমণ অনুকরণ করুন, সব নিজের VM-এ: SSH brute force, নতুন user, scheduled task, EICAR file, log মোছা। <b>Atomic Red Team</b> সাহায্য করবে।</li><li>প্রতিটার table: কী চালালাম → কোন log → কোন alert → কত সেকেন্ডে।</li><li>অন্তত একটা আক্রমণ ধরা পড়বে না। <b>সেটার জন্য নিজে rule লিখুন।</b> Project-এর সবচেয়ে দামি অংশ এটাই।</li></ol>
<p><b>শেষ মানে:</b> network-এর ছবি, ৫ লাইনের table, ১টা নিজের rule, ৩টা শেখা।</p>
<p><b>৮ GB RAM-এর laptop?</b> Wazuh server একা ৮ GB চায়। বিকল্প: একটা cloud VM (কাজ শেষে বন্ধ, budget alert), অথবা শুধু Linux agent, অথবা project ২ ও ৩ দিয়ে শুরু; ওগুলোতে কোনো VM লাগে না।</p>

<h2>Project ২: Python log analyzer</h2>
<ol><li>আপনি যে log চেনেন সেটা নিন: nginx, sshd, বা Windows event-এর JSON।</li><li>অন্তত ৩টা detection: brute force, spraying, ব্যর্থতার পরে সফল।</li><li><code>--json</code> output, <code>--threshold</code> option, ভাঙা লাইনে থেমে না যাওয়া।</li><li>৬টা test: তিনটা খারাপ ধরে, দুটো ভালো ছাড়ে, একটা ভাঙা input।</li><li>১০ লাখ লাইনে কত সেকেন্ড, কত memory: মেপে লিখুন।</li></ol>
<p><b>শেষ মানে:</b> <code>git clone</code> করে দুই command-এ চলে, CI-তে test সবুজ।</p>

<h2>Project ৩: ১০টা detection rule</h2>
${code('repo-র গঠন', R`
detections/
├── rules/windows/office_spawns_shell.yml
├── tests/office_spawns_shell/{malicious.json,benign.json}
├── docs/office_spawns_shell.md      ← কেন, false positive, analyst-এর ৩ ধাপ, কীভাবে এড়ানো যায়
├── coverage.json                    ← ATT&CK Navigator layer
└── .github/workflows/test.yml       ← প্রতিটা PR-এ সব test`)}
<p><b>শেষ মানে:</b> প্রতিটা rule-এর দুটো নমুনা আছে, আর অন্তত ৩টা rule-এর docs-এ “attacker এটা এভাবে এড়াতে পারে” লেখা। শেষেরটা খুব কম প্রার্থী লেখে।</p>

<h2>Project ৪: Cloud hardening + pipeline</h2>
<ol><li>Terraform দিয়ে ছোট একটা app: VPC, private subnet, একটা server বা Lambda, S3।</li><li>প্রথমে <b>ইচ্ছে করে দুর্বল</b> version। Prowler আর Trivy চালিয়ে ফল রাখুন।</li><li>ঠিক করুন; আবার চালান। আগে-পরের table।</li><li>GitHub Actions: OIDC দিয়ে AWS, PR-এ scan, High থাকলে block।</li><li>শেষে <code>terraform destroy</code>, আর খরচ কত হলো লিখুন।</li></ol>
<p><b>শেষ মানে:</b> লাল PR-এর ছবি, সবুজ PR-এর ছবি, আর ৩টা সিদ্ধান্তের কারণ। Account ID আর secret ছবি থেকে ঢেকে দিন।</p>

<h2>Project ৫: Threat model + code review</h2>
<ol><li>একটা open source app বাছুন (ছোট, যেমন একটা notes app)।</li><li><code>threat-model.md</code> ছাঁচে: ছবি, ১০টা ঝুঁকি, শীর্ষ ৩।</li><li>সেই শীর্ষ ৩ ধরে code পড়ুন। পেলে? লিখুন, সমাধানসহ।</li><li>আসল দুর্বলতা পেলে <b>প্রকাশ করবেন না</b>; repo-র <code>SECURITY.md</code> বা private report দিয়ে জানান, ঠিক হওয়ার পরে তাদের সম্মতিতে লিখুন।</li></ol>
<p>নিজে আক্রমণ চালাবেন শুধু নিজের computer-এ চালানো কপিতে, অন্যের চলমান site-এ নয়।</p>

<h2>Project ৬: পুরো incident report</h2>
<p><a href="#/ch/case-study">Case study</a>-র lab data, বা CyberDefenders/Blue Team Labs-এর একটা challenge। দুই ভাগে: ১ পাতার management সারাংশ, ৪-৬ পাতার technical অংশ। ছাঁচ: <code>labs/templates/incident-report.md</code>। Challenge-এর নিয়মে write-up প্রকাশের অনুমতি আছে কি না দেখে নিন।</p>

<h2>যে README পড়া হয়</h2>
${code('markdown', R`
# SSH Attack Detector
auth.log থেকে brute force, spraying আর সফল অনুপ্রবেশ ধরে। ১০ লাখ লাইন ৪ সেকেন্ডে।

![ফলের ছবি](docs/output.png)

## চালান
python3 detect.py sample.log

## কীভাবে কাজ করে
IP-প্রতি ব্যর্থতা আর আলাদা user গোনে ... (৫ লাইন, একটা ছবি)

## সীমা
- একটা botnet প্রতি IP থেকে একবার চেষ্টা করলে ধরে না → user-প্রতি গোনা যোগ করব
- শুধু OpenSSH-এর log

## কী শিখলাম
প্রথম version-এ service account-এর ভুল password-এ ৪০টা মিথ্যা alert এসেছিল। ঠিক করেছি ...`)}
<p>একজন hiring manager গড়ে এক-দুই মিনিট দেবেন। তাই প্রথম তিন লাইনে: <b>কী করে, ছবি, কীভাবে চালায়</b>। আর <b>“সীমা”</b> অংশটা বাদ দেবেন না; ওটাই দেখায় আপনি engineer-এর মতো ভাবেন।</p>
${lab('প্রথম project আজই', '<ol><li>GitHub-এ নতুন repo। README-তে শুধু ৩ লাইন: কী বানাব, কেন, কবে।</li><li>Profile-এ নাম, এক লাইনের পরিচয়, LinkedIn।</li><li>প্রথম commit আজ। ছোট হোক।</li><li>প্রতি সপ্তাহে একদিন: কী করলাম, কোথায় আটকালাম, ৫ লাইন।</li><li>Push-এর আগে প্রতিবার: secret নেই, অফিসের কিছু নেই, ছবিতে আসল IP বা নাম নেই।</li></ol>')}
${oops([
  ['১৫টা আধা-শেষ repo', 'কোনোটাই পড়া হয় না', '৩টা শেষ করা, pin করা'],
  ['Tutorial হুবহু', 'প্রশ্ন করলেই ধরা', 'নিজের একটা বদল + কেন'],
  ['অফিসের data বা screenshot', 'চাকরি ও আইনি ঝুঁকি', 'সব বানানো data'],
  ['ফল শুধু “কাজ করে”', 'শেখা বোঝা যায় না', 'সংখ্যা, সীমা, ভুল']
])}`,
sum: ['৩টা শেষ করা project, ১৫টা আধা-শেষের চেয়ে ভালো।', 'প্রতিটায়: কী করে, কীভাবে চালায়, সীমা, কী শিখলাম।', 'যা ধরা পড়েনি আর কীভাবে ঠিক করলেন, সেটাই সবচেয়ে দামি গল্প।', 'অফিসের data কখনো নয়।'],
quiz: [
  { q: 'Portfolio README-র কোন অংশ সবচেয়ে বেশি পার্থক্য গড়ে?', o: ['লম্বা ভূমিকা', 'কাজের সীমা ও কী শিখলাম', '২০টা badge', 'License'], a: 1, why: 'সীমা জানা মানে আসলেই বানিয়েছেন ও ভেবেছেন।' },
  { q: 'Open source project-এ আসল দুর্বলতা পেলেন। কী করবেন?', o: ['Twitter-এ post', 'Public issue খুলবেন', 'Private-এ maintainer-কে জানাবেন', 'চুপ থাকবেন'], a: 2, why: 'Coordinated disclosure: ঠিক হওয়ার আগে প্রকাশ করলে user-রা বিপদে পড়ে।' },
  { q: 'Lab data দিয়ে করা কাজ interview-এ কীভাবে বলবেন?', o: ['আসল চাকরির কাজ বলে', 'স্পষ্ট করে বলে যে এটা lab/অনুশীলন', 'না বলে', 'কোম্পানির নাম বানিয়ে'], a: 1, why: 'Security হলো বিশ্বাসের পেশা। একটা মিথ্যাই যথেষ্ট বাদ পড়ার জন্য।' }],
iv: [
  ['আপনার সবচেয়ে গর্বের project কোনটা?', 'কেন বানালেন, আপনার সিদ্ধান্ত, একটা বাধা ও সমাধান, মাপা ফল, আর এখন করলে কী বদলাতেন। ২ মিনিট, তারপর থামুন।'],
  ['এই project-এ কী কাজ করেনি?', 'সত্যি একটা ব্যর্থতা: যেমন প্রথম rule-এ ৪০টা মিথ্যা alert, কীভাবে খুঁজলেন, কীভাবে ঠিক করলেন।'],
  ['আমি যদি এটা ১০০০ server-এ চালাতে চাই?', 'সীমা স্বীকার করুন: একটা যন্ত্রে file পড়া। তারপর নকশা: agent, queue, কেন্দ্রীয় store, ভাগ করে গোনা, নজরদারি।'],
  ['এটা আপনি নিজে করেছেন, নাকি AI?', 'সৎভাবে: কোথায় AI সাহায্য নিয়েছেন, আর কীভাবে যাচাই করেছেন। তারপর যেকোনো লাইন ব্যাখ্যা করতে পারা চাই; না পারলে সেটা repo-তে রাখবেন না।'],
  ['আপনার lab-এর সীমা কী?', 'আসল environment-এর শব্দ, পরিমাণ, মানুষ আর রাজনীতি নেই। তাই কী শিখতে চান চাকরিতে, সেটা বলুন।']
]});

HB.ch({ id: 'job-prep', part: 8, title: 'CV থেকে interview', en: 'Getting the Job',
goals: ['চাকরির বিজ্ঞাপন ঠিকভাবে পড়তে', 'প্রমাণসহ CV লিখতে', 'Interview-এর ৫ ধরনের প্রশ্ন সামলাতে', 'প্রথম ৯০ দিনের পরিকল্পনা বলতে'],
body: `
<p>আপনি তৈরি হয়েছেন, এবার সেটা অন্যকে বোঝাতে হবে। এটাও একটা দক্ষতা, আর অনুশীলনে আসে।</p>
<h2>বিজ্ঞাপন পড়া: ইচ্ছাতালিকা বনাম দরকার</h2>
${code('নমুনা বিজ্ঞাপন (বানানো)', R`
Security Engineer (Junior)
- 1-3 years in security or IT                          ← IT, lab, project দিয়ে আংশিক পূরণ হয়
- Experience with a SIEM (Splunk, Sentinel, Wazuh)     ← মূল দরকার
- Scripting in Python or Bash                          ← মূল দরকার
- Linux and networking fundamentals                    ← মূল দরকার
- Knowledge of AWS or Azure is a plus                  ← বাড়তি
- CISSP, CEH preferred                                 ← ইচ্ছা; junior-এ CISSP অবাস্তব`)}
<p>প্রতিটা লাইনের পাশে লিখুন: <b>আছে (প্রমাণ কী?) / শিখছি / নেই</b>। মূল দরকারের বেশির ভাগ “আছে” হলে আবেদন করুন। ১০০% মেলার অপেক্ষা করবেন না।</p>
${tbl(['পদের নাম', 'শুরুতে কতটা সম্ভব', 'মূল চাওয়া'], [
  ['SOC Analyst L1', 'সবচেয়ে সহজ শুরু', 'Triage, log, লেখা, shift-এ কাজ'],
  ['Junior / Associate Security Engineer', 'ভালো project থাকলে', 'Linux, SIEM, script, hardening'],
  ['IT Support / SysAdmin → Security', 'খুব কার্যকর ঘুরপথ', 'AD, network; ভেতর থেকে বদলি'],
  ['GRC Analyst', 'লেখা ভালো হলে', 'Framework, risk, প্রমাণ সংগ্রহ'],
  ['Cloud / Detection / AppSec Engineer', 'সাধারণত ২+ বছর পরে', 'একটা দিকে গভীরতা']
])}
<h2>CV: কাজ + কীভাবে + ফল</h2>
${tbl(['দুর্বল', 'শক্ত'], [
  ['Familiar with SIEM tools', 'Built a Wazuh lab with 3 monitored hosts; simulated 5 ATT&CK techniques, found 1 undetected, and wrote a rule that catches it'],
  ['Good at Python', 'Wrote a tested Python tool that flags SSH brute force and spraying; processes 1M log lines in 4 s (GitHub link)'],
  ['Knowledge of vulnerability management', 'Ranked 60 findings using KEV, EPSS and asset exposure; cut the urgent list to 3'],
  ['Hard working team player', '(মুছে ফেলুন)']
], 'সংখ্যাগুলো উদাহরণ। নিজের আসল সংখ্যা বসান; যা করেননি তা কখনো নয়')}
<ul><li>এক পাতা। PDF। ছবি বা নম্বর-দেওয়া skill bar নয়।</li><li>ক্রম: নাম ও link → ২ লাইনের সারাংশ → skill (দলে ভাগ করা) → <b>project</b> → অভিজ্ঞতা → শিক্ষা, certificate।</li><li>বিজ্ঞাপনের শব্দ ব্যবহার করুন, যদি সত্যি হয়। ওরা “SIEM” লিখলে আপনিও “SIEM”।</li><li>IT-র পুরনো কাজকে security-র চোখে লিখুন: “২০০ user-এর AD account ও permission সামলেছি।”</li><li>NID, পুরো ঠিকানা, জন্মতারিখ লাগে না। আপনি security-র মানুষ!</li></ul>
${code('CV-র সারাংশ', R`Junior security engineer with hands-on SIEM, detection and Linux hardening projects (github.com/you).
Two years in IT support: Active Directory, networking, 200+ users. Looking to move into security operations.`)}
<h2>Interview-এর পাঁচ ধরনের প্রশ্ন</h2>
<h3>১. জ্ঞান: “SYN scan কী?”</h3>
<p>৩ ধাপে: এক বাক্যে সংজ্ঞা → উদাহরণ → কেন গুরুত্বপূর্ণ বা কীভাবে ধরা যায়। ৬০ সেকেন্ডে থামুন।</p>
<h3>২. পরিস্থিতি: “রাত ২টায় DC-তে নতুন admin তৈরি হলো”</h3>
${flow([['প্রশ্ন করুন', 'কে করল? ticket আছে?'], ['যাচাই', '4720, 4728, source host'], ['ব্যাপ্তি', 'ওই account আর কী করেছে?'], ['থামান', 'Disable, session বাতিল', 'bad'], ['জানান', 'কাকে, কখন', 'warn'], ['পরে', 'মূল কারণ, rule', 'good']])}
<p>তাঁরা “ঠিক উত্তর” নয়, <b>আপনার চিন্তার ক্রম</b> দেখছেন। তাই জোরে ভাবুন, আর আগে প্রশ্ন করুন।</p>
<h3>৩. হাতে-কলমে: log দেখিয়ে “কী দেখছেন?”</h3>
<p>আগে বলুন এটা কোন log, কোন ঘর কী। তারপর স্বাভাবিক কোনটা, অস্বাভাবিক কোনটা। শেষে “আর কোন log চাইতেন?”</p>
<h3>৪. নকশা: “একটা ৫০ জনের startup-এর security কীভাবে শুরু করবেন?”</h3>
<details class="iv"><summary>নমুনা উত্তর</summary><div><p>“আগে জিজ্ঞেস করব কী data, কোন আইন, কী বিপদ সবচেয়ে বেশি। তারপর ঝুঁকি কমার ক্রমে: (১) SSO + phishing-resistant MFA, password manager। (২) Laptop: MDM, disk encryption, EDR, automatic update। (৩) Backup আর একবার restore। (৪) Cloud: আলাদা account, log, public access বন্ধ। (৫) Code: secret scan, dependency scan, branch protection। (৬) এক পাতার incident plan আর একটা মহড়া। প্রথম মাসে ১-৩; SIEM পরে, কারণ দেখার মানুষ নেই।” শেষের ট্রেড-অফটাই নম্বর আনে।</p></div></details>
<h3>৫. আচরণ: “কোনো ভুলের কথা বলুন”</h3>
<p><b>STAR:</b> পরিস্থিতি (Situation), দায়িত্ব (Task), আপনি কী করলেন (Action), ফল (Result), সাথে কী শিখলেন। ৫টা গল্প আগে তৈরি রাখুন: একটা ভুল, একটা মতভেদ, একটা চাপ, নিজে শেখা কিছু, অন্যকে সাহায্য।</p>
<h2>“জানি না” বলার শিল্প</h2>
<p>❌ বানিয়ে বলা। ❌ শুধু “জানি না”। ✅ “এটা ব্যবহার করিনি। নাম শুনে মনে হচ্ছে X-এর মতো কিছু। আমি প্রথমে documentation-এ Y দেখতাম, আর lab-এ চালিয়ে যাচাই করতাম।” Security দলে সবচেয়ে বিপজ্জনক মানুষ সে, যে না জেনেও নিশ্চিত।</p>
<h2>আপনি যা জিজ্ঞেস করবেন</h2>
<ol><li>প্রথম ৩ মাসে আমার সফলতা কীভাবে মাপা হবে?</li><li>দিনে কয়টা alert, কতজন দেখেন?</li><li>শেষ বড় incident-এর পরে কী বদলেছে?</li><li>Developer দলের সাথে security-র সম্পর্ক কেমন?</li><li>এই পদটা কেন খালি?</li></ol>
<h2>প্রথম ৯০ দিন (এটা interview-এও বলুন)</h2>
${tbl(['সময়', 'লক্ষ্য'], [
  ['১-৩০', 'শোনা: environment, মানুষ, playbook; ৫টা পুরনো incident পড়া; কিছু ভাঙা নয়'],
  ['৩১-৬০', 'ছোট জয়: সবচেয়ে noisy rule ঠিক করা, একটা হাতে করা কাজ automate'],
  ['৬১-৯০', 'একটা ফাঁক নিজে খুঁজে, পরিকল্পনা ও মাপাসহ শেষ করা']
])}
<h2>বাংলাদেশ থেকে: কয়েকটা কথা</h2>
<ul><li>শুরু করার জায়গা: bank, telecom, MSSP, software কোম্পানির IT/infra দল, আর বিদেশি কোম্পানির SOC।</li><li>Remote কাজে ইংরেজিতে লেখা report-ই আপনার interview। এই বই বাংলায় পড়ুন, কিন্তু <b>README আর report ইংরেজিতে লিখুন</b>।</li><li>স্থানীয় community, CTF আর meetup-এ যান; অনেক চাকরি বিজ্ঞাপনের আগেই ভরে যায়।</li><li>চাকরির নামে টাকা চাইলে, বা interview-এর নামে অচেনা program চালাতে বললে সাবধান। Security প্রার্থীদের লক্ষ্য করে এমন ফাঁদ সত্যিই আছে।</li></ul>
${lab('৪ সপ্তাহের অভিযান', '<ol><li><b>সপ্তাহ ১:</b> ১০টা আসল বিজ্ঞাপন জোগাড় করে দরকারগুলো গুনুন। কোনটা সবচেয়ে বেশি আসে? <a href="#/ready">আমি কি ready?</a>-র সাথে মেলান।</li><li><b>সপ্তাহ ২:</b> CV, ৩টা project pin, LinkedIn। দুজনকে দিয়ে পড়ান।</li><li><b>সপ্তাহ ৩:</b> রোজ <a href="#/interview">Interview প্রশ্ন</a> থেকে এলোমেলো ৫টা, phone-এ record করে শুনুন। ১টা mock interview।</li><li><b>সপ্তাহ ৪:</b> ১০টা বাছা আবেদন, প্রতিটায় CV একটু বদলে। একটা table: কোথায়, কবে, কী হলো, কোন প্রশ্নে আটকালাম।</li><li>প্রত্যাখ্যান আসবে। প্রতিটার পরে একটা জিনিস শিখে তালিকায় টিক দিন।</li></ol>')}
${oops([
  ['CV-তে যা জানেন না', 'প্রথম প্রশ্নেই শেষ', 'যা লিখবেন, ৫ মিনিট বলতে পারা চাই'],
  ['একই CV ২০০ জায়গায়', 'সাড়া নেই', '১০টা বাছা, মিলিয়ে লেখা'],
  ['শুধু tool-এর নাম', 'সবাই লেখে', 'Tool দিয়ে কী সমস্যা মেটালেন'],
  ['আগের অফিসের গোপন কথা', 'বিশ্বাস নষ্ট', 'সাধারণ করে বলুন; এটাও পরীক্ষা']
])}`,
sum: ['মূল দরকারের বেশির ভাগ মিললেই আবেদন।', 'CV-র প্রতিটা লাইন: কাজ + কীভাবে + ফল, সত্যি সংখ্যা।', 'Interview-এ জোরে ভাবুন, আগে প্রশ্ন করুন।', '“জানি না, তবে এভাবে বের করতাম” একটা ভালো উত্তর।'],
quiz: [
  { q: 'বিজ্ঞাপনের সব শর্ত মেলে না, কিন্তু মূলগুলোর বেশির ভাগ মেলে। কী করবেন?', o: ['আরও এক বছর অপেক্ষা', 'আবেদন, ফাঁকগুলো সৎভাবে বলে', 'CV-তে বাকিগুলো বানিয়ে লেখা', 'শুধু LinkedIn-এ like'], a: 1, why: 'বিজ্ঞাপন অনেকটাই ইচ্ছাতালিকা। সততা + শেখার প্রমাণ কাজ করে।' },
  { q: 'Scenario প্রশ্নে প্রথমে কী করা ভালো?', o: ['সাথে সাথে server বন্ধ করার কথা', 'কয়েকটা স্পষ্ট করার প্রশ্ন', 'Tool-এর নাম বলা', 'চুপ থাকা'], a: 1, why: 'তথ্য না জেনে সিদ্ধান্ত নেওয়া বাস্তবেও ভুল। প্রশ্নগুলোই আপনার চিন্তা দেখায়।' },
  { q: 'যে প্রশ্নের উত্তর জানেন না?', o: ['আত্মবিশ্বাসে আন্দাজ', 'জানি না বলে কীভাবে বের করতেন বলা', 'বিষয় বদলানো', 'উল্টো প্রশ্ন'], a: 1, why: 'সততা আর অনুসন্ধানের পদ্ধতি, দুটোই দেখা হয়।' }],
iv: [
  ['নিজের সম্পর্কে বলুন।', '৬০-৯০ সেকেন্ড: এখন কী করেন → security-তে কী বানিয়েছেন (একটা সংখ্যা) → কেন এই পদ। জীবনকাহিনি নয়।'],
  ['আমাদের কোম্পানি সম্পর্কে কী জানেন?', 'তাদের পণ্য, কোন data রাখে, তাই কোন ঝুঁকি বেশি মনে হয়, আর engineering blog বা status page থেকে একটা জিনিস। তাদের system scan করে আসবেন না!'],
  ['সহকর্মী security নিয়ম ভাঙছে দেখলে?', 'আগে ব্যক্তিগতভাবে কথা ও কারণ বোঝা, নিরাপদ পথ দেখানো; গুরুতর বা ইচ্ছাকৃত হলে নিয়ম অনুযায়ী জানানো। দোষ নয়, ঝুঁকি।'],
  ['একসাথে পাঁচটা জরুরি কাজ। কীভাবে সামলান?', 'চলমান ক্ষতি, প্রভাব ও সময়সীমা দিয়ে ক্রম, manager-এর সাথে মেলানো, যা হবে না সেটা আগেই জানানো। একটা আসল উদাহরণ।'],
  ['বেতনের প্রত্যাশা?', 'আগে থেকে বাজার দেখে সীমা ঠিক রাখুন; আগে পদের পরিধি জানতে চান; তারপর সীমা বলুন, ভদ্রভাবে ও কারণসহ।']
]});
})();
