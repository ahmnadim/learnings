(function () {
  const HB = window.HB, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const KEY = 'security-handbook-v1';
  const blank = { done: {}, quiz: {}, bm: {}, known: {}, iv: {}, skill: {}, exam: {}, last: '', theme: '', fs: 17 };
  let st; try { st = Object.assign({}, blank, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { st = { ...blank }; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };
  const bn = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const norm = s => String(s).normalize('NFC').toLowerCase();
  // বাংলা বানানে খুঁজলেও যেন ইংরেজি শব্দ মেলে
  const ALIAS = { 'পাসওয়ার্ড': 'password', 'ফায়ারওয়াল': 'firewall', 'ফিশিং': 'phishing', 'ম্যালওয়্যার': 'malware', 'র‍্যানসমওয়্যার': 'ransomware', 'র‌্যানসমওয়্যার': 'ransomware', 'ভাইরাস': 'virus', 'হ্যাকার': 'attacker', 'এনক্রিপশন': 'encryption', 'নেটওয়ার্ক': 'network', 'সার্ভার': 'server', 'ডাটাবেস': 'database', 'ডেটাবেস': 'database', 'ডেটা': 'data', 'ডাটা': 'data', 'ক্লাউড': 'cloud', 'ব্যাকআপ': 'backup', 'লগ': 'log', 'অ্যালার্ট': 'alert', 'এলার্ট': 'alert', 'ইমেইল': 'email', 'পোর্ট': 'port', 'আইপি': 'ip', 'ডিএনএস': 'dns', 'ভিপিএন': 'vpn', 'প্যাচ': 'patch', 'স্ক্যান': 'scan', 'এজেন্ট': 'agent', 'এআই': 'ai', 'হ্যাশ': 'hash', 'অডিট': 'audit', 'রিপোর্ট': 'report', 'ইনসিডেন্ট': 'incident', 'ওয়েবসাইট': 'website', 'লগইন': 'login', 'টোকেন': 'token', 'রিস্ক': 'risk', 'থ্রেট': 'threat', 'বটনেট': 'botnet', 'ব্রুট': 'brute', 'ফোর্স': 'force', 'সিকিউরিটি': 'security', 'ডোমেইন': 'domain', 'অ্যাডমিন': 'admin' };
  const AL = Object.fromEntries(Object.entries(ALIAS).map(([k, v]) => [norm(k), v]));
  const words = q => norm(q).split(/\s+/).filter(Boolean).map(w => AL[w] || w);
  const plain = h => { const d = new DOMParser().parseFromString(h, 'text/html'); return d.body.textContent.replace(/\s+/g, ' ').trim(); };
  const C = HB.chapters, G = HB.glossary.slice().sort((a, b) => a.t.localeCompare(b.t, 'en', { sensitivity: 'base' }));
  // পড়ার সময় লেখার পরিমাণ থেকে হিসাব হয়, lab-এর সময় আলাদা
  C.forEach((c, i) => { c.n = i + 1; c.iv = c.iv || []; c.min = Math.max(4, Math.round(plain(c.body).split(' ').length / 120)); c.labs = (c.body.match(/class="box lab"/g) || []).length; });
  const IV = C.flatMap(c => c.iv.map((q, i) => ({ q: q[0], a: q[1], c, k: c.id + '-' + i })));
  const byId = Object.fromEntries(C.map(c => [c.id, c]));
  const shuffle = a => { for (let k = a.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1));[a[k], a[r]] = [a[r], a[k]]; } return a; };
  const main = $('#main'), side = $('#side');

  /* ---------- theme, font ---------- */
  const applyLook = () => {
    const dark = st.theme ? st.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    document.documentElement.style.setProperty('--fs', st.fs + 'px');
    $('#theme').textContent = dark ? '☀️' : '🌙';
  };
  $('#theme').onclick = () => { st.theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'; save(); applyLook(); };
  $('#fsUp').onclick = () => { st.fs = Math.min(23, st.fs + 1); save(); applyLook(); };
  $('#fsDn').onclick = () => { st.fs = Math.max(14, st.fs - 1); save(); applyLook(); };
  applyLook();

  /* ---------- progress ---------- */
  const doneN = () => C.filter(c => st.done[c.id]).length;
  const pct = () => Math.round(doneN() / C.length * 100);
  const bar = p => `<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;

  function sidebar(cur) {
    side.innerHTML = `<div class="sprog"><span>অগ্রগতি</span><b>${bn(doneN())}/${bn(C.length)} · ${bn(pct())}%</b>${bar(pct())}</div>
      <nav aria-label="সূচিপত্র"><a href="#/" class="${cur === 'home' ? 'on' : ''}">🏠 শুরু</a><a href="#/map" class="${cur === 'map' ? 'on' : ''}">🖥️ XDR menu মানচিত্র</a><a href="#/glossary" class="${cur === 'glossary' ? 'on' : ''}">📖 শব্দকোষ</a><a href="#/cards" class="${cur === 'cards' ? 'on' : ''}">🃏 Flashcard</a><a href="#/interview" class="${cur === 'interview' ? 'on' : ''}">🎤 Interview প্রশ্ন</a><a href="#/ready" class="${cur === 'ready' ? 'on' : ''}">✅ আমি কি ready?</a><a href="#/exam" class="${cur === 'exam' ? 'on' : ''}">📝 বড় পরীক্ষা</a>
      ${HB.parts.map((p, i) => `<div class="pt">${p.t}</div>` + C.filter(c => c.part === i + 1).map(c =>
      `<a href="#/ch/${c.id}" class="${cur === c.id ? 'on' : ''} ${st.done[c.id] ? 'done' : ''}"><span class="tick" aria-label="${st.done[c.id] ? 'শেষ' : 'বাকি'}">${st.done[c.id] ? '✓' : bn(c.n)}</span>${c.title}${st.bm[c.id] ? ' <small>🔖</small>' : ''}</a>`).join('')).join('')}</nav>`;
    const on = $('a.on', side); if (on && on.offsetTop > side.clientHeight - 80) side.scrollTop = on.offsetTop - 200;
  }

  /* ---------- pages ---------- */
  const row = c => `<a class="crow ${st.done[c.id] ? 'done' : ''}" href="#/ch/${c.id}"><span class="tick">${st.done[c.id] ? '✓' : bn(c.n)}</span><span><b>${c.title}</b><small>${c.en} · পড়া ${bn(c.min)} মিনিট${c.labs ? ` · 🧪 ${bn(c.labs)}টা lab` : ''}${st.quiz[c.id] != null ? ` · quiz ${bn(st.quiz[c.id])}/${bn(c.quiz.length)}` : ''}</small></span>${st.bm[c.id] ? '🔖' : ''}</a>`;

  function home() {
    const next = (byId[st.last] && !st.done[st.last]) ? byId[st.last] : C.find(c => !st.done[c.id]);
    const mins = C.filter(c => !st.done[c.id]).reduce((a, c) => a + c.min, 0), bms = C.filter(c => st.bm[c.id]);
    const qd = C.filter(c => st.quiz[c.id] != null), qs = qd.reduce((a, c) => a + st.quiz[c.id], 0), qt = qd.reduce((a, c) => a + c.quiz.length, 0);
    main.innerHTML = `<h1>সিকিউরিটি হ্যান্ডবুক</h1><p class="lead">একদম শূন্য থেকে cybersecurity শেখার বই। সহজ বাংলা, রোজকার জীবনের উদাহরণ, ছবি, lab আর quiz। আগে থেকে কিছু জানা লাগবে না, আর শেষে junior Security Engineer পদে আবেদন করার মতো কাজ হাতে থাকবে।</p>
      <section class="card prog"><div><b class="big">${bn(pct())}%</b> শেষ <span class="mut">· ${bn(doneN())}/${bn(C.length)} অধ্যায় · পড়া বাকি প্রায় ${bn(Math.round(mins / 60 * 10) / 10)} ঘণ্টা, সাথে ${bn(C.filter(c => !st.done[c.id]).reduce((a, c) => a + c.labs, 0))}টা lab${qt ? ` · quiz ${bn(qs)}/${bn(qt)}` : ''}</span></div>${bar(pct())}
      ${next ? `<a class="btn pri" href="#/ch/${next.id}">${doneN() || st.last ? 'যেখানে ছিলেন, সেখান থেকে' : 'প্রথম অধ্যায় শুরু করুন'}: ${bn(next.n)}. ${next.title}</a>` : '<p>🎉 পুরো বই শেষ! এখন flashcard দিয়ে ঝালাই করুন।</p>'}</section>
      <section class="card"><h2>কীভাবে পড়বেন</h2><ol><li><b>প্রথমবার:</b> ভাগ ১ থেকে ৬ পড়ুন, “🔧 Engineer level” অংশ বাদ দিয়ে। পুরো ছবিটা মাথায় আসবে।</li><li><b>দ্বিতীয়বার:</b> ভাগ ৭ পড়ুন, তারপর আগের অধ্যায়গুলোর Engineer level আর lab নিজে করুন।</li><li><b>শেষে:</b> ভাগ ৮-এর project বানান, <a href="#/interview">interview প্রশ্ন</a> অনুশীলন করুন, আর <a href="#/ready">আমি কি ready?</a> পাতায় নিজেকে মাপুন, আর <a href="#/exam">বড় পরীক্ষা</a> দিন। এর পরে কতদূর পথ বাকি, সেটা আছে <a href="#/ch/mastery">শূন্য থেকে expert</a> অধ্যায়ে।</li><li>পড়া শেষে নিচের quiz দিন, তারপর “শেষ করেছি” চাপুন। অগ্রগতি এই browser-এ জমা থাকে।</li><li>কোনো শব্দ না বুঝলে <kbd>Ctrl</kbd>+<kbd>K</kbd> চেপে খুঁজুন।</li><li>কাজের সময় dashboard-এ কিছু দেখে আটকে গেলে <a href="#/map">XDR menu মানচিত্র</a> খুলুন।</li></ol></section>
      ${bms.length ? `<h2>🔖 Bookmark</h2>${bms.map(row).join('')}` : ''}
      ${HB.parts.map((p, i) => { const cs = C.filter(c => c.part === i + 1), d = cs.filter(c => st.done[c.id]).length; return `<h2>${p.t} <small class="mut">${bn(d)}/${bn(cs.length)}</small></h2><p class="mut">${p.d}</p>${cs.map(row).join('')}`; }).join('')}
      <section class="card small"><b>অগ্রগতির backup</b><p class="mut">অগ্রগতি শুধু এই browser-এ থাকে। অন্য computer-এ নিতে চাইলে file নামিয়ে সেখানে import করুন।</p><button class="btn" id="exp">Export</button> <label class="btn">Import<input type="file" id="imp" accept="application/json" hidden></label> <button class="btn" id="rst">সব মুছে নতুন করে শুরু</button></section>`;
    $('#exp').onclick = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(st)], { type: 'application/json' })); a.download = 'handbook-progress.json'; a.click(); };
    $('#imp').onchange = async e => {
      try {
        const o = JSON.parse(await e.target.files[0].text()), keep = {};
        ['done', 'quiz', 'bm', 'known', 'iv', 'skill', 'exam'].forEach(k => { keep[k] = {}; if (o[k] && typeof o[k] === 'object') for (const x in o[k]) if (typeof o[k][x] === 'number' || typeof o[k][x] === 'boolean') keep[k][x] = o[k][x]; });
        st = { ...st, ...keep, last: byId[o.last] ? o.last : '' }; save(); route();
      } catch (x) { alert('File টা পড়া গেল না। Export করা JSON file দিন।'); }
    };
    $('#rst').onclick = () => { if (confirm('সব অগ্রগতি, quiz আর bookmark মুছে যাবে। নিশ্চিত?')) { st = { ...blank, done: {}, quiz: {}, bm: {}, known: {}, iv: {}, skill: {}, exam: {}, theme: st.theme, fs: st.fs }; save(); route(); } };
  }

  function chapter(c, sec) {
    st.last = c.id; save();
    const terms = G.filter(g => g.ch === c.id), prev = C[c.n - 2], next = C[c.n];
    main.innerHTML = `<article><div class="crumb">${HB.parts[c.part - 1].t} · অধ্যায় ${bn(c.n)}</div><h1>${c.title}</h1>
      <div class="meta"><span>${c.en}</span><span>⏱ পড়া ${bn(c.min)} মিনিট</span>${c.labs ? `<span>🧪 ${bn(c.labs)}টা lab</span>` : ''}<button class="link" id="bm" aria-pressed="${!!st.bm[c.id]}">${st.bm[c.id] ? '🔖 Bookmark করা আছে' : '🔖 Bookmark'}</button><button class="link" id="pr">🖨 Print</button></div>
      <div class="goals"><b>এই অধ্যায় শেষে আপনি পারবেন</b><ul>${c.goals.map(g => `<li>${g}</li>`).join('')}</ul></div>
      <div id="toc"></div><div class="body">${c.body}</div>
      <section class="sum"><h2>এক নজরে</h2><ul>${c.sum.map(s => `<li>${s}</li>`).join('')}</ul></section>
      ${terms.length ? `<section><h2>এই অধ্যায়ের শব্দ</h2><div class="chips">${terms.map(t => `<button class="chip" data-t="${esc(t.t)}">${t.t}</button>`).join('')}</div><div id="tdef" aria-live="polite"></div></section>` : ''}
      ${c.iv.length ? `<section class="ivs"><h2>Interview-এ যা জিজ্ঞেস করে</h2><p class="mut">আগে মুখে উত্তর দিন, তারপর খুলে মেলান।</p>${c.iv.map(q => `<details class="iv"><summary>${q[0]}</summary><div>${q[1]}</div></details>`).join('')}</section>` : ''}
      <section class="quiz"><h2>ছোট Quiz</h2>${c.quiz.map((q, i) => `<fieldset data-q="${i}"><legend>${bn(i + 1)}. ${q.q}</legend>${shuffle(q.o.map((o, j) => `<button class="opt" data-o="${j}">${o}</button>`)).join('')}<p class="why" aria-live="polite"></p></fieldset>`).join('')}<p id="qres" aria-live="polite"></p></section>
      <div class="fin"><button class="btn pri" id="dn"></button></div>
      <nav class="pn">${prev ? `<a href="#/ch/${prev.id}">← ${prev.title}</a>` : '<span></span>'}${next ? `<a href="#/ch/${next.id}">${next.title} →</a>` : '<a href="#/cards">Flashcard দিয়ে ঝালাই →</a>'}</nav></article>`;
    const hs = $$('.body h2', main); hs.forEach((h, i) => h.id = 's' + i);
    if (hs.length > 2) $('#toc').innerHTML = `<details class="toc" open><summary>এই অধ্যায়ে যা আছে</summary><ol>${hs.map((h, i) => `<li><button class="link" data-s="${i}">${h.innerHTML}</button></li>`).join('')}</ol></details>`;
    $$('#toc [data-s]').forEach(b => b.onclick = () => $('#s' + b.dataset.s).scrollIntoView({ behavior: 'smooth' }));
    const dn = $('#dn'), lab = () => { dn.textContent = st.done[c.id] ? '✓ শেষ করা আছে (বাতিল করতে চাপুন)' : '✓ এই অধ্যায় শেষ করেছি'; dn.classList.toggle('ok', !!st.done[c.id]); };
    lab(); dn.onclick = () => { st.done[c.id] ? delete st.done[c.id] : st.done[c.id] = true; save(); lab(); sidebar(c.id); };
    $('#bm').onclick = e => { st.bm[c.id] ? delete st.bm[c.id] : st.bm[c.id] = true; save(); e.target.textContent = st.bm[c.id] ? '🔖 Bookmark করা আছে' : '🔖 Bookmark'; e.target.setAttribute('aria-pressed', !!st.bm[c.id]); sidebar(c.id); };
    $('#pr').onclick = () => print();
    $$('.chip', main).forEach(b => b.onclick = () => { $$('.chip', main).forEach(x => x.classList.toggle('on', x === b)); $('#tdef').innerHTML = termCard(G.find(g => g.t === b.dataset.t)); });
    const ans = {};
    $$('.quiz fieldset', main).forEach(f => $$('.opt', f).forEach(b => b.onclick = () => {
      const q = c.quiz[f.dataset.q], j = +b.dataset.o, ok = j === q.a; if (f.dataset.q in ans) return;
      ans[f.dataset.q] = ok; $$('.opt', f).forEach(x => { const k = +x.dataset.o; x.disabled = true; if (k === q.a) x.classList.add('right'); else if (k === j) x.classList.add('wrong'); });
      $('.why', f).innerHTML = (ok ? '✅ ঠিক! ' : '❌ ঠিক হয়নি। ') + q.why;
      if (Object.keys(ans).length === c.quiz.length) {
        const s = Object.values(ans).filter(Boolean).length; st.quiz[c.id] = Math.max(s, st.quiz[c.id] || 0); save();
        $('#qres').innerHTML = `<b>ফল: ${bn(s)}/${bn(c.quiz.length)}</b> ${s === c.quiz.length ? 'দারুণ! 🎉' : 'ভুলগুলোর ব্যাখ্যা পড়ে নিন।'} <button class="link" id="again">আবার দিন</button>`;
        $('#again').onclick = () => { const y = scrollY; chapter(c); scrollTo(0, y); };
      }
    }));
    if (sec != null && $('#s' + sec)) $('#s' + sec).scrollIntoView();
  }

  const termCard = g => `<div class="term" id="t-${esc(g.t).replace(/[^\w]+/g, '-')}"><h3>${g.t}${g.f ? ` <small>${g.f}</small>` : ''}</h3><p>${g.d}</p>${g.e ? `<p class="eg"><b>উদাহরণ:</b> ${g.e}</p>` : ''}<div class="tf"><span class="tag">${HB.cats[g.c]}</span>${g.x ? '<span class="tag x">XDR dashboard-এ আছে</span>' : ''}${byId[g.ch] ? `<a href="#/ch/${g.ch}">অধ্যায় ${bn(byId[g.ch].n)}: ${byId[g.ch].title}</a>` : ''}</div></div>`;

  function glossary(q0) {
    main.innerHTML = `<h1>শব্দকোষ</h1><p class="lead">${bn(G.length)}টা শব্দ, সহজ বাংলায়। ইংরেজি বা বাংলা দুইভাবেই খোঁজা যায়।</p><div class="filt"><input id="gq" type="search" placeholder="যেমন: phishing, firewall, পাসওয়ার্ড…" aria-label="শব্দ খুঁজুন"><select id="gc" aria-label="বিষয়"><option value="">সব বিষয়</option>${Object.entries(HB.cats).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><label><input type="checkbox" id="gx"> শুধু XDR dashboard-এর শব্দ</label></div><p class="mut" id="gn" aria-live="polite"></p><div id="gl"></div>`;
    const draw = () => {
      const q = words($('#gq').value).join(' '), c = $('#gc').value, x = $('#gx').checked;
      const r = G.filter(g => (!c || g.c === c) && (!x || g.x) && (!q || norm(g.t + ' ' + (g.f || '') + ' ' + plain(g.d)).includes(q)));
      if (q) r.sort((a, b) => norm(b.t).startsWith(q) - norm(a.t).startsWith(q));
      $('#gn').textContent = bn(r.length) + 'টা শব্দ'; $('#gl').innerHTML = r.map(termCard).join('') || '<p>কিছু পাওয়া গেল না। অন্য বানানে চেষ্টা করুন।</p>';
    };
    if (q0) $('#gq').value = q0; $('#gq').oninput = draw; $('#gc').onchange = draw; $('#gx').onchange = draw; draw();
  }

  function cards() {
    let pool = [], i = 0, flip = false;
    main.innerHTML = `<h1>Flashcard</h1><p class="lead">শব্দ দেখে আগে মনে মনে মানে বলুন, তারপর card উল্টান। “জানি” চাপলে সেই card আর আসবে না।</p><div class="filt"><select id="cc" aria-label="বিষয়"><option value="">সব বিষয়</option>${Object.entries(HB.cats).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select><button class="btn" id="cr">জানা card আবার আনুন</button></div><p class="mut" id="cn" aria-live="polite"></p><button id="fc" class="fc"></button><div class="fin"><button class="btn" id="cno">আবার দেখব</button> <button class="btn pri" id="cy">জানি ✓</button></div><p class="mut">Keyboard: <kbd>Space</kbd> উল্টান, <kbd>←</kbd> আবার দেখব, <kbd>→</kbd> জানি</p>`;
    const load = () => { const c = $('#cc').value; pool = G.filter(g => (!c || g.c === c) && !st.known[g.t]); for (let k = pool.length - 1; k > 0; k--) { const r = Math.floor(Math.random() * (k + 1));[pool[k], pool[r]] = [pool[r], pool[k]]; } i = 0; show(); };
    const show = () => {
      flip = false; const g = pool[i]; $('#cn').textContent = `বাকি ${bn(pool.length)}টা · জানা ${bn(G.filter(g => st.known[g.t]).length)}/${bn(G.length)}`;
      $('#fc').innerHTML = g ? `<b class="ft">${g.t}</b><span class="mut">${g.f || ''}</span><span class="mut">উল্টাতে চাপুন</span>` : '<b>🎉 এই ভাগের সব card শেষ!</b>'; $('#cno').disabled = $('#cy').disabled = !g;
    };
    const turn = () => { const g = pool[i]; if (!g) return; if (flip) return show(); flip = true; $('#fc').innerHTML = `<b>${g.t}</b><span>${g.d}</span>${g.e ? `<span class="eg">উদাহরণ: ${g.e}</span>` : ''}`; };
    const no = () => { if (!pool.length) return; i = (i + 1) % pool.length; show(); };
    const yes = () => { if (!pool.length) return; st.known[pool[i].t] = true; save(); pool.splice(i, 1); if (i >= pool.length) i = 0; show(); };
    $('#fc').onclick = turn; $('#cno').onclick = no; $('#cy').onclick = yes; $('#cc').onchange = load; $('#cr').onclick = () => { st.known = {}; save(); load(); };
    keys = e => { if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return; if (e.key === ' ') { e.preventDefault(); turn(); } else if (e.key === 'ArrowRight') yes(); else if (e.key === 'ArrowLeft') no(); };
    load();
  }

  function map() {
    main.innerHTML = `<h1>XDR menu মানচিত্র</h1><p class="lead">একটা XDR platform-এর menu-তে সাধারণত যা যা থাকে, তার সহজ মানে। কাজের সময় এই পাতাটা পাশে খুলে রাখুন।</p>${HB.map.map(s => `<h2>${s.t}</h2><p class="mut">${s.d}</p>` + tbl(['Menu', 'সহজ মানে', 'প্রথমে কী দেখবেন', 'পড়ুন'], s.r.map(r => [`<b>${r[0]}</b>`, r[1], r[2], `<a href="#/ch/${r[3]}">অধ্যায় ${bn(byId[r[3]].n)}</a>`]))).join('')}`;
  }

  function interview() {
    main.innerHTML = `<h1>Interview প্রশ্ন</h1><p class="lead">${bn(IV.length)}টা প্রশ্ন, পুরো বই থেকে। আগে জোরে বলে উত্তর দিন, তারপর খুলে মেলান। উত্তর মুখস্থ নয়, নিজের ভাষায় আর নিজের lab-এর উদাহরণ দিয়ে বলুন।</p>
      <div class="filt"><input id="iq" type="search" placeholder="প্রশ্নে খুঁজুন…" aria-label="প্রশ্ন খুঁজুন"><select id="ip" aria-label="ভাগ"><option value="">সব ভাগ</option>${HB.parts.map((p, i) => `<option value="${i + 1}">${p.t}</option>`).join('')}</select><label><input type="checkbox" id="io"> শুধু যেগুলো পারি না</label><button class="btn" id="ir">🎲 এলোমেলো ৫টা</button></div><p class="mut" id="in" aria-live="polite"></p><div id="il"></div>`;
    const draw = pick => {
      const q = words($('#iq').value).join(' '), p = +$('#ip').value, o = $('#io').checked;
      let r = IV.filter(x => (!p || x.c.part === p) && (!o || !st.iv[x.k]) && (!q || norm(plain(x.q + ' ' + x.a)).includes(q)));
      if (pick) r = shuffle(r.slice()).slice(0, 5);
      const cnt = () => $('#in').textContent = `দেখাচ্ছে ${bn(r.length)}টা · পারি ${bn(IV.filter(x => st.iv[x.k]).length)}/${bn(IV.length)}`; cnt();
      $('#il').innerHTML = r.map(x => `<details class="iv"><summary>${x.q}</summary><div>${x.a}<p class="tf"><label><input type="checkbox" data-k="${x.k}" ${st.iv[x.k] ? 'checked' : ''}> এটা পারি</label><a href="#/ch/${x.c.id}">অধ্যায় ${bn(x.c.n)}: ${x.c.title}</a></p></div></details>`).join('') || '<p>কিছু পাওয়া গেল না।</p>';
      $$('#il [data-k]').forEach(b => b.onchange = () => { b.checked ? st.iv[b.dataset.k] = true : delete st.iv[b.dataset.k]; save(); cnt(); });
    };
    $('#iq').oninput = () => draw(); $('#ip').onchange = () => draw(); $('#io').onchange = () => draw(); $('#ir').onclick = () => draw(true); draw();
  }

  /* বড় পরীক্ষা: সব অধ্যায়ের quiz থেকে ৪০টা, প্রতিটা ভাগ থেকে অনুপাতে। উত্তর শেষে দেখায়, পড়ার quiz-এর মতো সাথে সাথে নয় */
  function exam() {
    const N = 40, all = HB.parts.map((_, i) => shuffle(C.filter(c => c.part === i + 1).flatMap(c => c.quiz.map(q => ({ q, c }))))), tot = all.reduce((a, x) => a + x.length, 0);
    const pick = all.map(x => x.splice(0, Math.max(2, Math.floor(N * x.length / tot)))).flat(), rest = shuffle(all.flat());
    while (pick.length > N) pick.splice(Math.floor(Math.random() * pick.length), 1);
    const qs = shuffle(pick.concat(rest.slice(0, N - pick.length))), e = st.exam;
    main.innerHTML = `<h1>বড় পরীক্ষা</h1><p class="lead">পুরো বই থেকে এলোমেলো ${bn(qs.length)}টা প্রশ্ন। বই বন্ধ রাখুন, ঘড়ি ধরুন: ৪০ মিনিট। প্রতিবার প্রশ্ন আলাদা।</p>
      <section class="card"><p>এটা ধারণা যাচাই করে, হাতের কাজ নয়। হাতের কাজের জন্য <a href="#/ch/mastery">mastery অধ্যায়ের</a> capstone।${e.n ? ` <b>সেরা: ${bn(e.best)}%</b>, শেষবার ${bn(e.last)}%, মোট ${bn(e.n)} বার।` : ''}</p></section>
      <section class="quiz" id="ex">${qs.map(({ q }, i) => `<fieldset data-q="${i}"><legend>${bn(i + 1)}. ${q.q}</legend>${shuffle(q.o.map((o, j) => `<button class="opt" data-o="${j}" aria-pressed="false">${o}</button>`)).join('')}<p class="why"></p></fieldset>`).join('')}</section>
      <div class="fin"><button class="btn pri" id="exs">জমা দিন</button> <span class="mut" id="exn" aria-live="polite"></span></div><section id="exr" aria-live="polite"></section>`;
    const ans = {}, cnt = () => $('#exn').textContent = `উত্তর দিয়েছেন ${bn(Object.keys(ans).length)}/${bn(qs.length)}`; cnt();
    $$('#ex fieldset').forEach(f => $$('.opt', f).forEach(b => b.onclick = () => { ans[f.dataset.q] = +b.dataset.o; $$('.opt', f).forEach(x => { x.classList.toggle('pick', x === b); x.setAttribute('aria-pressed', x === b); }); cnt(); }));
    $('#exs').onclick = () => {
      const left = qs.length - Object.keys(ans).length; if (left && !confirm(`${bn(left)}টা বাকি। ওগুলো ভুল ধরা হবে। জমা দেবেন?`)) return;
      const by = {}; let ok = 0;
      qs.forEach(({ q, c }, i) => { const good = ans[i] === q.a, p = by[c.part] = by[c.part] || [0, 0]; p[1]++; if (good) { p[0]++; ok++; }
        const f = $(`#ex [data-q="${i}"]`); $$('.opt', f).forEach(x => { const k = +x.dataset.o; x.disabled = true; x.classList.remove('pick'); if (k === q.a) x.classList.add('right'); else if (k === ans[i]) x.classList.add('wrong'); });
        $('.why', f).innerHTML = (good ? '✅ ' : '❌ ') + q.why + ` <a href="#/ch/${c.id}">${c.title}</a>`; });
      const p = Math.round(ok / qs.length * 100); st.exam = { n: (e.n || 0) + 1, last: p, best: Math.max(p, e.best || 0) }; save(); $('#exs').disabled = true;
      $('#exr').innerHTML = `<h2>ফল: ${bn(ok)}/${bn(qs.length)} (${bn(p)}%)</h2><p>${p >= 85 ? 'ধারণা খুব শক্ত। এখন সময় lab আর capstone-এ দিন।' : p >= 70 ? 'ভালো ভিত্তি। নিচের দুর্বল ভাগটা আগে ধরুন।' : 'শুরু হিসেবে ঠিক আছে। নিচের দুর্বল ভাগ থেকে পড়ুন, দুই সপ্তাহ পরে আবার দিন।'}</p>` +
        tbl(['ভাগ', 'ঠিক'], Object.entries(by).sort((a, b) => a[1][0] / a[1][1] - b[1][0] / b[1][1]).map(([k, v]) => [HB.parts[k - 1].t, `${bn(v[0])}/${bn(v[1])}`]), 'দুর্বলটা ওপরে') + '<button class="btn" id="exa">নতুন প্রশ্নে আবার</button>';
      $('#exa').onclick = () => { exam(); scrollTo(0, 0); }; $('#exr').scrollIntoView();
    };
  }

  function ready() {
    const all = HB.ready.flatMap((a, i) => a.s.map((x, j) => ({ k: i + '-' + j, must: x[2] })));
    main.innerHTML = `<h1>আমি কি ready?</h1><p class="lead">প্রতিটা লাইনে নিজেকে জিজ্ঞেস করুন: “এটা কি বই না দেখে করে দেখাতে পারি?” পারলে তবেই টিক দিন।</p><section class="card prog" id="rs"></section>
      ${HB.ready.map((a, i) => `<h2>${a.t} <small class="mut" id="rn${i}"></small></h2><p class="mut">${a.d}</p>${a.s.map((x, j) => `<div class="sk"><label><input type="checkbox" data-k="${i}-${j}" ${st.skill[i + '-' + j] ? 'checked' : ''}> <span>${x[0]} ${x[2] ? '<span class="tag x">দরকারি</span>' : '<span class="tag">বাড়তি</span>'}</span></label><a href="#/ch/${x[1]}">অধ্যায় ${bn(byId[x[1]].n)}</a></div>`).join('')}`).join('')}`;
    const calc = () => {
      const m = all.filter(x => x.must), d = m.filter(x => st.skill[x.k]).length, e = all.filter(x => !x.must && st.skill[x.k]).length, p = Math.round(d / m.length * 100);
      $('#rs').innerHTML = `<b class="big">${bn(p)}%</b> দরকারি দক্ষতা <span class="mut">· ${bn(d)}/${bn(m.length)} · বাড়তি ${bn(e)}</span>${bar(p)}<p>${p >= 70 ? '<b>আবেদন শুরু করুন।</b> ১০০% হওয়ার অপেক্ষা করবেন না; বাকিটা আবেদনের পাশাপাশি শিখুন।' : p >= 40 ? '<b>অর্ধেক পথে।</b> ২টা project শেষ করুন, আর internship বা SOC Analyst পদে আবেদন শুরু করতে পারেন।' : '<b>ভিত্তি তৈরি করুন।</b> যেটা “দরকারি” কিন্তু খালি, সেই অধ্যায়ের lab আগে করুন।'}</p><p class="mut small">এটা নিজেকে মাপার হাতিয়ার, চাকরির নিশ্চয়তা নয়।</p>`;
      HB.ready.forEach((a, i) => $('#rn' + i).textContent = `${bn(a.s.filter((x, j) => st.skill[i + '-' + j]).length)}/${bn(a.s.length)}`);
    };
    $$('.sk [data-k]').forEach(b => b.onchange = () => { b.checked ? st.skill[b.dataset.k] = true : delete st.skill[b.dataset.k]; save(); calc(); }); calc();
  }

  main.addEventListener('click', async e => {
    const b = e.target.closest('.cp'); if (!b) return;
    const t = $('pre', b.closest('.code')).textContent;
    try { await navigator.clipboard.writeText(t); } catch (x) { const a = document.createElement('textarea'); a.value = t; document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
    b.textContent = '✓ Copied'; setTimeout(() => b.textContent = 'Copy', 1500);
  });

  /* ---------- search ---------- */
  let idx; const buildIdx = () => {
    idx = [];
    C.forEach(c => {
      idx.push({ k: 'অধ্যায়', t: `${bn(c.n)}. ${c.title}`, s: c.en + ' ' + plain(c.goals.join(' ')), u: `#/ch/${c.id}`, w: 6 });
      const parts = c.body.split(/<h2>/); parts.forEach((p, i) => { const m = i ? p.split('</h2>') : ['', p]; idx.push({ k: c.title, t: i ? plain(m[0]) : c.title, s: plain(m.slice(1).join(' ')), u: `#/ch/${c.id}${i ? '/' + (i - 1) : ''}`, w: 2 }); });
    });
    IV.forEach(x => idx.push({ k: 'Interview প্রশ্ন', t: plain(x.q), s: plain(x.a), u: `#/ch/${x.c.id}`, w: 1 }));
    G.forEach(g => idx.push({ k: 'শব্দকোষ', t: g.t + (g.f ? ` (${g.f})` : ''), s: plain(g.d + ' ' + (g.e || '')), u: `#/glossary/${encodeURIComponent(g.t)}`, w: 8 }));
    idx.forEach(x => { x.nt = norm(x.t); x.ns = norm(x.s); });
  };
  const dlg = $('#sd'), sq = $('#sq'), sr = $('#sr'); let sel = 0;
  const openS = () => { if (!idx) buildIdx(); if (!dlg.open) dlg.showModal(); sq.select(); find(); };
  function find() {
    const ws = words(sq.value), q = ws.join(' '); sel = 0;
    if (!ws.length) { sr.innerHTML = '<p class="mut">ইংরেজি বা বাংলায় লিখুন, যেমন: “lateral movement”, “ransomware”, “পাসওয়ার্ড”</p>'; return; }
    const hit = idx.map(x => { let s = 0; for (const w of ws) { const a = x.nt.includes(w), b = x.ns.includes(w); if (!a && !b) return null; s += a ? 10 : 1; } if (x.nt === q || x.nt.startsWith(q + ' ')) s += 30; else if (x.nt.startsWith(q)) s += 12; return { x, s: s + x.w }; }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 25);
    const snip = x => { const p = x.ns.indexOf(ws[0]); if (p < 0) return esc(x.s.slice(0, 110)); const a = Math.max(0, p - 45), t = x.s.slice(a, p + 85), k = p - a; return (a ? '…' : '') + esc(t.slice(0, k)) + '<mark>' + esc(t.slice(k, k + ws[0].length)) + '</mark>' + esc(t.slice(k + ws[0].length)) + '…'; };
    sr.innerHTML = hit.length ? hit.map(({ x }, i) => `<a href="${x.u}" class="${i ? '' : 'sel'}"><small>${esc(x.k)}</small><b>${esc(x.t)}</b><span>${snip(x)}</span></a>`).join('') : '<p>কিছু পাওয়া গেল না। ছোট শব্দ বা ইংরেজি বানানে চেষ্টা করুন।</p>';
    $$('a', sr).forEach(a => a.onclick = () => dlg.close());
  }
  sq.oninput = find; $('#sb').onclick = openS; $('#sx').onclick = () => dlg.close(); dlg.onclick = e => { if (e.target === dlg) dlg.close(); };
  sq.onkeydown = e => { const a = $$('a', sr); if (!a.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); a[sel].classList.remove('sel'); sel = (sel + (e.key === 'ArrowDown' ? 1 : a.length - 1)) % a.length; a[sel].classList.add('sel'); a[sel].scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter') { e.preventDefault(); a[sel].click(); } };

  /* ---------- router ---------- */
  let keys = null;
  addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openS(); } else if (e.key === '/' && !/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); openS(); } else if (keys && !dlg.open) keys(e); });
  function route() {
    keys = null; document.body.classList.remove('nav'); $('#menu').setAttribute('aria-expanded', 'false');
    const [p, a, b] = location.hash.replace(/^#\/?/, '').split('/'); let cur = p || 'home', title = '';
    scrollTo(0, 0);
    if (p === 'ch' && byId[a]) { cur = a; title = byId[a].title; chapter(byId[a], b); }
    else if (p === 'glossary') { glossary(a ? decodeURIComponent(a) : ''); title = 'শব্দকোষ'; }
    else if (p === 'cards') { cards(); title = 'Flashcard'; } else if (p === 'map') { map(); title = 'XDR মানচিত্র'; } else if (p === 'interview') { interview(); title = 'Interview প্রশ্ন'; } else if (p === 'exam') { exam(); title = 'বড় পরীক্ষা'; } else if (p === 'ready') { ready(); title = 'আমি কি ready?'; } else { cur = 'home'; home(); }
    document.title = (title ? title + ' · ' : '') + 'সিকিউরিটি হ্যান্ডবুক'; sidebar(cur);
  }
  $('#menu').onclick = () => { const o = document.body.classList.toggle('nav'); $('#menu').setAttribute('aria-expanded', o); }; $('#shade').onclick = () => document.body.classList.remove('nav');
  addEventListener('scroll', () => { const h = document.documentElement; $('#rp').style.width = (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight) * 100) + '%'; }, { passive: true });
  addEventListener('hashchange', route); route();
})();
