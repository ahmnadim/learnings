# 🛡️ সিকিউরিটি হ্যান্ডবুক

একদম শূন্য থেকে cybersecurity শেখার বই। সহজ বাংলা, রোজকার জীবনের উদাহরণ, ছবি, flowchart আর quiz।

## কীভাবে খুলবেন

`index.html` file-টা browser-এ খুলুন (double click)। কিছু install করতে হয় না, internet-ও লাগে না।

## কী আছে

- ৬ ভাগে ৩৫টা অধ্যায়, প্রতিটার শেষে সারাংশ ও ৩টা quiz
- ২৪৩টা শব্দের শব্দকোষ, উদাহরণসহ
- XDR menu মানচিত্র: dashboard-এর কোন পাতার কী মানে, প্রথমে কী দেখবেন
- অগ্রগতি, bookmark, search (`Ctrl+K`), flashcard, dark mode, লেখার মাপ, print
- অগ্রগতি browser-এ জমা থাকে। প্রথম পাতার নিচ থেকে export / import করা যায়

## Folder

```text
security-handbook/
├── index.html            এটা খুলুন
├── content/              বইয়ের লেখা
│   ├── 00-setup.js       ভাগ ও বিষয়ের নাম
│   ├── 01-…06-….js       অধ্যায়
│   ├── glossary.js       শব্দকোষ (এক লাইনে এক শব্দ)
│   └── xdr-map.js        XDR menu মানচিত্র
└── assets/               design ও code
```

## নতুন কিছু যোগ করা

- **শব্দ:** `content/glossary.js`-এ একটা লাইন যোগ করুন। ধরনটা file-এর উপরে লেখা আছে।
- **অধ্যায়:** যেকোনো content file-এ `HB.ch({...})` copy করে নতুন `id` দিন। সূচিপত্র, search আর অগ্রগতি নিজে থেকেই ঠিক হয়ে যাবে।

## মনে রাখবেন

সব উদাহরণের নাম, IP আর ঘটনা বানানো, শুধু “সত্যি ঘটনা” বাক্সগুলো ছাড়া। এখানে শেখা কিছু অনুমতি ছাড়া অন্যের system-এ চালাবেন না।

## মূল উৎস

[MITRE ATT&CK](https://attack.mitre.org/) · [OWASP Top 10:2025](https://owasp.org/Top10/2025/) · [OWASP Top 10 for LLM](https://genai.owasp.org/llm-top-10/) · [NIST CSF 2.0](https://www.nist.gov/cyberframework) · [NIST SP 800-61r3](https://csrc.nist.gov/pubs/sp/800/61/r3/final) · [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) · [CISA KEV](https://www.cisa.gov/known-exploited-vulnerabilities-catalog)
