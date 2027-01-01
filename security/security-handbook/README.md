# 🛡️ সিকিউরিটি হ্যান্ডবুক

একদম শূন্য থেকে cybersecurity শেখার বই। সহজ বাংলা, রোজকার জীবনের উদাহরণ, ছবি, flowchart আর quiz।

## কীভাবে খুলবেন

`index.html` file-টা browser-এ খুলুন (double click)। কিছু install করতে হয় না, internet-ও লাগে না।

## কী আছে

- ৮ ভাগে ৬২টা অধ্যায়। প্রথমে সহজ গল্প, তারপর “🔧 Engineer level”: আসল command, log, config আর lab
- ৫৪টা অধ্যায়ে (ভিত্তির ২৭টা, Engineer-এর ১২টা, Project ও চাকরির ২টা, পরে যোগ করা ১৩টা) আরও এক স্তর “🔬 গভীরে”: ভেতরে কীভাবে চলে, হিসাব, আর চালানো lab-এর আসল output
- ৪৭৩টা interview প্রশ্ন, উত্তরসহ
- বড় পরীক্ষা: পুরো বই থেকে এলোমেলো ৪০টা প্রশ্ন, কোন ভাগ দুর্বল তা দেখায়
- শূন্য থেকে expert: বই কতদূর নেয়, কী এখানে নেই আর সেটা কোথায় শিখবেন, তার সৎ মানচিত্র
- ৬টা portfolio project, CV আর interview-এর প্রস্তুতি, “আমি কি ready?” checklist
- `labs/`: বানানো log আর Python দিয়ে হাতে-কলমে অনুশীলন, কিছু install ছাড়াই
- ৩৮৯টা শব্দের শব্দকোষ, আর XDR menu মানচিত্র
- অগ্রগতি, bookmark, search (`Ctrl+K`), flashcard, dark mode, লেখার মাপ, print
- অগ্রগতি browser-এ জমা থাকে। প্রথম পাতার নিচ থেকে export / import করা যায়

শুধু বই পড়ে কেউ expert হয় না, আর চাকরিও নিশ্চিত হয় না। Lab আর project নিজের হাতে করলে তবেই junior security পদে আবেদনের মতো প্রমাণ তৈরি হয়।

## Folder

```text
security-handbook/
├── index.html            এটা খুলুন
├── content/              বইয়ের লেখা
│   ├── 00-setup.js       ভাগ ও বিষয়ের নাম
│   ├── 01-…06-….js       ভিত্তির অধ্যায়, সহজ অংশ
│   ├── deep/             ওই অধ্যায়গুলোর Engineer level অংশ
│   ├── expert/           একই অধ্যায়ের “গভীরে” অংশ
│   ├── 07-…08-….js       Engineer-এর হাতিয়ার, project, চাকরি
│   ├── complete/         পরে যোগ করা ১৩টা অধ্যায় (যে অধ্যায়ের পরে বসবে, তা লেখা `after`-এ); `*-deep.js` তাদের গভীর স্তর
│   ├── ready.js          “আমি কি ready?” তালিকা
│   ├── glossary.js       শব্দকোষ (এক লাইনে এক শব্দ)
│   └── xdr-map.js        XDR menu মানচিত্র
├── labs/                 অনুশীলনের script, rule, config, ছাঁচ (নিজের README আছে)
└── assets/               design ও code
```

## নতুন কিছু যোগ করা

- **শব্দ:** `content/glossary.js`-এ একটা লাইন। ধরনটা file-এর উপরে লেখা আছে।
- **অধ্যায়:** যেকোনো content file-এ `HB.ch({...})` copy করে নতুন `id` দিন। সূচিপত্র, search, interview প্রশ্ন আর অগ্রগতি নিজে থেকেই ঠিক হয়ে যাবে।
- **পুরনো অধ্যায়ে গভীরতা:** `content/deep/`-এ `HB.deep('id', {...})`, আরও গভীরের জন্য `content/expert/`-এ `HB.more('id', {...})`।

## মনে রাখবেন

সব উদাহরণের নাম, IP আর ঘটনা বানানো, শুধু “সত্যি ঘটনা” বাক্সগুলো ছাড়া। এখানে শেখা কিছু অনুমতি ছাড়া অন্যের system-এ চালাবেন না।

## মূল উৎস

[MITRE ATT&CK](https://attack.mitre.org/) · [OWASP Top 10:2025](https://owasp.org/Top10/2025/) · [OWASP Top 10 for LLM](https://genai.owasp.org/llm-top-10/) · [NIST CSF 2.0](https://www.nist.gov/cyberframework) · [NIST SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) · [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) · [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
