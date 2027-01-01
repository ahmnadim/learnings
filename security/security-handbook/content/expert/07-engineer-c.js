(() => { const R = String.raw;

HB.more('aws-security', { body: `
<h2>IAM-এর পুরো সিদ্ধান্ত, চালিয়ে দেখা</h2>
<p>“Admin policy দিয়েছি, তবু AccessDenied!” অথবা “শুধু পড়ার অধিকার দিয়েছি, তবু মুছে ফেলল!” দুটোরই উত্তর একটা ক্রমে। <code>labs/iam_eval.py</code> সেই ক্রমের সরল রূপ:</p>
${flow([['Explicit deny?', 'যেকোনো policy-তে একটা থাকলেই শেষ', 'bad'], ['SCP / RCP', 'Organization-এর ছাদ', 'warn'], ['Boundary', 'এই role-এর ছাদ', 'warn'], ['Identity বা resource', 'একই account-এ একটাই যথেষ্ট', 'info'], ['অন্য account?', 'দুটোই লাগে', 'info']])}
${code('bash', 'python3 iam_eval.py', R`
ALLOW  পড়া, policy আছে                     identity
DENY   মোছা, policy নেই                     কেউ allow দেয়নি (implicit deny)
DENY   admin, কিন্তু boundary শুধু পড়া     boundary এটার ছাদ দেয়নি
DENY   admin, অন্য region                   SCP: explicit deny (OnlyMumbai)
DENY   http দিয়ে পড়া                      resource: explicit deny (NeedTLS)
DENY   অন্য account, শুধু bucket রাজি       অন্য account: দুদিকের allow লাগে
ALLOW  access key, MFA নেই: Bool            identity
DENY   access key, MFA নেই: BoolIfExists    identity: explicit deny (NeedMFA)`)}
<h3>শেষ দুই লাইন: এক শব্দের ভুল</h3>
<p>দল লিখেছে “MFA না থাকলে IAM ছোঁয়া বন্ধ”:</p>
${code('json', R`
"Effect": "Deny", "Action": "iam:*", "Resource": "*",
"Condition": { "Bool": { "aws:MultiFactorAuthPresent": "false" } }`)}
<p>Console-এ test করে দেখল কাজ করছে। কিন্তু <b>দীর্ঘমেয়াদি access key</b> দিয়ে এলে এই key-টাই request-এ থাকে না। “নেই” আর “false” এক জিনিস নয়, তাই শর্ত মেলে না, deny চলে না, আর চুরি হওয়া key দিয়ে নতুন admin বানানো যায়। সমাধান <code>BoolIfExists</code>: না থাকলেও false ধরো।</p>
${tbl(['শর্ত লেখার ফাঁদ', 'কী ঘটে'], [
  ['<code>Bool</code> দিয়ে Deny, key অনুপস্থিত', 'Deny চলে না'],
  ['<code>StringNotEquals</code> দিয়ে Deny, key অনুপস্থিত', 'মেলে, তাই Deny চলে; AWS service-এর নিজের call আটকাতে পারে'],
  ['<code>NotAction</code> + Allow', 'তালিকার বাইরের <b>সব</b>, কাল যোগ হওয়া service-সহ'],
  ['<code>"Principal": "*"</code> শর্ত ছাড়া', 'পৃথিবীর সবাই'],
  ['<code>s3:GetObject</code>, কিন্তু <code>Resource</code>-এ শুধু bucket', 'কাজ করে না: object-এর জন্য <code>/*</code> লাগে']
])}
${pro('আসল AWS-এ যাচাই', 'Lab-এর engine শেখার জন্য; session policy, RCP, KMS-এর আলাদা নিয়ম ওতে নেই। আসল সিদ্ধান্তের আগে <code>aws iam simulate-principal-policy</code> আর IAM Access Analyzer-এর <code>validate-policy</code>, <code>check-no-new-access</code> চালান। শেষেরটা CI-তে দারুণ: নতুন policy পুরনোটার চেয়ে বেশি অধিকার দিলে build থামে।')}
<h2>Organization: ভুলের দেয়াল account দিয়ে</h2>
${graph({ h: 300, nodes: { r: [360, 35, 'Organization root\n(management account)', 'vio'], s: [110, 130, 'Security OU', 'good'], i: [360, 130, 'Infrastructure OU', 'info'], w: [590, 130, 'Workloads OU', 'info'], l: [60, 240, 'Log\narchive', 'good'], a: [170, 240, 'Security\ntooling', 'good'], n: [360, 240, 'Network', 'info'], p: [520, 240, 'shop-prod', 'warn'], d: [650, 240, 'shop-dev', 'neu'] }, edges: [['r', 's', ''], ['r', 'i', ''], ['r', 'w', ''], ['s', 'l', ''], ['s', 'a', ''], ['i', 'n', ''], ['w', 'p', ''], ['w', 'd', '']], cap: 'Dev-এ admin পেলেও prod বা log ছোঁয়া যায় না: আলাদা account, আলাদা দেয়াল' })}
<p>মনে রাখার তিনটা কথা: SCP <b>কখনো অধিকার দেয় না</b>, শুধু ছাদ বসায়। SCP <b>management account-এ চলে না</b>, তাই সেখানে কোনো workload রাখবেন না। আর root user-কেও member account-এ SCP আটকায়।</p>
${code('json: SCP: audit কেউ বন্ধ করতে পারবে না', R`
{ "Version": "2012-10-17", "Statement": [
  { "Sid": "ProtectAudit", "Effect": "Deny",
    "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail", "guardduty:DeleteDetector",
               "guardduty:DisassociateFromAdministratorAccount", "config:StopConfigurationRecorder", "organizations:LeaveOrganization"],
    "Resource": "*",
    "Condition": { "ArnNotLike": { "aws:PrincipalArn": "arn:aws:iam::*:role/security-break-glass" } } },
  { "Sid": "OnlyOurRegions", "Effect": "Deny",
    "NotAction": ["iam:*", "organizations:*", "sts:*", "route53:*", "cloudfront:*", "support:*", "budgets:*"],
    "Resource": "*",
    "Condition": { "StringNotEquals": { "aws:RequestedRegion": ["ap-south-1", "ap-southeast-1"] } } }]}`)}
<p>দ্বিতীয়টায় <code>NotAction</code> কেন? IAM, Route 53, CloudFront-এর মতো global service-এর call <code>us-east-1</code>-এ যায়। বাদ না দিলে নিজেরাই আটকাবেন। সবসময় আগে একটা test OU-তে।</p>
<h2>Data perimeter: “আমার মানুষ, আমার data, আমার network”</h2>
<p>চুরি হওয়া একটা credential দিয়ে attacker নিজের laptop থেকে S3 পড়ছে। Policy ঠিক, MFA-ও হয়ে গেছে। তিনটা প্রশ্ন একসাথে জুড়লে সেটা আটকায়:</p>
${tbl(['দেয়াল', 'শর্ত', 'কোথায় বসে'], [
  ['শুধু আমাদের পরিচয়', '<code>aws:PrincipalOrgID</code>', 'Resource policy / RCP'],
  ['শুধু আমাদের resource', '<code>aws:ResourceOrgID</code>', 'SCP, VPC endpoint policy: data অন্যের bucket-এ কপি আটকায়'],
  ['শুধু আমাদের network', '<code>aws:SourceVpc</code>, <code>aws:SourceIp</code>', 'SCP/RCP, সাথে <code>aws:ViaAWSService</code> ব্যতিক্রম']
])}
<p>দ্বিতীয় সারিটা সবচেয়ে বেশি ভোলা হয়। ভেতরের মানুষ বা malware <b>নিজের</b> AWS account-এর bucket-এ data পাঠালে firewall শুধু দেখে “S3-তে যাচ্ছে।” ঠিক পথ, ভুল মালিক।</p>
<h2>KMS: দ্বিতীয় তালা</h2>
${seq(['App', 'S3', 'KMS'], [[0, 1, 'file দাও'], [1, 2, 'এই user-এর হয়ে data key খোলো'], [2, 1, 'key policy দেখে: হ্যাঁ', 'good'], [1, 0, 'খোলা file']], 'S3-র অনুমতি আছে কিন্তু KMS-এর নেই? AccessDenied')}
<p>তাই ভুল করে bucket public হয়ে গেলেও নিজের KMS key দিয়ে encrypt করা file বাইরের কেউ পড়তে পারে না। দুটো সাবধানতা: key policy-তে নিজেকে বাদ দিয়ে ফেললে <b>নিজেও আর ঢুকতে পারবেন না</b> (AWS support-ই ভরসা), আর key মোছার অনুরোধ মানে ৭-৩০ দিন পরে সব data চিরতরে শেষ। <code>ScheduleKeyDeletion</code> সবসময় critical alert।</p>
<h2>CloudTrail: কী লেখে না</h2>
<p>Default-এ শুধু management event (কে কী <b>বানাল</b>)। কে কোন S3 object <b>পড়ল</b>, সেটা data event, আলাদা চালু করতে হয়, আলাদা দাম। গ্রাহকের data যে bucket-এ, সেটায় চালু রাখুন; সব bucket-এ নয়। Event আসতে গড়ে কয়েক মিনিট লাগে, তাই দ্রুত সাড়ার জন্য EventBridge।</p>
${code('sql: Athena: একটা চুরি হওয়া key গত ৭ দিনে কী করেছে', R`
SELECT eventtime, awsregion, eventsource, eventname, errorcode, sourceipaddress, useragent
FROM cloudtrail_logs
WHERE useridentity.accesskeyid = 'AKIAEXAMPLEEXAMPLE'
  AND day >= date_format(current_date - interval '7' day, '%Y/%m/%d')
ORDER BY eventtime;
-- আগে দেখুন: GetCallerIdentity (আমি কে?), তারপর একঝাঁক List*/Describe* আর AccessDenied`)}
${lab('IAM engine ভাঙুন', `<ol><li><code>iam_eval.py</code>-এ <code>NotAction</code> যোগ করুন। তারপর region SCP-টা IAM বাদ দিয়ে লিখে test করুন।</li><li>“একই account-এ resource policy একাই যথেষ্ট”: এর মানে bucket policy-তে ভুল করলে কী হতে পারে? একটা case লিখুন।</li><li>নিজের একটা policy নিয়ে <code>aws accessanalyzer validate-policy</code> চালান (free tier account)। কী কী warning?</li><li>Root থেকে নিচ পর্যন্ত একটা ছোট কোম্পানির account-এর ছবি আঁকুন, প্রতিটা OU-র একটা SCP-সহ।</li></ol>`)}`,
iv: [
  ['“MFA ছাড়া সব বন্ধ” policy-তে সবচেয়ে চেনা ভুল কী?', 'Bool ব্যবহার করা: access key-র request-এ aws:MultiFactorAuthPresent থাকেই না, তাই Deny মেলে না। BoolIfExists লাগে। Access key বাদ দিয়ে SSO/role ব্যবহার আরও ভালো।'],
  ['SCP আর IAM policy-র পার্থক্য?', 'SCP account/OU-র সর্বোচ্চ সীমা, কখনো অধিকার দেয় না, management account-এ প্রযোজ্য নয়, root-কেও member account-এ আটকায়। IAM policy অধিকার দেয়। দুটোই লাগে।'],
  ['চুরি হওয়া credential বাইরে থেকে ব্যবহার কীভাবে ঠেকাবেন?', 'ছোট মেয়াদের role, data perimeter (PrincipalOrgID, ResourceOrgID, SourceVpc), IMDSv2, VPC endpoint policy, GuardDuty-র exfiltration finding, আর দ্রুত session বাতিলের runbook।']
]});

HB.more('containers', { body: `
<h2>Docker ছাড়া হাতে একটা container বানানো</h2>
<p>Container কোনো “ছোট VM” নয়। এটা একটা <b>সাধারণ process</b>, যাকে kernel আলাদা চশমা পরিয়ে দিয়েছে। প্রমাণ: <code>labs/mini_container.sh</code> Docker ছাড়াই, root ছাড়াই একটা বানায়:</p>
${code('bash', 'bash mini_container.sh', R`
বাইরে:  uid=1000  process=339টা  network=11টা interface
ভেতরে:  uid=0  process=4টা  interface=lo  hostname=mini  আমি PID 1
বাইরের চোখে এই root: ভেতরের uid 0 = বাইরের uid 1000
ঘড়ি বদলানো গেল না: এই root আসল root নয়
kernel তবু একটাই: 7.0.0-56-generic`)}
${tbl(['Kernel-এর জিনিস', 'কী আলাদা করে', 'না থাকলে'], [
  ['PID namespace', 'কোন process দেখা যায়', 'অন্যের process দেখা ও মারা'],
  ['Network namespace', 'Interface, port, route', '<code>hostNetwork</code>: node-এর সব ভেতরের service'],
  ['Mount namespace', 'কোন file দেখা যায়', '<code>hostPath: /</code>: পুরো node'],
  ['User namespace', 'ভেতরের root = বাইরের সাধারণ user', '<b>Docker-এ default-এ বন্ধ!</b>'],
  ['cgroup', 'কত CPU, memory, process', 'একটা container পুরো node খেয়ে ফেলে'],
  ['seccomp, capability', 'Kernel-কে কী কী বলা যায়', 'Kernel-এর ছিদ্র ছোঁয়ার সুযোগ']
])}
<p>Output-এর শেষ লাইনটাই container আর VM-এর পার্থক্য: kernel একটাই। Kernel-এ ছিদ্র থাকলে সব দেয়াল একসাথে পড়ে। অচেনা মানুষের code চালাতে হলে তাই gVisor বা Kata (ছোট VM)।</p>
<h2>তিনভাবে চালিয়ে মাপা</h2>
${code('bash', R`
docker run --rm redis:7-alpine sh -c 'grep -E "CapEff|Seccomp:" /proc/self/status; ls /dev | wc -l'
# একই জিনিস --cap-drop ALL দিয়ে, তারপর --privileged দিয়ে`)}
${tbl(['', 'Default', '<code>--cap-drop ALL</code>', '<code>--privileged</code>'], [
  ['Capability', '১৪টা (<code>a80425fb</code>)', '<b>০</b>', '৪১টা, সব (<code>1ffffffffff</code>)'],
  ['Seccomp', 'চালু', 'চালু', '<b>বন্ধ</b>'],
  ['<code>/dev</code>-এ যন্ত্র', '১৫', '১৫', '<b>২৪২</b>, host-এর disk-সহ'],
  ['<code>mount</code> করা', 'না', 'না', '<b>হ্যাঁ</b>'],
  ['ভেতরে uid', '0', '0', '0']
], 'আমার যন্ত্রে সত্যি মাপা। তিনটাতেই “root”, কিন্তু তিনটা আলাদা জিনিস')}
<p><code>--privileged</code> মানে “একটু বেশি অধিকার” নয়, মানে <b>দেয়ালই নেই</b>। CI-তে image বানানোর জন্য অনেকে এটা দেয়; BuildKit rootless দিয়েই হয়।</p>
<h2>Image-এ মোছা secret থেকে যায়</h2>
${code('dockerfile', R`
FROM redis:7-alpine
COPY token.txt /token.txt
RUN rm /token.txt`)}
${code('bash', R`
docker run --rm --entrypoint ls my-image /token.txt
docker save my-image -o img.tar && tar xf img.tar
for f in blobs/sha256/*; do tar xOf "$f" token.txt 2>/dev/null; done`, R`
ls: /token.txt: No such file or directory
lab-secret-123`)}
<p>প্রতিটা লাইন একটা আলাদা <b>layer</b>, আর পুরনো layer কখনো বদলায় না। <code>rm</code> শুধু ওপরে একটা “নেই” চিহ্ন বসায়। Image যে নামাতে পারে, সে secret-ও পড়তে পারে। <code>ARG</code> দিয়ে দিলেও <code>docker history</code>-তে দেখা যায়। ঠিক উপায়:</p>
${code('dockerfile', R`
# syntax=docker/dockerfile:1
FROM node:22-slim AS build
WORKDIR /app
COPY package*.json ./
# শুধু এই এক command-এর সময় থাকে, কোনো layer-এ লেখা হয় না
RUN --mount=type=secret,id=npm,target=/root/.npmrc npm ci
COPY . .
RUN npm run build

FROM gcr.io/distroless/nodejs22-debian12:nonroot
COPY --from=build /app/dist /app
CMD ["/app/server.js"]`)}
<p>দ্বিতীয় অংশে shell নেই, package manager নেই। App-এ ছিদ্র পেলেও attacker-এর হাতে <code>sh</code>, <code>curl</code> কিছু নেই, আর CVE-র তালিকাও অনেক ছোট।</p>
<h2>Kubernetes: প্রতিটা অনুরোধের তিন দরজা</h2>
${flow([['Authentication', 'তুমি কে? OIDC, certificate, service account', 'info'], ['Authorization', 'RBAC: এটা করতে পারো?', 'warn'], ['Admission', '<b>জিনিসটা</b> নিরাপদ?', 'warn'], ['etcd', 'লেখা হলো', 'good']])}
<p>RBAC বলে “রিনা pod বানাতে পারে।” কিন্তু privileged pod? সেটা RBAC জানে না। জানে <b>admission</b>। <code>labs/pod_gate.py</code> সেই দারোয়ান:</p>
${code('bash', 'python3 pod_gate.py configs/k8s-secure-pod.yaml configs/k8s-bad-pod.yaml', R`
ঢুকল  web
ফেরত  bad-web
   - hostNetwork: node-এর সাথে দেয়াল নেই
   - hostPath /: node-এর file
   - service account token নিজে থেকে বসছে
   - web: privileged, মানে প্রায় node-এর root
   - web: allowPrivilegeEscalation false নয়
   - web: root হতে পারে
   - web: capability ফেলা হয়নি
   - web: seccomp নেই
   - web: image-এর version নেই
   - web: memory-র সীমা নেই`)}
<p>আসল cluster-এ নিজে লিখতে হয় না। এক label-ই অনেকটা করে, আর বাকিটা CEL দিয়ে cluster-এর ভেতরেই:</p>
${code('yaml', R`
apiVersion: v1
kind: Namespace
metadata:
  name: shop
  labels: {pod-security.kubernetes.io/enforce: restricted, pod-security.kubernetes.io/warn: restricted}
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingAdmissionPolicy
metadata: {name: only-our-registry}
spec:
  failurePolicy: Fail
  matchConstraints:
    resourceRules: [{apiGroups: [""], apiVersions: [v1], operations: [CREATE, UPDATE], resources: [pods]}]
  validations:
    - expression: "object.spec.containers.all(c, c.image.startsWith('registry.example/')) && (!has(object.spec.initContainers) || object.spec.initContainers.all(c, c.image.startsWith('registry.example/')))"
      message: "শুধু registry.example/ থেকে image"
# এর সাথে একটা ValidatingAdmissionPolicyBinding লাগে, নইলে policy চলে না`)}
<p><code>startsWith('registry.example/')</code>-এর শেষের <code>/</code> খেয়াল করুন। না দিলে <code>registry.example.evil.example/…</code>-ও পাস করত।</p>
<h2>RBAC-এর ছদ্মবেশী admin অধিকার</h2>
${tbl(['দেখতে সাধারণ', 'আসলে'], [
  ['<code>create pods</code>', 'ওই namespace-এর যেকোনো service account বা secret নিয়ে pod চালানো'],
  ['<code>list secrets</code>', '<code>get</code> না থাকলেও সব secret-এর লেখা আসে'],
  ['<code>bind</code>, <code>escalate</code>', 'নিজের অধিকার নিজে বাড়ানো'],
  ['<code>impersonate</code>', 'অন্য যে কেউ সাজা'],
  ['<code>create serviceaccounts/token</code>', 'অন্য service account-এর token বানানো'],
  ['<code>nodes/proxy</code>', 'Node-এর kubelet দিয়ে pod-এ command, audit log এড়িয়ে']
])}
<p>আর দুটো ভুল ধারণা: Kubernetes-এর Secret default-এ <b>encrypted নয়</b>, শুধু base64 (etcd encryption বা KMS চালু করুন)। আর NetworkPolicy লিখলেই কাজ হয় না, CNI plugin-কে সমর্থন করতে হয়; না করলে <b>চুপচাপ কিছুই হয় না</b>। তাই বসানোর পরে সবসময় একটা নিষিদ্ধ সংযোগ চেষ্টা করে দেখুন।</p>
<h2>চলার সময় পাহারা</h2>
${code('yaml: Falco rule', R`
- rule: Shell in distroless or web container
  desc: Web container-এ shell চলার কথাই নয়
  condition: spawned_process and container and proc.name in (sh, bash, ash, dash) and k8s.ns.name = "shop"
  output: "Shell চলেছে (pod=%k8s.pod.name cmd=%proc.cmdline parent=%proc.pname image=%container.image.repository)"
  priority: CRITICAL`)}
<p>Container-এ detection PC-র চেয়ে সহজ, কারণ ভালো container <b>একটাই কাজ</b> করে। নতুন process, নতুন file, নতুন গন্তব্য, প্রায় সবই সন্দেহের।</p>
${lab('দেয়াল খুলে দেখুন', `<ol><li><code>mini_container.sh</code> চালান, তারপর <code>--net</code> মুছে আবার। ভেতর থেকে কী দেখা যায়? সেটাই <code>hostNetwork: true</code>।</li><li>নিজের একটা image-এ <code>docker history --no-trunc</code> আর <code>docker save</code> দিয়ে secret খুঁজুন।</li><li><code>pod_gate.py</code>-তে নিয়ম যোগ করুন: image শুধু <code>registry.example/</code> থেকে। <code>registry.example.evil.example/x</code> দিয়ে test করুন।</li><li>kind cluster-এ NetworkPolicy দিয়ে default deny বসান, তারপর প্রমাণ করুন সত্যিই আটকাচ্ছে।</li></ol>`)}`,
iv: [
  ['Container-এর ভেতরের root কি host-এর root?', 'Default Docker-এ uid একই (0), তবে capability, seccomp, namespace দিয়ে সীমিত। User namespace থাকলে বাইরে সাধারণ user। --privileged বা hostPath দিলে কার্যত host root।'],
  ['Kubernetes-এ “create pods” অধিকার কেন বিপজ্জনক?', 'ওই pod যেকোনো service account, secret mount, আর admission না থাকলে privileged/hostPath নিতে পারে, অর্থাৎ namespace বা node দখল। Pod Security restricted, আলাদা namespace, কম অধিকারের service account।'],
  ['Dockerfile-এ secret দিয়ে পরে rm করা হয়েছে। সমস্যা?', 'আগের layer-এ রয়ে গেছে, docker save দিয়ে বের হয়। Secret বদলাতে হবে, image মুছে নতুন বানানো; BuildKit secret mount, multi-stage, আর image-এ secret scan।']
]});

HB.more('cicd', { body: `
<h2>Pipeline-কে attacker-এর চোখে আঁকুন</h2>
<p>Pipeline-এর হাতে production-এর চাবি থাকে, আর সে অচেনা code চালায়। এই দুটো একসাথে খুব কম জায়গায় ঘটে। কোথা কোথা দিয়ে ঢোকা যায়:</p>
${graph({ h: 250, nodes: { d: [75, 60, 'Developer', 'info', 'round'], r: [215, 60, 'Repo', 'info'], b: [375, 60, 'Build', 'warn'], g: [530, 60, 'Registry', 'info'], p: [655, 60, 'Prod', 'good'], a: [215, 185, 'PR বা action\nবদল', 'bad'], k: [375, 185, 'Dependency,\ncache', 'bad'], t: [530, 185, 'Tag বদল', 'bad'] }, edges: [['d', 'r', ''], ['r', 'b', ''], ['b', 'g', ''], ['g', 'p', ''], ['a', 'r', '', 'bad'], ['k', 'b', '', 'bad'], ['t', 'g', '', 'bad']], cap: 'প্রতিটা লাল তীরের জন্য একটা পাহারা লাগে; একটাও বাদ গেলে বাকিগুলো পাশ কাটানো যায়' })}
<h2>Workflow-এর ভুল যন্ত্র দিয়ে ধরা</h2>
<p><code>labs/workflow_lint.py</code> ইচ্ছে করে খারাপ একটা workflow আর বইয়ের pipeline-টা পরীক্ষা করে:</p>
${code('bash', 'python3 workflow_lint.py configs/workflow-bad.yml configs/security-pipeline.yml', R`
configs/workflow-bad.yml: 5টা
   critical test: pull_request_target + PR-এর code checkout
   critical test: "Greet" shell-এ বাইরের লেখা বসাচ্ছে: ${'$'}{{ github.event.pull_request.title }}
   high     permissions লেখা নেই: GITHUB_TOKEN repo-র default অধিকার পায়
   medium   test: actions/checkout@v4 commit SHA-তে বাঁধা নয়
   medium   test: "Install tool" internet থেকে script সরাসরি চালায়
configs/security-pipeline.yml: 0টা`)}
<p>বইয়ের pipeline-এ এখন শূন্য, কিন্তু সবসময় ছিল না। প্রথম সংস্করণে এখানে তিনটা ফল আসত: <code>@v4</code> আর দুটো <code>:latest</code>, “পড়ার সুবিধার জন্য”। তারপর দেখুন কী হলো।</p>
${story('সত্যি ঘটনা: পাহারাদারই চোর, Trivy, মার্চ ২০২৬', 'Trivy একটা খুব জনপ্রিয় security scanner। ১৯ মার্চ আগের এক ঘটনার বাকি থেকে যাওয়া চাবি দিয়ে attacker-রা তার খারাপ একটা version (0.69.4) ছাড়ে, আর <code>trivy-action</code>-এর প্রায় সব version tag ঘুরিয়ে দেয় গোপন তথ্য চুরির code-এর দিকে। কয়েক দিন পরে Docker Hub-এও খারাপ image (0.69.5, 0.69.6) আসে। যারা tag ব্যবহার করত, তাদের pipeline নিজে থেকেই সেটা চালিয়েছে। যারা পুরো SHA দিয়ে বেঁধেছিল, তাদের action বদলায়নি। (CVE-2026-33634, Aqua-র advisory GHSA-69fq-xp46-6x23।)')}
<p>তিনটা শিক্ষা: <b>security tool-ও dependency</b>, আর তার হাতে প্রায়ই সব চাবি থাকে; SHA বা digest দিয়ে বাঁধুন, আর Renovate বা Dependabot-কে কয়েক দিন পুরনো version-এ হালনাগাদ করতে দিন; আর চাবি বদলালে <b>সব একসাথে</b>, নইলে একটা বাকি থাকলেই আবার ঢোকে। আসল কাজে workflow দেখতে <b>zizmor</b> চালান; সে আরও অনেক ভুল চেনে।</p>
<p>মজার একটা ফাঁদ, lint-এর code-এ আছে: YAML-এর পুরনো নিয়মে <code>on</code> মানে <code>true</code>! Python-এর parser workflow-এর <code>on:</code> কে <code>True</code> নামের ঘর বানায়। যে scanner এটা জানে না, সে চুপচাপ কিছুই পায় না।</p>
<h2>Secret ছাড়া deploy: OIDC-র ভেতরে</h2>
${seq(['Workflow', 'GitHub', 'AWS'], [[0, 1, 'আমার পরিচয়পত্র দাও'], [1, 0, 'সই করা token, ৫ মিনিট'], [0, 2, 'এই token, এই role চাই'], [2, 2, 'সই, aud, sub মেলে?'], [2, 0, '১ ঘণ্টার credential', 'good']], 'কোথাও দীর্ঘমেয়াদি key জমা নেই, তাই চুরিরও কিছু নেই')}
<p>পুরো নিরাপত্তা দাঁড়িয়ে <code>sub</code>-এর ওপর:</p>
${tbl(['Trust policy-র <code>sub</code>', 'কে ঢুকতে পারে'], [
  ['<code>repo:*</code>', '❌ GitHub-এর <b>যে কেউ</b>'],
  ['<code>repo:demo-org/*</code>', '⚠️ প্রতিষ্ঠানের যেকোনো repo, ভুলে যাওয়া পুরনোটাও'],
  ['<code>repo:demo-org/shop:*</code>', '⚠️ যেকোনো branch, এমনকি PR-ও'],
  ['<code>repo:demo-org/shop:environment:prod</code>', '✅ শুধু prod environment, যেখানে মানুষের অনুমোদন লাগে']
])}
<h2>Provenance: image-এর জন্মসনদ</h2>
<p>Registry-তে একটা image আছে। কে বানাল? কোন code থেকে? মাঝে কেউ বদলেছে? <b>Attestation</b> হলো সই করা উত্তর। ভেতরের ভাবনাটা চালিয়ে দেখা যায়:</p>
${code('python', R`
import hashlib, json
from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric import ed25519
ci = ed25519.Ed25519PrivateKey.generate(); ci_public = ci.public_key()
digest = lambda b: "sha256:" + hashlib.sha256(b).hexdigest()

def build(image, source, builder):                                       # build system-ই লেখে, developer নয়
    s = json.dumps({"subject": digest(image), "source": source, "builder": builder}, sort_keys=True).encode(); return s, ci.sign(s)

def admit(image, stmt, sig):                                             # deploy-এর দরজায়
    try: ci_public.verify(sig, stmt)
    except InvalidSignature: return "না: সই ভুল"
    c = json.loads(stmt)
    if c["subject"] != digest(image): return "না: এই image-এর সনদ নয়"
    if c["source"] != "github.com/demo-org/shop@refs/heads/main": return "না: source " + c["source"]
    if c["builder"] != "release-workflow": return "না: builder " + c["builder"]
    return "ঢুকল"

good = build(b"shop 1.4.2", "github.com/demo-org/shop@refs/heads/main", "release-workflow")
print(admit(b"shop 1.4.2", *good))
print(admit(b"shop 1.4.2 + backdoor", *good))
print(admit(b"shop dev", *build(b"shop dev", "github.com/demo-org/shop@refs/heads/test", "release-workflow")))
print(admit(b"shop 1.4.2", good[0].replace(b"main", b"evil"), good[1]))`, R`
ঢুকল
না: এই image-এর সনদ নয়
না: source github.com/demo-org/shop@refs/heads/test
না: সই ভুল`)}
<p>চতুর্থটা ছাড়াও দ্বিতীয়-তৃতীয়টা দেখুন: <b>সই ঠিক থাকাই যথেষ্ট নয়</b>। “কে সই করেছে” আর “কী নিয়ে সই করেছে”, দুটোই যাচাই করতে হয়। আসল হাতিয়ার দিয়ে:</p>
${code('bash', R`
gh attestation verify oci://ghcr.io/demo-org/shop:1.4.2 --repo demo-org/shop \
   --signer-workflow demo-org/shop/.github/workflows/release.yml
cosign verify ghcr.io/demo-org/shop@sha256:… \
   --certificate-identity 'https://github.com/demo-org/shop/.github/workflows/release.yml@refs/heads/main' \
   --certificate-oidc-issuer https://token.actions.githubusercontent.com`)}
${tbl(['SLSA Build', 'কী প্রমাণ হয়', 'যা আটকায়'], [
  ['L1', 'Provenance আছে', 'ভুল, গোলমাল'],
  ['L2', 'Hosted build, সই করা', 'Build-এর পরে বদল'],
  ['L3', 'Build-গুলো একে অন্য থেকে আলাদা, সইয়ের key build-এর নাগালের বাইরে', 'Build চলার সময় জালিয়াতি']
])}
<h2>Dependency: নতুন version-এ তাড়াহুড়া নয়</h2>
<p>২০২৫-এ npm-এ নিজে নিজে ছড়ানো worm (Shai-Hulud) আর বহুল ব্যবহৃত package দখলের ঘটনা একটা নিয়ম শিখিয়েছে: খারাপ version সাধারণত <b>কয়েক ঘণ্টা থেকে কয়েক দিনেই</b> ধরা পড়ে। যারা একটু অপেক্ষা করেছে, বেঁচে গেছে।</p>
<ol><li><b>Cooldown:</b> নতুন version অন্তত কয়েক দিন পুরনো হলে তবে নিন (pnpm-এ <code>minimumReleaseAge</code>, Renovate-এও আছে)। <b>জরুরি security fix ব্যতিক্রম।</b></li><li><b>Lockfile মেনে:</b> CI-তে <code>npm ci</code>, কখনো <code>npm install</code> নয়।</li><li><b>Install script বন্ধ:</b> <code>npm ci --ignore-scripts</code>; যাদের সত্যি লাগে শুধু তাদের খুলুন।</li><li><b>নিজের নাম আগলান:</b> ভেতরের package scope-এ (<code>@demo-org/…</code>), registry বেঁধে, যাতে public-এ একই নামেরটা না আসে।</li><li><b>Egress:</b> Build-এর সময় শুধু registry-তে যাওয়া যায়। চুরি করা secret পাঠানোর পথ নেই।</li></ol>
<h2>Gate কোথায় শক্ত, কোথায় নরম</h2>
${tbl(['ফল', 'কী হবে', 'কারণ'], [
  ['নতুন secret', 'Push-এর আগেই থামে', 'একবার গেলে বদলাতেই হবে'],
  ['এই PR-এ আসা critical', 'Merge বন্ধ', 'মালিক হাজির, প্রসঙ্গ তাজা'],
  ['আগে থেকে থাকা ৪০০টা', 'Ticket, PR আটকায় না', 'অন্যের পুরনো দোষে আজকের কাজ নয়'],
  ['Scanner নিজেই ভাঙা', 'PR-এ সতর্কতা, release-এ থামা', 'দুই জায়গায় ঝুঁকি আলাদা'],
  ['ব্যতিক্রম', 'কারণ + মেয়াদ, Git-এ', 'মেয়াদ শেষে নিজে থেকে ফিরে আসে']
])}
${lab('নিজের pipeline-এর বিচার', `<ol><li><code>workflow_lint.py</code> নিজের সব workflow-তে চালান। সবচেয়ে গুরুতরটা আজই সারান।</li><li><code>workflow-bad.yml</code>-কে এমনভাবে সারান যেন একটাও ফল না আসে, অথচ ধন্যবাদ বার্তাটা থাকে। (ইঙ্গিত: <code>env:</code> দিয়ে title পাঠান।)</li><li>Lint-এ নতুন নিয়ম যোগ করুন: <code>secrets.</code> কোনো <code>run</code>-এ সরাসরি বসানো হলে জানাও। সাথে test।</li><li>ওপরের Python-এ নতুন শর্ত: সনদ ৩০ দিনের পুরনো হলে না। কেন এটা কাজে লাগতে পারে?</li></ol>`)}`,
iv: [
  ['Image sign করা আছে। তাহলে নিরাপদ?', 'শুধু সই যথেষ্ট নয়: কার সই (identity, issuer), কোন digest-এর, কোন source ও workflow থেকে, সেটা admission-এ যাচাই করতে হয়। আর সই বলে না code-এ দুর্বলতা নেই।'],
  ['GitHub OIDC দিয়ে AWS role-এ সবচেয়ে বিপজ্জনক ভুল?', 'sub condition না থাকা বা wildcard: অন্য repo, branch বা PR role নিতে পারে। repo + environment-এ বাঁধা, environment-এ approval, role-এ ন্যূনতম অধিকার।'],
  ['একটা জনপ্রিয় npm package আক্রান্ত হওয়ার খবর এলো। প্রথম এক ঘণ্টা?', 'SBOM/lockfile-এ ওই version খোঁজা, build বন্ধ ও pin, কোন runner ও laptop-এ install হয়েছে, সেখানকার secret বদল, egress log-এ যোগাযোগ দেখা, পরিষ্কার জায়গা থেকে rebuild।']
]});

HB.more('code-review', { body: `
<h2>Scanner-এর মাথার ভেতর: taint</h2>
<p>SAST tool কী করে? তিনটা জিনিস খোঁজে: <b>source</b> (বাইরের লেখা কোথা দিয়ে আসে), <b>sink</b> (কোথায় গেলে বিপদ), আর মাঝে <b>ধোয়া হয়েছে কি না</b>। ময়লা পানির নল ধরে হাঁটার মতো। <code>labs/mini_sast.py</code> Python-এর গঠন পড়ে এটাই করে, আর পরীক্ষা দেয় আমাদের দুর্বল দোকানে:</p>
${code('bash', 'python3 mini_sast.py vuln_shop.py --source q', R`
vuln_shop.py:46   p_search         CWE-89   SQL
vuln_shop.py:47   p_search         CWE-79   HTML
vuln_shop.py:51   p_login          CWE-89   SQL
vuln_shop.py:54   p_login          CWE-79   HTML
vuln_shop.py:68   p_file           CWE-22   file
vuln_shop.py:77   p_fetch          CWE-79   HTML
vuln_shop.py:77   p_fetch          CWE-918  URL
7 টা সন্দেহ`)}
<p>চমৎকার। এবার মানুষের কাজ। Code খুলে প্রতিটা মেলান:</p>
${tbl(['ফল', 'বিচার', 'কেন'], [
  ['46, 47, 51, 77 (URL)', '✅ আসল', 'দুর্বল version-এ সরাসরি পৌঁছায়'],
  ['68', '✅ আসল, কিন্তু <code>--safe</code>-এও বলবে', 'আগে folder যাচাই আছে; tool সেটা বোঝে না'],
  ['54', '🟡 খতিয়ে দেখার', 'নামটা database থেকে আসে; কে সেখানে লিখতে পারে?'],
  ['77 (HTML)', '🟡 SSRF-এর সাথে জোড়া', 'অন্য site-এর উত্তর নিজের পাতায়'],
  ['<b>p_invoice</b>', '🔴 <b>Tool কিছুই বলেনি</b>', 'IDOR! Query parameterized, data পরিষ্কার, শুধু “এটা কি <b>তোমার</b>?” প্রশ্নটা নেই'],
  ['<b>p_change_email</b>', '🔴 <b>Tool কিছুই বলেনি</b>', 'CSRF: যেটা <b>নেই</b>, সেটা খোঁজা কঠিন']
])}
<p>শেষ দুই সারি এই অধ্যায়ের সবচেয়ে দামি শিক্ষা। Scanner খোঁজে <b>খারাপ যা আছে</b>। সবচেয়ে ক্ষতিকর ভুলগুলো হলো <b>ভালো যা নেই</b>। তাই review-র সময় ভাগ করুন: injection-এর মতো জিনিস tool-কে দিন, আর নিজের মাথা খরচ করুন authorization, টাকা আর নিয়মের ধাপে।</p>
<h2>Race: চোখে পড়ে না, চালালে পড়ে</h2>
${code('python', R`
if db.execute("SELECT used FROM coupon WHERE code='EID50'").fetchone()[0]: return False   # দেখলাম: খালি আছে
time.sleep(.005)                                                                          # এর মাঝে আরও ১৯ জনও দেখল
db.execute("UPDATE coupon SET used=1 WHERE code='EID50'"); return True`)}
${code('bash', 'python3 race_demo.py', R`
আগে দেখো, পরে করো: 20 জন ছাড় পেল  <-- ১ হওয়ার কথা
এক ধাপে UPDATE:    1 জন ছাড় পেল`)}
<p>সারানোটা এক লাইন: <code>UPDATE … SET used=1 WHERE code=? AND used=0</code>, তারপর দেখুন ঠিক ১টা সারি বদলেছে কি না। Review-তে চিহ্ন: <b>একটা SELECT, একটা if, তারপর একটা UPDATE/INSERT।</b> টাকা, stock, coupon, ভোট, OTP-র চেষ্টা গোনা, সব জায়গায় খুঁজুন।</p>
<h2>যে এক লাইনের ভুল অভিজ্ঞরাও ছাড়েন</h2>
${code('python', R`
import os
from pathlib import Path
from urllib.parse import urlsplit
base = "/srv/files"
p = os.path.normpath(base + "/../files-secret/salary.csv")
print("startswith:    ", p.startswith(base), p)                                  # পাশের folder!
print("is_relative_to:", Path(p).is_relative_to(base))
print("join:          ", os.path.join(base, "/etc/passwd"))                       # absolute দিলে base-ই হারায়
u = "https://shop.example@evil.example/login"
print("URL startswith:", u.startswith("https://shop.example"), " আসল host:", urlsplit(u).hostname)
print("role:          ", "admin" in "not-an-admin-user")                          # তালিকা নয়, লেখার ভেতরে খোঁজা`, R`
startswith:     True /srv/files-secret/salary.csv
is_relative_to: False
join:           /etc/passwd
URL startswith: True  আসল host: evil.example
role:           True`)}
<p>সবগুলোর এক অসুখ: <b>গঠনওয়ালা জিনিসকে সাধারণ লেখা ভেবে তুলনা।</b> Path-কে path হিসেবে, URL-কে URL হিসেবে, তালিকাকে তালিকা হিসেবে দেখুন। (Symlink থাকতে পারলে আগে <code>resolve()</code>।)</p>
<h2>ভুল হলে দরজা কোন দিকে খোলে?</h2>
${code('python', R`
def allowed_bad(user, check):
    try: return check(user)
    except Exception: return True              # "user যেন আটকে না যায়"
def allowed_good(user, check):
    try: return check(user) is True            # None, "false", 1: কোনোটাই হ্যাঁ নয়
    except Exception: return False             # সাথে log আর alert
def broken(user): raise TimeoutError("policy server নেই")
print("খারাপ:", allowed_bad("x", broken), "  ভালো:", allowed_good("x", broken), "  অদ্ভুত উত্তর:", allowed_good("x", lambda u: "false"))`, 'খারাপ: True   ভালো: False   অদ্ভুত উত্তর: False')}
<p>প্রতিটা <code>except</code>, <code>catch</code>, <code>default:</code>, আর <code>else</code>-এ থামুন। জিজ্ঞেস করুন: <b>এখানে এলে মানুষ ঢোকে, না বেরোয়?</b> Attacker-এর কাজ তখন শুধু policy server-টা একটু ধীর করে দেওয়া।</p>
<h2>একটা পেলে পুরো পরিবার খুঁজুন</h2>
${flow([['একটা bug', '/invoice/:id-তে IDOR'], ['ধরনটা কী?', '“id দিয়ে আনা, মালিক না মিলিয়ে”', 'info'], ['সব খোঁজো', 'একই ধরনের ৪০টা endpoint', 'warn'], ['মূল সারাও', 'একটা <code>get_owned(id, user)</code>', 'good'], ['আর হবে না', 'সরাসরি query করলে CI ফেল', 'good']])}
${code('yaml: Semgrep: মালিক ছাড়া id দিয়ে আনা', R`
rules:
  - id: query-without-owner
    languages: [python]
    severity: ERROR
    message: "id দিয়ে আনছেন, মালিক মেলাচ্ছেন না। get_owned(Model, id, user) ব্যবহার করুন।"
    patterns:
      - pattern: $M.query.get($ID)
      - pattern-not-inside: |
          def get_owned(...): ...
    paths: { include: [app/routes/] }`)}
<p>এই অভ্যাসের নাম <b>variant analysis</b>। একটা bug সারানো মানে একটা bug কমল। ধরন সারানো মানে আগামী পাঁচ বছরের bug কমল।</p>
<h2>Diff-এ যা ছোট, বিপদ যেখানে বড়</h2>
${tbl(['বদল', 'কেন থামবেন'], [
  ['Test মুছে ফেলা বা <code>skip</code>', 'কোন নিরাপত্তা পরীক্ষা বন্ধ হলো?'],
  ['Lockfile-এ অচেনা URL বা নতুন package', 'কেউ সাধারণত পড়ে না; attacker জানে'],
  ['<code>.github/</code>, Dockerfile, Terraform', 'App-এর চেয়ে বেশি ক্ষমতা; CODEOWNERS-এ security দল'],
  ['CORS, cookie, CSP, timeout', 'এক শব্দের বদল, পুরো app-এ প্রভাব'],
  ['“Refactor only”, ৮০ file', 'একটা যাচাই হারিয়ে যাওয়ার সেরা জায়গা। আগে-পরে middleware-এর তালিকা মেলান'],
  ['AI-র লেখা বড় অংশ', 'দেখতে গোছানো, তাই বেশি বিশ্বাস হয়। নেই এমন package, আর বাদ পড়া authorization আলাদা করে খুঁজুন']
])}
${lab('Scanner বনাম আপনি', `<ol><li><code>vuln_shop.py</code> পড়ে নিজে সব ভুল লিখুন, তারপর <code>mini_sast.py</code> চালান। কে কী পেল, কে কী পেল না?</li><li><code>mini_sast.py</code>-কে <code>is_relative_to</code> চেনান, যাতে ঠিক করে যাচাই করা path-এ চুপ থাকে। সাথে test। এখন কি কোনো আসল ভুলও লুকাল?</li><li><code>race_demo.py</code>-তে <code>sleep</code> মুছে দিন। এখন কয়জন ছাড় পায়? “আমার যন্ত্রে হয় না” কথাটার মানে কী?</li><li>নিজের একটা project-এ সব <code>except</code>/<code>catch</code> খুঁজুন। কয়টা fail-open?</li></ol>`)}`,
iv: [
  ['SAST কোন ধরনের ভুল ধরতে পারে না, কেন?', 'যা নেই: authorization, CSRF, ব্যবসার নিয়ম, race। Tool চেনা খারাপ pattern আর source→sink পথ দেখে, উদ্দেশ্য জানে না। তাই role/object matrix test, মানুষের review, আর custom rule।'],
  ['path.startswith(base) দিয়ে traversal ঠেকানো হয়েছে। ঠিক আছে?', 'না: /srv/files-secret-ও মেলে, আর symlink ধরা পড়ে না। resolve() করে is_relative_to, বা আরও ভালো: user-এর নাম ব্যবহারই না করে নিজের id থেকে path।'],
  ['একটা IDOR পেলেন। সারানোর বাইরে আর কী করবেন?', 'Variant analysis: একই ধরনের সব endpoint, একটা কেন্দ্রীয় মালিকানা যাচাই, RLS, regression test, Semgrep rule, আর log-এ দেখা কেউ আগে ব্যবহার করেছে কি না।']
]});
})();
