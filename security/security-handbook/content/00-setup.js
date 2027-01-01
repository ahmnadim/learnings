window.HB = {
  chapters: [],
  /* after: 'id' দিলে ওই অধ্যায়ের ঠিক পরে বসে, নইলে শেষে। অগ্রগতি id ধরে থাকে, তাই মাঝখানে বসালেও কিছু হারায় না */
  ch(c) { const i = c.after ? this.chapters.findIndex(x => x.id === c.after) : -1; i < 0 ? this.chapters.push(c) : this.chapters.splice(i + 1, 0, c); },
  /* আগের অধ্যায়ে engineer level-এর অংশ জোড়ে: HB.deep('firewall', { body, iv: [[প্রশ্ন, উত্তর]], quiz: [] }) */
  deep(id, d) {
    const c = this.chapters.find(x => x.id === id);
    c.body += '<div class="dv"><b>🔧 Engineer level</b><span>এখান থেকে কাজের গভীরতা শুরু: ভেতরের কলকব্জা, আসল command, log আর lab। প্রথমবার পড়লে এটুকু বাদ দিয়ে পরের অধ্যায়ে যেতে পারেন, পরে ফিরে আসবেন।</span></div>' + d.body;
    c.iv = (c.iv || []).concat(d.iv || []); c.quiz = c.quiz.concat(d.quiz || []); c.goals = c.goals.concat(d.goals || []); c.sum = c.sum.concat(d.sum || []);
  },
  /* তৃতীয় স্তর: ভেতরের যন্ত্রপাতি আর পুরো কাজ। “যেসব ভুল সবাই করে”-র ঠিক আগে বসে। HB.more('firewall', { body, iv }) */
  more(id, d) {
    const c = this.chapters.find(x => x.id === id), k = '<h2>যেসব ভুল সবাই করে</h2>', i = c.body.lastIndexOf(k), at = i < 0 ? c.body.length : i;
    c.body = c.body.slice(0, at) + '<div class="dv dv3"><b>🔬 গভীরে</b><span>জিনিসটা ভেতরে ঠিক কীভাবে চলে, কোথায় ভাঙে, আর পেশাদাররা কীভাবে সামলায়। ধীরে পড়ুন, command নিজে চালান।</span></div>' + d.body + c.body.slice(at);
    c.iv = (c.iv || []).concat(d.iv || []); c.sum = c.sum.concat(d.sum || []);
  },
  parts: [
    { t: 'ভাগ ১: ভিত্তি', d: 'Security, network, encryption আর পরিচয়: এই চারটা বুঝলে বাকি সব সহজ।' },
    { t: 'ভাগ ২: আক্রমণ কীভাবে হয়', d: 'চোর কীভাবে ভাবে সেটা না জানলে ঘর পাহারা দেওয়া যায় না।' },
    { t: 'ভাগ ৩: রক্ষার দেয়াল', d: 'Firewall, VPN, API, EDR, admin access থেকে cloud পর্যন্ত: কোন দেয়াল কী আটকায়।' },
    { t: 'ভাগ ৪: দুর্বলতা খোঁজা ও সারানো', d: 'চোরের আগে নিজের ঘরের খোলা জানালা খুঁজে বের করা।' },
    { t: 'ভাগ ৫: SOC, ধরা ও সামলানো', d: 'Alert দেখা, ঘটনা সামলানো, কাজ automate করা, আর বিপদের পরে আবার দাঁড়ানো।' },
    { t: 'ভাগ ৬: Architect-এর চোখে', d: 'সব টুকরো জোড়া দিয়ে নিরাপদ system, ঝুঁকি ও আইন, আর আপনার পরের পথ।' },
    { t: 'ভাগ ৭: Engineer-এর হাতিয়ার', d: 'Linux, Windows, packet, code, cloud আর pipeline: চাকরির বিজ্ঞাপনে যে দক্ষতাগুলো চাওয়া হয়।' },
    { t: 'ভাগ ৮: Project আর চাকরি', d: 'শেখা জিনিস দিয়ে দেখানোর মতো কাজ বানানো, আবেদন, interview, আর expert হওয়ার সৎ মানচিত্র।' }
  ],
  cats: { base: 'ভিত্তি', net: 'Network', id: 'পরিচয় ও access', atk: 'আক্রমণ', def: 'প্রতিরক্ষা', vuln: 'দুর্বলতা', soc: 'SOC ও response', cloud: 'Cloud, AI ও OT', gov: 'নিয়ম ও architecture' }
};
